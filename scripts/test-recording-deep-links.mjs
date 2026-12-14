import assert from 'node:assert/strict';
import test from 'node:test';
import { recordingIdFor, topRecordingIdFor, recordingRoute } from '../src/lib/recording-links.mjs';

test('Pierce modes have different stable identifiers and TOP uses the same WECKER recording', () => {
  assert.equal(recordingIdFor('pierce-duofon',0), 'pierce-wecker');
  assert.equal(recordingIdFor('pierce-duofon',1), 'pierce-signal');
  assert.equal(topRecordingIdFor('pierce'), recordingIdFor('pierce-duofon',0));
});
test('Citizen TOP and room use one id; unknown id and bad array index are untracked', () => {
  assert.equal(topRecordingIdFor('citizen'), recordingIdFor('citizen-alarm',0));
  assert.equal(recordingIdFor('pierce-duofon',2), undefined);
  assert.equal(recordingIdFor('constructor',0), undefined);
  assert.equal(topRecordingIdFor('not-a-watch'), undefined);
});
test('deep-links retain localization, with independent recording fragments', () => {
  assert.equal(recordingRoute('/how-they-ring/','citizen-alarm'), '/how-they-ring/#listen-citizen-alarm');
  assert.equal(recordingRoute('/en/how-they-ring/','pierce-signal'), '/en/how-they-ring/#listen-pierce-signal');
  assert.equal(recordingRoute('/de/how-they-ring/#stale','pierce-wecker'), '/de/how-they-ring/#listen-pierce-wecker');
});
