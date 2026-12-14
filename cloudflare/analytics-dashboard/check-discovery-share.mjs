import assert from 'node:assert/strict';
import vm from 'node:vm';
import entryWorker from './entry-worker.js';
import baseWorker from './worker.js';
import { buildDiscoveryShare } from './discovery-share.js';

const values = new Map();
const storage = { getItem: key => values.get(key) ?? null };
assert.equal(buildDiscoveryShare(storage).seo.status, 'NOT_IMPORTED');
assert.equal(buildDiscoveryShare(storage).geo.latest, null);
assert.equal(buildDiscoveryShare(storage).index.status, 'NOT_CHECKED');
const seo = { kind: 'seo', importedAt: '2026-10-17T00:00:00Z',
  files: [{ name: 'dates.csv', dimension: 'date', headers: ['Date', 'Clicks', 'Impressions'],
    rows: [{ key: '2026-10-01', clicks: 0, impressions: 5 }, { key: '2026-10-03', clicks: 0, impressions: 7 }] }],
  summary: { clicks: 0, impressions: 12, ctr: 0, position: 0, estimated: false } };
values.set('vaDiscoverySnapshotsV1', JSON.stringify([seo]));
let output = buildDiscoveryShare(storage);
assert.equal(output.seo.latest.summary.clicks, 0, 'measured zero is preserved');
assert.equal(output.seo.latest.summary.position, null, 'missing CSV column is unknown, not zero');
assert.equal(output.seo.latest.dataPeriod.end, '2026-10-03');
assert.deepEqual(output.seo.latest.files, seo.files);
assert.equal(output.geo.status, 'NOT_IMPORTED');
assert.equal(buildDiscoveryShare(storage, true).seo.latest.files, undefined);
const geo = { ...seo, kind: 'geo', summary: { ...seo.summary, impressions: 9 } };
values.set('vaDiscoverySnapshotsV1', JSON.stringify([seo, geo]));
values.set('vaIndexStatusV1', JSON.stringify({ '/history/': { status: 'indexed', checkedAt: '2026/10/17' } }));
output = buildDiscoveryShare(storage);
assert.equal(output.geo.latest.summary.impressions, 9);
assert.equal(output.geo.latest.summary.clicks, null, 'GEO importer does not measure clicks');
assert.equal(output.index.rows[0].checkedAt, '2026/10/17');
values.delete('vaIndexStatusV1');
values.set('vaDiscoverySnapshotsV1', '{broken');
assert.equal(buildDiscoveryShare(storage).seo.status, 'UNREADABLE');
values.set('vaDiscoverySnapshotsV1', JSON.stringify([seo]));
assert.equal(buildDiscoveryShare({ getItem() { throw new Error('storage denied'); } }).geo.status, 'UNREADABLE');

