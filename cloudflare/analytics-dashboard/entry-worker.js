import profileWorker from "./profile-worker.js";
import baseWorker, { captureDailyArchiveSnapshot } from "./worker.js";
import { isUnsampledArchiveSnapshot, ARCHIVE_DAY_MS } from "./analytics-archive.js";
import {
  attachRecordingPlays, cleanRecordingPlayStore, RECORDING_PLAY_PATH,
  recordingPlayIngest, recordingPlayStoreRequest,
} from "./recording-play.mjs";

const AI_READABLE_RELAY = "https://vintage-alarm-ai-relay.pages.dev/";
const AI_READABLE_TTL_SECONDS = 15 * 60;
const ARRIVAL_PROBE_PATH = "/api/arrival-probe";
const ARRIVAL_PROBE_ORIGIN = "https://vintagealarm.github.io";
const ARRIVAL_PROBE_STORE_LABEL = "durable-object-sqlite:v1";
const ARRIVAL_PROBE_VERSION = "v1";
const ARRIVAL_PROBE_SOURCES = new Set([
  "x",
  "facebook",
  "instagram",
  "youtube",
  "search",
  "watchuseek",
  "internal",
  "direct",
  "other",
]);

function arrivalProbeHeaders() {
  return {
    "Access-Control-Allow-Origin": ARRIVAL_PROBE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
  };
}

function trustedArrivalProbeRequest(request) {
  const origin = request.headers.get("Origin") || "";
  if (origin) return origin === ARRIVAL_PROBE_ORIGIN;
  const referer = request.headers.get("Referer") || "";
  return referer === ARRIVAL_PROBE_ORIGIN || referer.startsWith(ARRIVAL_PROBE_ORIGIN + "/");
}

