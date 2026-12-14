// Published recording links are independent of list order, filenames and translations.
const watchSoundIds = Object.freeze({
  'cyma-time-o-vox': 'cyma-time-o-vox',
  'wittnauer-10wa': 'wittnauer-10wa',
  'citizen-alarm': 'citizen-alarm',
  'basis-alarm': 'basis-alarm',
  'westclox-watchlarm': 'westclox-watchlarm',
  'arsa-blind-alarm': 'arsa-blind-alarm'
});

const pierceSoundIds = Object.freeze({
  '17b16950-6826-473f-8ba0-e5e891fb1bbd': 'pierce-wecker',
  '7ee4f3e8-7035-4031-8477-c69db0c974a7': 'pierce-signal'
});

export const recordingIdFor = (watchSlug, recordingUuid) =>
  watchSlug === 'pierce-duofon'
    ? (Object.hasOwn(pierceSoundIds, recordingUuid) ? pierceSoundIds[recordingUuid] : undefined)
    : (Object.hasOwn(watchSoundIds, watchSlug) ? watchSoundIds[watchSlug] : undefined);

export const topRecordingIdFor = (id) =>
  id === 'pierce' ? 'pierce-wecker' :
  id === 'citizen' ? watchSoundIds['citizen-alarm'] : undefined;

export const recordingRoute = (listenHref, id) => id ? String(listenHref).split('#')[0] + '#listen-' + id : listenHref;
