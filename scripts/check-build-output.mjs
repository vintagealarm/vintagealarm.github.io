import './check-owner-photo-attribution.mjs';
import './check-research-index.mjs';
import { checkTopB2 } from './top-b2.mjs';
import { recordingIdFor } from '../src/lib/recording-links.mjs';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { readWatchPublicationState } from './watch-publication.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');
const watches = readWatchPublicationState();
const failures = [];
// Reverse the CMS order: the public ID must follow the recording, never its position.
const reversedPierceRecordings = [
  { uuid: '7ee4f3e8-7035-4031-8477-c69db0c974a7', publicId: 'pierce-signal', audio: 'duofon-silent.m4a' },
  { uuid: '17b16950-6826-473f-8ba0-e5e891fb1bbd', publicId: 'pierce-wecker', audio: 'duofon-waker.m4a' },
];
// The user-supplied Basis OWNER'S NOTE PNGs are byte-for-byte preserved.
for (const [lang, route, expectedSha] of [
  ['ja', 'basis-alarm/index.html', '83af7468829b34f2b965b558eede6a6b01342038069fdeb3fdf42fbabe5c69be'],
  ['en', 'en/basis-alarm/index.html', 'f075b424a32bbf4d79e32c6dbca29330e3fa17081f7c83a91ec6e92bd66c0277'],
  ['de', 'de/basis-alarm/index.html', '4167ce8b82398a8a35088c842de143f331f4c67af94161bcb74077da124f7aad']
]) {
  const assetPath = `images/basis-alarm/owners-note-${lang}-20261009.png`;
  const image = path.join(dist, assetPath);
  if (!fs.existsSync(image)) {
    failures.push(`Basis ${lang}: OWNER'S NOTE PNG missing from build output`);
  } else {
    const hash = createHash('sha256').update(fs.readFileSync(image)).digest('hex');
    if (hash !== expectedSha) failures.push(`Basis ${lang}: OWNER'S NOTE PNG bytes differ from uploaded original`);
  }
  const html = path.join(dist, route);
  if (!fs.existsSync(html) || !fs.readFileSync(html, 'utf8').includes(`/${assetPath}`)) {
    failures.push(`Basis ${lang}: OWNER'S NOTE page does not reference correct language PNG`);
  }
}
// Citizen OWNER'S NOTE replacement: verify the three user-uploaded original PNGs byte-for-byte.
for (const [lang, route, expectedSha] of [
  ['ja', 'citizen-alarm/index.html', 'bf3dcacb73c1daeec3bbe03dc54e11d839463d7d72bb1a1576f9f476b325a444'],
  ['en', 'en/citizen-alarm/index.html', '95f28ea000801f97aa36a36a15d2ac8850aaa2afe99e49603d1abf7aa3eee22a'],
  ['de', 'de/citizen-alarm/index.html', 'a6bd0511ff37df71109881c52c5c3333f2654a1d038d7707d0987a95f87c2853']
]) {
  const assetPath = `images/citizen-alarm/owners-note-${lang}-20261010.png`;
  const file = path.join(dist, assetPath);
  if (!fs.existsSync(file)) {
    failures.push(`Citizen ${lang}: original PNG missing from build output`);
  } else {
    const sha = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (sha !== expectedSha) failures.push(`Citizen ${lang}: PNG differs from user-uploaded original`);
  }
  const html = path.join(dist, route);
  if (!fs.existsSync(html) || !fs.readFileSync(html, 'utf8').includes(`/${assetPath}`)) {
    failures.push(`Citizen ${lang}: page does not reference the correct PNG`);
  }
}
// Westclox Watchlarm OWNER'S NOTE: verify exact staged PNG output bytes and language-specific routes.
// JA and DE sources were pixel-hash verified against the user uploads before staging; EN is byte-identical.
for (const [lang, route, expectedSha] of [
  ['ja', 'westclox-watchlarm/index.html', '1823351c4d10273ddbf7504bcf95a6ef3d0dc0995ffd72bb9c1835b69e952b74'],
  ['en', 'en/westclox-watchlarm/index.html', '736afa7fc265c30d988288a79a7149e7ec9136ec5526fce6ad8284b8ec097d26'],
  ['de', 'de/westclox-watchlarm/index.html', '27cc3d48ca2794e9982ccc3ac472c119c5077ec219ee0155f134eebefcb419b3']
]) {
  const assetPath = `images/westclox-watchlarm/owners-note-${lang}-20261011.png`;
  const file = path.join(dist, assetPath);
  if (!fs.existsSync(file)) {
    failures.push(`Westclox ${lang}: OWNER'S NOTE PNG missing from built site`);
  } else {
    const sha = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (sha !== expectedSha) failures.push(`Westclox ${lang}: OWNER'S NOTE asset differs from verified PNG`);
  }
  const html = path.join(dist, route);
  if (!fs.existsSync(html) || !fs.readFileSync(html, 'utf8').includes(`/${assetPath}`)) {
    failures.push(`Westclox ${lang}: OWNER'S NOTE page does not reference correct language PNG`);
  }
}
// CYMA Time-O-Vox OWNER'S NOTE: verify all three user-uploaded originals byte-for-byte
// and their language-specific built page references.
for (const [lang, route, expectedSha] of [
  ['ja', 'cyma-time-o-vox/index.html', '82a834b9ed7446eb55e42b011304c35bc3e6aa67a2a1f13b302d6a5d429bc5ad'],
  ['en', 'en/cyma-time-o-vox/index.html', 'f39a9cf449238262080a5583f300105b6acbcec775a34bf8363189b1318ca513'],
  ['de', 'de/cyma-time-o-vox/index.html', '3535e500dadfcb9013928baca404150c4ebb9873662672a0597933d3cd2c3ab3']
]) {
  const assetPath = `images/cyma-time-o-vox/owners-note-${lang}-20261011.png`;
  const filePath = path.join(dist, assetPath);
  if (!fs.existsSync(filePath)) {
    failures.push(`CYMA ${lang}: OWNER'S NOTE PNG missing from build output`);
  } else {
    const actualSha = createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
    if (actualSha !== expectedSha) failures.push(`CYMA ${lang}: OWNER'S NOTE PNG differs from verified asset`);
  }
  const htmlPath = path.join(dist, route);
  if (!fs.existsSync(htmlPath) || !fs.readFileSync(htmlPath, 'utf8').includes(`/${assetPath}`)) {
    failures.push(`CYMA ${lang}: OWNER'S NOTE page does not reference correct language PNG`);
  }
}
// Wittnauer 10WA OWNER'S NOTE: verify all three user-uploaded originals byte-for-byte
// and their language-specific built page references.
for (const [lang, route, expectedSha] of [
  ['ja', 'wittnauer-10wa/index.html', '9d156ecc68d247f5deb2b68ee1ee26fb083433db33c86d6e21be00eb72c0a526'],
  ['en', 'en/wittnauer-10wa/index.html', '0d7e08e5dacdd21d6ba5c506982f00253dac0010fa350c2238282d5673cf60c6'],
  ['de', 'de/wittnauer-10wa/index.html', '0bd9e1a442c4f9e69a4b65a7aa6ae1aa4c4a495e0182dedd7e39df09294e5720']
]) {
  const assetPath = `images/wittnauer-10wa/owners-note-${lang}-20261014.png`;
  const filePath = path.join(dist, assetPath);
  if (!fs.existsSync(filePath)) {
    failures.push(`Wittnauer ${lang}: OWNER'S NOTE PNG missing from build output`);
  } else {
    const actualSha = createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
    if (actualSha !== expectedSha) failures.push(`Wittnauer ${lang}: OWNER'S NOTE PNG differs from uploaded original`);
  }
  const htmlPath = path.join(dist, route);
  if (!fs.existsSync(htmlPath) || !fs.readFileSync(htmlPath, 'utf8').includes(`/${assetPath}`)) {
    failures.push(`Wittnauer ${lang}: OWNER'S NOTE page does not reference correct language PNG`);
  }
}
// ARSA Blind Alarm OWNER'S NOTE: preserve all three uploaded PNGs byte-for-byte.
// While the normal WATCH routes remain unpublished, verify all three localized previews;
// once published, verify each generated route instead.
const arsaPublished = watches.find((watch) => watch.slug === 'arsa-blind-alarm')?.published ?? false;
for (const [lang, route, expectedSha, sourcePath] of [
  ['ja', 'arsa-blind-alarm/index.html', '897458909bf1ac603b3f6823f6d1b22b47ead2523e289a26fe0be7fbef7b06c9', 'src/content/watches/arsa-blind-alarm.md'],
  ['en', 'en/arsa-blind-alarm/index.html', '4d39a4217227a3fc3722f6b4d8066a71624f060bba4fe57e8075299b6a855a39', 'src/layouts/EnglishWatchEntry.astro'],
  ['de', 'de/arsa-blind-alarm/index.html', '3815acd36e9dcbbc2fd8d3db2b55679218dab11ee29198a8225ebe26a4b39b67', 'src/layouts/GermanWatchEntry.astro']
]) {
  const assetPath = `images/arsa-blind-alarm/owners-note-${lang}-20261019.png`;
  const builtAsset = path.join(dist, assetPath);
  if (!fs.existsSync(builtAsset)) {
    failures.push(`ARSA ${lang}: OWNER'S NOTE PNG missing from build output`);
  } else {
    const actualSha = createHash('sha256').update(fs.readFileSync(builtAsset)).digest('hex');
    if (actualSha !== expectedSha) failures.push(`ARSA ${lang}: OWNER'S NOTE PNG differs from uploaded original`);
  }
  const source = fs.readFileSync(path.join(root, sourcePath), 'utf8');
  if (!source.includes(`/${assetPath}`)) failures.push(`ARSA ${lang}: source does not reference correct language PNG`);
  const renderedRoute = arsaPublished
    ? route
    : lang === 'ja'
      ? 'preview/watch/arsa-blind-alarm/index.html'
      : `preview/watch/arsa-blind-alarm/${lang}/index.html`;
  const htmlPath = path.join(dist, renderedRoute);
  if (!fs.existsSync(htmlPath) || !fs.readFileSync(htmlPath, 'utf8').includes(`/${assetPath}`)) {
    failures.push(`ARSA ${lang}: OWNER'S NOTE page does not reference correct language PNG`);
  }
  if (!arsaPublished && fs.existsSync(htmlPath) && !fs.readFileSync(htmlPath, 'utf8').includes('noindex,nofollow,noarchive')) {
    failures.push(`ARSA ${lang}: localized preview lost search-engine exclusion`);
  }
}
const mustExist = [
  'index.html',
  'x/index.html',
  'history/index.html',
  'history/smartwatch/index.html',
  'owners-notes/index.html',
  'robots.txt',
  'sitemap.xml',
  'googled3a96ed4c5eb9287.html'
];

