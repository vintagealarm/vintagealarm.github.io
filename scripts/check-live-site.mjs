import { checkCymaChronometreFooter } from './check-cyma-chronometre-footer.mjs';
import { checkTopB2 } from './top-b2.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { readWatchPublicationState } from './watch-publication.mjs';

const root = process.env.LIVE_SITE_ROOT;
if (!root) throw new Error('LIVE_SITE_ROOT is required');
const site = root.endsWith('/') ? root : `${root}/`;
const watches = readWatchPublicationState();
const ownersDirectory = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/owners-directory.json'), 'utf8'));
const researchSettings = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/research-settings.json'), 'utf8'));
const howTheyRingSettings = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/how-they-ring-settings.json'), 'utf8'));
const chronometreResearch = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/cyma-chronometre-research.json'), 'utf8'));
const historyOwnerSlugs = new Set(ownersDirectory.entries.map((entry) => entry.historyId));
const arrivalProbeUrl = 'https://vintage-alarm-analytics.orima1995.workers.dev/api/arrival-probe';

const get = async (path) => {
  try {
    const response = await fetch(new URL(path, site), { redirect: 'follow', cache: 'no-store' });
    return { ok: response.ok, status: response.status, text: await response.text() };
  } catch {
    return { ok: false, status: 0, text: '' };
  }
};

