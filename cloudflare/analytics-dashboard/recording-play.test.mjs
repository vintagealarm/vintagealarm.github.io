import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  cleanRecordingPlayStore, isValidRecordingPlay, readRecordingPlays,
  RECORDING_IDS, RECORDING_PLAY_ORIGIN, recordingPlayIngest, recordingPlayStoreRequest, writeRecordingPlay,
} from "./recording-play.mjs";

import worker, { ArrivalProbeStore } from "./entry-worker.js";
const T = Date.UTC(2026, 11, 14, 5);
const MINUTE = 60_000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const iso = (time) => new Date(time).toISOString();
const event = (extra = {}) => ({
  id: "pierce-wecker", surface: "top", locale: "ja", eventId: randomUUID(), ...extra,
});
const url = "https://worker.invalid/api/recording-play";
function storage() {
  const db = new DatabaseSync(":memory:");
  return {
    db,
    sql: { exec(sql, ...args) {
      if (sql.trim().endsWith(";")) { db.exec(sql); return { toArray: () => [] }; }
      const statement = db.prepare(sql);
      if (/^\s*select/i.test(sql)) return { toArray: () => statement.all(...args) };
      statement.run(...args);
      return { toArray: () => [] };
    } },
    transactionSync(run) {
      db.exec("BEGIN");
      try { const result = run(); db.exec("COMMIT"); return result; }
      catch (error) { db.exec("ROLLBACK"); throw error; }
    },
    scheduled: null,
    async getAlarm() { return this.scheduled; },
    async setAlarm(time) { this.scheduled = time; },
  };
}
function req(body, options = {}) {
  const { headers = {}, method = "POST", requestUrl = url, ...rest } = options;
  return new Request(requestUrl, {
    method,
    headers: {
      Origin: RECORDING_PLAY_ORIGIN,
      "Content-Type": "text/plain; charset=UTF-8",
      ...headers,
    },
    ...(["GET", "HEAD", "OPTIONS"].includes(method) ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
    ...rest,
  });
}
function fixtures(s = storage()) {
  const names = [], calls = [], edgeKeys = [];
  const env = {
    RECORDING_PLAY_ENABLED:"true", RECORDING_PLAY_FROM:"2026-09-10T00:00:00.000Z", DASHBOARD_PASSWORD:randomUUID(),
    RECORDING_PLAY_GATE: { async limit({ key }) { edgeKeys.push(key); return { success: true }; } },
    ARRIVAL_PROBE_STORE: { getByName(name) {
      names.push(name);
      return { async fetch(url, init) {
        const r = new Request(url, init);
        calls.push(r.clone());
        return recordingPlayStoreRequest(r, s, env);
      } };
    } },
  };
  return { s, env, names, calls, edgeKeys };
}

test("all 30 permitted track, surface, locale combinations only", () => {
  const valid = RECORDING_IDS.flatMap((id) => ["top", "room"].flatMap((surface) =>
    ["ja", "en", "de"].map((locale) => event({ id, surface, locale }))))
    .filter(isValidRecordingPlay);
  assert.equal(valid.length, 30);
  assert.equal(valid.filter((v) => v.surface === "top").length, 6);
  for (const invalid of [
    event({ id: "file.m4a" }), event({ id: "pierce-signal" }), event({ surface: "preview" }),
    event({ locale: "fr" }), event({ eventId: "not-uuid" }), event({ user: "abc" }), event({ url: "https://example.com/" }),
    [], null, 7,
  ]) assert.equal(isValidRecordingPlay(invalid), false);
});

test("denies wrong / absent origin, unsupported method, query strings and malformed payloads before reaching the object", async () => {
  const { env, calls, edgeKeys } = fixtures();
  for (const [request, status] of [
    [req(event(), { headers: { Origin: "https://example.org" } }), 403],
    [new Request(url, { method: "POST", body: JSON.stringify(event()) }), 403],
    [req(event(), { method: "GET" }), 405],
    [req(event(), { headers: { "Content-Type": "application/json" } }), 415],
    [req(event(), { headers: { "Sec-Fetch-Mode": "no-cors" } }), 403],
    [req(event(), { requestUrl: url + "?anything=1" }), 404],
    [req("{broken"), 400],
    [req("x".repeat(257)), 413],
    [req(event(), { headers: { "Content-Length": "99999" } }), 413],
    [req(event({ id: "pierce-signal" })), 422],
  ]) {
    const r = await recordingPlayIngest(request, env);
    assert.equal(r.status, status);
    assert.equal(r.headers.get("Cache-Control"), "no-store");
  }
  assert.equal(calls.length, 0);
  assert.equal(edgeKeys.length, 0);
});

test("preflight and accepted play emit no contents, use isolated object and pass no visitor headers", async () => {
  const { env, names, calls, edgeKeys } = fixtures();
  const preflight = await recordingPlayIngest(req(null, {
    method: "OPTIONS", headers: { "Access-Control-Request-Method": "POST" },
  }), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), RECORDING_PLAY_ORIGIN);
  const v = event();
  assert.equal((await recordingPlayIngest(req(v, {
    headers: { "CF-Connecting-IP": "192.0.2.4", Cookie: "id=private", Referer: "https://example.org/private" },
  }), env)).status, 204);
  assert.deepEqual(names, ["recording-plays-v1"]);
  assert.deepEqual(edgeKeys, ["recording-plays-v1"]);
  assert.equal(calls[0].headers.get("CF-Connecting-IP"), null);
  assert.equal(calls[0].headers.get("Referer"), null);
  assert.equal(calls[0].headers.get("Cookie"), null);
  assert.deepEqual(await calls[0].json(), v);
});

