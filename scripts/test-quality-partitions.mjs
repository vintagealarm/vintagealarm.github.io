import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const commands = (value) => value.split(' && ');

// Preserve the existing 21 checks and seven regressions while separating inputs.
const required = {
  'check:quality:public': [
    'check:links', 'check:seo', 'check:citations', 'check:source-traceability',
    'check:localization-sync', 'check:localization-coverage', 'check:localization-purity',
    'check:spec-evidence', 'check:public-copy-meta', 'check:images',
  ].map((name) => `npm run ${name}`),
  'check:quality:ops': [
    'check:decision-log', 'check:project-consistency', 'check:inference-guards',
    'check:replay-evals', 'check:replay-section-cost', 'check:slide-export',
    'check:owner-copy-provenance', 'check:social-inventory', 'check:instagram-insights',
    'check:analytics-routes', 'check:japanese-style',
  ].map((name) => `npm run ${name}`),
  'test:quality:public': [
    'node scripts/test-quality-gates.mjs', 'node scripts/test-publication-consistency.mjs',
  ],
  'test:quality:ops': [
    'test:japanese-style', 'test:owner-copy-provenance', 'test:inference-guards',
    'test:evidence-regressions', 'test:replay-evals',
  ].map((name) => `npm run ${name}`),
};

for (const [name, expected] of Object.entries(required)) {
  assert.equal(typeof scripts[name], 'string', `Missing separate entry point: ${name}`);
  assert.deepEqual(commands(scripts[name]), expected, `Unexpected gate membership or order: ${name}`);
}
for (const kind of ['check', 'test']) {
  const entry = `${kind}:quality`;
  const parts = [`${entry}:public`, `${entry}:ops`];
  const leaves = parts.flatMap((part) => commands(scripts[part]));
  assert.equal(new Set(leaves).size, leaves.length, `Duplicate gate in ${entry}`);
  const wrappers = parts.map((part) => `npm run ${part}`);
  if (kind === 'test') wrappers.unshift('node scripts/test-quality-partitions.mjs');
  assert.deepEqual(commands(scripts[entry]), wrappers, `CI must run both partitions: ${entry}`);
}
console.log('Quality partition tests: PASS — both CI wrappers preserve all 21 checks and seven regressions.');