for (const rel of mustExist) {
  if (!fs.existsSync(path.join(dist, rel))) failures.push(`missing file: dist/${rel}`);
}

for (const watch of watches) {
  const route = path.join(dist, watch.slug, 'index.html');
  if (watch.published && !fs.existsSync(route)) failures.push(`${watch.slug}: published route missing`);
  if (!watch.published && fs.existsSync(route)) failures.push(`${watch.slug}: unpublished route was generated`);
  const previewRoute = path.join(dist, 'preview/watch', watch.slug, 'index.html');
  if (watch.slug === 'arsa-blind-alarm' && !fs.existsSync(previewRoute)) failures.push('ARSA owner preview missing');
  if (watch.slug !== 'arsa-blind-alarm' && !watch.published && fs.existsSync(previewRoute)) failures.push(`${watch.slug}: unrequested unpublished preview was generated`);
  if (watch.slug === 'arsa-blind-alarm' && fs.existsSync(previewRoute)) {
    const previewHtml = fs.readFileSync(previewRoute, 'utf8');
    if (!previewHtml.includes('noindex,nofollow,noarchive')) failures.push('ARSA preview lost search-engine exclusion');
    if (!previewHtml.includes('④ アラームON/OFF')) failures.push('ARSA preview lost corrected guide');
    if (!previewHtml.includes('/images/arsa-blind-alarm/owners-note-ja-20261019.png')) failures.push('ARSA preview does not reference the Japanese OWNER\'S NOTE PNG');
    if (!previewHtml.includes('/preview/watch/arsa-blind-alarm/en/')) failures.push('ARSA preview lost EN language switch');
    if (!previewHtml.includes('/preview/watch/arsa-blind-alarm/de/')) failures.push('ARSA preview lost DE language switch');
  }
}

