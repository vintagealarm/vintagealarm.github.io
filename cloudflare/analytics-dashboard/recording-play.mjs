// Anonymous aggregate measurements for real audio playback, not people or audibility.
export const RECORDING_PLAY_PATH = "/api/recording-play";
export const RECORDING_PLAY_ORIGIN = "https://vintagealarm.github.io";
export const RECORDING_IDS = Object.freeze([
  "cyma-time-o-vox", "pierce-wecker", "pierce-signal", "wittnauer-10wa",
  "citizen-alarm", "basis-alarm", "westclox-watchlarm", "arsa-blind-alarm",
]);
const RECORDING_ID_SET = new Set(RECORDING_IDS);
const TOP_IDS = new Set(["pierce-wecker", "citizen-alarm"]);
const LANGS = new Set(["ja", "en", "de"]);
const BODY_LIMIT = 256;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const EVENT_TTL = 15 * MINUTE;
const RECEIPT_ALARM_PERIOD = 5 * MINUTE;
const RETENTION_DAYS = 365;
const HARD_CAP_MINUTE = 48;
const HARD_CAP_DAY = 1200;
const INTERNAL_ORIGIN = "https://recording-play.internal";
const DO_NAME = "recording-plays-v1";
const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const FIELDS = ["id", "surface", "locale", "eventId"];

export function isValidRecordingPlay(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).length !== FIELDS.length || !FIELDS.every((field) => Object.hasOwn(value, field))) return false;
  return RECORDING_ID_SET.has(value.id) && LANGS.has(value.locale) &&
    (value.surface === "room" || (value.surface === "top" && TOP_IDS.has(value.id))) &&
    typeof value.eventId === "string" && V4.test(value.eventId);
}

class BodyTooLarge extends Error {}
async function readJsonBounded(request) {
  const length = request.headers.get("Content-Length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > BODY_LIMIT)) throw new BodyTooLarge();
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const bytes = new Uint8Array(BODY_LIMIT);
  let used = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (used + value.byteLength > BODY_LIMIT) {
        // Never buffer a second copy of an oversized request.
        reader.cancel().catch(() => {});
        throw new BodyTooLarge();
      }
      bytes.set(value, used);
      used += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, used)));
}

function publicReply(status, cors = false) {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "Vary": "Origin",
  });
  if (cors) {
    headers.set("Access-Control-Allow-Origin", RECORDING_PLAY_ORIGIN);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  if (status === 429) headers.set("Retry-After", "60");
  if (status === 405) headers.set("Allow", "POST, OPTIONS");
  return new Response(null, { status, headers });
}

function stub(env) {
  return env.ARRIVAL_PROBE_STORE?.getByName?.(DO_NAME);
}

// Keep this separate from arrival data. Origin is a browser check, not proof
// of a human or a listening event. Reject malformed requests before the DO.
export async function recordingPlayIngest(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== RECORDING_PLAY_PATH || url.search) return publicReply(404);
  if (request.headers.get("Origin") !== RECORDING_PLAY_ORIGIN) return publicReply(403);
  if (request.method === "OPTIONS") {
    return publicReply(request.headers.get("Access-Control-Request-Method") === "POST" ? 204 : 405, true);
  }
  if (request.method !== "POST") return publicReply(405, true);
  if (!/^text\/plain(?:\s*;\s*charset\s*=\s*utf-8)?$/i.test(request.headers.get("Content-Type") || "")) {
    return publicReply(415, true);
  }
  const requestMode = request.headers.get("Sec-Fetch-Mode");
  if (requestMode && requestMode !== "cors") return publicReply(403, true);
  let event;
  try { event = await readJsonBounded(request); }
  catch (error) { return publicReply(error instanceof BodyTooLarge ? 413 : 400, true); }
  if (!isValidRecordingPlay(event)) return publicReply(422, true);
  try {
    // An intentionally shared coarse per-location limit. No source IP,
    // fingerprint, cookie, full URL, or user identifier is recorded or keyed.
    const limiter = env.RECORDING_PLAY_GATE;
    if (!limiter || typeof limiter.limit !== "function") return publicReply(503, true);
    if (!(await limiter.limit({ key: "recording-plays-v1" })).success) return publicReply(429, true);
    const store = stub(env);
    if (!store) return publicReply(503, true);
    const response = await store.fetch(INTERNAL_ORIGIN + "/recording/write", {
      method: "POST",
      headers: { "Content-Type": "text/plain; charset=UTF-8" },
      body: JSON.stringify(event),
    });
    return publicReply(response.status === 204 || response.status === 429 ? response.status : 503, true);
  } catch {
    // A collection failure must not affect playback and must not log raw payload.
    return publicReply(503, true);
  }
}

