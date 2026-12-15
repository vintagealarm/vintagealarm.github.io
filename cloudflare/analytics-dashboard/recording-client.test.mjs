import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const client = '../../src/lib/recording-play.mjs';
const hasClient = fs.existsSync(new URL(client,import.meta.url));
const { observeRecording, installRecordingMetrics } = hasClient ? await import(client) : {};
const endpoint='https://vintage-alarm-analytics.orima1995.workers.dev/api/recording-play';

function fixture(){
  const events=[];
  const audio=Object.assign(new EventTarget(), { currentTime:0, paused:false, seeking:false, readyState:4, muted:false, volume:1, playbackRate:1, dataset:{ recordingId:'pierce-wecker', recordingLocale:'ja', recordingSurface:'top' } });
  let t=0;
  const tick=(ms, type='timeupdate', advance=ms)=>{
    t+=ms;
    audio.currentTime+=advance/1000;
    audio.dispatchEvent(new Event(type));
  };
  return {audio, tick, events, clock:()=>t};
}
function play(f=fixture()){
  assert.equal(typeof observeRecording,'function');
  observeRecording(f.audio,()=>f.events.push(1),f.clock);
  f.tick(0,'playing');
  return f;
}
test('seeking latch survives timeupdate before seeked and resumes without another playing',()=>{
  const {audio,tick,events}=play();
  tick(100);
  audio.seeking=true; tick(0,'seeking');
  audio.seeking=false; tick(1000,'timeupdate',900); tick(0,'seeked');
  assert.equal(events.length,0);
  tick(320);
  assert.equal(events.length,1);
  tick(200,'waiting'); tick(500,'playing'); tick(1000);
  assert.equal(events.length,1);
});
test('blocked play, loading, error, abort, new source and discontinuity do not count',()=>{
  for(const type of ['error','abort','emptied','loadstart','waiting']){
    const {tick,events}=play();
    tick(0,type); tick(800);
    assert.equal(events.length,0,type);
  }
  const {tick,events}=play();
  tick(100,'timeupdate',3000); tick(250); assert.equal(events.length,0);
});
test('muting prevents accumulation; unmute permits progress; pause/resume never double-counts',()=>{
  const {audio,tick,events}=play();
  audio.muted=true; tick(850,'volumechange'); tick(1000);
  audio.muted=false; audio.volume=0; tick(0,'volumechange'); tick(900);
  audio.volume=1; tick(0,'volumechange'); tick(250);
  assert.equal(events.length,0);
  audio.paused=true; tick(35,'pause'); tick(500);
  audio.paused=false; tick(0,'playing'); tick(200);
  assert.equal(events.length,1);
  tick(0,'pause'); tick(0,'playing'); tick(500);
  assert.equal(events.length,1);
});
test('parallel play is independent, explicit stop and natural end allow replay, abort clears partial progress',()=>{
  const a=play(), b=play();
  for(const f of [a,b]){f.tick(450);f.tick(500);assert.equal(f.events.length,1)}
  for(const type of ['va-recording-stop','ended']){
    a.tick(0,type);a.tick(0,'playing');a.tick(420);
  }
  assert.equal(a.events.length,3);
  assert.equal(b.events.length,1);
  const c=play();c.tick(250);c.tick(0,'abort');c.tick(0,'playing');c.tick(250);
  assert.equal(c.events.length,0);
});
test('origin/page guards, opt-out at init and at send, no storage access or request failure blocks playback',async()=>{
  assert.equal(typeof installRecordingMetrics,'function');
  for(const mode of ['ok','off','query','fragment','storage','error','disabledLater','test','lab','failed']){
    const a=fixture(), calls=[];
    const win={
      location:new URL('https://vintagealarm.github.io/'+({test:'',lab:'lab/how-they-ring/',query:'?__va_analytics=off',fragment:'#listen-x?__va_analytics=off'}[mode]||'')),
      document:{documentElement:{dataset:{vaAnalytics:mode==='off'?'off':undefined}},querySelectorAll:()=>[a.audio]},
      localStorage:{getItem:k=>{assert.equal(k,'vintageAlarmAnalyticsOptOut');if(mode==='error')throw Error();return mode==='storage'?'1':null;}},
      crypto,performance:{now:a.clock},fetch:(url,options)=>{calls.push({url,options});if(mode==='failed')throw Error('offline');return Promise.resolve();}
    };
    if(mode==='test')win.location=new URL('https://example.test/');
    installRecordingMetrics(win);
    if(mode==='disabledLater')win.localStorage.getItem=()=>'1';
    a.tick(800);assert.equal(calls.length,0);a.tick(0,'playing');a.tick(500);
    assert.equal(calls.length, ['ok','failed'].includes(mode)?1:0,mode);
    if(calls.length){
      const [{url,options}]=calls;
      assert.equal(url,endpoint);
      assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');assert.equal(options.keepalive,true);
      assert.equal(options.redirect,'error');assert.equal(options.method,'POST');
      assert.deepEqual(Object.keys(JSON.parse(options.body)).sort(),['eventId','id','locale','surface']);
    }
  }
});
test('a waiting signal inside seek must not require another playing after seeked',()=>{
  const {audio,tick,events}=play();
  audio.seeking=true;tick(0,'seeking');tick(0,'waiting');
  audio.seeking=false;tick(0,'seeked');tick(500);
  assert.equal(events.length,1);
});
test('pause timeupdate and TOP stop preserve the last real 210ms before rewind',()=>{
  for(const type of ['pause','va-recording-stop']){
    const {audio,tick,events}=play();
    tick(250);
    audio.paused=true;
    if(type==='pause') tick(210);
    tick(type==='pause'?0:210,type);
    assert.equal(events.length,1,type);
  }
});
test('a stop during a seek does not count the jump',()=>{
  const {audio,tick,events}=play();
  tick(250);audio.seeking=true;tick(0,'seeking');
  audio.paused=true;audio.seeking=false;tick(250,'va-recording-stop');
  assert.equal(events.length,0);
});
test('TOP samples pause before rewind',()=>{
  const s=fs.readFileSync(new URL('../../src/components/HomeListening.astro',import.meta.url),'utf8');
  assert.match(s,/audio\.pause\(\);\s*audio\.dispatchEvent\(new Event\('va-recording-stop'\)\);\s*audio\.currentTime = 0;/);
});