const homeHtml = fs.existsSync(path.join(dist, 'index.html'))
  ? fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  : '';
const arrivalProbeUrl = 'https://vintage-alarm-analytics.orima1995.workers.dev/api/arrival-probe';
const xHtml = fs.existsSync(path.join(dist, 'x/index.html'))
  ? fs.readFileSync(path.join(dist, 'x/index.html'), 'utf8')
  : '';
const ownersHtml = fs.existsSync(path.join(dist, 'owners-notes/index.html'))
  ? fs.readFileSync(path.join(dist, 'owners-notes/index.html'), 'utf8')
  : '';
const historyHtml = fs.existsSync(path.join(dist, 'history/index.html'))
  ? fs.readFileSync(path.join(dist, 'history/index.html'), 'utf8')
  : '';
const englishHomeHtml = fs.existsSync(path.join(dist, 'en/index.html'))
  ? fs.readFileSync(path.join(dist, 'en/index.html'), 'utf8')
  : '';
const germanHomeHtml = fs.existsSync(path.join(dist, 'de/index.html'))
  ? fs.readFileSync(path.join(dist, 'de/index.html'), 'utf8')
  : '';
const englishOwnersHtml = fs.existsSync(path.join(dist, 'en/owners-notes/index.html'))
  ? fs.readFileSync(path.join(dist, 'en/owners-notes/index.html'), 'utf8')
  : '';
const germanOwnersHtml = fs.existsSync(path.join(dist, 'de/owners-notes/index.html'))
  ? fs.readFileSync(path.join(dist, 'de/owners-notes/index.html'), 'utf8')
  : '';
const englishHowTheyRingHtml = fs.existsSync(path.join(dist, 'en/how-they-ring/index.html'))
  ? fs.readFileSync(path.join(dist, 'en/how-they-ring/index.html'), 'utf8')
  : '';
const germanHowTheyRingHtml = fs.existsSync(path.join(dist, 'de/how-they-ring/index.html'))
  ? fs.readFileSync(path.join(dist, 'de/how-they-ring/index.html'), 'utf8')
  : '';
const sitemap = fs.existsSync(path.join(dist, 'sitemap.xml'))
  ? fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8')
  : '';
// The ARSA appendix follows the WATCH release in all three languages, not independent RESEARCH.
const appendixWatchPaths = { ja: 'arsa-blind-alarm/', en: 'en/arsa-blind-alarm/', de: 'de/arsa-blind-alarm/' };
const appendixOrigin = 'https://vintagealarm.github.io/';
const appendixIndex = fs.readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
const appendixMechanisms = { ja: 'Ferguson,シャイン,Bradley,セイコーウオッチ', en: 'Ferguson,Shine,Bradley,Seiko Watch', de: 'Ferguson,Shine,Bradley,Seiko Watch' };
for (const [lang, watchRoute] of Object.entries(appendixWatchPaths)) {
  const appendixRoute = watchRoute + 'tactile-dials/';
  const appendixUrl = appendixOrigin + appendixRoute;
  const appendixFile = path.join(dist, appendixRoute, 'index.html');
  const hasAppendix = fs.existsSync(appendixFile);
  if (arsaPublished !== hasAppendix ||
      arsaPublished !== sitemap.includes('<loc>' + appendixUrl + '</loc>') ||
      arsaPublished !== appendixIndex.includes(appendixUrl)) {
    failures.push('ARSA appendix ' + lang + ': output, sitemap or llms.txt out of sync with WATCH');
  }
  if (!arsaPublished || !hasAppendix) continue;
  const appendix = fs.readFileSync(appendixFile, 'utf8');
  const parent = fs.readFileSync(path.join(dist, watchRoute, 'index.html'), 'utf8');
  const chapter = parent.match(/<summary\b[^>]*>\s*<span class="number"[^>]*>04<\/span>[\s\S]*?<\/details>/)?.[0] ?? '';
  const outgoing = '<a class="deep-link" href="' + (lang === 'ja' ? appendixUrl : '/' + appendixRoute) + '" target="_blank" rel="noopener"';
  if (!chapter.includes(outgoing) || parent.split(outgoing).length !== 2) {
    failures.push('ARSA appendix ' + lang + ': missing or duplicate WATCH chapter 04 link');
  }
  if (appendix.split('class="arsa-back" href="/' + watchRoute + '"').length !== 3 ||
      !appendix.includes('<html lang="' + lang + '">') ||
      !appendix.includes('href="' + appendixUrl + '" rel="canonical"') && !appendix.includes('rel="canonical" href="' + appendixUrl + '"')) {
    failures.push('ARSA appendix ' + lang + ': return links, language or canonical missing');
  }
  const refs = [...appendix.matchAll(/id="ta-ref(\d+)"/g)].map(match => match[1]);
  if (refs.join() !== '1,2,3,4,5,6,7,8,9,10,11,19,25,26,32,33,35' ||
      refs.some(id => !appendix.includes('href="#ta-ref' + id + '"'))) {
    failures.push('ARSA appendix ' + lang + ': missing source or citation');
  }
  const positions = [...appendix.matchAll(/data-spot="(\d+)"/g)].map(match => match[1]);
  const mechanisms = [...appendix.matchAll(/class="f-title">([^<]+)/g)].map(match => match[1].trim());
  if (positions.join() !== '12,3,6,9' || mechanisms.join() !== appendixMechanisms[lang]) {
    failures.push('ARSA appendix ' + lang + ': missing static position or mechanism');
  }
  if (/data-owner-id=|file:\/\/|\/review-media\/|data:image\/|ta-ref34\b/.test(appendix)) {
    failures.push('ARSA appendix ' + lang + ': private asset, editor marker or withdrawn source');
  }
}

