const ringClass = 'class="shell home-ring"';

export function checkTopB2({home, english, german, sitemap, enabled}, failures) {
  const cover = home.indexOf('class="shell home-cover"');
  const ring = home.indexOf(ringClass);
  const contents = home.indexOf('class="shell home-index"');
  if (home.includes('/lab/top-b2/') || sitemap.includes('/lab/top-b2/')) failures.push('B-2: obsolete lab route linked');
  if (english.includes(ringClass) || german.includes(ringClass)) failures.push('B-2: Japanese exhibit leaked into localized TOP');
  if (!enabled) {
    if (ring >= 0) failures.push('B-2: visible while the sound entry is disabled');
    return;
  }
  if (!(cover >= 0 && cover < ring && ring < contents)) failures.push('B-2: Japanese TOP must follow cover / listening / contents');
  if (home.match(/class="shell home-ring"/g)?.length !== 1) failures.push('B-2: expected exactly one listening section');
  const section = home.slice(ring, contents);
  const toc = home.slice(contents);
  const soundUrl = 'href="/how-they-ring/"';
  if (!toc.includes(soundUrl)) failures.push('B-2: original contents link missing');
  for (const marker of ['HOW THEY RING', 'PIERCE DUOFON', 'CITIZEN ALARM', '/audio/alarms/duofon-waker.m4a', '/audio/alarms/file.m4a', soundUrl]) {
    if (!section.includes(marker)) failures.push('B-2: missing ' + marker);
  }
  if (section.includes('<select') || (section.match(/<audio\b/g) || []).length !== 2 || (section.match(/<button\b/g) || []).length !== 2) {
    failures.push('B-2: expected only two independently operable recordings');
  }
}