test("edge rate gate fails closed and 429 protects the Durable Object before forwarding", async () => {
  const { env, calls } = fixtures();
  env.RECORDING_PLAY_GATE = undefined;
  assert.equal((await recordingPlayIngest(req(event()), env)).status, 503);
  env.RECORDING_PLAY_GATE = { async limit() { return { success: false }; } };
  assert.equal((await recordingPlayIngest(req(event()), env)).status, 429);
  assert.equal(calls.length, 0);
});

test("replays deduplicated atomically; source and language totals reconcile; only short-lived hashed receipts", async () => {
  const s = storage();
  const a = event();
  assert.equal(await writeRecordingPlay(s, a, T), 204);
  await Promise.all(Array.from({ length: 6 }, () => writeRecordingPlay(s, a, T + 2000)));
  await writeRecordingPlay(s, event({ surface: "room", locale: "de" }), T + 3000);
  await writeRecordingPlay(s, event({ id: "pierce-signal", surface: "room", locale: "en" }), T + 5000);
  const out = readRecordingPlays(s, iso(T), iso(T + HOUR), T + HOUR,T);
  assert.equal(out.total, 3);
  assert.deepEqual(out.rows.find((r) => r.id === "pierce-wecker"),
    { id: "pierce-wecker", plays: 2, top: 1, room: 1, locales: { ja: 1, en: 0, de: 1 } });
  const receipts = s.db.prepare("SELECT * FROM recording_play_receipts").all();
  assert.equal(receipts.length, 3);
  assert.ok(receipts.every((r) => /^[0-9a-f]{64}$/.test(r.receipt) && r.receipt !== a.eventId));
  assert.equal(s.scheduled, T + 15 * MINUTE);
  await cleanRecordingPlayStore(s, T + 16 * MINUTE);
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM recording_play_receipts").get().n, 0);
  assert.equal(readRecordingPlays(s, iso(T), iso(T + HOUR), T + HOUR,T).total, 3);
});

test("each hard-window budget caps writes and resets independently", async () => {
  const s = storage();
  for (let i = 0; i < 48; i++) assert.equal(await writeRecordingPlay(s, event(), T), 204);
  assert.equal(await writeRecordingPlay(s, event(), T + 1), 429);
  for (let i = 48; i < 1200; i++) assert.equal(await writeRecordingPlay(s, event(), T + Math.floor(i / 48) * MINUTE), 204);
  assert.equal(await writeRecordingPlay(s, event(), T + HOUR), 429);
  assert.equal(await writeRecordingPlay(s, event(), T + DAY), 204);
  assert.equal(readRecordingPlays(s, iso(T), iso(T + HOUR), T + HOUR,T).total, 1200);
});

test("write switch, auth and dedicated GET fail closed; signed routes never read this object", async () => {
  const {env,calls,s}=fixtures();
  const v=event();
  const request=(path,authenticated=true,method="GET")=>new Request("https://worker.invalid"+path,{
    method,headers:authenticated?{Authorization:"Basic "+btoa("admin:"+env.DASHBOARD_PASSWORD)}:{},
  });
  const path="/api/recording-plays";
  const disabled={...env,RECORDING_PLAY_ENABLED:"false"};
  assert.equal((await worker.fetch(req(v),disabled)).status,503);
  assert.equal((await worker.fetch(req(v),{...env,DASHBOARD_PASSWORD:""})).status,503);
  assert.equal((await worker.fetch(req(v),{...env,RECORDING_PLAY_FROM:""})).status,503);
  assert.equal((await worker.fetch(req(v),{...env,RECORDING_PLAY_FROM:iso(Date.now()+DAY)})).status,503);
  assert.equal((await worker.fetch(request(path,false),env)).status,401);
  assert.equal((await worker.fetch(request(path),{...env,DASHBOARD_PASSWORD:""})).status,503);
  assert.equal((await worker.fetch(request(path,true,"POST"),env)).status,405);
  assert.equal((await worker.fetch(request(path+"?range=bogus"),env)).status,400);
  assert.equal((await worker.fetch(request(path+"?range=custom&start=x&end=y"),env)).status,400);
  assert.equal((await worker.fetch(request("/api/ai-export",false),env)).ok,false);
  assert.equal((await worker.fetch(request("/recording/query",false),env)).ok,false);
  assert.equal(calls.length,0);
  const noStart=await worker.fetch(request(path),disabled);
  assert.equal(noStart.status,200);
  assert.equal((await noStart.json()).status,"disabled");
  assert.equal((await worker.fetch(request(path),{...env,ARRIVAL_PROBE_STORE:null})).status,503);
  const post=await worker.fetch(req(v),env);
  assert.equal(post.status,204);assert.equal(await post.text(),"");
  const now=Date.now();
  for(const ago of [HOUR,4*DAY,40*DAY]) await writeRecordingPlay(s,event(),now-ago);
  for(const [range,n] of [['24h',1],['30d',2],['all',3]]){
    const read=await worker.fetch(request(path+'?range='+range),env);
    assert.equal(read.status,200);
    assert.match(read.headers.get('Cache-Control'),/no-store/);
    assert.equal(read.headers.get("Access-Control-Allow-Origin"),null);
    const data=await read.json();
    assert.equal(data.total,n,range);
    assert.equal(data.rows.length,8);
    assert.equal(data.range,range);
    assert.equal(JSON.stringify(data).includes('receipt'),false);
  }
});

