// One observer per audio element. Intentionally never starts, pauses, seeks,
// unmutes or otherwise controls the player.
const endpoint = 'https://vintage-alarm-analytics.orima1995.workers.dev/api/recording-play';
const paths = new Set(['/', '/en/', '/de/', '/how-they-ring/', '/en/how-they-ring/', '/de/how-they-ring/']);

export function observeRecording(audio, submit, now) {
  let active = false, seeking = false, counted = false;
  let elapsed = 0, last = 0, at = 0;
  const baseline = () => { last = audio.currentTime; at = now(); };
  const reset = () => {
    active = seeking = counted = false;
    elapsed = 0;
    baseline();
  };
  const sample = (final = false) => {
    // A final timeupdate may precede pause with paused already true.
    if (audio.paused && !final) return;
    const delta = audio.currentTime - last;
    const limit = (now() - at) * audio.playbackRate / 1000 + 0.1;
    baseline();
    if (!active || counted || seeking || audio.seeking || audio.error ||
        audio.muted || audio.volume === 0 ||
        audio.readyState < 2 || !(delta > 0 && delta <= limit)) return;
    elapsed += delta;
    if (elapsed < 0.4) return;
    counted = true;
    submit();
  };
  audio.addEventListener('playing', () => { active = true; baseline(); });
  audio.addEventListener('timeupdate', () => sample());
  audio.addEventListener('pause', () => { sample(true); active = false; });
  audio.addEventListener('waiting', () => { if (!seeking && !audio.seeking) active = false; });
  // currentTime may jump and audio.seeking become false BEFORE the final
  // timeupdate/seeked pair. Hold the latch through that entire pair.
  audio.addEventListener('seeking', () => { seeking = true; baseline(); });
  audio.addEventListener('seeked', () => { seeking = false; baseline(); });
  for (const name of ['volumechange', 'ratechange']) audio.addEventListener(name, baseline);
  for (const name of ['ended', 'va-recording-stop']) {
    audio.addEventListener(name, () => { sample(true); reset(); });
  }
  for (const name of ['emptied', 'abort', 'error', 'loadstart']) {
    audio.addEventListener(name, reset);
  }
}

function permitted(win) {
  try {
    const { location, document } = win;
    if (location.origin !== 'https://vintagealarm.github.io' || !paths.has(location.pathname)) return false;
    const hashQuery = location.hash.split('?', 2)[1];
    return document.documentElement.dataset.vaAnalytics !== 'off' &&
      !new URLSearchParams(location.search).getAll('__va_analytics').includes('off') &&
      !new URLSearchParams(hashQuery).getAll('__va_analytics').includes('off') &&
      win.localStorage.getItem('vintageAlarmAnalyticsOptOut') !== '1';
  } catch { return false; }
}

export function installRecordingMetrics(win) {
  if (!permitted(win)) return;
  for (const audio of win.document.querySelectorAll('audio[data-recording-id]')) {
    const { recordingId: id, recordingSurface: surface, recordingLocale: locale } = audio.dataset;
    observeRecording(audio, () => {
      if (!permitted(win)) return;
      try {
        const body = JSON.stringify({ id, surface, locale, eventId: win.crypto.randomUUID() });
        void win.fetch(endpoint, {
          method: 'POST', mode: 'cors', credentials: 'omit', redirect: 'error',
          keepalive: true, referrerPolicy: 'no-referrer',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body
        }).catch(() => {});
      } catch { /* Optional measurement must never affect playback. */ }
    }, () => win.performance.now());
  }
}
