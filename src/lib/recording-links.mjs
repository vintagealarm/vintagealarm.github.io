// Stable recording identifiers are independent from filenames and translations.
const watchSoundIds = Object.freeze({
  'cyma-time-o-vox': ['cyma-time-o-vox'],
  'pierce-duofon': ['pierce-wecker', 'pierce-signal'],
  'wittnauer-10wa': ['wittnauer-10wa'],
  'citizen-alarm': ['citizen-alarm'],
  'basis-alarm': ['basis-alarm'],
  'westclox-watchlarm': ['westclox-watchlarm'],
  'arsa-blind-alarm': ['arsa-blind-alarm']
});

export const recordingIdFor = (watchSlug, index = 0) =>
  Object.hasOwn(watchSoundIds, watchSlug) ? watchSoundIds[watchSlug][index] : undefined;

export const topRecordingIdFor = (id) =>
  id === 'pierce' ? recordingIdFor('pierce-duofon', 0) :
  id === 'citizen' ? recordingIdFor('citizen-alarm', 0) : undefined;

export const recordingRoute = (listenHref, id) => id ? String(listenHref).split('#')[0] + '#listen-' + id : listenHref;
export const DOM_RECORDING_RESET = 'va-recording-reset';