// Execute the actual generated dashboard, then click both share buttons.
const response = await entryWorker.fetch(new Request('https://dashboard.example/', {
  headers: { Authorization: 'Basic ' + btoa('admin:test-password') },
}), { DASHBOARD_PASSWORD: 'test-password' }, {});
assert.equal(response.status, 200);
const html = await response.text();
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const listeners = new Map();
const elements = new Map();
const element = id => {
  if (!elements.has(id)) elements.set(id, { value: '', textContent: id, innerHTML: '',
    querySelector: () => null, classList: { toggle() {}, remove() {} },
    addEventListener: (event, fn) => listeners.set(id + ':' + event, fn) });
  return elements.get(id);
};
let copied;
const sandbox = {
  URL, URLSearchParams, Date, Intl, console, localStorage: storage,
  document: { getElementById: element, querySelectorAll: () => [] },
  window: { location: { reload() {} } },
  navigator: { clipboard: { writeText: async value => { copied = value; } } },
  alert: message => { throw new Error(message); }, setTimeout() {},
  fetch: async url => {
    if (String(url).startsWith('/api/ai-readable-link')) return Response.json({ url: 'https://relay.example/s/v2/test#VA2;visits=3' });
    if (String(url).startsWith('/api/ai-share-link')) return Response.json({ url: 'https://export.example/' });
    if (String(url) === 'https://export.example/') return Response.json({ current: { visits: 3 }, windowKey: '24h' });
    return Response.json({ error: 'test: analytics loading not under test' }, { status: 503 });
  },
};
vm.runInNewContext(script, sandbox);
await listeners.get('aiShare:click')();
output = JSON.parse(copied);
assert.equal(output.current.visits, 3);
assert.equal(output.discovery.seo.latest.summary.impressions, 12);
assert.equal(output.discovery.geo.status, 'NOT_IMPORTED');
assert.equal(output.discovery.seo.latest.dataPeriod.start, '2026-10-01');
await listeners.get('aiReadable:click')();
assert.match(copied, /#VA2;visits=3;discovery=/);
const urlDiscovery = JSON.parse(decodeURIComponent(new URL(copied).hash.split(';discovery=')[1]));
assert.equal(urlDiscovery.seo.latest.summary.impressions, 12);
assert.equal(urlDiscovery.seo.latest.files, undefined);
assert.equal(urlDiscovery.automaticRetrieval, false);

// Exercise CSV rendering in the actual generated page, not a duplicate formatter.
const inbox = () => element('discovery').innerHTML;
const metric = label => inbox().split('>'+label+'</div><div class="value">')[1]?.split('</div>')[0];
const rerender = () => sandbox.renderDiscoveryInbox();
assert.equal(metric('GOOGLE AI IMP'), '未取込');
assert.equal(metric('SEO CLICKS'), '0', 'preserve an imported zero');
assert.equal(metric('AVG POSITION'), '未確認', 'an absent column is not zero');
values.delete('vaDiscoverySnapshotsV1');
rerender();
for (const label of ['SEO IMPRESSIONS','SEO CLICKS','SEO CTR','AVG POSITION']) {
  assert.equal(metric(label), '未取込', label+' needs a snapshot');
}
storage.setItem = (key, value) => values.set(key, value);
element('discoveryKind').value = 'seo';
element('discoveryFiles').files = [
  ['dates.csv','Date,Impressions\n2026-11-01,17\n2026-11-02,4'],
  ['pages.csv','Top pages,Clicks,Impressions,CTR,Position\nhttps://example.org/clock/,0,14,0%,7'],
  ['queries.csv','上位のクエリ,表示回数\nぜんまいの<音>,9']
].map(([name, csv]) => ({ name, text: async () => csv }));
await listeners.get('importDiscovery:click')();
assert.equal(metric('SEO IMPRESSIONS'), '21');
assert.equal(metric('SEO CLICKS'), '未確認');
assert.equal(metric('SEO CTR'), '未確認');
assert.match(inbox(), /DRILLDOWN \/ PAGE.*example\.org\/clock/);
assert.match(inbox(), /DRILLDOWN \/ QUERY.*ぜんまいの&lt;音&gt;/);
assert.ok(inbox().includes('別集計'), 'page and query tables must not imply a join');
assert.ok(inbox().includes('>0.0%</td>'), 'a measured zero CTR stays visible');
assert.ok(inbox().includes('ぜんまいの&lt;音&gt;</td><td class="num">9</td><td class="num">未確認</td>'));
assert.ok(!inbox().includes('CLICK 0'), 'history must not backfill a missing column');
const key = 'vaDiscoverySnapshotsV1';
const [imported] = JSON.parse(values.get(key));
const pageOnly = { ...imported, files: imported.files.slice(1,2), summary: { ...imported.summary, estimated: true } };
values.set(key, JSON.stringify([pageOnly]));
rerender();
assert.equal(metric('SEO IMPRESSIONS'), '未確認', 'page rows are not whole-site totals');
values.set(key, JSON.stringify([seo, imported]));
rerender();
assert.ok(inbox().includes('前回比は保留'), 'unverified scopes cannot be compared by import time');
assert.ok(!inbox().includes('75.0%'), '12 vs 21 impressions are different periods');
assert.deepEqual(JSON.parse(values.get(key)), [seo, imported], 'display may not rewrite stored snapshots');
values.set(key, '{invalid');
rerender();
assert.equal(metric('SEO IMPRESSIONS'), '未確認', 'unreadable storage is not an empty history');

values.set(key, JSON.stringify([null]));
rerender();
assert.equal(metric('SEO IMPRESSIONS'), '未確認', 'invalid records are not a valid import');
values.set(key, JSON.stringify([seo,{ ...seo, importedAt:'2026-11-11T00:00:00Z' }]));
rerender();
assert.ok(inbox().includes('前回比は保留'), 'same dates without filters still do not establish comparable scope');
assert.ok(!inbox().includes('0.0%'), 'no missing CTR or unverified previous comparison');

// Google's CSV can encode a missing position as 0. No displayed result
// with impressions has position 0; keep no-impression days out of the mean.
async function assertSharedPosition(expected){
  await listeners.get('aiShare:click')();
  assert.equal(JSON.parse(copied).discovery.seo.latest.summary.position, expected, 'AI COPY must agree with the displayed average position');
  await listeners.get('aiReadable:click')();
  const shared=JSON.parse(decodeURIComponent(new URL(copied).hash.split(';discovery=')[1]));
  assert.equal(shared.seo.latest.summary.position, expected, 'AI URL must agree with the displayed average position');
}
const positionFixture = (firstDayImpressions) => ({
  ...imported,
  files: [{
    dimension: "date", headers:["Date","Clicks","Impressions","CTR","Position"],
    rows:[{key:"2026-11-01",clicks:0,impressions:firstDayImpressions,ctr:0,position:0},
      {key:"2026-11-02",clicks:0,impressions:100,ctr:0,position:4}]
  }],
  summary:{...imported.summary,impressions:100+firstDayImpressions,clicks:0,ctr:0,position:400/(100+firstDayImpressions)}
});
values.set(key,JSON.stringify([positionFixture(100)]));
rerender();
assert.equal(metric('AVG POSITION'),'未確認', 'zero is not a valid position for a day with impressions');
await assertSharedPosition(null);
values.set(key,JSON.stringify([positionFixture(0)]));
rerender();
assert.equal(metric('AVG POSITION'),'4.0', 'zero-impression days do not make a valid mean unavailable');
await assertSharedPosition(4);

// A static HTTP 200 must never count as delivery verification at issuance.
const originalBaseFetch = baseWorker.fetch;
const originalFetch = globalThis.fetch;
try {
  baseWorker.fetch = async () => Response.json({ url: 'https://vintage-alarm-analytics.orima1995.workers.dev/api/ai-export?window=24h&expires=1999999999&sig=' + 'a'.repeat(64) });
  globalThis.fetch = async (url, options) => {
    assert.equal(options.redirect, 'manual');
    assert.match(String(url), /\/s\/v2\/24h\/auto\//);
    return new Response('<!doctype html>STATIC FALLBACK');
  };
  const rejected = await entryWorker.fetch(new Request('https://dashboard.example/api/ai-readable-link?range=24h'), {}, {});
  assert.equal(rejected.status, 502);
  assert.equal((await rejected.json()).url, undefined);
  globalThis.fetch = async () => new Response('# VINTAGE ALARM ANALYTICS\n', {
    headers: { 'X-Analytics-Export': 'vintage-alarm-ai-export-v1' },
  });
  const accepted = await entryWorker.fetch(new Request('https://dashboard.example/api/ai-readable-link?range=24h'), {}, {});
  assert.equal(accepted.status, 200);
  assert.equal((await accepted.json()).deliveryVerified, true);
  globalThis.fetch = async () => new Response(null, { status: 302, headers: { Location: 'https://example.com/' } });
  const redirected = await entryWorker.fetch(new Request('https://dashboard.example/api/ai-readable-link?range=24h'), {}, {});
  assert.equal(redirected.status, 502, 'redirect is not delivery verification');
} finally {
  baseWorker.fetch = originalBaseFetch;
  globalThis.fetch = originalFetch;
}
const unauthorized = await entryWorker.fetch(new Request('https://dashboard.example/api/ai-readable-link'), { DASHBOARD_PASSWORD: 'test-password' }, {});
assert.equal(unauthorized.status, 401, 'issuance still requires dashboard authentication');
console.log('Discovery sharing: actual AI COPY / AI URL handlers, missing/corrupt data, periods and false delivery: OK');
