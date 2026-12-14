const ringClass = 'class="shell home-ring"';
const exhibits = [
  ['PIERCE DUOFON', 'GONG', '/audio/alarms/duofon-waker.m4a'],
  ['CITIZEN ALARM', 'CASEBACK', '/audio/alarms/file.m4a']
];

export function checkTopB2({home, english, german, sitemap, enabled}, failures) {
  if (sitemap.includes('/lab/top-b2/')) failures.push('B-2: obsolete lab route in sitemap');
  for (const [route, html, play, stop, duet, notes] of [
    ['/', home, '音を聴く', '停止', '2本同時に聴いて、好みの音を。', ['澄んだベルのような音', 'セミのようにジーッと鳴るブザー音']],
    ['/en/', english, 'Play', 'Stop', 'Play both at once. Find your favorite.', ['A clear, bell-like ring.', 'A classic, cicada-like buzz.']],
    ['/de/', german, 'Anhören', 'Stopp', 'Beide gleichzeitig hören. Den Lieblingsklang finden.', ['Ein heller, klarer Glockenton.', 'Ein typisches Sirren wie von einer Zikade.']]
  ]) {
    const fail = message => failures.push(`B-2 ${route}: ${message}`);
    const cover = html.indexOf('class="shell home-cover"');
    const ring = html.indexOf(ringClass);
    const contents = html.indexOf('class="shell home-index"');
    const soundUrl = `href="${route}how-they-ring/"`;
    if (html.includes('/lab/top-b2/')) fail('obsolete lab route linked');
    // The shared menu can still link to the public room while showOnTop is off.
    const inContents = contents >= 0 && html.slice(contents).includes(soundUrl);
    if (!enabled) {
      if (ring >= 0 || inContents) fail('listening exhibit or link visible while disabled');
      continue;
    }
    if (!(cover >= 0 && cover < ring && ring < contents)) {
      fail('expected cover / listening / contents');
      continue;
    }
    if (html.indexOf(ringClass, ring + 1) >= 0) fail('duplicate listening section');
    const section = html.slice(ring, contents);
    if (!section.includes('HOW THEY RING') || !section.includes(soundUrl) || !inContents) {
      fail('missing heading or localized listening / contents link');
    }
    if (route !== '/' && /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(section)) {
      fail('Japanese text in localized exhibit');
    }
    const intro = section.slice(0, section.indexOf('class="ring-grid"'));
    if (!intro.includes(`>${duet}</p>`)) fail('missing localized simultaneous listening hint before the pair');
    const cards = section.split('class="ring-card"').slice(1);
    if (cards.length !== 2 || section.includes('<select') || (section.match(/<audio\b/g) || []).length !== 2 || (section.match(/<button\b/g) || []).length !== 2) {
      fail('expected two independently operable recordings');
      continue;
    }
    exhibits.forEach(([name, kind, audio], i) => {
      const card = cards[i].split('</article>')[0];
      const expected = i === 0 ? 'pierce-wecker' : 'citizen-alarm';
      if (!card.includes(`href="${route}how-they-ring/#listen-${expected}"`)) fail(`${name} missing its localized recording link`);
      for (const marker of [name, kind, audio, `>${play}</span>`, `data-stop="${stop}"`, `>${notes[i]}</p>`]) {
        if (!card.includes(marker)) fail(`${name} missing ${marker}`);
      }
    });
  }
}