const ownersDirectory = JSON.parse(fs.readFileSync(path.join(root, 'src/data/owners-directory.json'), 'utf8'));
const researchSettings = JSON.parse(fs.readFileSync(path.join(root, 'src/data/research-settings.json'), 'utf8'));
const howTheyRingRelease = JSON.parse(fs.readFileSync(path.join(root, 'src/data/how-they-ring-settings.json'), 'utf8'));
const historyOwnerSlugs = new Set(ownersDirectory.entries.map((entry) => entry.historyId));
const researchDir = path.join(root, 'src/data/watch-research');
const researchSlugs = new Set(
  fs.existsSync(researchDir)
    ? fs.readdirSync(researchDir)
        .filter((file) => file.endsWith('.json'))
        .map((file) => path.basename(file, '.json'))
    : []
);

for (const watch of watches) {
  const href = `${watch.slug}/`;
  const historyHref = `${watch.slug}/#owners-note`;
  const route = path.join(dist, watch.slug, 'index.html');
  if (watch.published) {
    if (!ownersHtml.includes(historyHref)) failures.push(`${watch.slug}: missing from OWNER'S NOTES`);
    if (historyOwnerSlugs.has(watch.slug) && !historyHtml.includes(historyHref)) failures.push(`${watch.slug}: missing from HISTORY owner rail`);
    if (!sitemap.includes(`https://vintagealarm.github.io/${href}`)) failures.push(`${watch.slug}: missing from sitemap`);
    const sitemapEntryPattern = new RegExp(
      `<url><loc>https://vintagealarm\\.github\\.io/${watch.slug}/</loc><lastmod>\\d{4}-\\d{2}-\\d{2}</lastmod>(?:<image:image><image:loc>[^<]+</image:loc></image:image>)*</url>`
    );
    if (!sitemapEntryPattern.test(sitemap)) failures.push(`${watch.slug}: sitemap lastmod missing or invalid`);

    if (fs.existsSync(route)) {
      const watchHtml = fs.readFileSync(route, 'utf8');
      if (!watchHtml.includes('"@type":"Article"')) failures.push(`${watch.slug}: Japanese WATCH lost Article JSON-LD`);
      if (!watchHtml.includes('"headline":')) failures.push(`${watch.slug}: Article headline missing`);
      if (!/"dateModified":"\d{4}-\d{2}-\d{2}"/.test(watchHtml)) failures.push(`${watch.slug}: Article dateModified missing or invalid`);
      if (!watchHtml.includes('"author":{"@type":"Organization","name":"VINTAGE ALARM"')) failures.push(`${watch.slug}: Article author missing or invalid`);
      if (!watchHtml.includes(arrivalProbeUrl)) failures.push(`${watch.slug}: early arrival probe marker missing`);

      const hasResearchRecord = watchHtml.includes('data-research-record');
      if (researchSlugs.has(watch.slug) && !hasResearchRecord) {
        failures.push(`${watch.slug}: registered research record missing from generated WATCH`);
      }
      if (!researchSlugs.has(watch.slug) && hasResearchRecord) {
        failures.push(`${watch.slug}: research record leaked without registered metadata`);
      }
    }
  } else {
    if (ownersHtml.includes(historyHref)) failures.push(`${watch.slug}: unpublished OWNER'S NOTE leaked into directory`);
    if (historyHtml.includes(historyHref)) failures.push(`${watch.slug}: unpublished OWNER'S NOTE leaked into HISTORY`);
    if (sitemap.includes(`https://vintagealarm.github.io/${href}`)) failures.push(`${watch.slug}: unpublished route leaked into sitemap`);
  }
}

const sharedLandingMarkers = [
  '通知が、まだ歯車だった頃。',
  'スマホも電池も使わず、決めた時刻を腕の上で知らせる。',
  'なぜ腕時計は鳴るようになった？',
  '実物を巻いて、鳴らして、確かめる。'
];
for (const [name, html] of [['TOP', homeHtml], ['X', xHtml]]) {
  for (const marker of sharedLandingMarkers) {
    if (!html.includes(marker)) failures.push(`${name}: shared landing marker missing: ${marker}`);
  }
}

if (!homeHtml.includes(arrivalProbeUrl)) {
  failures.push('TOP: early arrival probe marker missing');
}

for (const [name, html, lang, lead, howPath] of [
  ['EN TOP', englishHomeHtml, 'en', 'When notifications still ran on gears.', 'en/how-they-ring/'],
  ['DE TOP', germanHomeHtml, 'de', 'Als Benachrichtigungen noch mit Zahnrädern liefen.', 'de/how-they-ring/']
]) {
  if (!html.includes(`lang="${lang}"`)) failures.push(`${name}: html lang missing`);
  if (!html.includes(lead)) failures.push(`${name}: localized TOP lead missing`);
  if (howTheyRingRelease.productionPublished && !html.includes(howPath)) failures.push(`${name}: localized HOW THEY RING link missing`);
  const ownersPath = lang === 'en' ? 'en/owners-notes/' : 'de/owners-notes/';
  if (!html.includes(ownersPath)) failures.push(`${name}: localized OWNER'S NOTES link missing`);
  if (html.includes('owner-frame') || html.includes('localized-directory')) failures.push(`${name}: embedded OWNER'S NOTES image directory leaked onto TOP`);
}

for (const [name, html, lang, pathName] of [
  ["EN OWNER'S NOTES", englishOwnersHtml, 'en', 'en/owners-notes/'],
  ["DE OWNER'S NOTES", germanOwnersHtml, 'de', 'de/owners-notes/']
]) {
  if (!html.includes(`lang="${lang}"`)) failures.push(`${name}: html lang missing`);
  if (!html.includes("OWNER'S NOTES")) failures.push(`${name}: heading missing`);
  if (!html.includes('owner-frame')) failures.push(`${name}: owner image cards missing`);
  if (!sitemap.includes(`https://vintagealarm.github.io/${pathName}`)) failures.push(`${pathName}: missing from sitemap`);
}

