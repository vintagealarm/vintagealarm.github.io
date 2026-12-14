// Only the index is new. Each study keeps its original address under the watch.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { attr, content, document, origin } from './site-audit-lib.mjs';

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
const sound = JSON.parse(fs.readFileSync('src/data/how-they-ring-settings.json', 'utf8'));
const index = route => document(path.join('dist', route, 'index.html'));
const hasClass = (node, name) => attr(node, 'class')?.split(/\s+/).includes(name);
const isLink = node => node.tagName === 'a';
const within = (node, ancestor) => node.parentNode && (node.parentNode === ancestor || within(node.parentNode, ancestor));
const href = node => new URL(attr(node, 'href'), origin).href;
const editions = { ja: '/', en: '/en/', de: '/de/' };
const studies = [['cyma-time-o-vox/', 'chronometre/'], ['arsa-blind-alarm/', 'tactile-dials/']];

for (const [lang, base] of Object.entries(editions)) {
  const route = base + 'research/';
  const home = index(base);
  const contents = home.filter(n => isLink(n) && hasClass(n.parentNode, 'home-index'));
  const expected = ['history/', 'owners-notes/', ...(sound.productionPublished && sound.showOnTop ? ['how-they-ring/'] : []), 'sources/', 'research/'];
  assert.deepEqual(contents.map(href), expected.map(p => origin + base + p), lang + ': CONTENTS links');
  assert.deepEqual(home.filter(n => hasClass(n, 'home-index-no')).map(content), expected.map((_, i) => String(i + 1).padStart(2, '0')));
  assert.ok(home.some(n => isLink(n) && href(n) === origin + base + 'history/#milestones'), lang + ': milestones still accessible');
  const page = index(route);
  const cards = page.filter(n => n.tagName === 'article');
  assert.equal(cards.length, studies.length, route);
  const arsaTitle = { ja: '指で読む腕時計', en: 'Reading a Watch by Touch', de: 'Die Zeit mit den Fingerspitzen lesen' };
  assert.deepEqual(page.filter(n => n.tagName === 'h2').map(n => content(n).trim()),
    ['CYMA TIME-O-VOX CHRONOMÈTRE', arsaTitle[lang]], route + ': study titles');
  assert.equal(sitemap.split('<loc>' + origin + route + '</loc>').length, 2, route + ': sitemap');
  for (const [code, prefix] of Object.entries({ ...editions, 'x-default': '/' })) {
    const alts = page.filter(n => n.tagName === 'link' && attr(n, 'rel') === 'alternate' && attr(n, 'hreflang') === code);
    assert.deepEqual(alts.map(href), [origin + prefix + 'research/'], route + ': ' + code);
  }
  for (const [i, [watch, child]] of studies.entries()) {
    const card = cards[i];
    const links = page.filter(n => isLink(n) && within(n, card));
    assert.deepEqual(links.map(href), [origin + base + watch + child], route + ': one direct study link per card');
    const [entry] = links;
    assert.ok(page.some(n => n.tagName === 'h2' && within(n, entry)), route + ': linked title');
    assert.ok(page.some(n => hasClass(n, 'dek') && within(n, entry)), route + ': linked description');
    assert.ok(page.some(n => n.tagName === 'input' && attr(n, 'type') === 'checkbox' && within(n, card) && !within(n, entry)), route + ': separate photo zoom');
    const url = origin + base + watch + child;
    assert.ok(index(base + watch).some(n => isLink(n) && href(n) === url), 'Missing WATCH link to ' + url);
    const canonical = index(base + watch + child).filter(n => n.tagName === 'link' && attr(n, 'rel') === 'canonical');
    assert.deepEqual(canonical.map(href), [url]);
    assert.ok(!fs.existsSync(path.join('dist', route, watch, 'index.html')), 'Duplicate study under ' + route + watch);
  }
}
console.log('RESEARCH index: three editions, original WATCH links and canonical URLs verified.');
