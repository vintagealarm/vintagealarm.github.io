import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const js=fs.readFileSync(new URL('./worker.js',import.meta.url),'utf8');
const f=js.indexOf('function recordingPlaysBlock(data)');
assert.ok(f>=0,'private dashboard rendering missing');
const i=js.indexOf('function render(data)',f);
const render=vm.runInNewContext(js.slice(f,i)+'\nrecordingPlaysBlock', {esc:s=>String(s).replace(/[<>]/g,''),n:n=>String(n)});
test('do not invent zero before measurement or on fetch failure', () => {
  assert.match(render({}), /取得できません/);
  assert.match(render({recordingPlays:{available:true,observedFrom:null}}), /未計測/);
  assert.match(render({recordingPlays:{available:true,observedFrom:'2026-12-14T00:00:00Z',windowEnd:'2026-12-13T00:00:00Z'}}), /未計測/);
});
test('TOP, listening room and total are separate; unrecognized IDs never render', () => {
  const body=render({recordingPlays:{available:true,observedFrom:'2026-12-14T00:00:00Z',windowEnd:'2026-12-15T00:00:00Z',rangeRounded:true,rows:[{id:'pierce-signal',top:0,room:3,plays:3},{id:'<script>',top:0,room:1,plays:1}]}});
  assert.match(body,/Pierce Duofon · SIGNAL/);
  assert.match(body,/>TOP</);
  assert.match(body,/>試聴室</);
  assert.match(body,/1時間単位/);
  assert.doesNotMatch(body,/<script>/);
});
