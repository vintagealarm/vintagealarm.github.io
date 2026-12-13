export const topB2 = 'lab/top-b2/';

export function checkTopB2(html, home, sitemap, failures) {
  const cover = html.indexOf('class="shell home-cover"');
  const ring = html.indexOf('class="shell home-ring"');
  const contents = html.indexOf('class="shell home-index"');
  if (!(cover >= 0 && cover < ring && ring < contents)) failures.push('B-2: cover / listening / contents order');
  if (!html.includes('noindex,nofollow') || sitemap.includes(topB2)) failures.push('B-2: indexing enabled');
  if (home.includes('class="shell home-ring"') || home.includes(topB2)) failures.push('B-2: trial leaked into TOP');
  const section = html.slice(ring, contents);
  for (const marker of ['HOW THEY RING', 'PIERCE DUOFON', 'CITIZEN ALARM', '/audio/alarms/duofon-waker.m4a', '/audio/alarms/file.m4a', 'href="/how-they-ring/"']) {
    if (!section.includes(marker)) failures.push('B-2: missing ' + marker);
  }
  if (section.includes('<select') || (section.match(/<audio\b/g) || []).length !== 2) failures.push('B-2: expected only two recordings');
}