function initialize(sql) {
  sql.exec(
    "CREATE TABLE IF NOT EXISTS recording_play_hours (" +
    "hour_ms INTEGER NOT NULL, track_id TEXT NOT NULL, surface TEXT NOT NULL, locale TEXT NOT NULL, " +
    "plays INTEGER NOT NULL, PRIMARY KEY(hour_ms, track_id, surface, locale)) WITHOUT ROWID;" +
    "CREATE TABLE IF NOT EXISTS recording_play_receipts (" +
    "receipt TEXT PRIMARY KEY, expires_at INTEGER NOT NULL) WITHOUT ROWID;" +
    "CREATE INDEX IF NOT EXISTS recording_play_receipt_exp ON recording_play_receipts(expires_at);" +
    "CREATE TABLE IF NOT EXISTS recording_play_budget (" +
    "id INTEGER PRIMARY KEY CHECK(id=1), day_ms INTEGER NOT NULL, minute_ms INTEGER NOT NULL, " +
    "day_count INTEGER NOT NULL, minute_count INTEGER NOT NULL, first_at INTEGER NOT NULL);"
  );
}

function alignDown(value, step) { return Math.floor(value / step) * step; }
function alignUp(value, step) { return Math.ceil(value / step) * step; }

async function digest(eventId) {
  const sum = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(eventId));
  return [...new Uint8Array(sum)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function writeRecordingPlay(storage, event, now = Date.now()) {
  if (!isValidRecordingPlay(event)) return 422;
  const receipt = await digest(event.eventId);
  const sql = storage.sql;
  initialize(sql);
  const day = alignDown(now, DAY);
  const minute = alignDown(now, MINUTE);
  const hour = alignDown(now, HOUR);
  const result = storage.transactionSync(() => {
    const seen = sql.exec(
      "SELECT expires_at FROM recording_play_receipts WHERE receipt = ? AND expires_at > ?",
      receipt, now,
    ).toArray();
    if (seen.length) return "duplicate";
    const [state] = sql.exec("SELECT * FROM recording_play_budget WHERE id = 1").toArray();
    const dayCount = state?.day_ms === day ? state.day_count : 0;
    const minuteCount = state?.minute_ms === minute ? state.minute_count : 0;
    if (dayCount >= HARD_CAP_DAY || minuteCount >= HARD_CAP_MINUTE) return "limited";
    sql.exec("INSERT OR REPLACE INTO recording_play_receipts(receipt, expires_at) VALUES (?, ?)", receipt, now + EVENT_TTL);
    sql.exec(
      "INSERT INTO recording_play_hours(hour_ms, track_id, surface, locale, plays) VALUES (?, ?, ?, ?, 1) " +
      "ON CONFLICT(hour_ms, track_id, surface, locale) DO UPDATE SET plays = plays + 1",
      hour, event.id, event.surface, event.locale,
    );
    sql.exec(
      "INSERT OR REPLACE INTO recording_play_budget(id, day_ms, minute_ms, day_count, minute_count, first_at) " +
      "VALUES (1, ?, ?, ?, ?, ?)",
      day, minute, dayCount + 1, minuteCount + 1, state?.first_at ?? now,
    );
    return "recorded";
  });
  if (result === "recorded" && await storage.getAlarm() === null) {
    await storage.setAlarm(now + EVENT_TTL);
  }
  return result === "limited" ? 429 : 204;
}

// Only this named instance sets an alarm. No arrival or archive rows are changed.
export async function cleanRecordingPlayStore(storage, now = Date.now()) {
  const sql = storage.sql;
  initialize(sql);
  sql.exec("DELETE FROM recording_play_receipts WHERE expires_at <= ?", now);
  sql.exec("DELETE FROM recording_play_hours WHERE hour_ms < ?", alignDown(now - RETENTION_DAYS * DAY, HOUR));
  const [remaining] = sql.exec("SELECT MIN(expires_at) AS next_at FROM recording_play_receipts").toArray();
  if (remaining?.next_at != null) await storage.setAlarm(Math.max(now + RECEIPT_ALARM_PERIOD, remaining.next_at));
}

function parseRange(start, end, now) {
  if (typeof start !== "string" || typeof end !== "string" ||
      start.length > 32 || end.length > 32) return null;
  const a = Date.parse(start), b = Date.parse(end);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a || a > now) return null;
  const retainedFrom = alignDown(now - RETENTION_DAYS * DAY, HOUR);
  return {
    start: Math.max(retainedFrom, alignDown(a, HOUR)),
    end: alignUp(Math.min(b, now), HOUR),
    requestedStart: a,
    requestedEnd: b,
  };
}

