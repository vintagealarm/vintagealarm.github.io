// Public links in the CYMA Chronomètre appendix only. Keep this assertion
// independent of the renderer's data; do not fetch third-party sites in CI.
const expectedHrefs = {
  2: 'https://schifferbooks.com/products/alarm-wristwatch',
  3: 'https://www.uhrenmuseum-glashuette.com/wp-content/uploads/2020/01/DUMG_Bestand-Bibliothek_10-2019.pdf#page=89',
  4: 'https://watchlibrary.org/en/details/MIH-JSH_1963_208?searchQuery=time-o-vox',
  5: 'https://collections.si.edu/search/detail/edanmdm:siris_sil_520442',
  6: 'https://www.govinfo.gov/content/pkg/GOVPUB-GP3-1c95fb3ebbc3ebc23b8b90c62ffb0608/pdf/GOVPUB-GP3-1c95fb3ebbc3ebc23b8b90c62ffb0608.pdf#page=69',
  10: 'https://www.plus-ultra.ch/en/watches/cyma/time-o-vox-cymaflex-chronometre-rare-debethune-lugs-18k-memovox',
  11: 'https://shop.hodinkee.com/collections/vintage-watches/products/1950s-cyma-time-o-vox',
  12: 'https://www.pamono.com/cyma-time-o-vox-watch-from-cymaflex-1950s'
};
const expectedLabels = {
  ja: ['出版社の書誌', '時計博物館の蔵書目録', '誌面（The Watch Library）', 'スミソニアンの書誌', '米政府刊行物目録の書誌', 'Plus Ultraの出品ページ', 'HODINKEEの出品ページ', 'Pamonoの出品ページ'],
  en: ['Publisher’s book record', 'Watch museum library catalogue', 'Digitized issue (The Watch Library)', 'Smithsonian catalogue record', 'U.S. government catalogue entry', 'Plus Ultra listing', 'HODINKEE listing', 'Pamono listing'],
  de: ['Buchangaben des Verlags', 'Bibliothekskatalog des Uhrenmuseums', 'Digitalisiertes Heft (The Watch Library)', 'Katalogeintrag der Smithsonian Libraries', 'Eintrag im US-Regierungskatalog', 'Angebot bei Plus Ultra', 'Angebot bei HODINKEE', 'Angebot bei Pamono']
};
const hrefs = (html) => [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag.match(/\shref="([^"]+)"/)?.[1]);
const expectedNumbers = Array.from({ length: 12 }, (_, i) => i + 1).join(',');

export function checkCymaChronometreFooter(html, locale) {
  const footer = html.match(/<footer\b[^>]*\bclass="[^"]*\bproto-footer\b[^"]*"[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  const details = footer?.match(/<details\b[^>]*>([\s\S]*?)<\/details>/)?.[1];
  if (!details) return ['source disclosure missing'];
  const errors = [];
  const rows = [...details.matchAll(/<li\b[^>]*\bid="source-(\d+)"[^>]*>([\s\S]*?)<\/li>/g)];
  const pageIds = [...html.matchAll(/\sid="source-(\d+)"/g)].map((match) => match[1]);
  if (rows.map((match) => match[1]).join(',') !== expectedNumbers || pageIds.join(',') !== expectedNumbers) {
    errors.push('expected exactly the existing source-1 through source-12 anchors in order');
  }
  if (hrefs(details).length !== Object.keys(expectedHrefs).length || /<(?:img|iframe|embed|object|video|audio)\b/i.test(details)) {
    errors.push('source disclosure must have only the eight approved links and no embedded media');
  }
  let label = 0;
  for (const [, id, row] of rows) {
    const expected = expectedHrefs[id];
    const anchors = hrefs(row);
    if (!row.includes('>[' + id + ']</span>')) errors.push('source-' + id + ': visible number missing');
    if (expected) {
      const linkLabel = row.match(/<a\b[^>]*>([^<]*)<\/a>/)?.[1]?.trim();
      if (anchors.length !== 1 || anchors[0] !== expected || linkLabel !== expectedLabels[locale][label]) {
        errors.push('source-' + id + ': approved href or localized label mismatch');
      }
      label++;
    } else if (anchors.length !== 0) {
      errors.push('source-' + id + ': must remain unlinked');
    }
  }
  return errors;
}