function normalizeArrivalProbePath(value) {
  let path = String(value || "/").trim().split(/[?#]/, 1)[0] || "/";
  if (!path.startsWith("/")) path = "/" + path;
  path = path.replace(/\/{2,}/g, "/");
  if (path.length > 180) path = path.slice(0, 180);
  return path;
}

function normalizeArrivalProbeSource(value) {
  const source = String(value || "other").trim().toLowerCase();
  return ARRIVAL_PROBE_SOURCES.has(source) ? source : "other";
}

export class ArrivalProbeStore {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS arrivals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts INTEGER NOT NULL,
        path TEXT NOT NULL,
        source TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS arrivals_ts_idx ON arrivals(ts);
      CREATE TABLE IF NOT EXISTS analytics_daily_archive (
        host TEXT NOT NULL,
        day_utc TEXT NOT NULL,
        snapshot_json TEXT NOT NULL,
        captured_at INTEGER NOT NULL,
        PRIMARY KEY (host, day_utc)
      );
    `);
  }

  async alarm() {
    await cleanRecordingPlayStore(this.ctx.storage);
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (url.origin === "https://recording-play.internal" && url.pathname.startsWith("/recording/")) {
      return recordingPlayStoreRequest(request, this.ctx.storage);
    }

    if (url.pathname === "/health" && request.method === "HEAD") {
      return new Response(null, { status: 204 });
    }

    // Private Durable Object stub routes: never exposed as public Worker routes.
    if (url.pathname === "/archive/query" && request.method === "POST") {
      let payload;
      try { payload = await request.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
      const host = String(payload?.host || "");
      const from = Date.parse(String(payload?.start || ""));
      const to = Date.parse(String(payload?.end || ""));
      if (!host || host.length > 200 || !Number.isFinite(from) || !Number.isFinite(to) || to <= from) {
        return Response.json({ error: "Invalid archive query" }, { status: 400 });
      }
      const rows = this.sql.exec(
        "SELECT day_utc, snapshot_json FROM analytics_daily_archive WHERE host = ? AND day_utc >= ? AND day_utc <= ? ORDER BY day_utc LIMIT 730",
        host, new Date(from).toISOString().slice(0, 10), new Date(to).toISOString().slice(0, 10),
      ).toArray();
      const records = [];
      for (const row of rows) {
        try {
          const record = JSON.parse(String(row.snapshot_json || ""));
          if (isUnsampledArchiveSnapshot(record) && record.dayUtc === row.day_utc) records.push(record);
        } catch { /* Corrupt rows are not used as exact analytics. */ }
      }
      return Response.json({ records });
    }

    if (url.pathname === "/archive/write" && request.method === "POST") {
      let snapshot;
      try { snapshot = await request.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
      const host = String(snapshot?.host || "");
      const date = String(snapshot?.dayUtc || "");
      if (!host || host.length > 200 || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          !isUnsampledArchiveSnapshot(snapshot)) {
        return Response.json({ error: "Sampled, incomplete, or invalid archive snapshot" }, { status: 422 });
      }
      // Immutable daily records: a late sampled re-fetch must never overwrite an exact day.
      this.sql.exec(
        "INSERT OR IGNORE INTO analytics_daily_archive (host, day_utc, snapshot_json, captured_at) VALUES (?, ?, ?, ?)",
        host, date, JSON.stringify(snapshot), Date.now(),
      );
      return new Response(null, { status: 204 });
    }

    if (url.pathname === "/write" && request.method === "POST") {
      let payload;
      try {
        payload = await request.json();
      } catch {
        return new Response("Invalid JSON", { status: 400 });
      }

      const ts = Number(payload?.ts);
      const path = normalizeArrivalProbePath(payload?.path);
      const source = normalizeArrivalProbeSource(payload?.source);
      if (!Number.isFinite(ts) || ts <= 0) {
        return new Response("Invalid timestamp", { status: 400 });
      }

      this.sql.exec(
        "INSERT INTO arrivals (ts, path, source) VALUES (?, ?, ?)",
        Math.floor(ts),
        path,
        source,
      );
      return new Response(null, { status: 204 });
    }

    if (url.pathname === "/query" && request.method === "POST") {
      let payload;
      try {
        payload = await request.json();
      } catch {
        return Response.json({ error: "Invalid JSON" }, { status: 400 });
      }

      const startMs = Date.parse(String(payload?.start || ""));
      const endMs = Date.parse(String(payload?.end || ""));
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
        return Response.json({ error: "Invalid range" }, { status: 400 });
      }

      const rows = this.sql.exec(
        `SELECT
           path,
           source,
           COUNT(*) AS arrivals,
           MIN(ts) AS firstAtMs,
           MAX(ts) AS lastAtMs
         FROM arrivals
         WHERE ts >= ? AND ts < ?
         GROUP BY path, source
         ORDER BY arrivals DESC, path ASC, source ASC
         LIMIT 200`,
        startMs,
        endMs,
      ).toArray().map((row) => ({
        path: normalizeArrivalProbePath(row?.path),
        source: normalizeArrivalProbeSource(row?.source),
        arrivals: Number(row?.arrivals || 0),
        sampleInterval: 1,
        firstAt: Number.isFinite(Number(row?.firstAtMs)) ? new Date(Number(row.firstAtMs)).toISOString() : null,
        lastAt: Number.isFinite(Number(row?.lastAtMs)) ? new Date(Number(row.lastAtMs)).toISOString() : null,
      }));

      const total = rows.reduce((sum, row) => sum + row.arrivals, 0);
      const x = rows.filter((row) => row.source === "x").reduce((sum, row) => sum + row.arrivals, 0);
      const firstAt = rows.map((row) => row.firstAt).filter(Boolean).sort()[0] || null;
      const lastAt = rows.map((row) => row.lastAt).filter(Boolean).sort().at(-1) || null;

      return Response.json({
        available: true,
        diagnosticOnly: true,
        storage: ARRIVAL_PROBE_STORE_LABEL,
        version: ARRIVAL_PROBE_VERSION,
        total,
        x,
        sampleInterval: 1,
        complete: rows.length < 200,
        firstAt,
        lastAt,
        rows,
      });
    }

    return new Response("Not found", { status: 404 });
  }
}

function arrivalProbeStore(env) {
  if (!env?.ARRIVAL_PROBE_STORE || typeof env.ARRIVAL_PROBE_STORE.getByName !== "function") return null;
  return env.ARRIVAL_PROBE_STORE.getByName("global");
}

export async function arrivalProbeResponse(request, env) {
  const headers = arrivalProbeHeaders();
  if (!trustedArrivalProbeRequest(request)) {
    return new Response("Forbidden", { status: 403, headers });
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  const store = arrivalProbeStore(env);
  if (!store) {
    return new Response("Arrival probe binding unavailable", { status: 503, headers });
  }

  if (request.method === "HEAD") {
    try {
      const health = await store.fetch("https://arrival-probe.internal/health", { method: "HEAD" });
      return new Response(null, { status: health.ok ? 204 : 503, headers });
    } catch {
      return new Response("Arrival probe store unavailable", { status: 503, headers });
    }
  }

  if (request.method !== "POST") {
    return new Response("POST only", { status: 405, headers });
  }

  const raw = await request.text();
  if (raw.length > 1024) {
    return new Response("Payload too large", { status: 413, headers });
  }

  let payload;
  try {
    payload = JSON.parse(raw || "{}");
  } catch {
    return new Response("Invalid JSON", { status: 400, headers });
  }

  const path = normalizeArrivalProbePath(payload?.path);
  const source = normalizeArrivalProbeSource(payload?.source);

  try {
    const stored = await store.fetch("https://arrival-probe.internal/write", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ts: Date.now(), path, source }),
    });
    if (!stored.ok) {
      return new Response("Arrival probe store rejected write", { status: 503, headers });
    }
  } catch {
    return new Response("Arrival probe store unavailable", { status: 503, headers });
  }

  return new Response(null, { status: 204, headers });
}

export async function queryArrivalProbe(env, start, end) {
  if (!start || !end) {
    return { available: false, reason: "range-unavailable", storage: ARRIVAL_PROBE_STORE_LABEL, total: 0, x: 0, rows: [] };
  }

  const store = arrivalProbeStore(env);
  if (!store) {
    return { available: false, reason: "configuration-unavailable", storage: ARRIVAL_PROBE_STORE_LABEL, total: 0, x: 0, rows: [] };
  }

  try {
    const response = await store.fetch("https://arrival-probe.internal/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start, end }),
    });
    if (!response.ok) {
      return { available: false, reason: "query-failed", storage: ARRIVAL_PROBE_STORE_LABEL, total: 0, x: 0, rows: [] };
    }
    return await response.json();
  } catch {
    return { available: false, reason: "query-failed", storage: ARRIVAL_PROBE_STORE_LABEL, total: 0, x: 0, rows: [] };
  }
}

async function attachArrivalProbe(payload, env) {
  if (!payload || typeof payload !== "object" || payload.error) return payload;
  return {
    ...payload,
    arrivalProbe: await queryArrivalProbe(env, payload.windowStart, payload.windowEnd),
  };
}

// One UTC day closes at midnight. Re-query up to six completed days to heal
// missed cron runs while source data is still inside Cloudflare's 7-day raw window.
export async function archiveRecentCompletedDays(env, now = new Date()) {
  const store = arrivalProbeStore(env);
  if (!store) return { stored: 0, reason: "archive-storage-unavailable" };
  const clock = new Date(now).getTime();
  const today = Math.floor(clock / ARCHIVE_DAY_MS) * ARCHIVE_DAY_MS;
  const hosts = [...new Set([
    env.REQUEST_HOST || "vintagealarm.github.io",
    env.LEGACY_REQUEST_HOST || "orima1995-create.github.io",
  ])];
  let stored = 0;
  let skipped = 0;
  for (const host of hosts) {
    const query = await store.fetch("https://arrival-probe.internal/archive/query", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        host, start: new Date(today - 6 * ARCHIVE_DAY_MS).toISOString(),
        end: new Date(today).toISOString(),
      }),
    });
    if (!query.ok) throw new Error("Analytics archive query failed.");
    const existing = new Set(((await query.json()).records || []).map((row) => row.dayUtc));
    for (let daysAgo = 6; daysAgo >= 1; daysAgo -= 1) {
      const dayUtc = new Date(today - daysAgo * ARCHIVE_DAY_MS).toISOString().slice(0, 10);
      if (existing.has(dayUtc)) { skipped += 1; continue; }
      try {
        const snapshot = await captureDailyArchiveSnapshot(env, host, dayUtc);
        if (!snapshot) { skipped += 1; continue; }
        const written = await store.fetch("https://arrival-probe.internal/archive/write", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...snapshot, host }),
        });
        if (!written.ok) throw new Error("Analytics archive write failed: " + written.status);
        stored += 1;
      } catch (error) {
        console.error("Analytics daily archive failed for", host, dayUtc, String(error));
      }
    }
  }
  return { stored, skipped };
}

function cloneJsonResponse(response, payload) {
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(JSON.stringify(payload), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function profileResponseWithProbe(request, env, ctx) {
  const response = await profileWorker.fetch(request, env, ctx);
  if (!response.ok) return response;
  const path = new URL(request.url).pathname;
  if (path !== "/api/analytics" && path !== "/api/ai-export") return response;
  const payload = await attachArrivalProbe(await response.json(), env);
  // profileWorker already enforced Basic Auth for /api/analytics; never add this to signed exports.
  return cloneJsonResponse(response, path === "/api/analytics" ? await attachRecordingPlays(payload, env) : payload);
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

function finiteNumber(value) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function token(value, max = 90) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^A-Za-z0-9_./~-]/g, "")
    .slice(0, max);
}

function trendFieldToken(value, max = 40) {
  return token(
    String(value ?? "")
      .replace(/[–—]/g, "-")
      .replace(/\s*\/\s*/g, "-"),
    max,
  );
}

function channelVisits(period, name) {
  const row = (period?.channels || []).find((item) => item?.name === name);
  return finiteNumber(row?.visits);
}

function internalPageviews(period) {
  return (period?.internalFlows || [])
    .reduce((sum, row) => sum + finiteNumber(row?.pageviews), 0);
}

function channelCode(name) {
  return ({
    X: "X",
    YouTube: "YT",
    Instagram: "IG",
    Facebook: "FB",
    "Other SNS": "SNS",
    "Organic Search": "SEARCH",
    "Direct / Unknown": "DIRECT",
    "AI Assistant": "AI",
    "Other Referral": "OTHER",
    "Internal Navigation": "INTERNAL",
  })[name] || token(name, 24) || "UNKNOWN";
}

function pageRows(period) {
  return (period?.pages || [])
    .filter((row) => finiteNumber(row?.pageviews) > 0 || finiteNumber(row?.visits) > 0)
    .slice(0, 20)
    .map((row) => `${token(row?.path || row?.name, 70)}:${finiteNumber(row?.pageviews)}/${finiteNumber(row?.visits)}`)
    .join(",");
}

function entryRows(period) {
  return (period?.entryPages || period?.pages || [])
    .filter((row) => finiteNumber(row?.visits) > 0)
    .slice(0, 20)
    .map((row) => `${token(row?.path || row?.name, 70)}:${finiteNumber(row?.visits)}/${finiteNumber(row?.pageviews)}`)
    .join(",");
}

function groupedCompactFlows(rows, keyBuilder, metric) {
  const groups = new Map();
  for (const row of rows || []) {
    const key = keyBuilder(row);
    const current = groups.get(key) || { ...row, visits: 0, pageviews: 0 };
    current.visits += finiteNumber(row?.visits);
    current.pageviews += finiteNumber(row?.pageviews);
    groups.set(key, current);
  }
  return [...groups.values()].sort((a, b) =>
    finiteNumber(b?.[metric]) - finiteNumber(a?.[metric]) ||
    String(keyBuilder(a)).localeCompare(String(keyBuilder(b)))
  );
}

function externalGroups(period) {
  return groupedCompactFlows(
    period?.externalEntryFlows || [],
    (row) => [row?.channel || "", row?.sourceHost || "", row?.destinationPath || row?.destinationName || ""].join("\u0001"),
    "visits",
  );
}

function internalGroups(period) {
  return groupedCompactFlows(
    period?.internalFlows || [],
    (row) => [row?.sourceHost || "", row?.sourceCleanPath || row?.sourcePath || row?.sourceName || "", row?.destinationHost || "", row?.destinationPath || row?.destinationName || ""].join("\u0001"),
    "pageviews",
  );
}

function migrationGroups(period) {
  return groupedCompactFlows(
    period?.migrationFlows || [],
    (row) => [row?.sourceHost || "", row?.sourceCleanPath || row?.sourcePath || row?.sourceName || "", row?.destinationHost || "", row?.destinationPath || row?.destinationName || ""].join("\u0001"),
    "pageviews",
  );
}


function externalRows(period) {
  return externalGroups(period)
    .slice(0, 20)
    .map((row) => {
      const host = token(row?.sourceHost || "-", 55) || "-";
      const destination = token(row?.destinationPath || row?.destinationName, 60);
      return `${channelCode(row?.channel)}@${host}~${destination}:${finiteNumber(row?.visits)}`;
    })
    .join(",");
}

function internalRows(period) {
  return internalGroups(period)
    .slice(0, 20)
    .map((row) => {
      const host = token(row?.sourceHost || "-", 55) || "-";
      const source = token(row?.sourceCleanPath || row?.sourcePath || row?.sourceName, 55);
      const destination = token(row?.destinationPath || row?.destinationName, 55);
      return `${host}@${source}~${destination}:${finiteNumber(row?.pageviews)}/${finiteNumber(row?.visits)}`;
    })
    .join(",");
}

function migrationRows(period) {
  return migrationGroups(period)
    .slice(0, 20)
    .map((row) => {
      const sourceHost = token(row?.sourceHost || "-", 55) || "-";
      const destinationHost = token(row?.destinationHost || "-", 55) || "-";
      const source = token(row?.sourceCleanPath || row?.sourcePath || row?.sourceName, 55);
      const destination = token(row?.destinationPath || row?.destinationName, 55);
      return `${sourceHost}@${source}>${destinationHost}@${destination}:${finiteNumber(row?.pageviews)}/${finiteNumber(row?.visits)}`;
    })
    .join(",");
}

function snsRows(period) {
  return (period?.snsEntries?.pages || [])
    .filter((row) => finiteNumber(row?.total) > 0)
    .slice(0, 20)
    .map((row) => {
      const values = row?.values || {};
      return `${token(row?.path || row?.name, 60)}:${finiteNumber(values.X)}/${finiteNumber(values.Instagram)}/${finiteNumber(values.Facebook)}/${finiteNumber(values["Other SNS"])}/${finiteNumber(row?.total)}`;
    })
    .join(",");
}

function arrivalProbeRows(probe) {
  return (probe?.rows || [])
    .filter((row) => finiteNumber(row?.arrivals) > 0)
    .slice(0, 20)
    .map((row) => `${token(row?.path, 70)}@${token(row?.source, 20)}:${finiteNumber(row?.arrivals)}`)
    .join(",");
}

function integrityRows(period) {
  const integrity = period?.integrity || {};
  return [...(integrity.failures || []), ...(integrity.estimateDrift || [])]
    .slice(0, 12)
    .map((row) => {
      const delta = finiteNumber(row?.delta);
      return `${token(row?.name, 40)}:${delta >= 0 ? "+" : ""}${delta}/${token(row?.status, 12)}`;
    })
    .join(",");
}

function countryRows(period) {
  return (period?.countries || [])
    .slice(0, 12)
    .map((row) => `${token(row?.name, 35)}:${finiteNumber(row?.pageviews)}`)
    .join(",");
}

function deviceRows(period) {
  return (period?.devices || [])
    .slice(0, 8)
    .map((row) => `${token(row?.name, 24)}:${finiteNumber(row?.pageviews)}`)
    .join(",");
}

function trendRows(payload) {
  const rows = payload?.combined?.trend || payload?.trend || [];
  return rows
    .slice(-31)
    .map((row) => [
      trendFieldToken(row?.label || row?.bucket, 40),
      finiteNumber(row?.pageviews),
      finiteNumber(row?.visits),
      finiteNumber(row?.x),
      finiteNumber(row?.youtube),
      finiteNumber(row?.instagram),
      finiteNumber(row?.facebook),
      finiteNumber(row?.otherSns),
      finiteNumber(row?.search),
      finiteNumber(row?.direct),
      finiteNumber(row?.ai),
      finiteNumber(row?.other),
      finiteNumber(row?.internalPV),
      trendFieldToken(row?.status || "UNSAMPLED", 48),
      finiteNumber(row?.sampleInterval || 1),
    ].join("/"))
    .join(",");
}

export function buildAiFallbackFragment(payload) {
  if (!payload || typeof payload !== "object" || payload.error) return "";

  const combined = payload?.combined?.current || payload?.current || {};
  const previous = payload?.combined?.previous || payload?.previous || {};
  const current = payload?.current || {};
  const legacy = payload?.legacy?.current || {};
  const generated = token(String(payload?.generatedAt || "").replace(/[-:.]/g, ""), 32);
  const migration = token(payload?.hostMigration?.date || "", 16);
  const latestBucket = token(payload?.freshness?.latestNonZeroBucket || payload?.freshness?.latestEventBucket || "", 40);
  const sampling = combined?.sampling || {};
  const completeness = combined?.completeness || {};
  const samplingOrder = ["total", "pages", "referrers", "flows", "entries", "countries", "devices"];
  const completenessOrder = ["pages", "referrers", "flows", "entries", "countries", "devices"];
  const extGroups = externalGroups(combined);
  const extShown = extGroups.slice(0, 20);
  const extTotalVisits = extGroups.reduce((sum, row) => sum + finiteNumber(row?.visits), 0);
  const extShownVisits = extShown.reduce((sum, row) => sum + finiteNumber(row?.visits), 0);
  const compareMode = payload?.compareMode === "previous-period" ? "previous-period" : "none";
  const previousValue = compareMode === "previous-period"
    ? `${finiteNumber(previous?.visits)}/${finiteNumber(previous?.pageviews)}`
    : "NA";

  const fields = [
    "VA2",
    `window=${token(payload?.windowKey, 10)}`,
    `range=${token(payload?.rangeKey || payload?.windowKey, 10)}`,
    `bucket=${token(payload?.bucketKey || payload?.trendBucket || "auto", 10)}`,
    `quality=${token(combined?.quality || "UNSAMPLED", 24)}`,
    `sample=${finiteNumber(combined?.sampleInterval || 1)}`,
    `sampleParts=${samplingOrder.map((key) => finiteNumber(sampling?.[key] || combined?.sampleInterval || 1)).join("/")}`,
    `coverage=${completenessOrder.map((key) => completeness?.[key] === false ? 0 : 1).join("/")}`,
    `structSample=${finiteNumber(sampling?.channels || sampling?.referrers || combined?.sampleInterval || 1)}/${finiteNumber(sampling?.flowSummary || sampling?.flows || combined?.sampleInterval || 1)}`,
    `structCoverage=${(completeness?.channels ?? completeness?.referrers) === false ? 0 : 1}/${(completeness?.flowSummary ?? completeness?.flows) === false ? 0 : 1}`,
    `integrity=${token(combined?.integrity?.status || "UNKNOWN", 24)}`,
    `generated=${generated}`,
    `visits=${finiteNumber(combined?.visits)}`,
    `pageviews=${finiteNumber(combined?.pageviews)}`,
    `new=${finiteNumber(current?.visits)}/${finiteNumber(current?.pageviews)}`,
    `old=${finiteNumber(legacy?.visits)}/${finiteNumber(legacy?.pageviews)}`,
    `compare=${compareMode}`,
    `previous=${previousValue}`,
    `x=${channelVisits(combined, "X")}`,
    `youtube=${channelVisits(combined, "YouTube")}`,
    `instagram=${channelVisits(combined, "Instagram")}`,
    `facebook=${channelVisits(combined, "Facebook")}`,
    `instagramOperational=${channelVisits(combined, "Instagram") + channelVisits(combined, "Facebook")}`,
    `othersns=${channelVisits(combined, "Other SNS")}`,
    `search=${channelVisits(combined, "Organic Search")}`,
    `direct=${channelVisits(combined, "Direct / Unknown")}`,
    `ai=${channelVisits(combined, "AI Assistant")}`,
    `other=${channelVisits(combined, "Other Referral")}`,
    `internalVisits=${channelVisits(combined, "Internal Navigation")}`,
    `internalPV=${internalPageviews(combined)}`,
    `xprofile=${finiteNumber(combined?.xProfileEntries)}`,
    `externalCoverage=${extShown.length}/${extGroups.length}/${extShownVisits}/${extTotalVisits}/${combined?.flowRowsComplete === false ? 0 : 1}`,
    `probe=${payload?.arrivalProbe?.available ? 1 : 0}/${finiteNumber(payload?.arrivalProbe?.total)}/${finiteNumber(payload?.arrivalProbe?.x)}/${payload?.arrivalProbe?.available ? finiteNumber(payload?.arrivalProbe?.sampleInterval || 1) : 0}/${payload?.arrivalProbe?.available && payload?.arrivalProbe?.complete !== false ? 1 : 0}`,
  ];

  if (migration) fields.push(`migration=${migration}`);
  if (latestBucket) fields.push(`latestBucket=${latestBucket}`);
  const gapLowerBound = payload?.freshness?.eventGapLowerBoundSeconds ?? payload?.freshness?.eventGapSeconds;
  if (gapLowerBound !== undefined && gapLowerBound !== null) fields.push(`gapLower=${finiteNumber(gapLowerBound)}`);
  if (Number(combined?.archiveCoverage?.eligibleHostDays || 0) > 0) {
    fields.push(`archive=${finiteNumber(combined.archiveCoverage.archivedHostDays)}/${finiteNumber(combined.archiveCoverage.eligibleHostDays)}`);
  }

  const pages = pageRows(combined);
  const entries = entryRows(combined);
  const external = externalRows(combined);
  const internal = internalRows(combined);
  const migrationFlow = migrationRows(combined);
  const sns = snsRows(combined);
  const countries = countryRows(combined);
  const devices = deviceRows(combined);
  const probeRows = arrivalProbeRows(payload?.arrivalProbe);
  const integrityIssues = integrityRows(combined);
  const trend = trendRows(payload);

  if (pages) fields.push(`pages=${pages}`);
  if (entries) fields.push(`entries=${entries}`);
  if (external) fields.push(`external=${external}`);
  if (internal) fields.push(`flow=${internal}`);
  if (migrationFlow) fields.push(`handoff=${migrationFlow}`);
  if (sns) fields.push(`sns=${sns}`);
  if (countries) fields.push(`countries=${countries}`);
  if (devices) fields.push(`devices=${devices}`);
  if (probeRows) fields.push(`probeRows=${probeRows}`);
  if (integrityIssues) fields.push(`integrityIssues=${integrityIssues}`);
  if (trend) fields.push(`trend=${trend}`);

  return fields.join(";");
}

export function buildShortRelayUrl(signedUrl) {
  const source = new URL(signedUrl);
  const rangeKey = source.searchParams.get("range") || source.searchParams.get("window") || "";
  const bucketKey = source.searchParams.get("bucket") || "auto";
  const start = source.searchParams.get("start") || "-";
  const end = source.searchParams.get("end") || "-";
  const expires = source.searchParams.get("expires") || "";
  const sig = source.searchParams.get("sig") || "";

  if (!/^(1h|3h|24h|7d|30d|all|custom)$/.test(rangeKey)) throw new Error("Signed export range is invalid.");
  if (!/^(auto|30m|1h|1d|7d|1mo)$/.test(bucketKey)) throw new Error("Signed export bucket is invalid.");
  if (rangeKey === "custom" && (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end))) {
    throw new Error("Signed export custom dates are invalid.");
  }
  if (!/^\d{10,}$/.test(expires)) throw new Error("Signed export expiry is invalid.");
  if (!/^[0-9a-f]{64}$/i.test(sig)) throw new Error("Signed export signature is invalid.");

  return new URL(
    `/s/v2/${rangeKey}/${bucketKey}/${encodeURIComponent(start)}/${encodeURIComponent(end)}/${expires}/${sig}`,
    AI_READABLE_RELAY,
  );
}

async function fallbackFragmentFromSignedExport(signedUrl, env, ctx) {
  try {
    const response = await profileResponseWithProbe(
      new Request(signedUrl, { method: "GET", headers: { Accept: "application/json" } }),
      env,
      ctx,
    );
    if (!response.ok) return "";
    return buildAiFallbackFragment(await response.json());
  } catch {
    // The relay URL can still be issued if snapshot generation fails, but the
    // normal path embeds VA2 so AI clients do not depend on live URL fetching.
    return "";
  }
}

async function issueAiReadableLink(request, url, env, ctx) {
  if (request.method !== "GET") return jsonResponse({ error: "GET only." }, 405);

  const shareUrl = new URL("/api/ai-share-link", url.origin);
  const range = url.searchParams.get("range") || url.searchParams.get("window") || "7d";
  shareUrl.searchParams.set("window", range);
  shareUrl.searchParams.set("range", range);
  const bucket = url.searchParams.get("bucket");
  if (bucket) shareUrl.searchParams.set("bucket", bucket);
  if (range === "custom") {
    shareUrl.searchParams.set("start", url.searchParams.get("start") || "");
    shareUrl.searchParams.set("end", url.searchParams.get("end") || "");
  }
  shareUrl.searchParams.set("ttl", String(AI_READABLE_TTL_SECONDS));

  const headers = new Headers();
  const authorization = request.headers.get("Authorization");
  if (authorization) headers.set("Authorization", authorization);

  const signedResponse = await baseWorker.fetch(
    new Request(shareUrl.toString(), { method: "GET", headers }),
    env,
    ctx,
  );
  if (!signedResponse.ok) return signedResponse;

  const signed = await signedResponse.json();
  if (!signed?.url) return jsonResponse({ error: "Signed export URL was not returned." }, 502);

  const relayUrl = buildShortRelayUrl(signed.url);
  // Verify the exact short route we hand to the user, not the root query route.
  // A static fallback also returns HTTP 200, so status alone is insufficient.
  try {
    const probe = await fetch(relayUrl.toString(), {
      headers: { Accept: "text/markdown" }, redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
    const body = await probe.text();
    if (!probe.ok || probe.headers.get("X-Analytics-Export") !== "vintage-alarm-ai-export-v1" ||
        !body.startsWith("# VINTAGE ALARM ANALYTICS")) {
      return jsonResponse({ error: "短縮URLの集計本文を取得できませんでした。AI COPYでデータを共有できます。" }, 502);
    }
  } catch {
    return jsonResponse({ error: "短縮URLに接続できませんでした。AI COPYでデータを共有できます。" }, 502);
  }
  const fallbackFragment = await fallbackFragmentFromSignedExport(signed.url, env, ctx);
  const portableUrl = relayUrl.toString() + (fallbackFragment ? `#${fallbackFragment}` : "");

  return jsonResponse({
    url: portableUrl,
    relayUrl: relayUrl.toString(),
    expiresAt: signed.expiresAt,
    ttlSeconds: AI_READABLE_TTL_SECONDS,
    format: "text/markdown",
    deliveryVerified: true,
    deliveryVerification: "exact-short-route-body-and-export-marker-at-issue-time",
    fallbackIncluded: Boolean(fallbackFragment),
    fallbackSchema: fallbackFragment ? "VA2" : null,
    transport: "signed self-hosted relay + inline aggregate snapshot",
    scope: "aggregate analytics read-only",
  });
}

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(archiveRecentCompletedDays(env, new Date(controller.scheduledTime || Date.now())));
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === RECORDING_PLAY_PATH) {
      return recordingPlayIngest(request, env);
    }
    if (url.pathname === ARRIVAL_PROBE_PATH) {
      return arrivalProbeResponse(request, env);
    }
    if (url.pathname === "/api/ai-readable-link") {
      return issueAiReadableLink(request, url, env, ctx);
    }
    return profileResponseWithProbe(request, env, ctx);
  },
};
