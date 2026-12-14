import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import { readWatchPublicationState } from './watch-publication.mjs';

const base = 'https://vintagealarm.github.io/';
const dist = process.env.VA_PHOTO_BUILD_DIR || 'dist';
const allow = JSON.parse(readFileSync('src/data/owner-photo-allowlist.json', 'utf8'));
const sitemap = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const usageInfo = new URL('image-use.txt', base).href;
const published = readWatchPublicationState().filter(x => x.published);
const read = (rel) => readFileSync(path.join(dist, rel), 'utf8');
const index = new Map([...sitemap.matchAll(/<url>(.*?)<\/url>/gs)].map((m) => [
  m[1].match(/<loc>(.*?)<\/loc>/s)?.[1],
  [...m[1].matchAll(/<image:image><image:loc>(.*?)<\/image:loc><\/image:image>/gs)].map(x => x[1]),
]));
const checked = new Set();
let refs = 0;
assert.ok(sitemap.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'), 'Image sitemap namespace is missing');
for (const [slug, list] of Object.entries(allow)) {
  assert.deepEqual([...new Set(list)], list, `${slug}: duplicate eligible image`);
  assert.ok(list.every(p => /^\/images\/(?!.*(?:\.\.\/|duo.tone|\/mechanism\/|owners-note))[^?#]+\.jpe?g$/i.test(p)), `${slug}: non-specimen or unreviewed image in the allowlist`);
}
for (const { slug } of published) {
  for (const locale of ['', 'en/', 'de/']) {
    const rel = `${locale}${slug}/`;
    const page = new URL(rel, base).href;
    if (!index.has(page)) continue;
    checked.add(page);
    const html = parse(read(rel+'index.html'));
    const images = new Set();
    const graphs = [];
    function walk(node) {
      const attrs = Object.fromEntries((node.attrs ?? []).map(x => [x.name, x.value]));
      if (node.tagName === 'img' && attrs.src) images.add(new URL(attrs.src, base).href);
      if (node.tagName === 'script' && attrs.type === 'application/ld+json') {
        const value = JSON.parse(node.childNodes.map(x => x.value ?? '').join(''));
        graphs.push(...(value['@graph'] ?? [value]));
      }
      for (const child of node.childNodes ?? []) walk(child);
    }
    walk(html);
    const expected = (allow[slug] ?? []).map(p => new URL(p, base).href).filter(u => images.has(u));
    if (allow[slug]) assert.ok(expected.length > 0, `${rel}: no approved photograph appears on this page`);
    const photos = graphs.find(x => x.url === page && ['CreativeWork','Article'].includes(x['@type']))?.image;
    const objects = Array.isArray(photos) ? photos.filter(x => x && typeof x === 'object') : [];
    assert.deepEqual(objects.map(x => x.contentUrl), expected, `${rel}: approved JSON-LD images must match the photos already on the page`);
    assert.deepEqual(index.get(page), expected, `${rel}: sitemap image registration differs`);
    for (const x of objects) {
      const u = new URL(x.contentUrl);
      assert.equal(u.origin, new URL(base).origin, 'Image must be served by VA');
      assert.ok(existsSync(path.join(dist, decodeURIComponent(u.pathname).slice(1))), 'Image bytes missing from dist');
      assert.equal(x['@type'], 'ImageObject');
      assert.equal(x.creditText, 'VINTAGE ALARM');
      assert.equal(x.usageInfo, usageInfo);
      assert.equal(Object.hasOwn(x, 'license'), false, 'Do not add a broad image licence');
    }
    refs += expected.length;
  }
}
for (const [page, photos] of index) if (!checked.has(page)) assert.equal(photos.length, 0, 'Non-WATCH page has permission-bearing images');
assert.ok(!read('preview/watch/arsa-blind-alarm/index.html').includes(usageInfo),'Preview must not advertise image reuse');
const terms = read('image-use.txt');
assert.match(terms,/VINTAGE ALARM/);
assert.match(terms,/model training/);
assert.ok(read('llms.txt').includes(usageInfo));
console.log(`Owner photograph checks passed: ${checked.size} WATCH URLs, ${refs} image placements.`);
