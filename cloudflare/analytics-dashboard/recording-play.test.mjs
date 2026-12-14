import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  attachRecordingPlays, cleanRecordingPlayStore, isValidRecordingPlay, readRecordingPlays,
  RECORDING_IDS, RECORDING_PLAY_ORIGIN, recordingPlayIngest, recordingPlayStoreRequest, writeRecordingPlay,
} from "./recording-play.mjs";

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
    RECORDING_PLAY_GATE: { async limit({ key }) { edgeKeys.push(key); return { success: true }; } },
    ARRIVAL_PROBE_STORE: { getByName(name) {
      names.push(name);
      return { async fetch(url, init) {
        const r = new Request(url, init);
        calls.push(r.clone());
        return recordingPlayStoreRequest(r, s);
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
  const out = readRecordingPlays(s, iso(T), iso(T + HOUR), T + HOUR);
  assert.equal(out.total, 3);
  assert.deepEqual(out.rows.find((r) => r.id === "pierce-wecker"),
    { id: "pierce-wecker", plays: 2, top: 1, room: 1, locales: { ja: 1, en: 0, de: 1 } });
  const receipts = s.db.prepare("SELECT * FROM recording_play_receipts").all();
  assert.equal(receipts.length, 3);
  assert.ok(receipts.every((r) => /^[0-9a-f]{64}$/.test(r.receipt) && r.receipt !== a.eventId));
  assert.equal(s.scheduled, T + 15 * MINUTE);
  await cleanRecordingPlayStore(s, T + 16 * MINUTE);
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM recording_play_receipts").get().n, 0);
  assert.equal(readRecordingPlays(s, iso(T), iso(T + HOUR), T + HOUR).total, 3);
});

test("each hard-window budget caps writes and resets independently", async () => {
  const s = storage();
  for (let i = 0; i < 48; i++) assert.equal(await writeRecordingPlay(s, event(), T), 204);
  assert.equal(await writeRecordingPlay(s, event(), T + 1), 429);
  for (let i = 48; i < 1200; i++) assert.equal(await writeRecordingPlay(s, event(), T + Math.floor(i / 48) * MINUTE), 204);
  assert.equal(await writeRecordingPlay(s, event(), T + HOUR), 429);
  assert.equal(await writeRecordingPlay(s, event(), T + DAY), 204);
  assert.equal(readRecordingPlays(s, iso(T), iso(T + HOUR), T + HOUR).total, 1200);
});

test("read guard, measured coverage, rounded windows and retention explicitly represented", async () => {
  const s = storage();
  await writeRecordingPlay(s, event(), T + 15 * MINUTE);
  const out = readRecordingPlays(s, iso(T + 8 * MINUTE), iso(T + 21 * MINUTE), T + 23 * MINUTE);
  assert.equal(out.total, 1);
  assert.equal(out.precision, "hour");
  assert.equal(out.rangeRounded, true);
  assert.equal(out.windowStart, iso(T));
  assert.equal(out.windowEnd, iso(T + 23 * MINUTE));
  assert.equal(out.retentionDays, 365);
  assert.equal(out.observedFrom, iso(T + 15 * MINUTE));
  assert.equal(readRecordingPlays(s, "taco", "burrito", T), null);
  await cleanRecordingPlayStore(s, T + 366 * DAY);
  assert.equal(s.db.prepare("SELECT COUNT(*) AS n FROM recording_play_hours").get().n, 0);
  const denied = await recordingPlayStoreRequest(req({ start: iso(T), end: iso(T + HOUR) }, {
    requestUrl: "https://worker.invalid/recording/query",
  }), s);
  assert.equal(denied.status, 404);
});

test("dashboard helper queries aggregates and distinguishes unavailable from zero", async () => {
  const { env, s } = fixtures();
  const now = Date.now();
  await writeRecordingPlay(s, event(), now - MINUTE);
  const payload = { windowStart: iso(now - HOUR), windowEnd: iso(now + MINUTE) };
  const withPlays = await attachRecordingPlays(payload, env);
  assert.equal(withPlays.recordingPlays.available, true);
  assert.equal(withPlays.recordingPlays.total, 1);
  assert.equal(withPlays.recordingPlays.rows.length, 8);
  assert.equal((await attachRecordingPlays(payload, {})).recordingPlays.total, null);
});
