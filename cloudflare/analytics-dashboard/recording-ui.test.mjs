import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import entry from './entry-worker.js';
const password = crypto.randomUUID();
const response=await entry.fetch(new Request('https://dashboard.test/',{
  headers:{Authorization:'Basic '+btoa('admin:'+password)}
}),{DASHBOARD_PASSWORD:password});
const html=await response.text();
const data=(n=1)=>({status:'measured',range:'30d',total:n,windowStart:'2026-09-10T00:00:00Z',windowEnd:'2026-10-10T00:00:00Z',
  rows:[{id:'pierce-signal',top:0,room:n,locales:{ja:n,en:0,de:0},plays:n}]});
function harness(fetch) {
  const mount={innerHTML:'',textContent:''};
  const start=html.indexOf('function recordingPlaysBlock('), end=html.indexOf('function analyticsQuery()',start);
  assert.ok(start>0 && end>start,'missing dedicated recording section');
  const ctx={n:String,esc:String,fetch,URLSearchParams,AbortController,document:{getElementById:()=>mount}};
  vm.runInNewContext(html.slice(start,end),ctx);
  return {mount,render:ctx.recordingPlaysBlock,load:ctx.loadRecordingPlays};
}
test('private section names both surfaces and renders locale detail, not a plausible zero for unmeasured/failure',()=>{
  const {render}=harness();
  for(const status of ['disabled','unmeasured'])assert.match(render({status}),/未計測/);
  assert.match(render({status:'unavailable'}),/取得できません/);
  assert.match(render({...data(),status:'partial'}),/未計測/);
  const body=render(data());
  for(const word of ['TOP','試聴室','Pierce Duofon','SIGNAL','日本語','英語','ドイツ語','0.4','JST'])assert.ok(body.includes(word),word);
  assert.ok(render(data(0)).includes('0回'));
  assert.doesNotMatch(body,/undefined|NaN/);
});
test('a slow previous answer cannot overwrite a new period',async()=>{
  const resolvers=[];
  const {mount,load}=harness(url=>new Promise(resolve=>resolvers.push(resolve)));
  const first=load('range=24h'),next=load('range=30d');
  resolvers[1](Response.json(data(3)));await next;
  assert.match(mount.innerHTML,/3回/);
  resolvers[0](Response.json({...data(7),range:'24h'}));await first;
  assert.doesNotMatch(mount.innerHTML,/7回/);
});

test('recording UI and authenticated Analytics both supersede the old SNS dashboard', async () => {
  const uiVersion = html.match(/const DASHBOARD_UI_VERSION\s*=\s*"([^"]+)";/)?.[1];
  assert.ok(uiVersion, 'dashboard HTML must declare the UI version');
  assert.notEqual(uiVersion, '2026-12-14-sns-fold-v1', 'old tabs need a version change to reload');
  assert.ok(uiVersion >= '2026-12-15');
  const headers = { Authorization: 'Basic ' + btoa('admin:' + password) };
  const result = await entry.fetch(new Request('https://dashboard.test/api/analytics?range=24h', { headers }), {
    DASHBOARD_PASSWORD: password, CF_API_TOKEN: 'fixture', CF_ACCOUNT_ID: 'fixture',
    ANALYTICS_FETCH: async (_url, options) => {
      const query = JSON.parse(options.body).query;
      const account = query.includes('VintageAlarmTrend')
        ? { totals: [], acquisition: [], navigation: [] }
        : Object.fromEntries(['total', 'pages', 'channels', 'referers', 'flowSummary', 'flows', 'entries', 'countries', 'devices'].map(k => [k, []]));
      return Response.json({ data: { viewer: { accounts: [account] } } });
    },
  });
  assert.equal(result.status, 200);
  assert.equal((await result.json()).dashboardUiVersion, uiVersion);
});
