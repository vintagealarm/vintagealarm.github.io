// Build with PUBLIC_RECORDING_PLAY_ENABLED=true. All requests are intercepted;
// no site, telemetry service or production data is contacted.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import worker from '../cloudflare/analytics-dashboard/entry-worker.js';
import { RECORDING_IDS, RECORDING_PLAY_ORIGIN, isValidRecordingPlay } from '../cloudflare/analytics-dashboard/recording-play.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({
  channel: process.env.RECORDING_BROWSER_CHANNEL || undefined, headless: true,
  args: ['--mute-audio','--disable-background-networking'],
});
const root=resolve('dist');
const origin=RECORDING_PLAY_ORIGIN;
const sink='https://vintage-alarm-analytics.orima1995.workers.dev/api/recording-play';
const events=[], errors=[];
const type={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',m4a:'audio/mp4',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav'};
const wait=async n=>{
  const end=Date.now()+3500;
  while(events.length<n && Date.now()<end) await new Promise(resolve=>setTimeout(resolve,35));
  assert.equal(events.length,n,JSON.stringify(events.slice(-4)));
};
try {
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror',err=>errors.push(String(err)));
  const capture=async route=>{
    const req=route.request();
    const url=new URL(req.url());
    if(req.url()===sink){
      const headers=req.headers();
      const event=req.postDataJSON();
      if(headers.origin!==origin||headers.cookie||headers.referer||!isValidRecordingPlay(event)) errors.push('invalid POST: '+JSON.stringify(headers));
      events.push(event);
      return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':origin}});
    }
    if(url.origin!==origin) return route.abort();
    const file=resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
    const mime=type[file.split('.').pop()];
    if(!file.startsWith(root+sep)||!mime) return route.abort();
    const body=await readFile(file);
    const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers().range||'');
    if(match){
      const from=Number(match[1]), to=match[2]?Number(match[2]):body.length-1;
      return route.fulfill({status:206,contentType:mime,body:body.subarray(from,to+1),
        headers:{'Accept-Ranges':'bytes','Content-Range':'bytes '+from+'-'+to+'/'+body.length}});
    }
    return route.fulfill({status:200,contentType:mime,body});
  };
  await context.route('**/*',async route=>{try{await capture(route);}catch(err){errors.push(String(err));await route.abort();}});
  const play=locator=>locator.evaluate(a=>a.play());
  const pause=locator=>locator.evaluate(a=>a.pause());
  for(const locale of ['ja','en','de']){
    const path=origin+(locale==='ja'?'/':'/'+locale+'/');
    const initial=events.length;
    await page.goto(path);
    const buttons=page.locator('.ring-play');
    assert.equal(await buttons.count(),2);
    await buttons.first().click();
    await buttons.last().click();
    await wait(initial+2);
    assert.equal(await page.locator('audio').evaluateAll(nodes=>nodes.every(a=>!a.paused&&a.currentTime>0)),true);
    assert.deepEqual(events.slice(initial).map(x=>x.id).sort(),['citizen-alarm','pierce-wecker']);
    assert.ok(events.slice(initial).every(x=>x.surface==='top'&&x.locale===locale));
    await buttons.first().click();
    await buttons.last().click();
    await buttons.first().click();
    await wait(initial+3);
    await buttons.first().click();
    assert.equal(events.at(-1).id,'pierce-wecker');
    await page.goto(path+'how-they-ring/#listen-pierce-signal');
    const room=page.locator('audio[data-recording-id]');
    assert.equal(await room.count(),8);
    await page.waitForTimeout(100);
    assert.equal(events.length,initial+3);
    for(const id of RECORDING_IDS){
      const a=page.locator('audio[data-recording-id="'+id+'"]');
      const n=events.length;
      await play(a);await wait(n+1);await pause(a);
      assert.deepEqual([events[n].id,events[n].surface,events[n].locale],[id,'room',locale]);
    }
    const a=room.first();
    const n=events.length;
    await play(a);await page.waitForTimeout(700);await pause(a);
    assert.equal(events.length,n);
    await a.evaluate(async a=>{
      a.currentTime=a.duration-0.15;
      const ended=new Promise(resolve=>a.addEventListener('ended',()=>resolve(),{once:true}));
      await a.play();await ended;
    });
    await play(a);await wait(n+1);await pause(a);
    console.log(locale+': 2 TOP simultaneous, explicit stop/replay, 8 room recordings, pause/resume and natural-end replay PASS');
  }
  const total=events.length;
  assert.equal(new Set(events.map(e=>e.eventId)).size,total);
  await page.goto(origin+'/how-they-ring/');
  const first=page.locator('audio').first();
  await first.evaluate(async a=>{
    a.load(); await new Promise(resolve=>a.addEventListener('loadedmetadata',resolve,{once:true}));
    a.currentTime=2; await new Promise(resolve=>a.addEventListener('seeked',resolve,{once:true}));
    a.muted=true;await a.play();
  });
  await page.waitForTimeout(750); assert.equal(events.length,total);
  await first.evaluate(a=>{a.muted=false;});await wait(total+1);await pause(first);
  for(const path of ['lab/how-they-ring/','?__va_analytics=off']){
    await page.goto(origin+'/'+path);
    await play(page.locator('audio').first()); await page.waitForTimeout(750);
    assert.equal(events.length,total+1);
  }
  assert.deepEqual(errors,[]);
  console.log('Seek, mute, unmute, lab exclusion, opt-out, request origin/privacy and unique nonce PASS ('+events.length+' local posts)');
  await context.close();

  const admin=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const dash=await admin.newPage();
  const password=crypto.randomUUID();
  const html=await (await worker.fetch(new Request('https://dashboard.test/',{
    headers:{Authorization:'Basic '+btoa('admin:'+password)}
  }),{DASHBOARD_PASSWORD:password})).text();
  const data={status:'partial',total:1,windowStart:'2026-12-10T00:00:00Z',windowEnd:'2026-12-14T00:00:00Z',
   rows:RECORDING_IDS.map((id,i)=>({id,top:0,room:i?0:1,plays:i?0:1,locales:{ja:i?0:1,en:0,de:0}}))};
  await admin.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.pathname==='/')return route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html});
    if(url.pathname==='/api/recording-plays')return route.fulfill({json:{...data,range:url.searchParams.get('range')}});
    return route.fulfill({status:503,json:{error:'offline traffic fixture'}});
  });
  await dash.goto('https://dashboard.test/');
  await dash.locator('#recording-results table').first().waitFor({timeout:4000});
  await dash.locator('#recording-results summary').click();
  for(const width of [320,390,1280]){
    await dash.setViewportSize({width,height:850});
    assert.equal(await dash.locator('#recording-plays').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    assert.equal(await dash.locator('#recording-results tbody tr').count(),16);
  }
  console.log('Analytics independent of traffic outage; authenticated section 320/390/1280 PASS');
  await admin.close();
} finally {
  await browser.close();
}