test("only complete UTC minutes; no data before deployment; zero after coverage; sums retained past 365 days", async () => {
  const s=storage();
  const read=(a,b,now=b)=>readRecordingPlays(s,iso(a),iso(b),now,T);
  assert.equal(read(T-HOUR,T).status,'unmeasured');
  assert.equal(read(T-HOUR,T).total,null);
  assert.equal(read(T-HOUR,T+HOUR).status,'partial');
  assert.equal(read(T,T+HOUR).total,0);
  assert.equal(read(T,T+HOUR).status,'measured');
  await writeRecordingPlay(s,event(),T+MINUTE-1);
  await writeRecordingPlay(s,event(),T+MINUTE);
  await writeRecordingPlay(s,event(),T+2*MINUTE);
  assert.equal(read(T+MINUTE,T+2*MINUTE).total,1);
  assert.equal(read(T,T+2*MINUTE+30_000).total,2);
  await cleanRecordingPlayStore(s,T+366*DAY);
  assert.equal(read(T,T+366*DAY).total,3);
  assert.equal(read(T+2*MINUTE,T),null);
  const denied=await recordingPlayStoreRequest(req({}, {requestUrl:"https://worker.invalid/recording/query"}),s);
  assert.equal(denied.status,404);
});

test('only separated named object accepts recording operations and no public readback',async()=>{
  const store=storage();
  const ctx={storage:store,id:{name:'recording-plays-v1'}};
  const {env}=fixtures(store);
  const instance=new ArrivalProbeStore(ctx,env);
  const r=req(event(),{requestUrl:'https://recording-play.internal/recording/write'});
  assert.equal((await instance.fetch(r.clone())).status,204);
  assert.equal((await instance.fetch(new Request('https://arrival-probe.internal/health',{method:'HEAD'}))).status,404);
  const tables=store.db.prepare("select name from sqlite_master where type='table'").all().map(x=>x.name);
  assert.ok(tables.every(name=>name.startsWith('recording_play_')));
  const existing=new ArrivalProbeStore({storage:storage(),id:{name:'arrival'}},env);
  assert.equal((await existing.fetch(r)).status,404);
});
test('a genuine signed export and ordinary Analytics never query recordings', async()=>{
  const {env,calls}=fixtures();
  const headers={Authorization:'Basic '+btoa('admin:'+env.DASHBOARD_PASSWORD)};
  Object.assign(env,{CF_API_TOKEN:'local-only',CF_ACCOUNT_ID:'local-only',
    ANALYTICS_FETCH: async (_url,options)=>{
      const body=JSON.parse(options.body);
      const accounts=body.query.includes("VintageAlarmTrend") ? [{totals:[],acquisition:[],navigation:[]}]
        : [Object.fromEntries(["total","pages","channels","referers","flowSummary","flows","entries","countries","devices"].map(k=>[k,[]]))];
      return Response.json({data:{viewer:{accounts}}});
    }
  });
  const root='https://worker.invalid';
  const share=await worker.fetch(new Request(root+'/api/ai-share-link?range=24h&ttl=900',{headers}),env);
  assert.equal(share.status,200);
  const signed=await share.json();
  for(const request of [new Request(signed.url),new Request(root+'/api/analytics?range=24h',{headers})]){
    const result=await worker.fetch(request,env);
    assert.equal(result.status,200);
    assert.doesNotMatch(await result.text(),/recording[_-]?plays?|pierce-wecker/i);
  }
  assert.equal(calls.filter(r=>r.url.includes('recording-play.internal')).length,0);
});
test('CUSTOM is midnight to midnight JST even across a US daylight saving transition', async()=>{
  const {env,s}=fixtures();
  const date='2026-11-01';
  const from=Date.parse(date+'T00:00:00+09:00');
  for(const t of [from-1,from,from+DAY-1,from+DAY])await writeRecordingPlay(s,event(),t);
  const r=await worker.fetch(new Request('https://worker.invalid/api/recording-plays?range=custom&start='+date+'&end='+date,{
    headers:{Authorization:'Basic '+btoa('admin:'+env.DASHBOARD_PASSWORD)}
  }),env);
  assert.equal(r.status,200);
  const d=await r.json();
  assert.equal(d.windowStart,iso(from));assert.equal(d.windowEnd,iso(from+DAY));
  assert.equal(d.total,2);
});
