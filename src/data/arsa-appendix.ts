// The public ARSA WATCH is the release gate for every edition of this appendix.
export const arsaAppendixEditions = [
  { lang: 'ja', label: '日本語', path: '/arsa-blind-alarm/tactile-dials/' },
  { lang: 'en', label: 'EN', path: '/en/arsa-blind-alarm/tactile-dials/' },
  { lang: 'de', label: 'DE', path: '/de/arsa-blind-alarm/tactile-dials/' }
] as const;

export const arsaAppendixAlternates = [
  ...arsaAppendixEditions.map(({ lang, path }) => ({ hreflang: lang, href: path })),
  { hreflang: 'x-default', href: arsaAppendixEditions[0].path }
];

export function arsaAppendixLanguageLinks(locale: typeof arsaAppendixEditions[number]['lang']) {
  return arsaAppendixEditions
    .filter(({ lang }) => lang !== locale)
    .map(({ lang, label, path }) => ({ hreflang: lang, label, href: path }));
}
