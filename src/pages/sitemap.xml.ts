import { execFileSync } from 'node:child_process';
import { getCollection } from 'astro:content';
import { arsaAppendixEditions } from '../data/arsa-appendix';
import { englishWatchEntries } from '../data/en-watch-entry';
import { indexedOwnerPhotos } from '../lib/owner-photo-discovery';
import { englishFullResearchWithCyma, germanWatchEntriesWithCyma } from '../data/cyma-localizations';
import cymaChronometreResearch from '../data/cyma-chronometre-research.json';
import howTheyRingRelease from '../data/how-they-ring-settings.json';
import researchSettings from '../data/research-settings.json';

function getGitLastmod(filePath: string) {
  try {
    const value = execFileSync('git', ['log', '-1', '--format=%cs', '--', filePath], {
      encoding: 'utf8'
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

function renderUrl(loc: string, lastmod?: string, images: string[] = []) {
  const imageEntries = images.map((image) => `<image:image><image:loc>${image.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</image:loc></image:image>`).join('');
  return `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${imageEntries}</url>`;
}

export async function GET() {
  const root = 'https://vintagealarm.github.io/';
  const watches = await getCollection('watches');
  const published = watches.filter((item) => item.data.published);
  const urls = [
    { loc: root },
    { loc: `${root}history/` },
    { loc: `${root}sources/` },
    { loc: `${root}en/history/` },
    { loc: `${root}de/history/` },
    { loc: `${root}en/sources/` },
    { loc: `${root}de/sources/` },
    ...['', 'en/', 'de/'].map(prefix => ({ loc: `${root}${prefix}research/` })),
    { loc: `${root}owners-notes/` },
    { loc: `${root}en/owners-notes/` },
    { loc: `${root}de/owners-notes/` },
    { loc: `${root}en/` },
    { loc: `${root}de/` },
    ...(howTheyRingRelease.productionPublished ? [
      { loc: `${root}how-they-ring/` },
      { loc: `${root}en/how-they-ring/` },
      { loc: `${root}de/how-they-ring/` }
    ] : []),
    ...(researchSettings.published ? researchSettings.locales.flatMap((locale) => researchSettings.entries.map((slug) => ({
      loc: `${root}${locale === 'ja' ? '' : `${locale}/`}research/${slug}/`,
      lastmod: getGitLastmod(`src/content/watches/${slug}.md`)
    }))) : []),
    ...(published.some(({ data }) => data.slug === 'arsa-blind-alarm')
      ? arsaAppendixEditions.map(({ path }) => ({
        loc: root + path.slice(1),
        lastmod: getGitLastmod('src/pages' + path.replace('tactile-dials/', '[appendix].astro'))
      })) : []),
    ...(cymaChronometreResearch.published ? [
      {
        loc: `${root}cyma-time-o-vox/chronometre/`,
        lastmod: getGitLastmod('src/data/cyma-chronometre-research.json')
      },
      {
        loc: `${root}en/cyma-time-o-vox/chronometre/`,
        lastmod: getGitLastmod('src/data/cyma-chronometre-localized.ts')
      },
      {
        loc: `${root}de/cyma-time-o-vox/chronometre/`,
        lastmod: getGitLastmod('src/data/cyma-chronometre-localized.ts')
      }
    ] : []),
    ...published.map((item) => ({
      loc: `${root}${item.data.slug}/`,
      lastmod: getGitLastmod(`src/content/watches/${item.data.slug}.md`),
      images: indexedOwnerPhotos(item.data.slug, item.data.specimenGallery)
    })),
    ...published
      .filter((item) => englishWatchEntries[item.data.slug])
      .map((item) => ({
        loc: `${root}en/${item.data.slug}/`,
        images: indexedOwnerPhotos(item.data.slug, englishFullResearchWithCyma[item.data.slug]?.specimenGallery)
      })),
    ...published
      .filter((item) => germanWatchEntriesWithCyma[item.data.slug])
      .map((item) => ({
        loc: `${root}de/${item.data.slug}/`,
        images: indexedOwnerPhotos(item.data.slug, germanWatchEntriesWithCyma[item.data.slug]?.specimenGallery)
      }))
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map(({ loc, lastmod, images }) => renderUrl(loc, lastmod, images)).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