const head = async (assetPath) => {
  try {
    const response = await fetch(new URL(assetPath.replace(/^\//, ''), site), {
      method: 'HEAD',
      redirect: 'follow',
      cache: 'no-store'
    });
    return { ok: response.ok, status: response.status };
  } catch {
    return { ok: false, status: 0 };
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let lastFailures = [];

for (let attempt = 1; attempt <= 12; attempt += 1) {
  const failures = [];
  const [home, englishHome, germanHome, englishOwners, germanOwners, history, englishHistory, germanHistory, owners, sitemap] = await Promise.all([
    get(''), get('en/'), get('de/'), get('en/owners-notes/'), get('de/owners-notes/'), get('history/'), get('en/history/'), get('de/history/'), get('owners-notes/'), get('sitemap.xml')
  ]);
  for (const [name, result] of [
    ['home', home],
    ['en', englishHome],
    ['de', germanHome],
    ['en/owners-notes', englishOwners],
    ['de/owners-notes', germanOwners],
    ['history', history],
    ['en/history', englishHistory],
    ['de/history', germanHistory],
    ['owners-notes', owners],
    ['sitemap', sitemap]
  ]) {
    if (!result.ok) failures.push(`${name}: HTTP ${result.status}`);
  }

  checkTopB2({home: home.text, english: englishHome.text, german: germanHome.text, sitemap: sitemap.text,
    enabled: howTheyRingSettings.productionPublished && howTheyRingSettings.showOnTop}, failures);

  if (home.ok && !home.text.includes('owners-notes/')) failures.push('home: OWNER\'S NOTES link missing');
  if (home.ok && !home.text.includes(arrivalProbeUrl)) failures.push('home: early arrival probe marker missing');
  if (howTheyRingSettings.productionPublished) {
    const [howTheyRing, englishHowTheyRing, germanHowTheyRing] = await Promise.all([
      get('how-they-ring/'), get('en/how-they-ring/'), get('de/how-they-ring/')
    ]);
    if (!howTheyRing.ok) failures.push(`how-they-ring: published page HTTP ${howTheyRing.status}`);
    if (!englishHowTheyRing.ok) failures.push(`en/how-they-ring: published page HTTP ${englishHowTheyRing.status}`);
    if (!germanHowTheyRing.ok) failures.push(`de/how-they-ring: published page HTTP ${germanHowTheyRing.status}`);
    if (howTheyRingSettings.showOnTop && home.ok && !home.text.includes('how-they-ring/')) failures.push('home: published HOW THEY RING link missing');
    if (howTheyRing.ok && !howTheyRing.text.includes('HOW THEY RING')) failures.push('how-they-ring: expected heading missing');
    if (howTheyRing.ok) {
      if (!/<a[^>]+href=\"\/how-they-ring\/?\"[^>]*>\s*音で見る\s*<\/a>/.test(howTheyRing.text)) failures.push('how-they-ring: shared Japanese menu label must be 音で見る');
      for (const marker of ['音で見る、', 'アラーム腕時計。', '輪状の音バネを叩く', 'category-tap', 'TAP', '機構図の根拠・資料を見る', 'Cal. 980は、ムーブメントに固定された音バネをハンマーが打撃する。', 'Cal. 1241は、ハンマーがベル（Glocke）を打撃する。', 'VINTAGE ALARMでの整理です。', 'section-menu']) {
        if (!howTheyRing.text.includes(marker)) failures.push(`how-they-ring: current live marker missing: ${marker}`);
      }
      for (const stale of ['鳴らし方で見る、', '音と鳴らし方で時計を見る', '棒状の音バネを叩く', 'ピン／レバー伝達型']) {
        if (howTheyRing.text.includes(stale)) failures.push(`how-they-ring: stale live copy remains: ${stale}`);
      }
    }

    if (englishHowTheyRing.ok) {
      for (const marker of ['lang="en"', 'Alarm wristwatches,', 'Strikes a ring-shaped sound spring', 'Multiple recordings can be played at the same time']) {
        if (!englishHowTheyRing.text.includes(marker)) failures.push(`en/how-they-ring: localized marker missing: ${marker}`);
      }
    }
    if (germanHowTheyRing.ok) {
      for (const marker of ['lang="de"', 'Wecker-Armbanduhren,', 'Schlägt eine ringförmige Tonfeder an', 'Mehrere Aufnahmen können gleichzeitig abgespielt werden']) {
        if (!germanHowTheyRing.text.includes(marker)) failures.push(`de/how-they-ring: localized marker missing: ${marker}`);
      }
    }
    if (englishHome.ok && !englishHome.text.includes('When notifications still ran on gears.')) failures.push('en: localized TOP lead missing');
    if (germanHome.ok && !germanHome.text.includes('Als Benachrichtigungen noch mit Zahnrädern liefen.')) failures.push('de: localized TOP lead missing');
    if (englishHome.ok && !englishHome.text.includes('en/how-they-ring/')) failures.push('en: HOW THEY RING link missing');
    if (germanHome.ok && !germanHome.text.includes('de/how-they-ring/')) failures.push('de: HOW THEY RING link missing');
    if (englishHome.ok && !englishHome.text.includes('en/owners-notes/')) failures.push("en: OWNER'S NOTES link missing");
    if (germanHome.ok && !germanHome.text.includes('de/owners-notes/')) failures.push("de: OWNER'S NOTES link missing");
    if (englishHome.ok && (englishHome.text.includes('owner-frame') || englishHome.text.includes('localized-directory'))) failures.push("en: embedded OWNER'S NOTES image directory leaked onto TOP");
    if (germanHome.ok && (germanHome.text.includes('owner-frame') || germanHome.text.includes('localized-directory'))) failures.push("de: embedded OWNER'S NOTES image directory leaked onto TOP");
    if (englishOwners.ok && !englishOwners.text.includes('owner-frame')) failures.push('en/owners-notes: owner image cards missing');
    if (germanOwners.ok && !germanOwners.text.includes('owner-frame')) failures.push('de/owners-notes: owner image cards missing');
  } else if (home.ok && home.text.includes('href="/how-they-ring/"')) {
    failures.push('home: unpublished HOW THEY RING link leaked');
  }
  if (history.ok && !history.text.includes('id="milestones"')) failures.push('history: milestones missing');
  if (englishHistory.ok && !englishHistory.text.includes('lang="en"')) failures.push('en/history: html lang missing');
  if (germanHistory.ok && !germanHistory.text.includes('lang="de"')) failures.push('de/history: html lang missing');
  if (englishHistory.ok && !englishHistory.text.includes('References &amp; Sources') && !englishHistory.text.includes('References & Sources')) failures.push('en/history: localized sources label missing');
  if (germanHistory.ok && !germanHistory.text.includes('Literatur &amp; Quellen') && !germanHistory.text.includes('Literatur & Quellen')) failures.push('de/history: localized sources label missing');

  if (sitemap.ok) {
    for (const path of ['history/', 'en/history/', 'de/history/', 'en/owners-notes/', 'de/owners-notes/', ...(howTheyRingSettings.productionPublished ? ['how-they-ring/', 'en/how-they-ring/', 'de/how-they-ring/'] : [])]) {
      const expected = `https://vintagealarm.github.io/${path}`;
      if (!sitemap.text.includes(expected)) failures.push(`${path}: missing from sitemap`);
    }
  }

  const arsaWatchPublished = watches.find((watch) => watch.slug === 'arsa-blind-alarm')?.published ?? false;
  if (!arsaWatchPublished) {
    const preview = await get('preview/watch/arsa-blind-alarm/');
    if (!preview.ok) failures.push(`ARSA owner preview unavailable: HTTP ${preview.status}`);
    if (preview.ok && !preview.text.includes('noindex,nofollow,noarchive')) failures.push('ARSA owner preview lost noindex');
    if (preview.ok && !preview.text.includes('④ アラームON/OFF')) failures.push('ARSA owner preview lost corrected guide');
    if (preview.ok && !preview.text.includes('/preview/watch/arsa-blind-alarm/en/')) failures.push('ARSA owner preview lost EN switch');
    if (preview.ok && !preview.text.includes('/preview/watch/arsa-blind-alarm/de/')) failures.push('ARSA owner preview lost DE switch');
    if (sitemap.ok && sitemap.text.includes('https://vintagealarm.github.io/preview/watch/arsa-blind-alarm/')) failures.push('ARSA preview leaked into live sitemap');
    for (const locale of ['en', 'de']) {
      const localizedPreview = await get(`preview/watch/arsa-blind-alarm/${locale}/`);
      if (!localizedPreview.ok) failures.push(`ARSA ${locale} owner preview unavailable: HTTP ${localizedPreview.status}`);
      if (localizedPreview.ok && !localizedPreview.text.includes('noindex,nofollow,noarchive')) failures.push(`ARSA ${locale} owner preview lost noindex`);
      if (localizedPreview.ok && !localizedPreview.text.includes(`/images/arsa-blind-alarm/owners-note-${locale}-20261214.png`)) failures.push(`ARSA ${locale} owner preview lost localized image`);
      const rel = `${locale}/arsa-blind-alarm/`;
      const page = await get(rel);
      if (page.ok) failures.push(`${rel}: unpublished ARSA WATCH publicly accessible`);
      if (sitemap.ok && sitemap.text.includes(`https://vintagealarm.github.io/${rel}`)) failures.push(`${rel}: unpublished ARSA WATCH leaked into live sitemap`);
    }
  } else {
    for (const [locale, rel, image] of [
      ['ja', 'arsa-blind-alarm/', 'owners-note-ja-20261214.png'],
      ['en', 'en/arsa-blind-alarm/', 'owners-note-en-20261214.png'],
      ['de', 'de/arsa-blind-alarm/', 'owners-note-de-20261214.png']
    ]) {
      const page = await get(rel);
      if (!page.ok) failures.push(`${rel}: published ARSA WATCH HTTP ${page.status}`);
      if (page.ok && !page.text.includes(`lang="${locale}"`)) failures.push(`${rel}: published ARSA WATCH language missing`);
      if (page.ok && !page.text.includes(`/images/arsa-blind-alarm/${image}`)) failures.push(`${rel}: localized ARSA OWNER'S NOTE image missing`);
      if (page.ok && page.text.includes('noindex,nofollow,noarchive')) failures.push(`${rel}: published ARSA WATCH retained preview robots policy`);
      if (sitemap.ok && !sitemap.text.includes(`https://vintagealarm.github.io/${rel}`)) failures.push(`${rel}: published ARSA WATCH missing from sitemap`);
    }
    const arsaDirectory = ownersDirectory.entries.find((entry) => entry.historyId === 'arsa-blind-alarm');
    for (const [name, page, thumbnail] of [["JA OWNER'S NOTES", owners, arsaDirectory?.ownersThumbnail ?? arsaDirectory?.image], ["EN OWNER'S NOTES", englishOwners, arsaDirectory?.ownersThumbnail ?? arsaDirectory?.image], ["DE OWNER'S NOTES", germanOwners, arsaDirectory?.ownersThumbnail ?? arsaDirectory?.image], ['JA HISTORY', history, arsaDirectory?.historyThumbnail ?? arsaDirectory?.image]]) {
      if (page.ok && (!thumbnail || !page.text.includes(thumbnail))) failures.push(`${name}: published ARSA specimen thumbnail missing`);
      if (page.ok && page.text.includes('/images/arsa-blind-alarm/draft-placeholder.svg')) failures.push(`${name}: ARSA draft placeholder remains after release`);
    }
  }
  for (const locale of ['en', 'de']) {
    const rel = `${locale}/research/arsa-blind-alarm/`;
    const page = await get(rel);
    if (page.ok) failures.push(`${rel}: revoked ARSA RESEARCH publicly accessible`);
    if (sitemap.ok && sitemap.text.includes(`https://vintagealarm.github.io/${rel}`)) failures.push(`${rel}: revoked ARSA RESEARCH leaked into live sitemap`);
  }
  const researchLocales = new Set(researchSettings.locales ?? []);
  const researchEntries = Array.isArray(researchSettings.entries) ? researchSettings.entries : [];
  const researchJaPublished = researchSettings.published && researchLocales.has('ja');
  if (researchJaPublished) {
    if (home.ok && !home.text.includes('history/#research')) failures.push('home: published RESEARCH link missing');
    if (history.ok && !history.text.includes('id="research"')) failures.push('history: published RESEARCH section missing');
    for (const slug of researchEntries) {
      const research = await get(`research/${slug}/`);
      const researchUrl = `https://vintagealarm.github.io/research/${slug}/`;
      if (!research.ok) {
        failures.push(`research/${slug}: HTTP ${research.status}`);
        continue;
      }
      for (const marker of ['RESEARCH', 'ARSA BLIND ALARM', 'ちなみに、麻酔針は出ない。', '/images/arsa-blind-alarm/owners-note-ja-20261214.png']) {
        if (!research.text.includes(marker)) failures.push(`research/${slug}: copied source marker missing: ${marker}`);
      }
      if (!research.text.includes(researchUrl)) failures.push(`research/${slug}: canonical URL missing`);
      if (sitemap.ok && !sitemap.text.includes(researchUrl)) failures.push(`research/${slug}: missing from sitemap`);
    }
  } else {
    if (home.ok && home.text.includes('history/#research')) failures.push('home: unpublished RESEARCH link leaked');
    if (history.ok && (history.text.includes('history/#research') || history.text.includes('id="research"'))) failures.push('history: unpublished RESEARCH leaked');
    if (owners.ok && owners.text.includes('history/#research')) failures.push('owners-notes: unpublished RESEARCH menu link leaked');
  }
  if (!researchLocales.has('en')) {
    if (englishHome.ok && englishHome.text.includes('history/#research')) failures.push('en: untranslated RESEARCH link leaked');
    if (englishHistory.ok && englishHistory.text.includes('id="research"')) failures.push('en/history: untranslated RESEARCH section leaked');
  }
  if (!researchLocales.has('de')) {
    if (germanHome.ok && germanHome.text.includes('history/#research')) failures.push('de: untranslated RESEARCH link leaked');
    if (germanHistory.ok && germanHistory.text.includes('id="research"')) failures.push('de/history: untranslated RESEARCH section leaked');
  }

  for (const [locale, top, localizedHistory] of [['en', englishHome, englishHistory], ['de', germanHome, germanHistory]]) {
    if (!(researchSettings.published && researchLocales.has(locale))) continue;
    if (top.ok && !top.text.includes(`${locale}/history/#research`)) failures.push(`${locale}: RESEARCH TOP link missing`);
    if (localizedHistory.ok && !localizedHistory.text.includes('id="research"')) failures.push(`${locale}: RESEARCH HISTORY section missing`);
    for (const slug of researchEntries) {
      const pathName = `${locale}/research/${slug}/`;
      const res = await get(pathName);
      if (!res.ok) { failures.push(`${pathName}: HTTP ${res.status}`); continue; }
      for (const marker of ['RESEARCH', 'ARSA BLIND ALARM', 'specimen-gallery', 'id="deep"', locale === 'en' ? 'Alarm ON/OFF' : 'Wecker EIN/AUS']) {
        if (!res.text.includes(marker)) failures.push(`${pathName}: marker missing: ${marker}`);
      }
      const url = `https://vintagealarm.github.io/${pathName}`;
      if (!res.text.includes(url)) failures.push(`${pathName}: canonical missing`);
      if (sitemap.ok && !sitemap.text.includes(url)) failures.push(`${pathName}: sitemap missing`);
    }
  }
  if (history.ok && history.text.includes('WITTNAUER ALARM')) failures.push('history: unpublished Wittnauer leaked into OWNER\'S NOTE rail');
  if (owners.ok && !owners.text.includes('c.1959–early 1960s')) failures.push('owners-notes: compact Westclox uncertain-era label missing');
  if (owners.ok && owners.text.includes('id="owners-1950年代末〜1960年代初頭"')) failures.push('owners-notes: long uncertain Westclox era leaked into section heading');

  for (const entry of ownersDirectory.entries) {
    for (const key of ['ownersThumbnail', 'historyThumbnail', 'fallbackThumbnail']) {
      const assetPath = entry[key];
      if (!assetPath) {
        failures.push(`${entry.historyId}: ${key} missing from owner directory`);
        continue;
      }
      const result = await head(assetPath);
      if (!result.ok) failures.push(`${entry.historyId}: live ${key} HTTP ${result.status} (${assetPath})`);
    }
  }

  for (const watch of watches) {
    const page = await get(`${watch.slug}/`);
    const sitemapUrl = `https://vintagealarm.github.io/${watch.slug}/`;
    const ownerHref = `${watch.slug}/#owners-note`;
    if (watch.published) {
      if (!page.ok) failures.push(`${watch.slug}: published page HTTP ${page.status}`);
      if (page.ok && !page.text.includes(arrivalProbeUrl)) failures.push(`${watch.slug}: early arrival probe marker missing`);
      if (owners.ok && !owners.text.includes(ownerHref)) failures.push(`${watch.slug}: missing from OWNER'S NOTES`);
      if (history.ok && historyOwnerSlugs.has(watch.slug) && !history.text.includes(ownerHref)) failures.push(`${watch.slug}: missing from HISTORY owner rail`);
      if (sitemap.ok && !sitemap.text.includes(sitemapUrl)) failures.push(`${watch.slug}: missing from sitemap`);
    } else {
      if (page.ok) failures.push(`${watch.slug}: unpublished page is still public`);
      if (owners.ok && owners.text.includes(ownerHref)) failures.push(`${watch.slug}: unpublished OWNER'S NOTE is listed`);
      if (history.ok && history.text.includes(ownerHref)) failures.push(`${watch.slug}: unpublished OWNER'S NOTE is linked from HISTORY`);
      if (sitemap.ok && sitemap.text.includes(sitemapUrl)) failures.push(`${watch.slug}: unpublished page is in sitemap`);
    }
  }

  const cyma = watches.find((watch) => watch.slug === 'cyma-time-o-vox');
  const cymaZoom = await get('cyma-time-o-vox/owners-note/');
  if (cyma?.published) {
    if (!cymaZoom.ok) failures.push(`cyma-time-o-vox/owners-note: HTTP ${cymaZoom.status}`);
    else if (!cymaZoom.text.includes('noindex,follow')) failures.push('cyma-time-o-vox/owners-note: noindex,follow missing');
  } else if (cymaZoom.ok) {
    failures.push('cyma-time-o-vox/owners-note: still public while Cyma is unpublished');
  }

  // Full multilingual live audit. A successful deploy is not enough:
  // every public localized route must expose its complete current content.
  const localizedStaticCases = [
    ['en/', 'en', ['When notifications still ran on gears.']],
    ['de/', 'de', ['Als Benachrichtigungen noch mit Zahnrädern liefen.']],
    ['en/history/', 'en', ['References &amp; Sources', 'References & Sources']],
    ['de/history/', 'de', ['Literatur &amp; Quellen', 'Literatur & Quellen']],
    ['en/owners-notes/', 'en', ["OWNER'S NOTES", 'owner-frame']],
    ['de/owners-notes/', 'de', ["OWNER'S NOTES", 'owner-frame']],
    ['en/sources/', 'en', ['Sources &amp; References', 'Sources & References']],
    ['de/sources/', 'de', ['Quellen &amp; Literatur', 'Quellen & Literatur']],
    ...(howTheyRingSettings.productionPublished ? [
      ['en/how-they-ring/', 'en', ['Alarm wristwatches,', 'GONG', 'CASEBACK']],
      ['de/how-they-ring/', 'de', ['Wecker-Armbanduhren,', 'GONG', 'CASEBACK']]
    ] : [])
  ];

  for (const [route, lang, markers] of localizedStaticCases) {
    const result = await get(route);
    if (!result.ok) {
      failures.push(`${route}: HTTP ${result.status}`);
      continue;
    }
    if (!result.text.includes(`lang="${lang}"`)) failures.push(`${route}: html lang missing`);
    if (!markers.some((marker) => result.text.includes(marker))) failures.push(`${route}: expected localized content marker missing`);
    if (route.endsWith('how-they-ring/')) {
      const currentMechanism = lang === 'en'
        ? ['Strikes a ring-shaped sound spring', 'In the production J89, the hammer strikes a pin']
        : ['Schlägt eine ringförmige Tonfeder an', 'Beim Serien-J89 schlägt der Hammer auf einen Stift'];
      for (const marker of currentMechanism) {
        if (!result.text.includes(marker)) failures.push(`${route}: corrected mechanism marker missing: ${marker}`);
      }
      for (const stale of ['rod-shaped sound spring', 'stabförmige Tonfeder', 'Pin / lever transmission type', 'Stift-/Hebelübertragung']) {
        if (result.text.includes(stale)) failures.push(`${route}: stale mechanism wording remains: ${stale}`);
      }
    }
  }

  for (const watch of watches.filter((item) => item.published)) {
    for (const lang of ['en', 'de']) {
      const route = `${lang}/${watch.slug}/`;
      const result = await get(route);
      if (!result.ok) {
        failures.push(`${route}: HTTP ${result.status}`);
        continue;
      }
      if (!result.text.includes(`lang="${lang}"`)) failures.push(`${route}: html lang missing`);
      for (const marker of ["OWNER'S NOTE", 'id="spec"', 'specimen-gallery', 'id="deep"']) {
        if (!result.text.includes(marker)) failures.push(`${route}: FULL RESEARCH marker missing: ${marker}`);
      }
      const sourceMarkers = lang === 'en'
        ? ['REFERENCES &amp; SOURCES', 'REFERENCES & SOURCES']
        : ['LITERATUR &amp; QUELLEN', 'LITERATUR & QUELLEN'];
      if (!sourceMarkers.some((marker) => result.text.includes(marker))) failures.push(`${route}: FULL RESEARCH sources section missing`);
      if (result.text.includes('This page is a concise English entry to the specimen')) failures.push(`${route}: obsolete concise-entry fallback leaked`);
      if (lang === 'de') {
        if (result.text.includes("NÄCHSTE OWNER'S NOTE · EN")) failures.push(`${route}: German related nav still labels next note as EN`);
        const relatedMatch = result.text.match(/class="german-related-next"[^>]+href="([^"]+)"/);
        if (relatedMatch && !relatedMatch[1].startsWith('/de/')) failures.push(`${route}: German related nav escapes to non-DE route: ${relatedMatch[1]}`);
      }
      if (sitemap.ok && !sitemap.text.includes(`https://vintagealarm.github.io/${route}`)) failures.push(`${route}: missing from sitemap`);
    }
  }

  if (chronometreResearch.published) {
    const chronometreCases = [
      ['cyma-time-o-vox/chronometre/', 'ja',
        ['表記なし、5姿勢・温度調整刻印', '表記なし、刻印なし', '更新履歴', '18KYG個体を追加し、第4分類追加　観測例は18件。'],
        []],
      ['en/cyma-time-o-vox/chronometre/', 'en',
        ['Observed Examples and Certification Records', `${chronometreResearch.observed.specimens.length === 18 ? 'Eighteen' : chronometreResearch.observed.specimens.length} examples were documented`, 'MOV. No. BAND', 'No dial inscription, no engraving', 'Added an 18K yellow-gold example and a fourth category. The total is now 18.'],
        ['Observed Specimens and Certification Records', 'could be checked across sale pages']],
      ['de/cyma-time-o-vox/chronometre/', 'de',
        ['dokumentierte Exemplare und Zertifizierungsunterlagen', `${chronometreResearch.observed.specimens.length} Exemplare dokumentiert`, 'WERKNR. (MASKIERT)', 'Keine Aufschrift, keine Gravur', 'Ein Exemplar in 18 Karat Gelbgold und eine vierte Kategorie ergänzt. Damit sind 18 Exemplare dokumentiert.'],
        ['beobachtete Exemplare und Zertifizierungsunterlagen', 'WERKNR.-BEREICH']]
    ];
    for (const [route, lang, currentMarkers, staleMarkers] of chronometreCases) {
      const result = await get(route);
      if (!result.ok) {
        failures.push(`${route}: HTTP ${result.status}`);
        continue;
      }
      if (!result.text.includes(`lang="${lang}"`)) failures.push(`${route}: html lang missing`);
      for (const marker of ['owners-documented', 'owners-observed', 'owners-unadjusted', 'owners-archive', 'owners-field-note', 'proto-conclusion']) {
        if (!result.text.includes(marker)) failures.push(`${route}: full research section missing: ${marker}`);
      }
      const history = result.text.match(/<details\b[^>]*class="[^"]*\bcyma-observation-history\b[^"]*"[^>]*>/)?.[0] || '';
      if (!history || /\sopen(?:\s|=|>)/.test(history)) failures.push(route + ': observation history missing or initially open');
      if (!result.text.includes('OBS-18')) failures.push(route + ': new masked observation missing');
      for (const error of checkCymaChronometreFooter(result.text, lang)) failures.push(`${route}: ${error}`);
      if (!/<dt\b[^>]*>PLAIN<\/dt>/.test(result.text)) failures.push(route + ': PLAIN comparison label missing');
      for (const marker of currentMarkers) {
        if (!result.text.includes(marker)) failures.push(`${route}: current localized correction missing: ${marker}`);
      }
      for (const stale of staleMarkers) {
        if (result.text.includes(stale)) failures.push(`${route}: stale localized copy remains: ${stale}`);
      }
      if (sitemap.ok && !sitemap.text.includes(`https://vintagealarm.github.io/${route}`)) failures.push(`${route}: missing from sitemap`);
    }
  }

  if (!failures.length) {
    console.log('Live publication check: PASS — all localized public sections, EN/DE FULL RESEARCH WATCH pages, Chronomètre research and Japanese publication state verified.');
    process.exit(0);
  }
  lastFailures = failures;
  if (attempt < 12) await sleep(5000);
}

console.error('Live publication check failed:');
for (const failure of lastFailures) console.error(`- ${failure}`);
process.exit(1);
