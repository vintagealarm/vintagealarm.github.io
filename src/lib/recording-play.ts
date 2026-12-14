import { DOM_RECORDING_RESET } from './recording-links.mjs';

const endpoint = 'https://vintage-alarm-analytics.orima1995.workers.dev/api/recording-play';
const origin = 'https://vintagealarm.github.io';
const supported = new Set([
  '/', '/en/', '/de/',
  '/how-they-ring/', '/en/how-they-ring/', '/de/how-they-ring/'
]);

// A short position advance after a real playback start, not clicks, buffering,
// resource requests or users. One record per uninterrupted play/replay cycle.
// Explicit TOP stop or natural end begins a new cycle.
const track = (audio: HTMLAudioElement) => {
  const { recordingId: id, recordingSurface: surface, recordingLocale: locale } = audio.dataset;
  if (!id || !surface || !locale) return;
  let active = false;
  let counted = false;
  let seeking = false;
  let elapsed = 0;
  let last = audio.currentTime;
  let lastAt = performance.now();
  const baseline = () => {
    last = audio.currentTime;
    lastAt = performance.now();
  };
  const sample = (finalFrame = false) => {
    const now = performance.now();
    const current = audio.currentTime;
    const delta = current - last;
    const limit = (now - lastAt) / 1000 * Math.max(1, audio.playbackRate) + 0.20;
    last = current;
    lastAt = now;
    if (!active || counted || (audio.paused && !finalFrame) || seeking || audio.seeking ||
        audio.muted || audio.volume === 0 || delta <= 0 || delta > limit || audio.readyState < 2) return;
    elapsed += delta;
    if (elapsed < 0.4) return;
    counted = true;
    const eventId = globalThis.crypto?.randomUUID?.();
    if (!eventId) return;
    const body = JSON.stringify({id, surface, locale, eventId});
    void fetch(endpoint, {
      method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: {'Content-Type': 'text/plain;charset=UTF-8'}, body
    }).catch(() => {});
  };
  const reset = () => { active = false; counted = false; elapsed = 0; seeking = false; baseline(); };
  audio.addEventListener('playing', () => { active = true; baseline(); });
  audio.addEventListener('timeupdate', () => sample());
  audio.addEventListener('pause', () => { sample(true); active = false; });
  audio.addEventListener('ended', () => { sample(true); reset(); });
  audio.addEventListener('seeking', () => { seeking = true; baseline(); });
  audio.addEventListener('seeked', () => { seeking = false; baseline(); });
  audio.addEventListener('volumechange', baseline);
  audio.addEventListener(DOM_RECORDING_RESET, reset);
};

if (window.location.origin === origin && supported.has(window.location.pathname)) {
  document.querySelectorAll<HTMLAudioElement>('audio[data-recording-id]').forEach(track);
}
