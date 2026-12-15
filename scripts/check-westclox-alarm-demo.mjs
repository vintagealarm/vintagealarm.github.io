import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const expected = new Map([
  ['westclox-watchlarm/index.html', '1回押す'],
  ['en/westclox-watchlarm/index.html', 'Press once'],
  ['de/westclox-watchlarm/index.html', 'Einmal drücken'],
]);
const attr = (node, key) => node?.attrs?.find(a => a.name === key)?.value;
function* walk(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
}
const plain = node => Array.from(walk(node), x => x.value ?? '').join('').trim();
const found = new Set();

for (const file of fs.readdirSync('dist', { recursive:true }).map(String).filter(x => x.endsWith('.html'))) {
  const html = fs.readFileSync(path.join('dist', file), 'utf8');
  if (!html.includes('id="w5-try"')) {
    assert(!expected.has(file), `${file}: Westclox setting demo missing`);
    continue;
  }
  assert(expected.has(file), `${file}: demo appears outside the three approved routes`);
  const demos = [...walk(parse(html))].filter(x => attr(x,'id') === 'w5-try');
  assert.equal(demos.length, 1, file);
  const [demo] = demos;
  const detail = demo.parentNode.parentNode;
  assert.equal(detail.tagName,'details');
  assert.equal(attr(detail,'open'),undefined, `${file}: existing disclosure starts open`);
  const siblings = demo.parentNode.childNodes.filter(x => x.tagName);
  assert.equal(siblings[siblings.indexOf(demo)-1]?.tagName,'p');
  assert.equal(siblings[siblings.indexOf(demo)+1]?.tagName,'p');
  const marker = [...walk(detail.childNodes.find(x => x.tagName === 'summary'))]
    .find(x => attr(x,'class')?.split(' ').includes('number'));
  assert.equal(plain(marker), '03');
  const byId = id => [...walk(demo)].find(x => attr(x,'id') === id);
  for (const id of ['pin','push','reset']) assert.equal(byId(id)?.tagName,'button');
  assert.equal(plain(byId('push')),expected.get(file));
  assert.equal(attr(byId('w5-hour-hand'),'transform'),'rotate(304 118 120)');
  assert.equal(attr(byId('w5-minute-hand'),'transform'),'rotate(48 118 120)');
  assert.equal(byId('watchlarm-faceted-lugs').childNodes.filter(x => x.tagName === 'g').length,4);
  found.add(file);
}
assert.equal(found.size, expected.size);
console.log('Westclox alarm demo: only the three localized watch routes, chapter 03 placement and controls PASS');
