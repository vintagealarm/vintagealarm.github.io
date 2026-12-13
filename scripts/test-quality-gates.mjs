import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

// Copy HTML, link immutable assets. Never mutate the real build or source.
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'va-quality-'));
function copy(dir, target) {
  fs.mkdirSync(target, { recursive: true });
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const src = path.join(dir, entry.name), dst = path.join(target, entry.name);
    if (entry.isDirectory()) copy(src, dst);
    else if (entry.name.endsWith('.html')) fs.copyFileSync(src, dst);
    else fs.symlinkSync(src, dst);
  }
}
function run(script, success, reason) {
  const result = spawnSync(process.execPath, [`scripts/${script}.mjs`, fixture], { encoding: 'utf8' });
  assert.equal(result.status, success ? 0 : 1, result.stdout + result.stderr);
  if (reason) assert.ok(result.stderr.includes(reason), result.stderr);
}
try {
  copy(path.resolve('dist'), fixture);
  const home = path.join(fixture, 'index.html'), original = fs.readFileSync(home, 'utf8');
  run('check-internal-links', true); run('check-seo', true); run('check-localized-visible-text', true);
  for (const [markup, message] of [
    ['<a href="/does-not-exist/">test</a>', 'missing file/page'],
    ['<a href="/history/#does-not-exist">test</a>', 'missing fragment'],
    ['<img src="/images/does-not-exist.png">', 'missing file/page'],
    ['<img srcset="/images/does-not-exist.png 1x, /images/also-missing.png 2x">', 'missing file/page']
  ]) {
    fs.writeFileSync(home, original.replace('</body>', markup + '</body>'));
    run('check-internal-links', false, message);
  }
  fs.writeFileSync(home, original.replace('rel="canonical" href="https://vintagealarm.github.io/"', 'rel="canonical" href="https://orima1995-create.github.io/orima1995-creator.github.io/"'));
  run('check-seo', false, 'canonical must be');
  fs.writeFileSync(home, original.replace(/<meta name="description"[^>]*>/, ''));
  run('check-seo', false, 'description');
  const homeEnTag = '<link rel="alternate" hreflang="en" href="https://vintagealarm.github.io/en/">';
  for (const relativePath of ['index.html', path.join('en', 'index.html'), path.join('de', 'index.html')]) {
    const localHome = path.join(fixture, relativePath);
    const clean = fs.readFileSync(path.join('dist', relativePath), 'utf8');
    assert.ok(clean.includes(homeEnTag), relativePath);
    for (const bad of [
      clean.replace(homeEnTag, ''),
      clean.replace(homeEnTag, homeEnTag.repeat(2)),
      clean.replace(homeEnTag, homeEnTag.replace('https://vintagealarm.github.io', '')),
      clean.replace(homeEnTag, '').replace('</body>', homeEnTag + '</body>')
    ]) {
      fs.writeFileSync(localHome, bad);
      run('check-seo', false, 'home hreflang en must');
    }
    fs.writeFileSync(localHome, clean);
  }
  fs.writeFileSync(home, original.replace('</body>', '<a href="mailto:test@example.com">mail</a><a href="tel:123">phone</a><a href="https://example.com/missing#fragment">external</a></body>'));
  run('check-internal-links', true);
  fs.writeFileSync(home, original);
  const localizedProbe = path.join(fixture, 'en', 'how-they-ring', 'index.html');
  const localizedOriginal = fs.readFileSync(localizedProbe, 'utf8');
  fs.writeFileSync(localizedProbe, localizedOriginal.replace('</body>', '<p>未翻訳（テスト）</p></body>'));
  run('check-localized-visible-text', false, 'Japanese leakage');
  fs.writeFileSync(localizedProbe, localizedOriginal);
  run('check-localized-visible-text', true);
  run('check-internal-links', true); run('check-seo', true); run('check-localized-visible-text', true);
  console.log('Quality gate regression tests: PASS — URL, fragment, asset, srcset, canonical, description, reciprocal home hreflang, localized-language leakage, exclusions and restored output');
} finally {
  fs.rmSync(fixture, { recursive: true, force: true });
}
