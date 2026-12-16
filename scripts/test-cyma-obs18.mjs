import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../src/data/cyma-chronometre-research.json', import.meta.url)));
const obs = data.observed;
const gold = obs.specimens.filter(x => /YG|GOLD|14K|18K/i.test(x.case));
const steel = obs.specimens.filter(x => /SS|STEEL/i.test(x.case));
test('keeps the table count sourced from observed rows and appends the specimen to the gold group', () => {
  assert.equal(obs.specimens.length, 18);
  assert.equal(gold.length, 8);
  assert.equal(steel.length, 10);
  assert.equal(gold.at(-1).id, 'OBS-18');
  assert.equal(obs.specimens.indexOf(gold.at(-1)) + 1, obs.specimens.indexOf(steel[0]));
});
test('publishes only the approved masked row and no link/serial/image/private note', () => {
  const row = obs.specimens.find(x => x.id === 'OBS-18');
  assert.deepEqual(row, {
    id: 'OBS-18', sellerRef: '—', era: '不明', case: '18YG', dial: '6時インデックスなし',
    chronometre: '—', adjustment: '5姿勢調整刻印なし', movementBand: '1桁', caseCode: '8 6525', source: 'eBay'
  });
});
test('requires a real release date and carries localized neutral history copy', () => {
  const entry = obs.revisions?.find(x => x.id === 'OBS-18');
  assert.ok(entry, 'The published observation needs a dated history entry');
  assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Date(entry.date).toISOString().slice(0, 10), entry.date);
  assert.equal(entry.note.ja, '18KYG個体を追加し、第4分類追加　観測例は18件。');
  assert.equal(entry.note.en, 'Added an 18K yellow-gold example and a fourth category. The total is now 18.');
  assert.equal(entry.note.de, 'Ein Exemplar in 18 Karat Gelbgold und eine vierte Kategorie ergänzt. Damit sind 18 Exemplare dokumentiert.');
  for (const locale of ['ja','en','de']) {
    assert.doesNotMatch(entry.note[locale], /OBS-18/, locale);
    assert.doesNotMatch(entry.note[locale], /\d{12}|\bno\.?\s*\d\b|未認定|uncertified|unzertifiziert/i);
  }
});

test('appends localized OBS-18 evidence without conflating absent and UNADJUSTED markings', () => {
  const cards = data.mismatch.cards;
  assert.equal(cards.length, 4);
  assert.equal(cards[1].title, '表記なし、5姿勢・温度調整刻印');
  assert.equal(cards.at(-1).label, 'PLAIN');
  assert.equal(cards.at(-1).title, '表記なし、刻印なし');
  assert.equal(cards.at(-1).body, '文字盤にChronomètre表記がなく、ムーブメントに「ADJUSTED TO FIVE POSITION(S) AND TEMPERATURE」の刻印もない。');
  assert.doesNotMatch(cards.at(-1).body, /UNADJUSTED|未認定|調整されていない|\d{12}|\bno\.?\s*\d\b/i);
  const locales = readFileSync(new URL('../src/data/cyma-chronometre-localized.ts', import.meta.url), 'utf8');
  assert.equal([...locales.matchAll(/label: 'PLAIN'/g)].length, 2);
  assert.ok(locales.includes("The dial has no “Chronomètre” inscription, and the movement has no “ADJUSTED TO FIVE POSITION(S) AND TEMPERATURE” engraving."));
  assert.ok(locales.includes("Weder steht „Chronomètre“ auf dem Zifferblatt noch trägt das Werk die Gravur „ADJUSTED TO FIVE POSITION(S) AND TEMPERATURE“."));
});
