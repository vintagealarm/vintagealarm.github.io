import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { readWatchPublicationState } from './watch-publication.mjs';

const root = process.env.LAYOUT_BASE_URL || 'http://127.0.0.1:4321/';
const watchStates = readWatchPublicationState();
const researchSettings = JSON.parse(readFileSync(new URL('../src/data/research-settings.json', import.meta.url), 'utf8'));
const englishEntrySource = readFileSync(new URL('../src/data/en-watch-entry.ts', import.meta.url), 'utf8');
const englishWatchSlugs = new Set([...englishEntrySource.matchAll(/^  '([^']+)': (?:\{|[A-Za-z_$][\w$]*\.entry\b)/gm)].map((match) => match[1]));
const publishedWatchRoutes = watchStates
  .filter((watch) => watch.published)
  .map((watch) => `${watch.slug}/`);
const englishWatchRoutes = watchStates
  .filter((watch) => watch.published && englishWatchSlugs.has(watch.slug))
  .map((watch) => `en/${watch.slug}/`);
const germanWatchRoutes = watchStates
  .filter((watch) => watch.published)
  .map((watch) => `de/${watch.slug}/`);
const researchRoutes = researchSettings.published
  ? researchSettings.locales.flatMap((locale) => researchSettings.entries.map((slug) => `${locale === 'ja' ? '' : `${locale}/`}research/${slug}/`))
  : [];
const arsaPreviewRoutes = [
  'preview/watch/arsa-blind-alarm/',
  'preview/watch/arsa-blind-alarm/en/',
  'preview/watch/arsa-blind-alarm/de/'
];
const routes = [
  '',
  'history/',
  'owners-notes/',
  'how-they-ring/',
  'sources/',
  'cyma-time-o-vox/chronometre/',
  ...(publishedWatchRoutes.includes('arsa-blind-alarm/')
    ? ['', 'en/', 'de/'].map(prefix => prefix + 'arsa-blind-alarm/tactile-dials/')
    : []),
  ...['', 'en/', 'de/'].map(prefix => prefix + 'research/'),
  ...researchRoutes,
  ...publishedWatchRoutes,
  'en/',
  'en/history/',
  'en/owners-notes/',
  'en/how-they-ring/',
  'en/sources/',
  'en/cyma-time-o-vox/chronometre/',
  ...englishWatchRoutes,
  'de/',
  'de/history/',
  'de/owners-notes/',
  'de/how-they-ring/',
  'de/sources/',
  'de/cyma-time-o-vox/chronometre/',
  ...germanWatchRoutes,
  ...arsaPreviewRoutes,
  'history/smartwatch/'
];
const widths = [320, 375, 390, 768, 1440];
const homeRoutes = ['', 'en/', 'de/'];
const homeOnlyWidths = new Set([375, 1440]);

const browser = await chromium.launch({ headless: true });
const failures = [];

try {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1
    });
    const page = await context.newPage();

    for (const route of homeOnlyWidths.has(width) ? homeRoutes : routes) {
      const url = new URL(route, root).href;
      const response = await page.goto(url, { waitUntil: 'networkidle' });
      if (!response?.ok()) {
        failures.push(`${width}px ${route || '/'}: HTTP ${response?.status() ?? 0}`);
        continue;
      }

      const result = await page.evaluate(() => {
        const root = document.documentElement;
        const body = document.body;
        const scrollWidth = Math.max(root.scrollWidth, body?.scrollWidth || 0);
        const clientWidth = root.clientWidth;
        const brokenImages = [...document.images]
          .filter((img) => (img.getAttribute('src') || '').trim() && img.complete && img.naturalWidth === 0)
          .map((img) => img.currentSrc || img.src);

        return {
          scrollWidth,
          clientWidth,
          overflow: scrollWidth - clientWidth,
          brokenImages
        };
      });

      if (result.overflow > 1) {
        failures.push(`${width}px ${route || '/'}: horizontal overflow ${result.scrollWidth}px > ${result.clientWidth}px`);
      }
      if (result.brokenImages.length) {
        failures.push(`${width}px ${route || '/'}: broken images: ${result.brokenImages.join(', ')}`);
      }

      if (/(^|\/)research\/$/.test(route)) {
        const cards = page.locator('main article');
        for (const card of await cards.all()) {
          const zoom = card.locator('.zoom');
          const entry = card.locator('.study-link');
          if (await entry.count() !== 1 || await zoom.count() !== 1) {
            failures.push(`${width}px ${route}: missing study link or photo zoom`);
            continue;
          }
          for (const [selector, target] of [['.plate', '.study-link'], ['.dek', '.study-link'], ['.photo', '.toggle'], ['.mag', '.toggle']]) {
            const region = card.locator(selector);
            await region.scrollIntoViewIfNeeded();
            const hit = await region.evaluate((node, target) => {
              const b = node.getBoundingClientRect();
              const card = node.closest('article');
              const bounds = card.getBoundingClientRect();
              const atCenter = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
              return card.querySelector(target).contains(atCenter) && b.left >= bounds.left - 1 &&
                b.right <= bounds.right + 1 && b.width > 0 && b.height > 0;
            }, target);
            if (!hit) failures.push(`${width}px ${route}: ${selector} is clipped or opens the wrong control`);
          }
          await zoom.focus();
          await page.keyboard.press('Space');
          const expanded = await zoom.isChecked();
          await page.keyboard.press('Space');
          await page.keyboard.press('Tab');
          if (!expanded || await zoom.isChecked() || !await entry.evaluate(node => document.activeElement === node)) {
            failures.push(`${width}px ${route}: keyboard zoom and study link must be separate`);
          }
        }
      }

      if (route.endsWith('arsa-blind-alarm/tactile-dials/') && width <= 390) {
        const languageLinks = await page.locator('.section-language-link').evaluateAll((links) => links.map(link => {
          const { x, y, width, height } = link.getBoundingClientRect();
          return height >= 24 && width > 0 && link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        }));
        if (languageLinks.length !== 2 || !languageLinks.every(Boolean)) {
          failures.push(width + 'px ' + route + ': appendix language links are clipped or obscured');
        }
      }


      if (route.endsWith('arsa-blind-alarm/tactile-dials/')) {
        const frame = await page.locator('.proto-owner-index > .shell').evaluate((shell) => {
          const bounds = shell.getBoundingClientRect();
          const cover = document.querySelector('.proto-owner-hero').getBoundingClientRect();
          const style = getComputedStyle(shell);
          const rows = new Map();
          const cells = [...shell.querySelectorAll(':scope > a')];
          const fits = cells.every(cell => {
            const box = cell.getBoundingClientRect();
            const top = Math.round(box.top);
            rows.set(top, [...(rows.get(top) ?? []), box.width]);
            const label = document.createRange();
            label.selectNodeContents(cell.querySelector('strong'));
            return box.height >= 44 && box.left >= bounds.left && box.right <= bounds.right &&
              [...label.getClientRects()].every(rect => rect.left >= box.left - 1 && rect.right <= box.right + 1);
          });
          return {
            fits, width: bounds.width, rows: [...rows.values()],
            aligned: Math.abs(bounds.left - cover.left) < 1 && Math.abs(bounds.right - cover.right) < 1,
            closed: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth]
              .every(value => value === '1px'),
            divided: style.rowGap === '1px' && style.columnGap === '1px' && cells.every(cell => {
              const fill = getComputedStyle(cell).backgroundColor;
              return fill !== 'rgba(0, 0, 0, 0)' && fill !== style.backgroundColor;
            })
          };
        });
        const mobile = width <= 760;
        if (!(frame.fits && frame.aligned && frame.closed && frame.divided &&
            frame.rows.map(row => row.length).join() === (mobile ? '2,2,1' : '5') &&
            (!mobile || Math.abs(frame.rows[2][0] - frame.width + 2) <= 1))) {
          failures.push(width + 'px ' + route + ': appendix contents grid is clipped or open');
        }
      }

      if (homeRoutes.includes(route) && await page.locator('.home-ring').count()) {
        const aligned = await page.evaluate(() => {
          const pair = selector => {
            const rects = Array.from(document.querySelectorAll(selector), el => el.getBoundingClientRect());
            const [a, b] = rects;
            return rects.length === 2 && a.width > 0 && a.height >= 44 && a.right <= b.left &&
              ['top', 'width', 'height'].every(key => Math.abs(a[key] - b[key]) <= 1);
          };
          const shell = document.querySelector('.home-ring').getBoundingClientRect();
          const grid = document.querySelector('.ring-grid').getBoundingClientRect();
          const lead = document.querySelector('.ring-lead').getBoundingClientRect();
          const hint = document.querySelector('.ring-duet')?.getBoundingClientRect();
          if (!hint?.height || Math.abs(hint.right - shell.right) > 1 || hint.bottom > grid.top) return false;
          const sameRow = hint.left >= lead.right && hint.top < lead.bottom;
          if (!sameRow && hint.top < lead.bottom) return false;
          if (document.documentElement.lang === 'ja' && shell.width >= 350 && !sameRow) return false;
          const centered = Math.abs(grid.left + grid.right - shell.left - shell.right) <= 2;
          const cardsAligned = [...document.querySelectorAll('.ring-card')].every(card => {
            const play = card.querySelector('.ring-play');
            const note = play.nextElementSibling;
            if (!note?.matches('.ring-note') || note.id !== play.getAttribute('aria-describedby')) return false;
            const button = play.getBoundingClientRect();
            const caption = note.getBoundingClientRect();
            if (!caption.height || caption.top < button.bottom || Math.abs(caption.left - button.left) > 1) return false;
            const box = card.getBoundingClientRect();
            const frame = card.querySelector('.ring-frame').getBoundingClientRect();
            const photoColumn = matchMedia('(max-width:760px)').matches
              ? box.width : parseFloat(getComputedStyle(card).gridTemplateColumns);
            return Math.abs(frame.left + frame.width / 2 - box.left - photoColumn / 2) <= 1;
          });
          return centered && cardsAligned && pair('.ring-frame') && pair('.ring-play') &&
            [...document.querySelectorAll('.ring-name,.ring-play,.ring-note,.ring-heading,.ring-link,.ring-lead,.ring-duet')]
              .every(el => el.scrollWidth <= el.clientWidth + 1);
        });
        if (!aligned) failures.push(`${width}px ${route || '/'} B-2: misaligned hint, grid, portraits, controls or captions`);
      }

      if (arsaPreviewRoutes.includes(route) && width <= 390) {
        const previewState = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
          image: document.getElementById('owners-note')?.closest('section')?.querySelector('img')?.getAttribute('src') || '',
          languageLinks: [...document.querySelectorAll('.section-language-link')].map((link) => link.getAttribute('href') || '')
        }));
        const expectedLang = route.endsWith('/en/') ? 'en' : route.endsWith('/de/') ? 'de' : 'ja';
        const expectedImage = `/images/arsa-blind-alarm/owners-note-${expectedLang}-20261214.png`;
        if (previewState.lang !== expectedLang) failures.push(`${width}px ${route}: html lang is not ${expectedLang}`);
        if (previewState.robots !== 'noindex,nofollow,noarchive') failures.push(`${width}px ${route}: preview robots drifted`);
        if (previewState.image !== expectedImage) failures.push(`${width}px ${route}: localized OWNER'S NOTE image missing (${previewState.image})`);
        if (previewState.languageLinks.length !== 2) failures.push(`${width}px ${route}: expected two language switches`);
      }

      if (['pierce-duofon/', 'en/pierce-duofon/', 'de/pierce-duofon/'].includes(route)) {
        const mediaState = await page.evaluate(() => {
          const deepSection = document.getElementById('deep')?.closest('section');
          const sections = [...(deepSection?.querySelectorAll('.deep-list > details') ?? [])];
          const chapter = sections.find((section) =>
            section.querySelector('summary .number')?.textContent?.trim() === '03'
          );
          if (!chapter) return { found: false, images: [], width: 0 };
          chapter.open = true;
          const grid = chapter.querySelector('.deep-media--single');
          const images = [...(grid?.querySelectorAll('figure img') ?? [])];
          return {
            found: !!grid,
            images: images.map((image) => ({
              src: image.getAttribute('src') || '',
              width: image.getBoundingClientRect().width
            })),
            width: grid?.getBoundingClientRect().width || 0
          };
        });
        const expectedWidth = width <= 480 ? 280 : 360;
        if (!mediaState.found || mediaState.images.length !== 2 ||
            !mediaState.images.some((image) => image.src.includes('IMG_2762-1.jpeg')) ||
            !mediaState.images.some((image) => image.src.includes('IMG_2763-1.jpeg'))) {
          failures.push(`${width}px ${route}: Duofon 03 compact-single gallery/images missing`);
        } else if (Math.abs(mediaState.width - expectedWidth) > 2 ||
                   mediaState.images.some((image) => image.width > expectedWidth + 2)) {
          failures.push(`${width}px ${route}: Duofon 03 media width ${mediaState.width}px (expected ${expectedWidth}px)`);
        }
      }

      if (researchRoutes.includes(route) && width <= 390) {
        const researchState = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          mast: document.querySelector('.section-mast-right > span:last-child')?.textContent?.trim() || '',
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || ''
        }));
        const expectedLang = route.startsWith('en/') ? 'en' : route.startsWith('de/') ? 'de' : 'ja';
         if (researchState.lang !== expectedLang) failures.push(`${width}px ${route}: RESEARCH html lang is not ${expectedLang}`);
        if (researchState.mast !== 'RESEARCH') failures.push(`${width}px ${route}: RESEARCH mast label missing`);
        if (!researchState.canonical.includes(`/${route}`)) failures.push(`${width}px ${route}: RESEARCH canonical mismatch`);
      }

      if (route === 'research/arsa-blind-alarm/') {
        await page.locator('.specimen-gallery-track').scrollIntoViewIfNeeded();
        const arsa = await page.evaluate(async () => {
          const gallery = document.querySelector('.specimen-gallery');
          const image = gallery?.querySelector('.specimen-gallery-card img');
          if (image instanceof HTMLImageElement) {
            image.loading = 'eager';
            try { await image.decode(); } catch { /* report natural size below */ }
          }
          const frame = gallery?.querySelector('.specimen-gallery-media');
          const rect = frame?.getBoundingClientRect();
          const paragraphs = [...document.querySelectorAll('.deep-list .copy.prose p')];
          const citationLinks = [...document.querySelectorAll('.deep-list .cite-refs a')];
          return {
            hasScopedClass: !!gallery?.classList.contains('specimen-gallery--uncropped'),
            fit: image ? getComputedStyle(image).objectFit : '',
            position: image ? getComputedStyle(image).objectPosition : '',
            naturalWidth: image instanceof HTMLImageElement ? image.naturalWidth : 0,
            naturalHeight: image instanceof HTMLImageElement ? image.naturalHeight : 0,
            frameRatio: rect?.height ? rect.width / rect.height : 0,
            inlineMarkers: paragraphs.filter((p) => /\[\d{1,3}\]/.test(p.textContent || '')).length,
            paragraphCount: paragraphs.length,
            citationCount: citationLinks.length,
            missingTargets: citationLinks.map((a) => a.getAttribute('href') || '')
              .filter((href) => !href.startsWith('#source-') || !document.getElementById(href.slice(1)))
          };
        });
        if (!arsa.hasScopedClass || arsa.fit !== 'contain' || arsa.position !== '50% 50%') {
          failures.push(`${width}px ${route}: ARSA specimen image is cropped or not centered (${JSON.stringify(arsa)})`);
        }
        if (Math.abs(arsa.frameRatio - 0.8) > 0.03 || !arsa.naturalWidth || !arsa.naturalHeight) {
          failures.push(`${width}px ${route}: ARSA specimen frame or image loading failed (${JSON.stringify(arsa)})`);
        }
        if (arsa.paragraphCount !== 23 || arsa.inlineMarkers || arsa.citationCount !== 34 || arsa.missingTargets.length) {
          failures.push(`${width}px ${route}: citation duplicate/link regression (${JSON.stringify(arsa)})`);
        }
        if (width <= 390) {
          await page.locator('.specimen-gallery-open').first().click();
          const visible = await page.locator('.specimen-lightbox').evaluate((el) => !el.hidden && el.getAttribute('aria-hidden') === 'false');
          if (!visible) failures.push(`${width}px ${route}: first specimen zoom does not open`);
          await page.locator('.specimen-lightbox-close').click();
          const closed = await page.locator('.specimen-lightbox').evaluate((el) => el.hidden);
          if (!closed) failures.push(`${width}px ${route}: specimen zoom does not close`);
        }
      }

      if (publishedWatchRoutes.includes(route) && width <= 390) {
        const japaneseState = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          englishLanguageLink: [...document.links].some((link) =>
            link.getAttribute('hreflang') === 'en' && (link.textContent || '').trim() === 'EN'
          ),
          germanLanguageLink: [...document.links].some((link) =>
            link.getAttribute('hreflang') === 'de' && (link.textContent || '').trim() === 'DE'
          ),
          oversizedEnglishCta: [...document.links].some((link) => /ENGLISH ENTRY/.test(link.textContent || ''))
        }));
        if (japaneseState.lang !== 'ja') failures.push(`${width}px ${route}: html lang is not ja`);
        const watchSlug = route.replace(/\/$/, '');
        if (englishWatchSlugs.has(watchSlug) && !japaneseState.englishLanguageLink) failures.push(`${width}px ${route}: compact EN language switch missing`);
        if (germanWatchRoutes.includes(`de/${watchSlug}/`) && !japaneseState.germanLanguageLink) failures.push(`${width}px ${route}: compact DE language switch missing`);
        if (japaneseState.oversizedEnglishCta) failures.push(`${width}px ${route}: legacy ENGLISH ENTRY CTA remains`);
      }

      if (['en/', 'de/'].includes(route) && width <= 390) {
        const topState = await page.evaluate(() => ({
          ownerCards: document.querySelectorAll('.owner-frame').length,
          embeddedDirectory: document.querySelectorAll('.localized-directory').length,
          localizedOwnerLink: [...document.links].some((link) => /\/(?:en|de)\/owners-notes\/$/.test(new URL(link.href).pathname))
        }));
        if (topState.ownerCards) failures.push(`${width}px ${route}: owner cards leaked onto TOP`);
        if (topState.embeddedDirectory) failures.push(`${width}px ${route}: embedded localized directory leaked onto TOP`);
        if (!topState.localizedOwnerLink) failures.push(`${width}px ${route}: localized OWNER'S NOTES link missing`);
      }

      if ((englishWatchRoutes.includes(route) || route === 'preview/watch/arsa-blind-alarm/en/') && width <= 390) {
        const englishState = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          japaneseLanguageLink: [...document.links].some((link) =>
            link.getAttribute('hreflang') === 'ja' && (link.textContent || '').trim() === '日本語'
          ),
          germanLanguageLink: [...document.links].some((link) =>
            link.getAttribute('hreflang') === 'de' && (link.textContent || '').trim() === 'DE'
          ),
          ownerTextOpen: document.querySelector('#owners-note')?.closest('section')?.querySelector('details')?.hasAttribute('open') || false,
          alarmHeading: document.getElementById('listen')?.textContent?.trim() || '',
          sourcesText: (document.querySelector('.sources')?.textContent || '').replace(/\s+/g, ' ').trim()
        }));
        if (englishState.lang !== 'en') failures.push(`${width}px ${route}: html lang is not en`);
        if (!englishState.japaneseLanguageLink) failures.push(`${width}px ${route}: compact Japanese language switch missing`);
        if (germanWatchRoutes.includes(route.replace(/^en\//, 'de/')) && !englishState.germanLanguageLink) failures.push(`${width}px ${route}: compact DE language switch missing`);
        if (!englishState.ownerTextOpen) failures.push(`${width}px ${route}: English OWNER'S NOTE text is not open by default`);
        if (englishState.alarmHeading && englishState.alarmHeading !== 'ORIGINAL ALARM VIDEO') failures.push(`${width}px ${route}: alarm video heading is not localized`);
        if (/OWNER OBSERVATION\s+OWNER OBSERVATION/i.test(englishState.sourcesText)) failures.push(`${width}px ${route}: duplicate owner-observation source label`);
      }

      if (['en/how-they-ring/', 'de/how-they-ring/'].includes(route) && width <= 390) {
        const soundState = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          categoryButtons: document.querySelectorAll('button[data-category]').length,
          japaneseLanguageLink: [...document.links].some((link) =>
            link.getAttribute('hreflang') === 'ja' && (link.textContent || '').trim() === '日本語'
          )
        }));
        const expectedLang = route.startsWith('en/') ? 'en' : 'de';
        if (soundState.lang !== expectedLang) failures.push(`${width}px ${route}: html lang is not ${expectedLang}`);
        if (soundState.categoryButtons !== 2) failures.push(`${width}px ${route}: expected two ringing category buttons`);
        if (!soundState.japaneseLanguageLink) failures.push(`${width}px ${route}: compact Japanese language switch missing`);
      }

      if ((germanWatchRoutes.includes(route) || route === 'preview/watch/arsa-blind-alarm/de/') && width <= 390) {
        const germanState = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          japaneseLanguageLink: [...document.links].some((link) =>
            link.getAttribute('hreflang') === 'ja' && (link.textContent || '').trim() === '日本語'
          ),
          englishLanguageLink: [...document.links].some((link) =>
            link.getAttribute('hreflang') === 'en' && (link.textContent || '').trim() === 'EN'
          ),
          ownerTextOpen: document.querySelector('#owners-note')?.closest('section')?.querySelector('details')?.hasAttribute('open') || false,
          alarmHeading: document.getElementById('listen')?.textContent?.trim() || '',
          sourcesText: (document.querySelector('.sources')?.textContent || '').replace(/\s+/g, ' ').trim()
        }));
        if (germanState.lang !== 'de') failures.push(`${width}px ${route}: html lang is not de`);
        if (!germanState.japaneseLanguageLink) failures.push(`${width}px ${route}: compact Japanese language switch missing`);
        if (!germanState.englishLanguageLink) failures.push(`${width}px ${route}: compact EN language switch missing`);
        if (!germanState.ownerTextOpen) failures.push(`${width}px ${route}: German OWNER'S NOTE text is not open by default`);
        if (germanState.alarmHeading && germanState.alarmHeading !== 'ORIGINAL-ALARMTON') failures.push(`${width}px ${route}: German alarm video heading is not localized`);
        if (/EIGENE BEOBACHTUNG\s+(?:OWNER OBSERVATION|EIGENE BEOBACHTUNG)/i.test(germanState.sourcesText)) failures.push(`${width}px ${route}: duplicate German owner-observation source label`);
      }

      if (route === 'history/' && width <= 390) {
        const historyState = await page.evaluate(() => {
          const eraNav = document.querySelector('.history-era-nav > .shell');
          const chapter = document.getElementById('1950s');
          if (chapter instanceof HTMLDetailsElement) chapter.open = true;
          const ownerRail = chapter?.querySelector('.owner-tiles');
          const inspectListingImage = (slug) => {
            const image = ownerRail?.querySelector(`a[href*="${slug}/#owners-note"] img`);
            return {
              present: image instanceof HTMLImageElement,
              srcPresent: image instanceof HTMLImageElement && !!(image.getAttribute('src') || '').trim(),
              fallbackPresent: image instanceof HTMLImageElement && !!(image.dataset.fallbackSrc || '').trim(),
              autoFit: image instanceof HTMLImageElement && image.hasAttribute('data-smart-watch-fit')
            };
          };
          const heading = document.querySelector('.chapter-summary-copy-v18 h2');
          const paragraph = document.querySelector('.chapter-copy p');
          const headingStyle = heading ? getComputedStyle(heading) : null;
          const paragraphStyle = paragraph ? getComputedStyle(paragraph) : null;
          const closing = /^[、。！？…）」』】］〉》]/;
          const opening = /[（「『【［〈《]$/;
          const headingLineIssues = [];

          for (const element of document.querySelectorAll('.chapter-summary-copy-v18 h2')) {
            const node = [...element.childNodes].find((item) => item.nodeType === Node.TEXT_NODE);
            if (!node?.textContent) continue;
            const lines = new Map();
            for (let index = 0; index < node.textContent.length; index += 1) {
              const char = node.textContent[index];
              if (/\s/.test(char)) continue;
              const range = document.createRange();
              range.setStart(node, index);
              range.setEnd(node, index + 1);
              const rect = range.getClientRects()[0];
              if (!rect) continue;
              const key = Math.round(rect.top);
              lines.set(key, `${lines.get(key) || ''}${char}`);
            }
            for (const line of lines.values()) {
              if (line.length === 1 || closing.test(line) || opening.test(line)) {
                headingLineIssues.push(`${element.textContent?.trim()}: ${line}`);
              }
            }
          }

          return {
            eraNavScrollable: !!eraNav && eraNav.scrollWidth > eraNav.clientWidth + 1,
            ownerRailScrollable: !!ownerRail && ownerRail.scrollWidth > ownerRail.clientWidth + 1,
            westcloxPresent: !!ownerRail?.querySelector('a[href*="westclox-watchlarm/#owners-note"]'),
            citizen: inspectListingImage('citizen-alarm'),
            westclox: inspectListingImage('westclox-watchlarm'),
            cyma: inspectListingImage('cyma-time-o-vox'),
            legacyPhraseWrappers: document.querySelectorAll('.ja-phrase').length,
            headingWordBreak: headingStyle?.wordBreak || '',
            paragraphWordBreak: paragraphStyle?.wordBreak || '',
            headingLineIssues
          };
        });
        if (!historyState.eraNavScrollable) failures.push(`${width}px history/: era navigation is not swipeable`);
        if (!historyState.ownerRailScrollable) failures.push(`${width}px history/: OWNER'S NOTE rail is not swipeable`);
        if (!historyState.westcloxPresent) failures.push(`${width}px history/: Westclox Watchlarm missing from 1950s owner rail`);
        for (const [name, state] of [['Cyma', historyState.cyma], ['Citizen', historyState.citizen], ['Westclox', historyState.westclox]]) {
          if (!state.present || !state.srcPresent) failures.push(`${width}px history/: ${name} curated thumbnail element/src missing`);
          if (!state.fallbackPresent) failures.push(`${width}px history/: ${name} thumbnail fallback missing`);
          if (state.autoFit) failures.push(`${width}px history/: ${name} curated thumbnail must bypass SmartWatchFit`);
        }
        if (historyState.legacyPhraseWrappers) failures.push(`${width}px history/: legacy ja-phrase wrappers remain`);
        if (historyState.headingWordBreak !== 'normal') failures.push(`${width}px history/: heading word-break is ${historyState.headingWordBreak || 'unset'}, expected normal`);
        if (historyState.paragraphWordBreak !== 'normal') failures.push(`${width}px history/: paragraph word-break is ${historyState.paragraphWordBreak || 'unset'}, expected normal`);
        if (historyState.headingLineIssues.length) failures.push(`${width}px history/: awkward heading wrap: ${historyState.headingLineIssues.join(' | ')}`);
      }

      if (route === 'owners-notes/' && width <= 390) {
        const directoryState = await page.evaluate(() => {
          const inspect = (slug) => {
            const link = document.querySelector(`a[href*="${slug}/#owners-note"]`);
            const image = link?.querySelector('img');
            const era = link?.closest('.directory-era');
            return {
              present: image instanceof HTMLImageElement,
              srcPresent: image instanceof HTMLImageElement && !!(image.getAttribute('src') || '').trim(),
              fallbackPresent: image instanceof HTMLImageElement && !!(image.dataset.fallbackSrc || '').trim(),
              autoFit: image instanceof HTMLImageElement && image.hasAttribute('data-smart-watch-fit'),
              group: era?.querySelector(':scope > h2')?.textContent?.trim() || '',
              eraLabel: link?.querySelector('.frame-directory-era')?.textContent?.trim() || ''
            };
          };
          return {
            headings: [...document.querySelectorAll('.directory-era > h2')].map((node) => node.textContent?.trim() || ''),
            cyma: inspect('cyma-time-o-vox'),
            citizen: inspect('citizen-alarm'),
            westclox: inspect('westclox-watchlarm')
          };
        });
        if (directoryState.headings.join('|') !== '1940s|1950s|1960s') {
          failures.push(`${width}px owners-notes/: decade headings drifted: ${directoryState.headings.join(' | ')}`);
        }
        if (directoryState.westclox.group !== '1950s') {
          failures.push(`${width}px owners-notes/: Westclox must be grouped under 1950s, got ${directoryState.westclox.group || 'none'}`);
        }
        if (directoryState.westclox.eraLabel !== 'c.1959–early 1960s') {
          failures.push(`${width}px owners-notes/: Westclox compact era label missing or changed`);
        }
        for (const [name, state] of [['Cyma', directoryState.cyma], ['Citizen', directoryState.citizen], ['Westclox', directoryState.westclox]]) {
          if (!state.present || !state.srcPresent) failures.push(`${width}px owners-notes/: ${name} curated thumbnail element/src missing`);
          if (!state.fallbackPresent) failures.push(`${width}px owners-notes/: ${name} thumbnail fallback missing`);
          if (state.autoFit) failures.push(`${width}px owners-notes/: ${name} curated thumbnail must bypass SmartWatchFit`);
        }

        const fallbackProbe = await page.evaluate(async () => {
          const image = document.querySelector('a[href*="westclox-watchlarm/#owners-note"] img');
          if (!(image instanceof HTMLImageElement)) return { ok: false, reason: 'image missing' };
          const fallback = image.dataset.fallbackSrc || '';
          image.src = '/__owner-primary-intentionally-missing__.jpg';
          await new Promise((resolve) => setTimeout(resolve, 250));
          return {
            ok: image.naturalWidth > 0 && image.currentSrc.includes(fallback),
            fallback,
            currentSrc: image.currentSrc,
            placeholder: image.closest('[data-owner-media]')?.classList.contains('is-image-missing') || false
          };
        });
        if (!fallbackProbe.ok) {
          failures.push(`${width}px owners-notes/: Westclox image fallback did not recover (${JSON.stringify(fallbackProbe)})`);
        }
      }

      if (route === 'westclox-watchlarm/' && width <= 390) {
        const gallery = await page.evaluate(() => {
          const track = document.querySelector('.specimen-gallery-track');
          const media = [...document.querySelectorAll('.specimen-gallery-media')];
          const ratios = media.map((item) => {
            const rect = item.getBoundingClientRect();
            return rect.height ? rect.width / rect.height : 0;
          });
          return {
            scrollable: !!track && track.scrollWidth > track.clientWidth + 1,
            count: media.length,
            ratios
          };
        });
        if (!gallery.scrollable) failures.push(`${width}px westclox-watchlarm/: specimen gallery is not swipeable`);
        if (gallery.count < 2) failures.push(`${width}px westclox-watchlarm/: specimen gallery has too few media cards`);
        if (gallery.ratios.some((ratio) => ratio < 1.31 || ratio > 1.35)) {
          failures.push(`${width}px westclox-watchlarm/: specimen thumbnails lost the 4:3 frame`);
        }
      }
    }

    if (width === 390) {
      const malformedOptOut = new URL('cyma-time-o-vox/#owners-note?__va_analytics=off', root).href;
      const response = await page.goto(malformedOptOut, { waitUntil: 'networkidle' });
      if (!response?.ok()) {
        failures.push(`390px malformed analytics opt-out: HTTP ${response?.status() ?? 0}`);
      } else {
        const optOutState = await page.evaluate(() => ({
          stored: localStorage.getItem('vintageAlarmAnalyticsOptOut'),
          dataset: document.documentElement.dataset.vaAnalytics || '',
          path: window.location.pathname,
          search: window.location.search,
          hash: window.location.hash,
          beaconPresent: !!document.querySelector('script[src*="static.cloudflareinsights.com/beacon.min.js"]')
        }));
        if (optOutState.stored !== '1') failures.push('390px malformed analytics opt-out: localStorage flag was not set');
        if (optOutState.dataset !== 'off') failures.push('390px malformed analytics opt-out: document state is not off');
        if (optOutState.path !== '/cyma-time-o-vox/' || optOutState.search !== '' || optOutState.hash !== '#owners-note') {
          failures.push(`390px malformed analytics opt-out: URL was not normalized (${JSON.stringify(optOutState)})`);
        }
        if (optOutState.beaconPresent) failures.push('390px malformed analytics opt-out: Cloudflare beacon was injected');
      }
    }

    await context.close();
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error('Layout check failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Layout check passed at ${widths.join(', ')}px across ${routes.length} public pages.`);