for (const stale of ['鐘から現在まで。アラーム腕時計の歴史を読む', '所有個体を、実機・操作・音から読む']) {
  if (xHtml.includes(stale)) failures.push(`X: stale duplicated TOP copy remains: ${stale}`);
}
if (!xHtml.includes('noindex,follow')) failures.push('X: profile entry route lost noindex,follow');

const arsaWatchPublished = watches.find((watch) => watch.slug === 'arsa-blind-alarm')?.published ?? false;
for (const locale of ['en', 'de']) {
  const watchPrefix = `${locale}/arsa-blind-alarm/`;
  const researchPrefix = `${locale}/research/arsa-blind-alarm/`;
  if (!arsaWatchPublished && fs.existsSync(path.join(dist, watchPrefix, 'index.html'))) failures.push(`${watchPrefix}: unpublished ARSA WATCH route generated`);
  if (!arsaWatchPublished && sitemap.includes(`https://vintagealarm.github.io/${watchPrefix}`)) failures.push(`${watchPrefix}: unpublished ARSA WATCH URL leaked into sitemap`);
  if (fs.existsSync(path.join(dist, researchPrefix, 'index.html'))) failures.push(`${researchPrefix}: revoked ARSA RESEARCH route generated`);
  if (sitemap.includes(`https://vintagealarm.github.io/${researchPrefix}`)) failures.push(`${researchPrefix}: revoked ARSA RESEARCH URL leaked into sitemap`);
}
if (arsaWatchPublished) {
  const arsaDirectory = ownersDirectory.entries.find((entry) => entry.historyId === 'arsa-blind-alarm');
  for (const [name, html, route, thumbnail] of [
    ["JA OWNER'S NOTES", ownersHtml, 'arsa-blind-alarm/#owners-note', arsaDirectory?.ownersThumbnail ?? arsaDirectory?.image],
    ["EN OWNER'S NOTES", englishOwnersHtml, 'en/arsa-blind-alarm/', arsaDirectory?.ownersThumbnail ?? arsaDirectory?.image],
    ["DE OWNER'S NOTES", germanOwnersHtml, 'de/arsa-blind-alarm/', arsaDirectory?.ownersThumbnail ?? arsaDirectory?.image],
    ['JA HISTORY', historyHtml, 'arsa-blind-alarm/#owners-note', arsaDirectory?.historyThumbnail ?? arsaDirectory?.image]
  ]) {
    if (!html.includes(route)) failures.push(`${name}: published ARSA link missing`);
    if (!thumbnail || !html.includes(thumbnail)) failures.push(`${name}: published ARSA specimen thumbnail missing`);
    if (html.includes('/images/arsa-blind-alarm/draft-placeholder.svg')) failures.push(`${name}: ARSA draft placeholder remains after release`);
  }
}
const researchLocales = new Set(researchSettings.locales ?? []);
const researchEntries = Array.isArray(researchSettings.entries) ? researchSettings.entries : [];
const researchJaPublished = researchSettings.published && researchLocales.has('ja');

if (researchJaPublished) {
  if (!homeHtml.includes('history/#research')) failures.push('RESEARCH published but TOP link is missing');
  if (!xHtml.includes('history/#research')) failures.push('RESEARCH published but X entry link is missing');
  if (!historyHtml.includes('id="research"')) failures.push('RESEARCH published but HISTORY section is missing');
  for (const slug of researchEntries) {
    const researchPath = path.join(dist, 'research', slug, 'index.html');
    const researchUrl = `https://vintagealarm.github.io/research/${slug}/`;
    if (!fs.existsSync(researchPath)) {
      failures.push(`RESEARCH ${slug}: public route missing`);
      continue;
    }
    const researchHtml = fs.readFileSync(researchPath, 'utf8');
    for (const marker of ['RESEARCH', 'ARSA BLIND ALARM', 'ちなみに、麻酔針は出ない。', '/images/arsa-blind-alarm/owners-note-ja-20261019.png']) {
      if (!researchHtml.includes(marker)) failures.push(`RESEARCH ${slug}: copied source marker missing: ${marker}`);
    }
    if (!researchHtml.includes(researchUrl)) failures.push(`RESEARCH ${slug}: canonical URL missing`);
    if (!sitemap.includes(researchUrl)) failures.push(`RESEARCH ${slug}: sitemap entry missing`);
  }
} else {
  for (const [name, html] of [['TOP', homeHtml], ['X', xHtml], ['HISTORY', historyHtml], ["OWNER'S NOTES", ownersHtml]]) {
    if (html.includes('history/#research') || html.includes('id="research"')) {
      failures.push(`${name}: unpublished RESEARCH leaked into generated HTML`);
    }
  }
}

for (const [locale, topHtml, localizedHistoryHtml] of [
  ['en', englishHomeHtml, fs.existsSync(path.join(dist, 'en/history/index.html')) ? fs.readFileSync(path.join(dist, 'en/history/index.html'), 'utf8') : ''],
  ['de', germanHomeHtml, fs.existsSync(path.join(dist, 'de/history/index.html')) ? fs.readFileSync(path.join(dist, 'de/history/index.html'), 'utf8') : '']
]) {
  if (!researchLocales.has(locale) && (topHtml.includes('history/#research') || localizedHistoryHtml.includes('id="research"'))) {
    failures.push(`${locale}: untranslated RESEARCH entry leaked while locale is not published`);
  }
}