export function readRecordingPlays(storage, start, end, now = Date.now()) {
  const window = parseRange(start, end, now);
  if (!window) return null;
  const sql = storage.sql;
  initialize(sql);
  const [state] = sql.exec("SELECT first_at FROM recording_play_budget WHERE id = 1").toArray();
  const rows = RECORDING_IDS.map((id) => ({
    id, plays: 0, top: 0, room: 0, locales: { ja: 0, en: 0, de: 0 },
  }));
  const byId = new Map(rows.map((row) => [row.id, row]));
  let total = 0;
  if (window.end > window.start) {
    for (const cell of sql.exec(
      "SELECT track_id, surface, locale, SUM(plays) AS plays FROM recording_play_hours " +
      "WHERE hour_ms >= ? AND hour_ms < ? GROUP BY track_id, surface, locale",
      window.start, window.end,
    ).toArray()) {
      const row = byId.get(cell.track_id);
      if (!row || !LANGS.has(cell.locale) || !["top", "room"].includes(cell.surface)) continue;
      const n = Number(cell.plays);
      if (!Number.isSafeInteger(n) || n < 0) continue;
      row[cell.surface] += n;
      row.locales[cell.locale] += n;
      row.plays += n;
      total += n;
    }
  }
  const coverageEnd = Math.min(window.end, now);
  return {
    available: true,
    total,
    rows,
    retentionDays: RETENTION_DAYS,
    precision: "hour",
    windowStart: new Date(Math.min(window.start, coverageEnd)).toISOString(),
    windowEnd: new Date(coverageEnd).toISOString(),
    requestedStart: start,
    requestedEnd: end,
    rangeRounded: window.start !== window.requestedStart || coverageEnd !== window.requestedEnd,
    observedFrom: Number.isFinite(state?.first_at) ? new Date(state.first_at).toISOString() : null,
  };
}

// Intended ONLY for internal stub dispatch within the exported DO class.
export async function recordingPlayStoreRequest(request, storage) {
  const url = new URL(request.url);
  if (url.origin !== INTERNAL_ORIGIN || request.method !== "POST") return new Response(null, { status: 404 });
  let value;
  try { value = await readJsonBounded(request); }
  catch { return new Response(null, { status: 400 }); }
  if (url.pathname === "/recording/write") {
    return new Response(null, { status: await writeRecordingPlay(storage, value) });
  }
  if (url.pathname === "/recording/query") {
    const result = readRecordingPlays(storage, value?.start, value?.end);
    return result ? Response.json(result) : new Response(null, { status: 400 });
  }
  return new Response(null, { status: 404 });
}

// Call only with /api/analytics AFTER the existing Basic Auth successfully returned.
// Do not call from /api/ai-export, preview, or a route registered before Basic Auth.
export async function attachRecordingPlays(payload, env) {
  const missing = { available: false, total: null, rows: [], retentionDays: RETENTION_DAYS };
  try {
    const store = stub(env);
    if (!store || !payload?.windowStart || !payload.windowEnd) return { ...payload, recordingPlays: missing };
    const response = await store.fetch(INTERNAL_ORIGIN + "/recording/query", {
      method: "POST",
      headers: { "Content-Type": "text/plain; charset=UTF-8" },
      body: JSON.stringify({ start: payload.windowStart, end: payload.windowEnd }),
    });
    return { ...payload, recordingPlays: response.ok ? await response.json() : missing };
  } catch {
    return { ...payload, recordingPlays: missing };
  }
}