for (const [locale, topHtml, localizedHistoryHtml] of [
  ['en', englishHomeHtml, fs.existsSync(path.join(dist, 'en/history/index.html')) ? fs.readFileSync(path.join(dist, 'en/history/index.html'), 'utf8') : ''],
  ['de', germanHomeHtml, fs.existsSync(path.join(dist, 'de/history/index.html')) ? fs.readFileSync(path.join(dist, 'de/history/index.html'), 'utf8') : '']
]) {
  if (!(researchSettings.published && researchLocales.has(locale))) continue;
  if (!topHtml.includes(`${locale}/history/#research`)) failures.push(`${locale}: RESEARCH TOP link missing`);
  if (!localizedHistoryHtml.includes('id="research"')) failures.push(`${locale}: RESEARCH HISTORY section missing`);
  for (const slug of researchEntries) {
    const pathName = `${locale}/research/${slug}/`;
    const file = path.join(dist, pathName, 'index.html');
    if (!fs.existsSync(file)) { failures.push(`${pathName}: RESEARCH page missing`); continue; }
    const html = fs.readFileSync(file, 'utf8');
    const url = `https://vintagealarm.github.io/${pathName}`;
    for (const marker of ['RESEARCH', 'ARSA BLIND ALARM', 'specimen-gallery', 'id="deep"', locale === 'en' ? 'Alarm ON/OFF' : 'Wecker EIN/AUS']) {
      if (!html.includes(marker)) failures.push(`${pathName}: marker missing: ${marker}`);
    }
    if (!html.includes(url) || !sitemap.includes(url)) failures.push(`${pathName}: canonical / sitemap missing`);
    if (!html.includes('hreflang="ja"')) failures.push(`${pathName}: JA alternate missing`);
  }
}

if (historyHtml.includes('ja-phrase')) {
  failures.push('HISTORY: legacy nowrap phrase wrappers remain in generated HTML');
}
if (!ownersHtml.includes('c.1959–early 1960s')) {
  failures.push("OWNER'S NOTES: compact Westclox uncertain-era label is missing");
}
if (ownersHtml.includes('id="owners-1950年代末〜1960年代初頭"')) {
  failures.push("OWNER'S NOTES: long Westclox uncertain-era range leaked back into a section heading");
}

const cymaHtmlPath = path.join(dist, 'cyma-time-o-vox', 'index.html');
if (fs.existsSync(cymaHtmlPath)) {
  const cymaHtml = fs.readFileSync(cymaHtmlPath, 'utf8');
  const fortisIndex = cymaHtml.indexOf('Fortis Manager');
  const citationIndex = fortisIndex >= 0 ? cymaHtml.indexOf('href="#source-2"', fortisIndex) : -1;
  if (fortisIndex < 0 || citationIndex < 0 || citationIndex - fortisIndex > 900) {
    failures.push('Cyma: Beitl source 2 is not attached to the chronometer comparison paragraph');
  }

  const sourceIndex = cymaHtml.indexOf('id="source-1"');
  const researchIndex = cymaHtml.indexOf('data-research-record');
  const revisionIndex = cymaHtml.indexOf('data-revision-record');
  if (!(sourceIndex >= 0 && sourceIndex < researchIndex && researchIndex < revisionIndex)) {
    failures.push('Cyma: evidence order must remain SOURCES → RESEARCH NOTE → REVISION');
  }
  for (const marker of ['RESEARCH NOTE', '文献確認', 'n=1（掲載個体）', 'REVISION']) {
    if (!cymaHtml.includes(marker)) failures.push(`Cyma: research evidence marker missing: ${marker}`);
  }
}

const chronometreJaPath = path.join(dist, 'cyma-time-o-vox', 'chronometre', 'index.html');
const chronometreEnPath = path.join(dist, 'en', 'cyma-time-o-vox', 'chronometre', 'index.html');
const chronometreDePath = path.join(dist, 'de', 'cyma-time-o-vox', 'chronometre', 'index.html');
for (const [name, filePath, lang, markerText] of [
  ['JA CHRONOMETRE', chronometreJaPath, 'ja', 'Time-O-Vox Chronomètre'],
  ['EN CHRONOMETRE', chronometreEnPath, 'en', 'The markings do not line up'],
  ['DE CHRONOMETRE', chronometreDePath, 'de', 'Die Kennzeichnungen passen nicht in ein einziges Schema']
]) {
  if (!fs.existsSync(filePath)) {
    failures.push(`${name}: route missing`);
    continue;
  }
  const html = fs.readFileSync(filePath, 'utf8');
  if (!html.includes(`lang="${lang}"`)) failures.push(`${name}: html lang missing`);
  if (!html.includes(markerText)) failures.push(`${name}: localized research marker missing`);
}
for (const url of [
  'https://vintagealarm.github.io/cyma-time-o-vox/chronometre/',
  'https://vintagealarm.github.io/en/cyma-time-o-vox/chronometre/',
  'https://vintagealarm.github.io/de/cyma-time-o-vox/chronometre/'
]) {
  if (!sitemap.includes(url)) failures.push(`Chronometre sitemap entry missing: ${url}`);
}
if (fs.existsSync(chronometreJaPath)) {
  const html = fs.readFileSync(chronometreJaPath, 'utf8');
  for (const href of [
    'https://vintagealarm.github.io/en/cyma-time-o-vox/chronometre/',
    'https://vintagealarm.github.io/de/cyma-time-o-vox/chronometre/'
  ]) {
    if (!html.includes(href)) failures.push(`JA CHRONOMETRE: hreflang link missing: ${href}`);
  }
}


const cyma = watches.find((watch) => watch.slug === 'cyma-time-o-vox');
const cymaZoom = path.join(dist, 'cyma-time-o-vox', 'owners-note', 'index.html');
if (cyma?.published) {
  if (!fs.existsSync(cymaZoom)) failures.push('Cyma enlargement page missing while watch is published');
  else if (!fs.readFileSync(cymaZoom, 'utf8').includes('noindex,follow')) failures.push('Cyma enlargement page lost noindex,follow');
} else if (fs.existsSync(cymaZoom)) {
  failures.push('Cyma enlargement page was generated while Cyma is unpublished');
}

const pagesConfig = fs.readFileSync(path.join(root, '.pages.yml'), 'utf8');
for (const marker of [
  'name: published',
  '公開（OFFで下書き）',
  'label: HISTORY 本文・MILESTONES',
  'label: Watches',
  'name: howTheyRingRelease',
  'path: src/data/how-they-ring-settings.json',
  'label: 本番公開する',
  'name: showOnTop',
  'label: TOPに「HOW THEY RING」を表示',
  'name: howTheyRing',
  'path: src/content/how-they-ring',
  'name: ownerDirectory',
  'name: ownedGroup',
  'name: fallbackThumbnail'
]) {
  if (!pagesConfig.includes(marker)) failures.push(`Pages CMS marker missing: ${marker}`);
}


// HOW THEY RING production release gate + CMS entrance.
const soundProdPath = path.join(dist, 'how-they-ring', 'index.html');
const adminPath = path.join(dist, 'admin', 'index.html');
const soundProdHtml = fs.existsSync(soundProdPath) ? fs.readFileSync(soundProdPath, 'utf8') : '';
const adminHtml = fs.existsSync(adminPath) ? fs.readFileSync(adminPath, 'utf8') : '';
checkTopB2({home: homeHtml, english: englishHomeHtml, german: germanHomeHtml, sitemap,
  enabled: howTheyRingRelease.productionPublished && howTheyRingRelease.showOnTop}, failures);
if (fs.existsSync(path.join(dist, 'lab/top-b2/index.html'))) failures.push('B-2: lab variant should not ship');

const soundProdUrl = 'https://vintagealarm.github.io/how-they-ring/';

if (!fs.existsSync(adminPath)) failures.push('CMS admin entrance missing: dist/admin/index.html');
if (adminHtml && !adminHtml.includes('https://app.pagescms.org/')) failures.push('CMS admin entrance does not target hosted Pages CMS');
if (adminHtml && !adminHtml.includes('noindex,nofollow,noarchive')) failures.push('CMS admin entrance lost noindex');

if (howTheyRingRelease.productionPublished) {
  if (!fs.existsSync(soundProdPath)) failures.push('HOW THEY RING: production release ON but route is missing');
  if (!sitemap.includes(soundProdUrl)) failures.push('HOW THEY RING: production release ON but sitemap entry is missing');
  if (soundProdHtml.includes('noindex,nofollow,noarchive')) failures.push('HOW THEY RING: production release ON but page is still noindex');
  if (soundProdHtml.includes('非公開プレビュー')) failures.push('HOW THEY RING: production release ON but preview label leaked');
  if (!soundProdHtml.includes('HOW THEY RING')) failures.push('HOW THEY RING: production release ON but gallery content is missing');
  for (const [name, html, label, old, note] of [
    ['JA', soundProdHtml, 'SIGNAL / 振動のみ（静音）', 'SIGNAL / 音無し', '録音には機械の作動音が入ります。'],
    ['EN', englishHowTheyRingHtml, 'SIGNAL / Vibration only (quiet mode)', 'SIGNAL / NO SOUND', 'You can hear the mechanism in this recording.'],
    ['DE', germanHowTheyRingHtml, 'SIGNAL / Nur Vibration (Leisemodus)', 'SIGNAL / OHNE TON', 'In der Aufnahme ist die Mechanik zu hören.'],
  ]) {
    const pierce = html.split('data-watch-slug="pierce-duofon"')[1]?.split('</article>')[0] ?? '';
    if (!pierce.includes(label) || pierce.includes(note) || pierce.includes('signal-note') || pierce.includes(old) ||
        !pierce.includes('/audio/alarms/duofon-silent.m4a') || !pierce.includes('/audio/alarms/duofon-waker.m4a')) {
      failures.push(`HOW THEY RING ${name}: Pierce SIGNAL wording or source drift`);
    }
  }
  for (const { uuid, publicId } of reversedPierceRecordings) {
    if (recordingIdFor('pierce-duofon', uuid) !== publicId) {
      failures.push(`HOW THEY RING: Pierce recording UUID misroutes ${publicId}`);
    }
  }
  const recordingTargets = ['cyma-time-o-vox', 'pierce-wecker', 'pierce-signal', 'wittnauer-10wa',
    'citizen-alarm', 'basis-alarm', 'westclox-watchlarm', 'arsa-blind-alarm'];
  for (const [langPrefix, html] of [['/', soundProdHtml], ['/en/', englishHowTheyRingHtml], ['/de/', germanHowTheyRingHtml]]) {
    for (const { publicId, audio } of reversedPierceRecordings) {
      const target = html.split(`id="listen-${publicId}"`)[1]?.split('</div>')[0] ?? '';
      const mode = publicId === 'pierce-wecker' ? 'WECKER' : 'SIGNAL';
      const actualMode = target.match(/<p(?:\s[^>]*)?>\s*(WECKER|SIGNAL)\s*\//)?.[1];
      const actualAudio = target.match(/<audio\b[^>]*\ssrc="([^"]+)"/)?.[1];
      if (actualMode !== mode || actualAudio !== `/audio/alarms/${audio}`) {
        failures.push(`HOW THEY RING ${langPrefix}: Pierce share target ${publicId} does not match its mode and recording`);
      }
    }
    for (const id of recordingTargets) {
      if ((html.match(new RegExp(`\\bid="listen-${id}"`, 'g')) || []).length !== 1 ||
          !html.includes(`data-recording-target="${id}"`) ||
          !html.includes(`href="${langPrefix}how-they-ring/#listen-${id}"`)) {
        failures.push(`HOW THEY RING ${langPrefix}: missing unique share target for ${id}`);
      }
    }
  }
  for (const stale of ['鳴らし方で見る、', '音と鳴らし方で時計を見る']) {
    if (soundProdHtml.includes(stale)) failures.push(`HOW THEY RING: stale hero copy remains: ${stale}`);
  }
  if (!/<a[^>]+href=\"\/how-they-ring\/?\"[^>]*>\s*音で見る\s*<\/a>/.test(soundProdHtml)) failures.push('HOW THEY RING: shared Japanese menu label must be 音で見る');
  for (const stale of ['棒状の音バネを叩く', 'Strikes a rod-shaped sound spring', 'Schlägt eine stabförmige Tonfeder an', 'ピン／レバー伝達型', 'Pin / lever transmission type', 'Stift-/Hebelübertragung']) {
    if (soundProdHtml.includes(stale) || englishHowTheyRingHtml.includes(stale) || germanHowTheyRingHtml.includes(stale)) failures.push(`HOW THEY RING: stale mechanism wording remains: ${stale}`);
  }
  for (const [name, html, marker] of [
    ['JA HOW THEY RING', soundProdHtml, '量産型J89は、ハンマーがピンを打撃し、その振動を底部のベルへ伝えて鳴らす。'],
    ['EN HOW THEY RING', englishHowTheyRingHtml, 'In the production J89, the hammer strikes a pin, transmitting the impact to the bell built into the bottom.'],
    ['DE HOW THEY RING', germanHowTheyRingHtml, 'Beim Serien-J89 schlägt der Hammer auf einen Stift; der Stoß wird auf die im Boden eingebaute Glocke übertragen.']
  ]) {
    if (!html.includes(marker)) failures.push(`${name}: corrected J89 pin-transmission wording missing`);
  }
  for (const marker of ['音で見る、', 'アラーム腕時計。', '輪状の音バネを叩く', 'category-tap', 'TAP', '機構図の根拠・資料を見る', 'Cal.980は、ムーブメントに固定された音バネをハンマーが打撃する。', 'Cal.1241は、ハンマーがベル（Glocke）を打撃する。', 'VINTAGE ALARMでの整理です。', 'section-menu', 'href=\"/\"']) {
    if (!soundProdHtml.includes(marker)) failures.push(`HOW THEY RING: current production marker missing: ${marker}`);
  }
  for (const [name, html, lang, marker, action] of [
    ['EN HOW THEY RING', englishHowTheyRingHtml, 'en', 'Alarm wristwatches,', 'Strikes a ring-shaped sound spring'],
    ['DE HOW THEY RING', germanHowTheyRingHtml, 'de', 'Wecker-Armbanduhren,', 'Schlägt eine ringförmige Tonfeder an']
  ]) {
    if (!html.includes(`lang="${lang}"`)) failures.push(`${name}: html lang missing`);
    if (!html.includes(marker)) failures.push(`${name}: localized hero missing`);
    if (!html.includes(action)) failures.push(`${name}: localized mechanism copy missing`);
    if (!html.includes('GONG') || !html.includes('CASEBACK')) failures.push(`${name}: ringing categories missing`);
  }
  for (const pathName of ['en/how-they-ring/', 'de/how-they-ring/']) {
    if (!sitemap.includes(`https://vintagealarm.github.io/${pathName}`)) failures.push(`${pathName}: missing from sitemap`);
  }
} else {
  if (sitemap.includes(soundProdUrl)) failures.push('HOW THEY RING: production release OFF but sitemap entry leaked');
  if (soundProdHtml.includes('data-specimen')) failures.push('HOW THEY RING: production release OFF but gallery content leaked');
}

const shouldShowSoundOnTop = howTheyRingRelease.productionPublished && howTheyRingRelease.showOnTop;
for (const [name, html] of [['TOP', homeHtml], ['X', xHtml]]) {
  const hasTopLink = html.split('class="shell home-index"')[1]?.includes('href="/how-they-ring/"');
  if (shouldShowSoundOnTop && !hasTopLink) {
    failures.push(`${name}: HOW THEY RING is enabled for TOP but the HOW THEY RING link is missing`);
  }
  if (!shouldShowSoundOnTop && hasTopLink) {
    failures.push(`${name}: hidden HOW THEY RING TOP link leaked into generated HTML`);
  }
}

const soundGalleryDir = path.join(root, 'src/content/how-they-ring');
const soundGallerySlugs = [
  'arsa-blind-alarm', 'basis-alarm', 'citizen-alarm', 'cyma-time-o-vox',
  'pierce-duofon', 'westclox-watchlarm', 'wittnauer-10wa'
];
const soundGalleryFiles = fs.readdirSync(soundGalleryDir).filter((file) => file.endsWith('.md')).sort();
if (JSON.stringify(soundGalleryFiles) !== JSON.stringify(soundGallerySlugs.map((slug) => `${slug}.md`))) {
  failures.push(`Independent sound gallery CMS entries differ from the seven configured sound-gallery watches: ${soundGalleryFiles.join(', ')}`);
}
for (const slug of soundGallerySlugs) {
  const entryPath = path.join(soundGalleryDir, `${slug}.md`);
  if (fs.existsSync(entryPath) && !new RegExp(`^watchSlug: ${slug}\\r?$`, 'm').test(fs.readFileSync(entryPath, 'utf8'))) {
    failures.push(`Sound gallery CMS entry is linked to the wrong watch: ${slug}`);
  }
}

for (const watch of watches.filter((item) => item.published)) {
  const deRoute = path.join(dist, 'de', watch.slug, 'index.html');
  if (!fs.existsSync(deRoute)) continue;
  const deHtml = fs.readFileSync(deRoute, 'utf8');
  if (deHtml.includes("NÄCHSTE OWNER'S NOTE · EN")) failures.push(`${watch.slug}: German related nav still labels next note as EN`);
  const relatedMatch = deHtml.match(/class="german-related-next"[^>]+href="([^"]+)"/);
  if (relatedMatch && !relatedMatch[1].startsWith('/de/')) failures.push(`${watch.slug}: German related nav escapes to non-DE route: ${relatedMatch[1]}`);
}

for (const file of fs.readdirSync(dist, { recursive: true }).filter((file) => String(file).endsWith('.html'))) {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  if (/data:image\/.*base64/.test(html)) failures.push(`${file}: embedded base64 image remains`);
}
for (const file of fs.readdirSync(dist, { recursive: true }).filter((file) => String(file).endsWith('.css'))) {
  const css = fs.readFileSync(path.join(dist, file), 'utf8');
  if (/word-break\s*:\s*break-all/i.test(css)) failures.push(`${file}: word-break: break-all remains`);
  if (/\.ja-phrase\b/.test(css)) failures.push(`${file}: legacy ja-phrase nowrap CSS remains`);
}

if (failures.length) {
  console.error('Build output validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Build output publication check: PASS — ${watches.filter((watch) => watch.published).length} published, ${watches.filter((watch) => !watch.published).length} unpublished.`);
