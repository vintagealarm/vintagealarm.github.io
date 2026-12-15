import { recordingDashboard } from "./recording-play.mjs";
import { cymaResearchPreviewResponse } from "./cyma-research-preview.js";
import { buildDiscoveryShare, discoveryAveragePosition } from "./discovery-share.js";
import { operationalInstagramBreakdown, reconcileVisitChannels, summarizeUnknownLandings } from "./agent-analytics-report.js";
import { isUnsampledArchiveSnapshot, planEffectiveArchive, ARCHIVE_DAY_MS, ARCHIVE_MAX_SLICE_MS } from "./analytics-archive.js";
const GRAPHQL_ENDPOINT = "https://api.cloudflare.com/client/v4/graphql";
const DEFAULT_HOST = "vintagealarm.github.io";
export const HOST_MIGRATION = Object.freeze({
  date: "2026-09-10",
  markerAt: "2026-09-10T00:00:00+09:00",
  precision: "day",
  oldHost: "orima1995-create.github.io",
  newHost: "vintagealarm.github.io",
  note: "2026-09-10 HOST MIGRATION · 日付基準線（JST、切替時刻ではありません）。新旧ホストは別計測。移行前を含む期間の増減は同条件比較ではありません。"
});
const LEGACY_HOST = "orima1995-create.github.io";
const LEGACY_BASE_PATH = "/orima1995-creator.github.io";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Read-only export uses a short-lived signed URL so ChatGPT/web tools can
    // fetch aggregate analytics without receiving the dashboard password.
    if (url.pathname === "/api/ai-export") {
      return aiExportResponse(request, url, env);
    }

    const auth = requireBasicAuth(request, env);
    if (auth) return auth;

    if (url.pathname === "/api/recording-plays") return recordingDashboard(request, env, resolveAnalyticsRange);

    if (url.pathname === "/research/cyma-chronometre" || url.pathname === "/research/cyma-chronometre/") {
      return cymaResearchPreviewResponse();
    }

    if (url.pathname === "/api/analytics") {
      return analyticsResponse(url, env);
    }
    if (url.pathname === "/api/campaign") {
      return campaignResponse(url, env);
    }

    if (url.pathname === "/api/ai-share-link") {
      return aiShareLinkResponse(request, url, env);
    }

    if (url.pathname === "/api/x-preview") {
      return xPreviewResponse(url);
    }

    if (url.pathname === "/api/youtube-preview") {
      return youtubePreviewResponse(url);
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      return htmlResponse(DASHBOARD_HTML);
    }

    return new Response("Not found", { status: 404 });
  },
};

function requireBasicAuth(request, env) {
  if (!env.DASHBOARD_PASSWORD) {
    return new Response("DASHBOARD_PASSWORD is not configured.", { status: 503 });
  }

  const expectedUser = "admin";
  const header = request.headers.get("Authorization") || "";

  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const splitAt = decoded.indexOf(":");
      const user = decoded.slice(0, splitAt);
      const password = decoded.slice(splitAt + 1);
      if (user === expectedUser && password === env.DASHBOARD_PASSWORD) return null;
    } catch {}
  }

  return new Response("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="VINTAGE ALARM ANALYTICS", charset="UTF-8"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

async function xPreviewResponse(url) {
  try {
    const raw = url.searchParams.get("url") || "";
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    if (!["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(host)) {
      throw new Error("X post URL only.");
    }

    const match = parsed.pathname.match(/^\/([^/]+)\/status\/(\d{1,19})/);
    if (!match) throw new Error("Post URL format could not be recognized.");

    const postId = match[2];
    const canonicalUrl = `https://x.com/${match[1]}/status/${postId}`;
    const endpoint = new URL("https://publish.x.com/oembed");
    endpoint.searchParams.set("url", canonicalUrl);
    endpoint.searchParams.set("omit_script", "true");
    endpoint.searchParams.set("dnt", "true");
    endpoint.searchParams.set("lang", "ja");

    const response = await fetch(endpoint.toString(), {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`X oEmbed HTTP ${response.status}`);

    const data = await response.json();
    const text = extractPostText(data.html || "");

    return jsonResponse({
      url: canonicalUrl,
      postId,
      authorName: data.author_name || "",
      authorUrl: data.author_url || "",
      text,
    });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : String(error) },
      400,
    );
  }
}


export function parseYouTubeVideoUrl(raw) {
  const parsed = new URL(raw);
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let videoId = "";
  let kind = "video";
  if (host === "youtu.be") {
    videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
  } else if (host === "youtube.com" || host === "m.youtube.com") {
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts[0] === "shorts" && parts[1]) {
      videoId = parts[1];
      kind = "shorts";
    } else if (parts[0] === "embed" && parts[1]) {
      videoId = parts[1];
    } else if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v") || "";
    }
  } else {
    throw new Error("YouTube URL only.");
  }
  if (!/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
    throw new Error("YouTube video URL format could not be recognized.");
  }
  return {
    videoId,
    kind,
    canonicalUrl: kind === "shorts"
      ? "https://www.youtube.com/shorts/" + videoId
      : "https://www.youtube.com/watch?v=" + videoId,
  };
}
async function youtubePreviewResponse(url) {
  try {
    const raw = url.searchParams.get("url") || "";
    const parsed = parseYouTubeVideoUrl(raw);
    const endpoint = new URL("https://www.youtube.com/oembed");
    endpoint.searchParams.set("url", parsed.canonicalUrl);
    endpoint.searchParams.set("format", "json");
    const response = await fetch(endpoint.toString(), { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("YouTube oEmbed HTTP " + response.status);
    const data = await response.json();
    return jsonResponse({
      url: parsed.canonicalUrl,
      videoId: parsed.videoId,
      kind: parsed.kind,
      title: data.title || "",
      authorName: data.author_name || "",
      authorUrl: data.author_url || "",
    });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : String(error) }, 400);
  }
}

function extractPostText(html) {
  const match = String(html).match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  if (!match) return "";
  return decodeHtmlText(
    match[1]
      .replace(/<br\s*\/?\s*>/gi, "\n")
      .replace(/<[^>]+>/g, "")
  ).trim();
}

function decodeHtmlText(value) {
  return String(value)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

const AI_EXPORT_MAX_TTL_SECONDS = 7 * 24 * 60 * 60;
const DASHBOARD_UI_VERSION = "2026-12-15-dashboard-v2";
const AI_EXPORT_MIN_TTL_SECONDS = 5 * 60;

async function aiShareLinkResponse(request, url, env) {
  if (request.method !== "GET") {
    return jsonResponse({ error: "GET only." }, 405);
  }

  try {
    requireEnv(env, "DASHBOARD_PASSWORD");

    const rawRange = String(url.searchParams.get("range") || url.searchParams.get("window") || "7d").toLowerCase();
    const rangeKey = rawRange === "all" || rawRange === "custom" || ["1h","3h","24h","7d","30d"].includes(rawRange) ? rawRange : "7d";
    const scopeKey = canonicalAnalyticsScope(url);
    const requestedTtl = Number(url.searchParams.get("ttl") || 24 * 60 * 60);
    const ttlSeconds = Math.min(
      AI_EXPORT_MAX_TTL_SECONDS,
      Math.max(
        AI_EXPORT_MIN_TTL_SECONDS,
        Number.isFinite(requestedTtl) ? Math.floor(requestedTtl) : 24 * 60 * 60,
      ),
    );
    const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
    const signature = await signAiExport(
      env,
      scopeKey,
      expires,
    );

    const shareUrl = new URL("/api/ai-export", url.origin);
    shareUrl.searchParams.set("window", rangeKey);
    shareUrl.searchParams.set("range", rangeKey);
    const bucket = String(url.searchParams.get("bucket") || "auto").toLowerCase();
    if (bucket !== "auto") shareUrl.searchParams.set("bucket", bucket);
    if (rangeKey === "custom") {
      shareUrl.searchParams.set("start", String(url.searchParams.get("start") || ""));
      shareUrl.searchParams.set("end", String(url.searchParams.get("end") || ""));
    }
    shareUrl.searchParams.set("expires", String(expires));
    shareUrl.searchParams.set("sig", signature);

    return jsonResponse({
      url: shareUrl.toString(),
      windowKey: rangeKey,
      rangeKey,
      scopeKey,
      expiresAt: new Date(expires * 1000).toISOString(),
      ttlSeconds,
      scope: "aggregate analytics read-only",
    });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : String(error) },
      500,
    );
  }
}

async function aiExportResponse(request, url, env) {
  if (request.method !== "GET") {
    return jsonResponse({ error: "GET only." }, 405);
  }

  try {
    requireEnv(env, "DASHBOARD_PASSWORD");

    const scopeKey = canonicalAnalyticsScope(url);
    const expires = Number(url.searchParams.get("expires"));
    const signature = String(url.searchParams.get("sig") || "");

    if (!Number.isInteger(expires) || !signature) {
      return jsonResponse({ error: "Signed export URL required." }, 401);
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (expires <= nowSeconds) {
      return jsonResponse({ error: "Signed export URL expired." }, 410);
    }
    if (expires - nowSeconds > AI_EXPORT_MAX_TTL_SECONDS) {
      return jsonResponse({ error: "Signed export URL exceeds maximum TTL." }, 401);
    }

    const expected = await signAiExport(
      env,
      scopeKey,
      expires,
    );
    if (!timingSafeHexEqual(signature, expected)) {
      return jsonResponse({ error: "Invalid export signature." }, 401);
    }

    const response = await analyticsResponse(url, env);
    const payload = await response.json();
    if (!response.ok) return jsonResponse(payload, response.status);

    return jsonResponse({
      schemaVersion: "vintage-alarm-ai-export-v1",
      generatedAt: payload.generatedAt,
      windowKey: payload.windowKey,
      rangeKey: payload.rangeKey,
      bucketKey: payload.bucketKey,
      bucketLabel: payload.bucketLabel,
      windowLabel: payload.windowLabel,
      windowStart: payload.windowStart,
      windowEnd: payload.windowEnd,
      compareMode: payload.compareMode,
      availability: payload.availability,
      host: payload.host,
      hostMigration: payload.hostMigration,
      current: aiExportPeriod(payload.current),
      previous: aiExportPeriod(payload.previous),
      trend: payload.trend,
      trendBucket: payload.trendBucket,
      trendSourceBucket: payload.trendSourceBucket,
      trendWarning: payload.trendWarning,
      legacy: {
        host: payload.legacy.host,
        current: aiExportPeriod(payload.legacy.current),
        previous: aiExportPeriod(payload.legacy.previous),
        trend: payload.legacy.trend,
        trendBucket: payload.legacy.trendBucket,
        trendSourceBucket: payload.legacy.trendSourceBucket,
        trendWarning: payload.legacy.trendWarning,
      },
      combined: {
        current: aiExportPeriod(payload.combined.current),
        previous: aiExportPeriod(payload.combined.previous),
        trend: payload.combined.trend,
        trendBucket: payload.combined.trendBucket,
        trendSourceBucket: payload.combined.trendSourceBucket,
        trendWarning: payload.combined.trendWarning,
        note: payload.combined.note,
      },
      limitations: {
        searchConsole:
          "Not included: Search Console / Google AI snapshots currently live only in dashboard browser localStorage.",
        privacy:
          "Aggregate Cloudflare Web Analytics only; no IP addresses, cookies, or raw user-agent strings are exported.",
        attribution:
          "X/YouTube/SNS referrer paths can help diagnosis but do not guarantee post-level attribution.",
        visits:
          "Cloudflare Web Analytics Visits count entry page views that start from an external referrer or direct/no-referrer traffic. They are not unique people or users.",
        direct:
          "Direct / Unknown means no usable referrer host was recorded for that entry. It must not be read as confirmed typed/bookmarked traffic.",
        hostSeparation:
          "NEW and OLD are queried separately. A host-scoped sum is also provided with its breakdown; it is not a cross-host unique-person count.",
        availability:
          "Data before the analytics baseline is unavailable. Buckets marked PARTIAL, SHORT, or MIGRATION are not valid like-for-like comparison buckets.",
      },
    });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : String(error) },
      500,
    );
  }
}

export function aiExportPeriod(period) {
  const flows = Array.isArray(period?.flowSummary) ? period.flowSummary : (Array.isArray(period?.flows) ? period.flows : []);
  return {
    pageviews: period?.pageviews || 0,
    visits: period?.visits || 0,
    sampleInterval: period?.sampleInterval || 1,
    sampling: period?.sampling || null,
    quality: period?.quality || "UNSAMPLED",
    // Keep 30D exact archive coverage in AI URL and AI COPY payloads.
    archiveCoverage: period?.archiveCoverage || null,
    operationalInstagram: operationalInstagramBreakdown(period),
    completeness: period?.completeness || null,
    integrity: period?.integrity || buildPeriodIntegrity(period || {}),
    pages: period?.pages || [],
    entryPages: [...(period?.pages || [])]
      .filter((page) => (page?.visits || 0) > 0)
      .sort((a, b) => (b.visits - a.visits) || (b.pageviews - a.pageviews)),
    channels: period?.channels || [],
    referrers: period?.referrers || [],
    externalEntryFlows: flows.filter(
      (flow) => flow.channel !== "Internal Navigation" && flow.channel !== "Host Migration" && (flow.visits || 0) > 0,
    ),
    internalFlows: flows.filter(
      (flow) => flow.channel === "Internal Navigation" && (flow.pageviews || 0) > 0,
    ),
    migrationFlows: flows.filter(
      (flow) => flow.channel === "Host Migration" && (flow.pageviews || 0) > 0,
    ),
    flowRowsComplete: period?.completeness?.flowSummary !== false && flows.length < 1000,
    snsEntries: period?.snsEntries || { pages: [], total: 0, complete: false },
    countries: period?.countries || [],
    devices: period?.devices || [],
  };
}

async function signAiExport(env, scopeKey, expires) {
  requireEnv(env, "DASHBOARD_PASSWORD");
  requireEnv(env, "CF_API_TOKEN");

  // Derive a dedicated signing key from two Worker-only secrets. This avoids
  // exposing either secret and prevents a signed URL from becoming a simple
  // offline oracle for the Basic Auth password alone.
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(
      "vintage-alarm-ai-export-kdf-v1\u0000" +
      env.DASHBOARD_PASSWORD +
      "\u0000" +
      env.CF_API_TOKEN,
    ),
  );
  const key = await crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const message = encoder.encode(
    "vintage-alarm-ai-export:" + scopeKey + ":" + expires,
  );
  const signature = await crypto.subtle.sign("HMAC", key, message);
  return [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeHexEqual(left, right) {
  const a = String(left || "").toLowerCase();
  const b = String(right || "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(a) || !/^[0-9a-f]{64}$/.test(b)) return false;

  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function analyticsResponse(url, env) {
  try {
    requireEnv(env, "CF_API_TOKEN");
    requireEnv(env, "CF_ACCOUNT_ID");

    const now = new Date();
    const rangeSpec = resolveAnalyticsRange(url, now);
    const durationMs = rangeSpec.end.getTime() - rangeSpec.start.getTime();
    const bucketSpec = normalizeTrendBucket(url.searchParams.get("bucket"), durationMs);
    const trendSpec = { bucketCandidates: bucketSpec.sourceCandidates };
    const currentStart = rangeSpec.start;
    const currentEnd = rangeSpec.end;
    const previousStart = rangeSpec.previousStart;
    const previousEnd = rangeSpec.previousEnd;
    const host = env.REQUEST_HOST || DEFAULT_HOST;
    const legacyHost = env.LEGACY_REQUEST_HOST || HOST_MIGRATION.oldHost;
    const emptyData = { viewer: { accounts: [{ total: [{ count: 0, sum: { visits: 0 }, avg: { sampleInterval: 1 } }], pages: [], channels: [], referers: [], flowSummary: [], flows: [], entries: [], countries: [], devices: [] }] } };

    const [current, previous, trendResult, legacyCurrent, legacyPrevious, legacyTrendResult] = await mapWithConcurrency([
      () => fetchPeriod(env, host, currentStart, currentEnd),
      () => previousStart ? fetchPeriod(env, host, previousStart, previousEnd) : Promise.resolve(emptyData),
      () => fetchTrend(env, host, currentStart, currentEnd, trendSpec),
      () => fetchPeriod(env, legacyHost, currentStart, currentEnd),
      () => previousStart ? fetchPeriod(env, legacyHost, previousStart, previousEnd) : Promise.resolve(emptyData),
      () => fetchTrend(env, legacyHost, currentStart, currentEnd, trendSpec),
    ], 2, (task) => task());

    const currentPeriod = normalizePeriod(current, host);
    const previousPeriod = normalizePeriod(previous, host);
    const legacyCurrentPeriod = normalizePeriod(legacyCurrent, legacyHost);
    const legacyPreviousPeriod = normalizePeriod(legacyPrevious, legacyHost);
    const currentTrend = aggregateTrendBuckets(trendResult.points, bucketSpec.key, currentStart, currentEnd, now);
    const legacyTrend = aggregateTrendBuckets(legacyTrendResult.points, bucketSpec.key, currentStart, currentEnd, now);
    const combinedTrend = aggregateTrendBuckets(
      mergeTrendPoints([trendResult.points, legacyTrendResult.points]),
      bucketSpec.key,
      currentStart,
      currentEnd,
      now,
    );
    const payload = {
      generatedAt: now.toISOString(),
      dashboardUiVersion: DASHBOARD_UI_VERSION,
      windowKey: rangeSpec.key,
      rangeKey: rangeSpec.key,
      bucketKey: bucketSpec.key,
      bucketLabel: bucketSpec.label,
      windowLabel: rangeSpec.label + " · " + bucketSpec.label + "区切り",
      windowStart: currentStart.toISOString(),
      windowEnd: currentEnd.toISOString(),
      previousStart: previousStart?.toISOString() || null,
      previousEnd: previousEnd?.toISOString() || null,
      compareMode: previousStart ? "previous-period" : "none",
      availability: {
        availableFrom: rangeSpec.availableFrom.toISOString(),
        rangeClipped: Boolean(rangeSpec.rangeClipped),
        requestedStart: rangeSpec.requestedStart?.toISOString() || null,
        note: "Data before the analytics baseline is unavailable; the first measured day may be partial because activation time is not independently verified.",
      },
      host,
      hostMigration: HOST_MIGRATION,
      current: currentPeriod,
      previous: previousPeriod,
      trend: currentTrend,
      trendBucket: bucketSpec.key,
      trendSourceBucket: trendResult.bucketField,
      trendWarning: trendResult.warning || null,
      legacy: {
        host: legacyHost,
        current: legacyCurrentPeriod,
        previous: legacyPreviousPeriod,
        trend: legacyTrend,
        trendBucket: bucketSpec.key,
        trendSourceBucket: legacyTrendResult.bucketField,
        trendWarning: legacyTrendResult.warning || null,
      },
      combined: {
        current: combinePeriods([currentPeriod, legacyCurrentPeriod]),
        previous: combinePeriods([previousPeriod, legacyPreviousPeriod]),
        trend: combinedTrend,
        trendBucket: bucketSpec.key,
        trendSourceBucket: trendResult.bucketField || legacyTrendResult.bucketField,
        trendWarning: [trendResult.warning, legacyTrendResult.warning].filter(Boolean).join(" / ") || null,
        note: "Host-scoped visits summed across NEW and OLD; this is not a cross-host unique-person count.",
      },
    };

    return jsonResponse(payload);
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : String(error) },
      500,
    );
  }
}

function requireEnv(env, key) {
  if (!env[key]) throw new Error(`${key} is not configured.`);
}

export function campaignWindow(start, hours, now = Date.now()) {
  const anchor = Date.parse(start);
  const duration = Number(hours) * 3600000;
  if (!Number.isFinite(anchor) || ![1, 24, 72].includes(Number(hours)) || anchor >= now) {
    throw new Error("施策開始日時は過去の日時、比較期間は1・24・72時間を指定してください。");
  }
  const elapsed = Math.min(duration, now - anchor);
  return { beforeStart: new Date(anchor - elapsed).toISOString(), start: new Date(anchor).toISOString(),
    end: new Date(anchor + elapsed).toISOString(), complete: elapsed === duration, elapsedHours: elapsed / 3600000 };
}

export function campaignSummary(data, target, platform = "X", requestHost = DEFAULT_HOST) {
  const account = data?.viewer?.accounts?.[0] || {};
  if (!Array.isArray(account.entries) || !Array.isArray(account.flows)) throw new Error("比較データを取得できませんでした。");
  const channel = platform === "YouTube" ? "YouTube" : "X";
  const entries = account.entries;
  const flows = normalizePeriod(data, requestHost).flows;
  const platformEntries = entries.filter(x => classifyReferrer(x.dimensions?.refererHost || "", requestHost) === channel).reduce((s,x) => s + (x.sum?.visits || 0), 0);
  const targetEntries = entries.filter(x => classifyReferrer(x.dimensions?.refererHost || "", requestHost) === channel && cleanPath(x.dimensions?.requestPath || "/") === target).reduce((s,x) => s + (x.sum?.visits || 0), 0);
  return {
    platform,
    platformEntries,
    xEntries: channel === "X" ? platformEntries : 0,
    youtubeEntries: channel === "YouTube" ? platformEntries : 0,
    targetEntries,
    nextPages: flows.filter(x => x.channel === "Internal Navigation" && x.sourceCleanPath === target && x.destinationPath !== target).reduce((s,x) => s + x.pageviews, 0),
    possiblyTruncated: entries.length >= 1000 || account.flows.length >= 200
  };
}
async function campaignResponse(url, env) {
  let bounds;
  try { bounds = campaignWindow(url.searchParams.get("start"), url.searchParams.get("hours")); }
  catch (error) { return jsonResponse({ error: error.message }, 400); }
  try {
    requireEnv(env, "CF_API_TOKEN"); requireEnv(env, "CF_ACCOUNT_ID");
    const host = env.REQUEST_HOST || DEFAULT_HOST;
    const target = cleanPath(url.searchParams.get("target") || "/");
    const platform = url.searchParams.get("platform") === "YouTube" ? "YouTube" : "X";
    const [before, after] = await Promise.all([
      fetchPeriod(env, host, new Date(bounds.beforeStart), new Date(Date.parse(bounds.start) - 1)),
      fetchPeriod(env, host, new Date(bounds.start), new Date(Date.parse(bounds.end) - 1))
    ]);
    return jsonResponse({ ...bounds, target, platform, before: campaignSummary(before, target, platform, host), after: campaignSummary(after, target, platform, host) });
  } catch (error) { return jsonResponse({ error: error.message }, 500); }
}

function normalizeWindow(value) {
  const windows = {
    "1h": { key: "1h", label: "直近1時間", ms: 60 * 60 * 1000 },
    "3h": { key: "3h", label: "直近3時間", ms: 3 * 60 * 60 * 1000 },
    "24h": { key: "24h", label: "直近24時間", ms: 24 * 60 * 60 * 1000 },
    "7d": { key: "7d", label: "直近7日", ms: 7 * 24 * 60 * 60 * 1000 },
    "30d": { key: "30d", label: "直近30日", ms: 30 * 24 * 60 * 60 * 1000 },
  };
  return windows[value] || windows["7d"];
}

export const ANALYTICS_STARTED_AT = "2026-09-08T06:41:34+09:00";
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOST_MIGRATION_DAY_START = Date.parse(HOST_MIGRATION.date + "T00:00:00+09:00");
const HOST_MIGRATION_DAY_END = HOST_MIGRATION_DAY_START + DAY_MS;

function parseJstDay(value, endExclusive = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
  const base = new Date(String(value) + "T00:00:00+09:00");
  if (!Number.isFinite(base.getTime())) return null;
  return new Date(base.getTime() + (endExclusive ? DAY_MS : 0));
}

function clampRangeToAnalyticsStart(start, end) {
  const availableFrom = new Date(ANALYTICS_STARTED_AT);
  if (end <= availableFrom) {
    throw new Error("指定期間はVINTAGE ALARM Analyticsの計測開始前です。");
  }
  const clipped = start < availableFrom;
  return {
    start: clipped ? availableFrom : start,
    end,
    clipped,
    availableFrom,
  };
}

export function resolveAnalyticsRange(url, nowValue = new Date()) {
  const now = new Date(nowValue);
  if (!Number.isFinite(now.getTime())) throw new Error("Invalid analytics clock.");
  const rawRange = String(url.searchParams.get("range") || url.searchParams.get("window") || "7d").toLowerCase();
  const availableFrom = new Date(ANALYTICS_STARTED_AT);

  if (rawRange === "all") {
    return {
      key: "all",
      label: "全期間",
      start: availableFrom,
      end: now,
      previousStart: null,
      previousEnd: null,
      rangeClipped: false,
      availableFrom,
    };
  }

  if (rawRange === "custom") {
    const requestedStart = parseJstDay(url.searchParams.get("start"));
    const requestedEnd = parseJstDay(url.searchParams.get("end"), true);
    if (!requestedStart || !requestedEnd) throw new Error("CUSTOMは開始日と終了日を指定してください。");
    const cappedEnd = new Date(Math.min(requestedEnd.getTime(), now.getTime()));
    if (cappedEnd <= requestedStart) throw new Error("CUSTOMの終了日は開始日より後にしてください。");
    const clamped = clampRangeToAnalyticsStart(requestedStart, cappedEnd);
    const duration = clamped.end.getTime() - clamped.start.getTime();
    const previousCandidate = new Date(clamped.start.getTime() - duration);
    const previousAvailable = previousCandidate >= availableFrom;

    return {
      key: "custom",
      label: clamped.start.toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" }) + "–" + new Date(clamped.end.getTime() - 1).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" }),
      start: clamped.start,
      end: clamped.end,
      previousStart: previousAvailable ? previousCandidate : null,
      previousEnd: previousAvailable ? clamped.start : null,
      rangeClipped: clamped.clipped,
      requestedStart,
      availableFrom,
    };
  }

  const windowSpec = normalizeWindow(rawRange);
  const requestedStart = new Date(now.getTime() - windowSpec.ms);
  const clamped = clampRangeToAnalyticsStart(requestedStart, now);
  const duration = clamped.end.getTime() - clamped.start.getTime();
  const previousCandidate = new Date(clamped.start.getTime() - duration);
  const previousAvailable = !clamped.clipped && previousCandidate >= availableFrom;

  return {
    key: windowSpec.key,
    label: windowSpec.label,
    start: clamped.start,
    end: clamped.end,
    previousStart: previousAvailable ? previousCandidate : null,
    previousEnd: previousAvailable ? clamped.start : null,
    rangeClipped: clamped.clipped,
    requestedStart,
    availableFrom,
  };
}

export function normalizeTrendBucket(value, durationMs) {
  const supported = new Set(["30m", "1h", "1d", "7d", "1mo"]);
  let key = String(value || "auto").toLowerCase();
  if (key === "auto" || !supported.has(key)) {
    if (durationMs <= 3 * 60 * 60 * 1000) key = "30m";
    else if (durationMs <= DAY_MS) key = "1h";
    else if (durationMs <= 7 * DAY_MS) key = "1d";
    else if (durationMs <= 60 * DAY_MS) key = "7d";
    else key = "1mo";
  }
  const labels = { "30m": "30分", "1h": "1時間", "1d": "1日", "7d": "7日", "1mo": "月" };
  const sourceCandidates = key === "30m"
    ? ["datetimeFifteenMinutes", "datetimeFiveMinutes"]
    : key === "1h"
      ? ["datetimeHour", "datetimeFifteenMinutes"]
      : ["date", "datetimeHour"];
  return { key, label: labels[key], sourceCandidates };
}

function jstDateParts(ms) {
  const d = new Date(ms + JST_OFFSET_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function jstDateMs(year, month, day) {
  return Date.UTC(year, month - 1, day) - JST_OFFSET_MS;
}

function monthEndDay(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function pointTime(point) {
  const value = String(point?.bucket || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return Date.parse(value + "T00:00:00+09:00");
  return Date.parse(value);
}

function naturalBucketFor(point, bucketKey) {
  const raw = pointTime(point);
  if (!Number.isFinite(raw)) return null;
  if (bucketKey === "30m" || bucketKey === "1h") {
    const size = bucketKey === "30m" ? 30 * 60 * 1000 : 60 * 60 * 1000;
    const shifted = raw + JST_OFFSET_MS;
    const start = Math.floor(shifted / size) * size - JST_OFFSET_MS;
    return { start, end: start + size };
  }
  const parts = jstDateParts(raw);
  if (bucketKey === "1d") {
    const start = jstDateMs(parts.year, parts.month, parts.day);
    return { start, end: start + DAY_MS };
  }
  if (bucketKey === "7d") {
    const startDay = Math.floor((parts.day - 1) / 7) * 7 + 1;
    const lastDay = monthEndDay(parts.year, parts.month);
    const endDay = Math.min(startDay + 7, lastDay + 1);
    return {
      start: jstDateMs(parts.year, parts.month, startDay),
      end: endDay <= lastDay
        ? jstDateMs(parts.year, parts.month, endDay)
        : jstDateMs(parts.month === 12 ? parts.year + 1 : parts.year, parts.month === 12 ? 1 : parts.month + 1, 1),
    };
  }
  const start = jstDateMs(parts.year, parts.month, 1);
  const end = jstDateMs(parts.month === 12 ? parts.year + 1 : parts.year, parts.month === 12 ? 1 : parts.month + 1, 1);
  return { start, end };
}

function bucketDisplay(start, end, bucketKey) {
  const fmtDate = (value) => new Intl.DateTimeFormat("ja-JP", { month: "numeric", day: "numeric", timeZone: "Asia/Tokyo" }).format(new Date(value));
  if (bucketKey === "30m" || bucketKey === "1h") {
    return new Intl.DateTimeFormat("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Tokyo" }).format(new Date(start));
  }
  if (bucketKey === "1d") return fmtDate(start);
  if (bucketKey === "7d") return fmtDate(start) + "–" + fmtDate(end - 1);
  const p = jstDateParts(start);
  return p.year + "/" + p.month;
}

export function aggregateTrendBuckets(points, bucketKey, rangeStart, rangeEnd, nowValue = Date.now()) {
  const startMs = new Date(rangeStart).getTime();
  const endMs = new Date(rangeEnd).getTime();
  const nowMs = new Date(nowValue).getTime();
  const groups = new Map();
  for (const point of points || []) {
    const natural = naturalBucketFor(point, bucketKey);
    if (!natural || natural.end <= startMs || natural.start >= endMs) continue;
    const key = String(natural.start);
    const current = groups.get(key) || {
      bucket: new Date(natural.start).toISOString(),
      bucketStart: new Date(natural.start).toISOString(),
      bucketEnd: new Date(natural.end).toISOString(),
      label: bucketDisplay(natural.start, natural.end, bucketKey),
      pageviews: 0, visits: 0, x: 0, youtube: 0, instagram: 0, facebook: 0, otherSns: 0,
      search: 0, direct: 0, ai: 0, other: 0, internalPV: 0, sampleInterval: 1,
    };
    for (const field of ["pageviews","visits","x","youtube","instagram","facebook","otherSns","search","direct","ai","other","internalPV"]) {
      current[field] += Number(point?.[field] || 0);
    }
    current.sampleInterval = Math.max(current.sampleInterval, Number(point?.sampleInterval || 1));
    groups.set(key, current);
  }

  return [...groups.values()]
    .sort((a, b) => Date.parse(a.bucketStart) - Date.parse(b.bucketStart))
    .map((item) => {
      const bucketStart = Date.parse(item.bucketStart);
      const bucketEnd = Date.parse(item.bucketEnd);
      const naturalDuration = bucketEnd - bucketStart;
      const rangePartial = bucketStart < startMs || bucketEnd > endMs || bucketEnd > nowMs;
      const shortBucket = bucketKey === "7d" && naturalDuration < 7 * DAY_MS;
      const migrationMixed = bucketStart < HOST_MIGRATION_DAY_END && bucketEnd > HOST_MIGRATION_DAY_START;
      const estimated = Number(item.sampleInterval || 1) > 1;
      const comparable = !rangePartial && !shortBucket && !migrationMixed;

      const statusParts = [];
      if (rangePartial) statusParts.push("PARTIAL");
      if (shortBucket) statusParts.push("SHORT");
      if (migrationMixed) statusParts.push("MIGRATION");
      statusParts.push(estimated ? "SAMPLED / ESTIMATE" : "UNSAMPLED");

      return {
        ...item,
        partial: rangePartial,
        shortBucket,
        migrationMixed,
        estimated,
        comparable,
        status: statusParts.join(" / "),
      };
    });
}

function canonicalAnalyticsScope(url) {
  const raw = String(url.searchParams.get("range") || url.searchParams.get("window") || "7d").toLowerCase();
  const range = raw === "all" || raw === "custom" || ["1h","3h","24h","7d","30d"].includes(raw) ? raw : "7d";
  const bucket = String(url.searchParams.get("bucket") || "auto").toLowerCase();
  if (range === "custom") {
    return ["custom", url.searchParams.get("start") || "", url.searchParams.get("end") || "", bucket].join("|");
  }
  return bucket === "auto" ? range : [range, bucket].join("|");
}

const ANALYTICS_CHUNK_MS = 7 * 24 * 60 * 60 * 1000;

export function splitPeriod(start, end, maxMs = ANALYTICS_CHUNK_MS) {
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs || !Number.isFinite(maxMs) || maxMs <= 0) {
    throw new Error("Invalid analytics period.");
  }

  // Anchor slices at the end. The last slice of a 30-day request is then
  // the same 7-day interval as the standalone 7D request.
  const ranges = [];
  for (let cursor = endMs; cursor > startMs; cursor -= maxMs) {
    ranges.push({
      start: new Date(Math.max(cursor - maxMs, startMs)),
      end: new Date(cursor),
    });
  }
  return ranges.reverse();
}

export async function mapWithConcurrency(items, limit, mapper) {
  const values = Array.from(items || []);
  const max = Math.max(1, Math.floor(Number(limit) || 1));
  const results = new Array(values.length);
  let cursor = 0;

  async function worker() {
    while (true) {
      const index = cursor++;
      if (index >= values.length) return;
      results[index] = await mapper(values[index], index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(max, values.length) }, () => worker()));
  return results;
}

function mergeGroupedRows(accounts, field, dimensionKeys, limit) {
  const rows = new Map();
  for (const account of accounts) {
    for (const row of account?.[field] || []) {
      const dimensions = Object.fromEntries(dimensionKeys.map((key) => [key, row?.dimensions?.[key] || ""]));
      const key = JSON.stringify(dimensions);
      const current = rows.get(key) || { count: 0, sum: { visits: 0 }, avg: { sampleInterval: 1 }, dimensions };
      current.count += Number(row?.count || 0);
      current.sum.visits += Number(row?.sum?.visits || 0);
      current.avg.sampleInterval = Math.max(
        Number(current.avg?.sampleInterval || 1),
        Number(row?.avg?.sampleInterval || 1),
      );
      rows.set(key, current);
    }
  }
  return [...rows.values()]
    .sort((a, b) => (b.count - a.count) || (b.sum.visits - a.sum.visits))
    .slice(0, limit);
}

export function mergePeriodData(parts) {
  const accounts = parts.map((part) => part?.viewer?.accounts?.[0] || {});
  const totals = accounts.map((account) => account.total?.[0]).filter(Boolean);
  const groupSpecs = {
    pages: { dimensions: ["requestPath"], limit: 100 },
    channels: { dimensions: ["refererHost"], limit: 100 },
    referers: { dimensions: ["refererHost", "refererPath"], limit: 100 },
    flowSummary: { dimensions: ["requestPath", "refererHost", "refererPath"], limit: 1000 },
    flows: { dimensions: ["requestPath", "refererHost", "refererPath", "countryName", "deviceType"], limit: 200 },
    entries: { dimensions: ["requestPath", "refererHost"], limit: 1000 },
    countries: { dimensions: ["countryName"], limit: 100 },
    devices: { dimensions: ["deviceType"], limit: 30 },
  };
  const grouped = Object.fromEntries(
    Object.entries(groupSpecs).map(([field, spec]) => [
      field, mergeGroupedRows(accounts, field, spec.dimensions, spec.limit),
    ]),
  );
  const completeness = Object.fromEntries(
    Object.entries(groupSpecs).map(([field, spec]) => [
      field,
      grouped[field].length < spec.limit && accounts.every((account) =>
        account?.completeness?.[field] !== false && (account?.[field] || []).length < spec.limit),
    ]),
  );

  return {
    viewer: {
      accounts: [{
        total: [{
          count: totals.reduce((sum, row) => sum + Number(row?.count || 0), 0),
          sum: { visits: totals.reduce((sum, row) => sum + Number(row?.sum?.visits || 0), 0) },
          avg: { sampleInterval: Math.max(1, ...totals.map((row) => Number(row?.avg?.sampleInterval || 1))) },
        }],
        ...grouped,
        completeness,
      }],
    },
  };
}

function archiveStore(env) {
  const namespace = env?.ARRIVAL_PROBE_STORE;
  return typeof namespace?.getByName === "function" ? namespace.getByName("global") : null;
}

async function readArchivedDays(env, host, start, end) {
  // The 7D window remains entirely live: never replace fresh measurements with a cache.
  if (new Date(end).getTime() - new Date(start).getTime() <= ARCHIVE_MAX_SLICE_MS) return [];
  const store = archiveStore(env);
  if (!store) return [];
  try {
    const response = await store.fetch("https://arrival-probe.internal/archive/query", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ host, start: new Date(start).toISOString(), end: new Date(end).toISOString() }),
    });
    if (!response.ok) return [];
    const payload = await response.json();
    return Array.isArray(payload?.records) ? payload.records : [];
  } catch {
    // Explicitly fall back to Cloudflare's sampled historical dataset.
    return [];
  }
}

async function fetchPeriod(env, host, start, end) {
  const plan = planEffectiveArchive(start, end, await readArchivedDays(env, host, start, end));
  const parts = await mapWithConcurrency(
    plan.slices,
    2,
    (range) => range.kind === "archive"
      ? range.record.period
      : fetchPeriodSlice(env, host, range.start, range.end),
  );
  return { ...mergePeriodData(parts), archiveCoverage: plan.coverage };
}

async function fetchPeriodSlice(env, host, start, end) {
  const query = `
query VintageAlarmAnalytics(
  $accountTag: string!
  $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!
) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      total: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 1) {
        count
        sum { visits }
        avg { sampleInterval }
      }
      pages: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 100
        orderBy: [count_DESC]
      ) {
        count
        avg { sampleInterval }
        sum { visits }
        dimensions { requestPath }
      }
      channels: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 100
        orderBy: [count_DESC]
      ) {
        count
        avg { sampleInterval }
        sum { visits }
        dimensions { refererHost }
      }
      referers: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 100
        orderBy: [count_DESC]
      ) {
        count
        avg { sampleInterval }
        sum { visits }
        dimensions { refererHost refererPath }
      }
      flowSummary: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 1000
        orderBy: [count_DESC]
      ) {
        count
        avg { sampleInterval }
        sum { visits }
        dimensions { requestPath refererHost refererPath }
      }
      flows: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 200
        orderBy: [count_DESC]
      ) {
        count
        avg { sampleInterval }
        sum { visits }
        dimensions { requestPath refererHost refererPath countryName deviceType }
      }
      entries: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 1000
        orderBy: [count_DESC]
      ) {
        avg { sampleInterval }
        sum { visits }
        dimensions { requestPath refererHost }
      }
      countries: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 100
        orderBy: [count_DESC]
      ) {
        count
        avg { sampleInterval }
        dimensions { countryName }
      }
      devices: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 30
        orderBy: [count_DESC]
      ) {
        count
        avg { sampleInterval }
        dimensions { deviceType }
      }
    }
  }
}
`;

  const data = await cloudflareGraphQL(env, query, {
    accountTag: env.CF_ACCOUNT_ID,
    filter: {
      AND: [
        {
          datetime_geq: start.toISOString(),
          datetime_lt: end.toISOString(),
        },
        { requestHost: host },
        { bot: 0 },
      ],
    },
  });
  // A successful response without the requested account/sections is not
  // a measured zero. Catch it before mergePeriodData can fill it with zeros.
  const accounts = data?.viewer?.accounts;
  const sections = ["total", "pages", "channels", "referers", "flowSummary", "flows", "entries", "countries", "devices"];
  if (!Array.isArray(accounts) || accounts.length !== 1 ||
      !sections.every((key) => Array.isArray(accounts[0]?.[key]))) {
    throw new Error("Cloudflare upstream period data unavailable (missing account or result sections).");
  }
  return data;
}

async function fetchTrend(env, host, start, end, windowSpec) {
  let lastError = null;
  const ranges = splitPeriod(start, end);
  // Daily archive points have date resolution; finer buckets keep their live query.
  const archiveRecords = windowSpec.bucketCandidates.includes("date")
    ? await readArchivedDays(env, host, start, end)
    : [];
  for (const bucketField of windowSpec.bucketCandidates) {
    const orderBy = bucketField + "_ASC";
    const query = `
query VintageAlarmTrend(
  $accountTag: string!
  $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!
) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      totals: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 2000
        orderBy: [${orderBy}]
      ) {
        count
        sum { visits }
        avg { sampleInterval }
        dimensions { bucket: ${bucketField} }
      }
      acquisition: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 5000
        orderBy: [${orderBy}]
      ) {
        count
        sum { visits }
        avg { sampleInterval }
        dimensions { bucket: ${bucketField} refererHost }
      }
      navigation: rumPageloadEventsAdaptiveGroups(
        filter: $filter
        limit: 5000
        orderBy: [${orderBy}]
      ) {
        count
        avg { sampleInterval }
        dimensions { bucket: ${bucketField} requestPath refererHost refererPath }
      }
    }
  }
}
`;

    try {
      const slices = bucketField === "date"
        ? planEffectiveArchive(start, end, archiveRecords).slices
        : ranges.map((range) => ({ ...range, kind: "live" }));
      const pointSets = await mapWithConcurrency(slices, 2, async (range) => {
        if (range.kind === "archive") return range.record.trend;
        const data = await cloudflareGraphQL(env, query, {
          accountTag: env.CF_ACCOUNT_ID,
          filter: {
            AND: [
              {
                datetime_geq: range.start.toISOString(),
                datetime_lt: range.end.toISOString(),
              },
              { requestHost: host },
              { bot: 0 },
            ],
          },
        });
        return normalizeTrend(data, host);
      });

      return {
        bucketField,
        points: mergeTrendPoints(pointSets),
        warning: null,
      };
    } catch (error) {
      lastError = error;
    }
  }

  return {
    bucketField: null,
    points: [],
    warning: lastError instanceof Error ? lastError.message : "Trend data unavailable.",
  };
}

// Capture a completed UTC day while Cloudflare still offers unsampled beacons.
// Never archive a sampled or truncated day as if it were an exact observation.
export async function captureDailyArchiveSnapshot(env, host, dayUtc) {
  const start = new Date(dayUtc + "T00:00:00.000Z");
  const end = new Date(start.getTime() + ARCHIVE_DAY_MS);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayUtc) || !Number.isFinite(start.getTime()) ||
      end > new Date(Date.now() - 60 * 60 * 1000)) return null;
  const period = await fetchPeriodSlice(env, host, start, end);
  const trendResult = await fetchTrend(env, host, start, end, { bucketCandidates: ["date"] });
  if (trendResult.warning) return null;
  const snapshot = { dayUtc, period, trend: trendResult.points };
  if (!isUnsampledArchiveSnapshot(snapshot)) return null;
  const normalized = normalizePeriod(period, host);
  if (normalized.integrity?.status !== "PASS" ||
      Object.values(normalized.completeness || {}).some((value) => value === false)) return null;
  return snapshot;
}

export function mergeTrendPoints(pointSets) {
  const points = new Map();
  for (const set of pointSets) {
    for (const point of set || []) {
      const current = points.get(point.bucket) || Object.fromEntries(Object.keys(point).map((key) => [key, key === "bucket" ? point.bucket : 0]));
      for (const [key, value] of Object.entries(point)) {
        if (key === "bucket") continue;
        if (key === "sampleInterval") current[key] = Math.max(Number(current[key] || 1), Number(value || 1));
        else current[key] = Number(current[key] || 0) + Number(value || 0);
      }
      points.set(point.bucket, current);
    }
  }
  return [...points.values()].sort((a, b) => String(a.bucket).localeCompare(String(b.bucket)));
}

function normalizeTrend(data, targetHost = DEFAULT_HOST) {
  const account = data?.viewer?.accounts?.[0] || {};
  const points = new Map();

  const ensure = (bucket) => {
    const key = String(bucket || "");
    if (!points.has(key)) {
      points.set(key, {
        bucket: key,
        pageviews: 0,
        visits: 0,
        x: 0,
        youtube: 0,
        instagram: 0,
        facebook: 0,
        otherSns: 0,
        search: 0,
        direct: 0,
        ai: 0,
        other: 0,
        internalPV: 0,
        sampleInterval: 1,
      });
    }
    return points.get(key);
  };

  for (const row of account.totals || []) {
    const point = ensure(row?.dimensions?.bucket);
    point.pageviews += row?.count || 0;
    point.visits += row?.sum?.visits || 0;
    point.sampleInterval = Math.max(point.sampleInterval, Number(row?.avg?.sampleInterval || 1));
  }

  for (const row of account.acquisition || []) {
    const point = ensure(row?.dimensions?.bucket);
    const channel = classifyReferrer(row?.dimensions?.refererHost || "", targetHost);
    const visits = row?.sum?.visits || 0;
    point.sampleInterval = Math.max(point.sampleInterval, Number(row?.avg?.sampleInterval || 1));

    if (channel === "X") point.x += visits;
    else if (channel === "YouTube") point.youtube += visits;
    else if (channel === "Instagram") point.instagram += visits;
    else if (channel === "Facebook") point.facebook += visits;
    else if (channel === "Other SNS") point.otherSns += visits;
    else if (channel === "Organic Search") point.search += visits;
    else if (channel === "Direct / Unknown") point.direct += visits;
    else if (channel === "AI Assistant") point.ai += visits;
    else if (channel === "Other Referral") point.other += visits;
  }

  for (const row of account.navigation || []) {
    const point = ensure(row?.dimensions?.bucket);
    const channel = classifyReferrer(row?.dimensions?.refererHost || "", targetHost);
    if (channel === "Internal Navigation") point.internalPV += Number(row?.count || 0);
    point.sampleInterval = Math.max(point.sampleInterval, Number(row?.avg?.sampleInterval || 1));
  }

  return [...points.values()].sort((a, b) => String(a.bucket).localeCompare(String(b.bucket)));
}

async function cloudflareGraphQL(env, query, variables) {
  const request = typeof env.ANALYTICS_FETCH === "function" ? env.ANALYTICS_FETCH : fetch;
  const response = await request(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.CF_API_TOKEN}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`Cloudflare GraphQL HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e) => e.message).join(" / "));
  }
  if (!payload.data) throw new Error("Cloudflare GraphQL returned no data.");

  return payload.data;
}

export function buildPeriodIntegrity(period) {
  const expectedPageviews = Number(period?.pageviews || 0);
  const expectedVisits = Number(period?.visits || 0);
  const completeness = period?.completeness || {};
  const sampling = period?.sampling || {};
  const sum = (rows, field) => (rows || []).reduce((total, row) => total + Number(row?.[field] || 0), 0);
  const definitions = [
    ["pages.pageviews", expectedPageviews, sum(period?.pages, "pageviews"), completeness.pages !== false, Number(sampling.pages || period?.sampleInterval || 1)],
    ["pages.visits", expectedVisits, sum(period?.pages, "visits"), completeness.pages !== false, Number(sampling.pages || period?.sampleInterval || 1)],
    ["channels.visits", expectedVisits, sum(period?.channels, "visits"), (completeness.channels ?? completeness.referrers) !== false, Number(sampling.channels || sampling.referrers || period?.sampleInterval || 1)],
    ["flowSummary.pageviews", expectedPageviews, sum(period?.flowSummary || period?.flows, "pageviews"), (completeness.flowSummary ?? completeness.flows) !== false, Number(sampling.flowSummary || sampling.flows || period?.sampleInterval || 1)],
    ["flowSummary.visits", expectedVisits, sum(period?.flowSummary || period?.flows, "visits"), (completeness.flowSummary ?? completeness.flows) !== false, Number(sampling.flowSummary || sampling.flows || period?.sampleInterval || 1)],
    ["countries.pageviews", expectedPageviews, sum(period?.countries, "pageviews"), completeness.countries !== false, Number(sampling.countries || period?.sampleInterval || 1)],
    ["devices.pageviews", expectedPageviews, sum(period?.devices, "pageviews"), completeness.devices !== false, Number(sampling.devices || period?.sampleInterval || 1)],
  ];

  const checks = definitions.map(([name, expected, actual, complete, sampleInterval]) => {
    const delta = Number(actual) - Number(expected);
    const status = !complete ? "SKIP" : delta === 0 ? "PASS" : sampleInterval > 1 ? "DRIFT" : "FAIL";
    return { name, expected: Number(expected), actual: Number(actual), delta, complete: Boolean(complete), sampleInterval, status };
  });
  const failures = checks.filter((check) => check.status === "FAIL");
  const estimateDrift = checks.filter((check) => check.status === "DRIFT");
  const skipped = checks.filter((check) => check.status === "SKIP");
  const status = failures.length ? "FAIL" : estimateDrift.length ? "ESTIMATE_DRIFT" : skipped.length ? "PARTIAL" : "PASS";
  return {
    status,
    ok: failures.length === 0,
    failures,
    estimateDrift,
    skipped,
    checks,
  };
}

function normalizePeriod(data, targetHost = DEFAULT_HOST) {
  const account = data?.viewer?.accounts?.[0] || {};
  const total = account.total?.[0] || { count: 0, sum: { visits: 0 }, avg: { sampleInterval: 1 } };
  const sectionSample = (rows) => Math.max(
    1,
    ...(rows || []).map((row) => Number(row?.avg?.sampleInterval || 1)).filter(Number.isFinite),
  );
  const channelRows = (account.channels || []).length ? account.channels : (account.referers || []);
  const structuralFlowRows = (account.flowSummary || []).length ? account.flowSummary : (account.flows || []);
  const sampling = {
    total: Number(total.avg?.sampleInterval || 1),
    pages: sectionSample(account.pages),
    channels: sectionSample(channelRows),
    referrers: sectionSample(account.referers),
    flowSummary: sectionSample(structuralFlowRows),
    flows: sectionSample(account.flows),
    entries: sectionSample(account.entries),
    countries: sectionSample(account.countries),
    devices: sectionSample(account.devices),
  };
  const sampleInterval = Math.max(1, ...Object.values(sampling).map(Number).filter(Number.isFinite));
  const inferredCompleteness = {
    pages: (account.pages || []).length < 100,
    channels: (account.channels || []).length ? (account.channels || []).length < 100 : (account.referers || []).length < 100,
    referrers: (account.referers || []).length < 100,
    flowSummary: (account.flowSummary || []).length ? (account.flowSummary || []).length < 1000 : (account.flows || []).length < 200,
    flows: (account.flows || []).length < 200,
    entries: (account.entries || []).length < 1000,
    countries: (account.countries || []).length < 100,
    devices: (account.devices || []).length < 30,
  };
  const completeness = { ...inferredCompleteness, ...(account.completeness || {}) };
  if (!(account.channels || []).length) completeness.channels = completeness.referrers;
  if (!(account.flowSummary || []).length) completeness.flowSummary = completeness.flows;

  const pages = (account.pages || []).map((row) => {
    const meta = pageMeta(row?.dimensions?.requestPath || "/");
    return {
      path: meta.path,
      name: meta.name,
      mapped: meta.mapped,
      pageviews: row?.count || 0,
      visits: row?.sum?.visits || 0,
    };
  });

  const rawReferers = (account.referers || []).map((row) => ({
    host: row?.dimensions?.refererHost || "",
    path: row?.dimensions?.refererPath || "",
    pageviews: row?.count || 0,
    visits: row?.sum?.visits || 0,
  }));

  const rawChannels = channelRows.map((row) => ({
    host: row?.dimensions?.refererHost || "",
    path: "",
    pageviews: row?.count || 0,
    visits: row?.sum?.visits || 0,
  }));

  const rawFlowSummary = structuralFlowRows.map((row) => ({
    requestPath: row?.dimensions?.requestPath || "/",
    refererHost: row?.dimensions?.refererHost || "",
    refererPath: row?.dimensions?.refererPath || "",
    country: "Unknown",
    device: "Unknown",
    pageviews: row?.count || 0,
    visits: row?.sum?.visits || 0,
  }));

  const rawFlows = (account.flows || []).map((row) => ({
    requestPath: row?.dimensions?.requestPath || "/",
    refererHost: row?.dimensions?.refererHost || "",
    refererPath: row?.dimensions?.refererPath || "",
    country: row?.dimensions?.countryName || "Unknown",
    device: row?.dimensions?.deviceType || "Unknown",
    pageviews: row?.count || 0,
    visits: row?.sum?.visits || 0,
  }));

  const normalized = {
    pageviews: total.count || 0,
    visits: total.sum?.visits || 0,
    sampleInterval,
    sampling,
    quality: sampleInterval > 1 ? "SAMPLED / ESTIMATE" : "UNSAMPLED",
    archiveCoverage: data?.archiveCoverage || null,
    completeness,
    pages,
    referrers: rawReferers,
    flowSummary: buildFlows(rawFlowSummary, targetHost),
    flows: buildFlows(rawFlows, targetHost),
    channels: buildChannels(rawChannels, targetHost),
    snsEntries: aggregateSnsEntries(account.entries, targetHost),
    countries: (account.countries || []).map((row) => ({
      name: friendlyCountry(row?.dimensions?.countryName || "Unknown"),
      pageviews: row?.count || 0,
    })),
    devices: (account.devices || []).map((row) => ({
      name: friendlyDevice(row?.dimensions?.deviceType || "Unknown"),
      pageviews: row?.count || 0,
    })),
  };
  normalized.integrity = buildPeriodIntegrity(normalized);
  return normalized;
}

function mergeRowsBy(items, keys, numericFields) {
  const merged = new Map();
  for (const item of items) {
    const key = JSON.stringify(keys.map((field) => item?.[field] ?? ""));
    const current = merged.get(key) || { ...item };
    for (const field of numericFields) current[field] = Number(current[field] || 0) + (merged.has(key) ? Number(item?.[field] || 0) : 0);
    merged.set(key, current);
  }
  return [...merged.values()].sort((a, b) => (b.visits || b.pageviews || 0) - (a.visits || a.pageviews || 0));
}

function combineSnsEntries(periods) {
  const pageRows = periods.flatMap((period) => period?.snsEntries?.pages || []);
  const pages = new Map();
  for (const row of pageRows) {
    const current = pages.get(row.path) || { path: row.path, name: row.name, values: {}, total: 0 };
    for (const [channel, value] of Object.entries(row.values || {})) current.values[channel] = Number(current.values[channel] || 0) + Number(value || 0);
    current.total += Number(row.total || 0);
    pages.set(row.path, current);
  }
  const result = [...pages.values()];
  return { pages: result, total: result.reduce((sum, row) => sum + row.total, 0), complete: periods.every((period) => period?.snsEntries?.complete) };
}

function combinePeriods(periods) {
  const samplingKeys = ["total", "pages", "channels", "referrers", "flowSummary", "flows", "entries", "countries", "devices"];
  const completenessKeys = ["pages", "channels", "referrers", "flowSummary", "flows", "entries", "countries", "devices"];
  const sampling = Object.fromEntries(
    samplingKeys.map((key) => [
      key,
      Math.max(1, ...periods.map((period) => Number(period?.sampling?.[key] || period?.sampleInterval || 1))),
    ]),
  );
  const completeness = Object.fromEntries(
    completenessKeys.map((key) => [key, periods.every((period) => period?.completeness?.[key] !== false)]),
  );
  const sampleInterval = Math.max(1, ...Object.values(sampling));

  const combined = {
    pageviews: periods.reduce((sum, period) => sum + Number(period?.pageviews || 0), 0),
    visits: periods.reduce((sum, period) => sum + Number(period?.visits || 0), 0),
    sampleInterval,
    sampling,
    quality: sampleInterval > 1 ? "SAMPLED / ESTIMATE" : "UNSAMPLED",
    archiveCoverage: {
      archivedHostDays: periods.reduce((n, p) => n + Number(p?.archiveCoverage?.archivedHostDays || 0), 0),
      eligibleHostDays: periods.reduce((n, p) => n + Number(p?.archiveCoverage?.eligibleHostDays || 0), 0),
    },
    completeness,
    pages: mergeRowsBy(periods.flatMap((period) => period?.pages || []), ["path"], ["pageviews", "visits"]),
    referrers: mergeRowsBy(periods.flatMap((period) => period?.referrers || []), ["host", "path"], ["pageviews", "visits"]),
    flowSummary: mergeRowsBy(periods.flatMap((period) => period?.flowSummary || period?.flows || []), ["sourceHost", "sourcePath", "destinationHost", "destinationPath", "channel"], ["pageviews", "visits"]),
    flows: mergeRowsBy(periods.flatMap((period) => period?.flows || []), ["sourceHost", "sourcePath", "destinationHost", "destinationPath", "channel", "country", "device"], ["pageviews", "visits"]),
    channels: mergeRowsBy(periods.flatMap((period) => period?.channels || []), ["name"], ["pageviews", "visits"]),
    snsEntries: combineSnsEntries(periods),
    countries: mergeRowsBy(periods.flatMap((period) => period?.countries || []), ["name"], ["pageviews"]),
    devices: mergeRowsBy(periods.flatMap((period) => period?.devices || []), ["name"], ["pageviews"]),
  };
  combined.integrity = buildPeriodIntegrity(combined);
  return combined;
}

const PAGE_NAMES = Object.freeze({
  "/": "TOP",
  "/history/": "HISTORY",
  "/owners-notes/": "OWNER'S NOTES",
  "/basis-alarm/": "Basis Alarm",
  "/pierce-duofon/": "Pierce Duofon",
  "/cyma-time-o-vox/": "Cyma Time-O-Vox",
  "/cyma-time-o-vox/owners-note/": "Cyma OWNER'S NOTE",
  "/history/smartwatch/": "Smartwatch / HISTORY",
});

export function aggregateSnsEntries(rows, targetHost = DEFAULT_HOST) {
  const channels = ["X", "Instagram", "Facebook", "Other SNS"];
  const pages = [
    ["/cyma-time-o-vox/", "Cyma Time-O-Vox"],
    ["/pierce-duofon/", "Pierce Duofon"],
    ["/basis-alarm/", "Basis Alarm"],
    ["other", "Other pages"],
  ].map(([path, name]) => ({ path, name, values: Object.fromEntries(channels.map(c => [c, 0])), total: 0 }));
  for (const row of rows || []) {
    const channel = classifyReferrer(row?.dimensions?.refererHost, targetHost);
    if (!channels.includes(channel)) continue;
    const path = cleanPath(row?.dimensions?.requestPath);
    const page = pages.find(p => p.path === path) || pages[3];
    const value = Number(row?.sum?.visits || 0);
    page.values[channel] += value;
    page.total += value;
  }
  return { pages, total: pages.reduce((sum, p) => sum + p.total, 0), complete: Array.isArray(rows) && rows.length < 1000 };
}

function cleanPath(path) {
  let out = String(path || "/").split(/[?#]/)[0];
  try { out = decodeURIComponent(out); } catch {}
  if (out === LEGACY_BASE_PATH || out.startsWith(LEGACY_BASE_PATH + "/")) {
    out = out.slice(LEGACY_BASE_PATH.length) || "/";
  }
  if (!out.startsWith("/")) out = "/" + out;
  out = out.replace(/\/{2,}/g, "/");
  if (out !== "/" && !out.endsWith("/") && !out.split("/").pop().includes(".")) out += "/";
  return out;
}

function pageMeta(path) {
  const cleaned = cleanPath(path);
  return {
    path: cleaned,
    name: PAGE_NAMES[cleaned] || cleaned,
    mapped: Boolean(PAGE_NAMES[cleaned]),
  };
}

function friendlyPageName(path) {
  return pageMeta(path).name;
}

function buildFlows(rows, targetHost = DEFAULT_HOST) {
  return rows.map((row) => {
    const destination = pageMeta(row.requestPath);
    const channel = classifyReferrer(row.refererHost, targetHost);
    let sourceName = channel;

    if (channel === "Internal Navigation") {
      sourceName = friendlyPageName(row.refererPath || "/");
    } else if (channel === "Host Migration") {
      sourceName = "Host Migration";
    } else if (channel === "Direct / Unknown") {
      sourceName = "Direct / Unknown";
    } else if (row.refererPath) {
      sourceName = channel + " · " + row.refererPath;
    }

    return {
      sourceName,
      sourceHost: row.refererHost,
      sourcePath: row.refererPath,
      sourceCleanPath: channel === "Internal Navigation" || channel === "Host Migration" ? cleanPath(row.refererPath || "/") : row.refererPath,
      destinationHost: targetHost,
      destinationName: destination.name,
      destinationPath: destination.path,
      destinationMapped: destination.mapped,
      channel,
      country: friendlyCountry(row.country),
      device: friendlyDevice(row.device),
      pageviews: row.pageviews,
      visits: row.visits,
    };
  }).sort((a, b) => (b.visits - a.visits) || (b.pageviews - a.pageviews));
}

function buildChannels(rows, targetHost = DEFAULT_HOST) {
  const channels = {
    "X": { pageviews: 0, visits: 0 },
    "YouTube": { pageviews: 0, visits: 0 },
    "Instagram": { pageviews: 0, visits: 0 },
    "Facebook": { pageviews: 0, visits: 0 },
    "Other SNS": { pageviews: 0, visits: 0 },
    "Organic Search": { pageviews: 0, visits: 0 },
    "Direct / Unknown": { pageviews: 0, visits: 0 },
    "AI Assistant": { pageviews: 0, visits: 0 },
    "Other Referral": { pageviews: 0, visits: 0 },
    "Host Migration": { pageviews: 0, visits: 0 },
    "Internal Navigation": { pageviews: 0, visits: 0 },
  };

  for (const row of rows) {
    const category = classifyReferrer(row.host, targetHost);
    channels[category].pageviews += row.pageviews;
    channels[category].visits += row.visits;
  }

  return Object.entries(channels)
    .map(([name, values]) => ({ name, ...values }));
}

export function classifyReferrer(host, targetHost = DEFAULT_HOST) {
  const value = String(host || "").toLowerCase().replace(/\.$/, "");
  const target = String(targetHost || DEFAULT_HOST).toLowerCase().replace(/\.$/, "");
  const isDomain = (domain) => value === domain || value.endsWith("." + domain);
  const isSearchFamily = (brand) => new RegExp("(^|\\.)" + brand + "\\.(?:[a-z]{2,3}|com\\.[a-z]{2}|co\\.[a-z]{2}|[a-z]{2}\\.[a-z]{2})$").test(value);

  if (!value) return "Direct / Unknown";
  if (isDomain(target)) return "Internal Navigation";
  if (isDomain(DEFAULT_HOST) || isDomain(LEGACY_HOST)) return "Host Migration";

  if (isDomain("x.com") || isDomain("twitter.com") || isDomain("t.co")) return "X";
  if (isDomain("youtu.be") || isDomain("youtube.com") || isDomain("youtube-nocookie.com")) return "YouTube";
  if (isDomain("instagram.com")) return "Instagram";
  if (isDomain("facebook.com")) return "Facebook";

  if (isDomain("threads.net") || isDomain("whatsapp.com") || isDomain("line.me") || isDomain("linkedin.com")) {
    return "Other SNS";
  }

  // Known AI assistant hosts must be classified before broad search
  // families. Otherwise gemini.google.com is swallowed by google.* search.
  if (
    isDomain("chatgpt.com") ||
    isDomain("chat.openai.com") ||
    isDomain("perplexity.ai") ||
    isDomain("claude.ai") ||
    isDomain("gemini.google.com") ||
    isDomain("copilot.microsoft.com")
  ) return "AI Assistant";

  if (
    isSearchFamily("google") ||
    isDomain("bing.com") ||
    isDomain("yahoo.com") ||
    isDomain("yahoo.co.jp") ||
    isDomain("duckduckgo.com") ||
    isSearchFamily("yandex")
  ) return "Organic Search";

  return "Other Referral";
}

function friendlyCountry(value) {
  const code = String(value || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return value;
  try {
    const label = new Intl.DisplayNames(["en"], { type: "region" }).of(code);
    return label && label !== code ? label : value;
  } catch {
    const fallback = {
      JP: "Japan", IE: "Ireland", US: "United States", DE: "Germany", GB: "United Kingdom",
      FR: "France", CH: "Switzerland", CA: "Canada", BR: "Brazil", ZA: "South Africa",
      RU: "Russia", MX: "Mexico", NL: "Netherlands", PL: "Poland",
    };
    return fallback[code] || value;
  }
}

function friendlyDevice(value) {
  const map = {
    mobile: "Mobile",
    desktop: "Desktop",
    tablet: "Tablet",
  };
  return map[String(value).toLowerCase()] || value;
}

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

function htmlResponse(html) {
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      "Content-Security-Policy": "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    },
  });
}

const DASHBOARD_HTML = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<title>VINTAGE ALARM ANALYTICS</title>
<style>
:root{--paper:#f1f4f1;--ink:#17201f;--muted:#687471;--line:#d6ddda;--card:#fbfcfb;--accent:#963c33;--green:#13766e;--blue:#426d87;--gold:#9a7b4f;--violet:#7b5674;--soft:#e8eeeb;--shadow:0 5px 18px rgba(31,52,48,.055)}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif}
main{width:min(1240px,calc(100% - 32px));margin:0 auto;padding:26px 0 48px}
header{display:flex;gap:18px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--ink);padding-bottom:12px}
.eyebrow{font-size:10px;letter-spacing:.2em;color:var(--green);font-weight:800}
h1{font-family:Georgia,"Times New Roman",serif;font-size:clamp(25px,4vw,36px);font-weight:500;letter-spacing:.015em;margin:4px 0 0}
.actions{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
button{appearance:none;border:1px solid var(--line);border-radius:7px;background:var(--card);color:var(--ink);padding:7px 10px;font:inherit;font-size:11px;cursor:pointer}
button:hover{border-color:var(--green)}
button.active{background:var(--ink);color:var(--paper);border-color:var(--ink)}
button.refresh{border-color:var(--ink)}
.status{display:flex;justify-content:space-between;gap:12px;color:var(--muted);font-size:10px;margin:9px 0 12px}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:10px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);padding:14px;min-width:0}
.kpi{grid-column:span 2}
.kpi .label,.section-title{font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);font-weight:800}
.kpi .value{font-family:Georgia,"Times New Roman",serif;font-size:30px;line-height:1;margin-top:8px}
.delta{font-size:10px;margin-top:6px;color:var(--muted)}
.delta.up{color:#315c3d}.delta.down{color:var(--accent)}
.pages{grid-column:span 7}.channels{grid-column:span 5}.referrers{grid-column:1/-1}.half{grid-column:span 6}
.section-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}.section-head>span{font-size:10px;color:var(--muted)}
table{width:100%;border-collapse:collapse;font-size:11px}
th,td{text-align:left;padding:7px 5px;border-top:1px solid var(--line);vertical-align:top}
th{font-size:9px;color:var(--muted);font-weight:700}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
.path{display:block;color:var(--muted);font-size:9px;margin-top:2px;overflow-wrap:anywhere}
.flag{display:inline-block;margin-left:6px;padding:2px 5px;border:1px solid var(--accent);color:var(--accent);font-size:9px;letter-spacing:.08em}
.flow{grid-column:1/-1}.audit{grid-column:1/-1;border-color:var(--accent);color:var(--accent)}.host-scope,.event-index{grid-column:1/-1}.host-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.host-block{border-top:1px solid var(--line);padding-top:9px}.host-block strong{font-family:Georgia,"Times New Roman",serif;font-size:22px}.host-block .path{margin-bottom:6px}.event-list{display:flex;flex-wrap:wrap;gap:7px 14px}.event-item{display:flex;align-items:center;gap:6px;font-size:10px}.event-no{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:var(--ink);color:#fff;font-weight:800}.chart-card{grid-column:1/-1}.primary-chart{grid-column:span 8}.summary-chart{grid-column:span 4}.chart-half{grid-column:span 6}.chart-wrap{width:100%;overflow:hidden}.chart-wrap svg{display:block;max-height:215px}.chart-legend{display:flex;gap:12px;flex-wrap:wrap;margin:5px 0 0;font-size:9px;color:var(--muted)}.legend-dot{width:7px;height:7px;border-radius:999px;display:inline-block;margin-right:5px}.low-sample{grid-column:1/-1;border-style:dashed;color:var(--accent);display:flex;justify-content:space-between;gap:12px;align-items:center;padding:9px 12px}.entry-bar{display:grid;grid-template-columns:minmax(90px,1fr) 2fr auto;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:10px}.entry-track,.flow-track{height:6px;border-radius:99px;background:var(--soft);overflow:hidden}.entry-fill,.flow-fill{height:100%;background:var(--green)}.donut-grid{display:grid;grid-template-columns:112px minmax(0,1fr);gap:14px;align-items:center}.donut{width:106px;height:106px;border-radius:50%;position:relative;margin:auto}.donut:after{content:"";position:absolute;inset:22px;border-radius:50%;background:var(--card)}.donut-center{position:absolute;inset:0;display:grid;place-items:center;z-index:1;font-family:Georgia,"Times New Roman",serif;font-size:22px}.mix-list{display:grid;gap:5px;font-size:9px}.mix-row{display:grid;grid-template-columns:9px minmax(0,1fr) auto;gap:6px;align-items:center}.flow-viz{display:grid;gap:6px}.flow-viz-row{display:grid;grid-template-columns:minmax(100px,1fr) auto minmax(100px,1fr) 2fr auto;gap:7px;align-items:center;font-size:10px}.campaign{grid-column:1/-1}.campaign-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-top:10px}.funnel-step{border:1px solid var(--line);border-radius:8px;padding:9px;min-height:66px}.funnel-step strong{display:block;font-family:Georgia,"Times New Roman",serif;font-size:21px;margin-top:5px}.campaign-form{display:grid;grid-template-columns:1fr 2fr 1.4fr 1.6fr repeat(4,1fr) auto;gap:6px;margin-top:12px}.campaign-form input,.campaign-form select,.campaign-form button{min-width:0;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--ink);padding:7px;font:inherit;font-size:10px}.campaign-list{margin-top:9px;display:grid;gap:5px;font-size:10px}.campaign-item{display:flex;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding-top:6px}.muted{color:var(--muted)}
details.drawer{grid-column:1/-1;padding:0}details.drawer>summary,details.discovery-shell>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 14px;font-size:10px;letter-spacing:.13em;font-weight:800;color:var(--ink)}details.drawer>summary::-webkit-details-marker,details.discovery-shell>summary::-webkit-details-marker{display:none}details.drawer>summary:after,details.discovery-shell>summary:after{content:"＋";font-size:15px;color:var(--green)}details.drawer[open]>summary:after,details.discovery-shell[open]>summary:after{content:"−"}.drawer-content{padding:0 14px 14px}.drawer-meta{font-size:9px;letter-spacing:0;color:var(--muted);font-weight:600}.detail-grid{display:grid;grid-template-columns:repeat(12,1fr);gap:10px}.detail-grid>.card{box-shadow:none;background:#fff;border-radius:9px}
.bar-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:10px}
.bar-wrap{grid-column:1/-1;height:3px;background:#e5ded2;margin-top:-3px}
.bar{height:100%;background:var(--green)}
.zero-routes:not(.drawer){border-top:1px solid var(--line);margin-top:8px;padding-top:7px}.zero-routes:not(.drawer)>summary{color:var(--muted);cursor:pointer;font-size:11px;padding:4px 0}.zero-routes:not(.drawer)>summary:focus-visible{outline:2px solid var(--green);outline-offset:3px}
#discovery{margin-top:10px}.discovery{padding:0 14px 14px}.discovery .grid{margin-top:0}.discovery-shell{background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow)}.discovery-status{grid-column:1/-1}.index-table{grid-column:1/-1}.health{grid-column:span 4}.seo-kpi{grid-column:span 2}.seo-kpi .value{font-family:Georgia,"Times New Roman",serif;font-size:24px;margin-top:6px}.inbox{grid-column:1/-1}.inbox-controls{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:7px;align-items:center}.inbox-controls select,.inbox-controls input,.inbox-controls button,.index-select{border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--ink);padding:7px;font:inherit;font-size:10px}.snapshot-list{display:grid;gap:6px;margin-top:8px}.snapshot-item{display:flex;justify-content:space-between;gap:12px;padding-top:6px;border-top:1px solid var(--line);font-size:10px}.drop-note{font-size:9px;color:var(--muted);line-height:1.55;margin-top:7px}.diagnostic{border-left:3px solid var(--accent)}.error{border:1px solid var(--accent);border-radius:10px;padding:12px;color:var(--accent);background:#fff8f5;white-space:pre-wrap}
.zero-routes:is([data-zero-sns],[data-unverified-sns])>summary{font-size:13px;padding:13px 0;min-height:44px}
.sns-row{padding:12px 0;border-top:1px solid var(--line)}.sns-heading{display:flex;justify-content:space-between;gap:10px;font-size:13px;margin-bottom:8px}.sns-heading span{font-variant-numeric:tabular-nums}.sns-track{display:flex;height:18px;background:var(--soft);border-radius:4px;overflow:hidden}.sns-track span{height:100%}.sns-breakdown{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;margin-top:7px}.sns-note{font-size:12px;line-height:1.6;color:var(--muted);margin:8px 0}.sns-heading strong{min-width:0}.sns-heading span{flex-shrink:0}@media(max-width:390px){.sns-heading{flex-wrap:wrap}.sns-breakdown{gap:6px 10px}}
footer{margin-top:16px;color:var(--muted);font-size:9px;line-height:1.6}
@media(max-width:980px){.kpi,.seo-kpi{grid-column:span 4}.health{grid-column:span 4}.primary-chart,.summary-chart{grid-column:span 6}.inbox-controls{grid-template-columns:1fr}.campaign-form{grid-template-columns:1fr 1fr}.campaign-grid{grid-template-columns:repeat(3,1fr)}}@media(max-width:760px){main{width:min(100% - 20px,1240px);padding-top:18px}header{align-items:flex-start;flex-direction:column}.actions{justify-content:flex-start}.host-grid{grid-template-columns:1fr}.kpi,.seo-kpi,.health{grid-column:span 6}.pages,.channels,.referrers,.half,.chart-half,.primary-chart,.summary-chart{grid-column:1/-1}.donut-grid{grid-template-columns:100px minmax(0,1fr)}.campaign-grid{grid-template-columns:repeat(2,1fr)}.campaign-form{grid-template-columns:1fr}.flow-viz-row{grid-template-columns:1fr auto 1fr}.flow-viz-row .flow-track,.flow-viz-row .flow-count{grid-column:1/-1}.status{flex-direction:column}.detail-grid>.card{grid-column:1/-1}}@media(max-width:390px){main{width:calc(100% - 14px)}.actions{gap:4px}.actions button{padding:6px 8px}.seo-kpi,.health{grid-column:1/-1}details.drawer>summary,details.discovery-shell>summary{align-items:flex-start;flex-direction:column}.drawer-meta{line-height:1.5}}
.campaign-form{grid-template-columns:repeat(3,minmax(0,1fr))}.campaign-form label{min-width:0;font-size:11px}.campaign-form label input{display:block;width:100%;box-sizing:border-box;margin-top:4px}.campaign-item span{min-width:0;overflow-wrap:anywhere}#campaignCompare{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:12px 0}#campaignCompare select{max-width:100%;padding:6px}#campaignCompare label{min-width:0;max-width:100%}#campaignResult{font-size:12px;line-height:1.5;overflow-wrap:anywhere}#campaignResult th,#campaignResult td{padding:7px 4px;white-space:normal}@media(max-width:760px){.campaign-form{grid-template-columns:minmax(0,1fr)}}
.range-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:0 0 14px}.range-tools label{font-size:10px;letter-spacing:.08em;color:var(--soft)}.range-tools input,.range-tools select,.range-tools button{display:block;margin-top:4px;padding:7px 9px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:inherit}.range-tools button{cursor:pointer}.bucket-status{font-size:10px;font-weight:700;letter-spacing:.06em}.bucket-status.estimate{color:#8d2c23}.bucket-status.partial{color:#9a7b4f}.bucket-compare{grid-column:1/-1}.bucket-compare td,.bucket-compare th{white-space:nowrap}.bucket-compare .period-cell{white-space:normal;min-width:92px}@media(max-width:760px){.range-tools{display:grid;grid-template-columns:1fr 1fr}.range-tools .bucket-control{grid-column:1/-1}.bucket-compare{overflow:auto}.bucket-compare table{min-width:760px}}
#recording-plays{margin-top:10px;font-size:12px;line-height:1.6}#recording-plays p{margin:7px 0}#recording-plays summary{cursor:pointer;padding:9px 0}#recording-plays th{font-size:11px;overflow-wrap:anywhere}#recording-plays .num{white-space:nowrap}
</style>
</head>
<body>
<main>
<header>
<div><div class="eyebrow">PRIVATE / DISCOVERY DASHBOARD V3</div><h1>VINTAGE ALARM ANALYTICS</h1></div>
<div class="actions">
<button data-window="1h">1H</button>
<button data-window="3h">3H</button>
<button data-window="24h">24H</button>
<button data-window="7d" class="active">7D</button>
<button data-window="30d">30D</button>
<button data-window="all">ALL</button>
<button class="refresh" id="aiShare">AI COPY</button>
<button class="refresh" id="refresh">REFRESH</button>
</div>
</header>
<div class="status"><span id="period">Loading…</span><span id="updated"></span></div>
<div class="range-tools" aria-label="Analytics range controls">
  <label>FROM<input type="date" id="customStart" /></label>
  <label>TO<input type="date" id="customEnd" /></label>
  <button type="button" id="customApply">CUSTOM</button>
  <label class="bucket-control">GROUP BY
    <select id="bucketSelect">
      <option value="auto">AUTO</option>
      <option value="30m">30 MIN</option>
      <option value="1h">1 HOUR</option>
      <option value="1d">1 DAY</option>
      <option value="7d">7 DAYS</option>
      <option value="1mo">MONTH</option>
    </select>
  </label>
</div>
<div id="content"></div>
<section id="recording-plays" class="card" aria-labelledby="recording-title">
  <div id="recording-title" class="section-title">音源別に記録された再生回数</div>
  <div id="recording-results" aria-live="polite"></div>
</section>
<div id="discovery"></div>
<footer>Cloudflare Web Analytics / RUM。Page views と Visits は別定義。ページ表の ENTRY VISITS は、そのページが外部流入・直接流入の入口になった回数。内部遷移は0になり得る。検索露出は Search Console と分離して扱う。</footer>
</main>
<script>
const DASHBOARD_UI_VERSION="${DASHBOARD_UI_VERSION}";
let windowKey="7d";
let bucketKey="auto";
const esc=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\\"":"&quot;","'":"&#039;"}[c]));
const n=(v)=>new Intl.NumberFormat("ja-JP").format(Number(v||0));
const pct=(current,previous)=>{
  if(!previous)return current?null:0;
  return ((current-previous)/previous)*100;
};
const delta=(current,previous)=>{
  const d=pct(current,previous);
  if(d===null)return '<div class="delta">前期間 0 → '+n(current)+'</div>';
  const cls=d>0?"up":d<0?"down":"";
  const sign=d>0?"+":"";
  return '<div class="delta '+cls+'">前期間比 '+sign+d.toFixed(1)+'%</div>';
};
function rows(items,max=8){
  const maxValue=Math.max(1,...items.map(x=>Number(x.pageviews||0)));
  return items.slice(0,max).map(x=>{
    const width=x.pageviews?Math.max(2,(x.pageviews/maxValue)*100):0;
    return '<div class="bar-row"><span>'+esc(x.name)+'</span><strong>'+n(x.pageviews)+'</strong><div class="bar-wrap"><div class="bar" style="width:'+width+'%"></div></div></div>';
  }).join("");
}
const COLORS={pageviews:"#181716",visits:"#8d2c23",newHost:"#13766e",legacyHost:"#9a7b4f",X:"#315c3d",YouTube:"#a33b32",Search:"#365f7d",Direct:"#9a7b4f",Meta:"#7b5674",AI:"#6b6b6b",Other:"#aaa197"};
function bucketTime(value){
  if(!value)return NaN;
  if(/^\\d{4}-\\d{2}-\\d{2}$/.test(value))return new Date(value+"T00:00:00Z").getTime();
  return new Date(value).getTime();
}
function bucketLabel(value){
  const t=bucketTime(value);
  if(!Number.isFinite(t))return value;
  const opts=/T/.test(String(value))
    ?{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"Asia/Tokyo"}
    :{month:"numeric",day:"numeric",timeZone:"Asia/Tokyo"};
  return new Intl.DateTimeFormat("ja-JP",opts).format(new Date(t));
}
function hostTrendPoints(current,legacy){
  const points=new Map();
  const add=(items,key)=>items.forEach(item=>{
    const point=points.get(item.bucket)||{bucket:item.bucket,newVisits:0,legacyVisits:0};
    point[key]+=Number(item.visits||0);points.set(item.bucket,point);
  });
  add(current||[],"newVisits");add(legacy||[],"legacyVisits");
  return [...points.values()].sort((a,b)=>String(a.bucket).localeCompare(String(b.bucket)));
}
const HOST_MIGRATION = ${JSON.stringify(HOST_MIGRATION)};
function timelineEvents(campaigns,hostMigration,start,end){
  return (hostMigration?[...campaigns,{linkAddedAt:HOST_MIGRATION.markerAt,label:"HOST MIGRATION",migration:true}]:campaigns)
    .map(item=>({...item,markerTime:new Date(item.linkAddedAt).getTime()}))
    .filter(item=>item.linkAddedAt&&Number.isFinite(item.markerTime)&&Number.isFinite(start)&&Number.isFinite(end)&&end>start&&item.markerTime>=start&&item.markerTime<=end)
    .sort((a,b)=>a.markerTime-b.markerTime)
    .map((item,index)=>({...item,markerNumber:index+1}));
}
function eventIndex(campaigns){
  const start=new Date(window.__vaWindowStart).getTime(),end=new Date(window.__vaWindowEnd).getTime();
  const events=timelineEvents(campaigns,true,start,end);
  if(!events.length)return "";
  return '<section class="card event-index"><div class="section-head"><div class="section-title">TIMELINE EVENTS</div><span>番号は各グラフ共通</span></div><div class="event-list">'+events.map(item=>{
    const platform=item.migration?"MIGRATION":item.platform==="YouTube"?"YOUTUBE":"X";
    const date=item.migration?HOST_MIGRATION.date:new Date(item.markerTime).toLocaleString("ja-JP");
    return '<span class="event-item"><i class="event-no">'+item.markerNumber+'</i><span><strong>'+esc(platform)+'</strong> · '+esc(item.label||"POST")+'<span class="path">'+esc(date)+'</span></span></span>';
  }).join("")+'</div></section>';
}
function lineChart(points,series,campaigns=[],hostMigration=false){
  if(!points?.length)return '<div class="muted">時系列データなし</div>';
  const w=900,h=230,l=42,r=18,t=30,b=30,iw=w-l-r,ih=h-t-b;
  const start=new Date(window.__vaWindowStart||points[0].bucket).getTime();
  const end=new Date(window.__vaWindowEnd||points[points.length-1].bucket).getTime();
  const values=points.flatMap(p=>series.map(s=>Number(p[s.key]||0)));
  const max=Math.max(1,...values);
  const xFor=(bucket,index)=>{
    const bt=bucketTime(bucket);
    if(Number.isFinite(bt)&&Number.isFinite(start)&&Number.isFinite(end)&&end>start){
      return l+Math.max(0,Math.min(1,(bt-start)/(end-start)))*iw;
    }
    return l+(points.length<=1?0:index/(points.length-1))*iw;
  };
  const yFor=v=>t+ih-(Number(v||0)/max)*ih;
  const grid=[0,.25,.5,.75,1].map(q=>{
    const y=t+ih-q*ih;
    return '<line x1="'+l+'" y1="'+y+'" x2="'+(w-r)+'" y2="'+y+'" stroke="#ded7cc" stroke-width="1"/><text x="'+(l-8)+'" y="'+(y+4)+'" text-anchor="end" font-size="9" fill="#706d67">'+Math.round(max*q)+'</text>';
  }).join("");
  const lines=series.map(s=>{
    const pts=points.map((p,i)=>xFor(p.bucket,i)+','+yFor(p[s.key])).join(" ");
    return '<polyline fill="none" stroke="'+s.color+'" stroke-width="2.2" points="'+pts+'"/>';
  }).join("");
  const tickIdx=[0,Math.floor((points.length-1)/4),Math.floor((points.length-1)/2),Math.floor((points.length-1)*3/4),points.length-1].filter((v,i,a)=>v>=0&&a.indexOf(v)===i);
  const ticks=tickIdx.map(i=>'<text x="'+xFor(points[i].bucket,i)+'" y="'+(h-8)+'" text-anchor="middle" font-size="9" fill="#706d67">'+esc(bucketLabel(points[i].bucket))+'</text>').join("");
  const events=timelineEvents(campaigns,hostMigration,start,end);
  const rawXs=events.map(item=>l+((item.markerTime-start)/(end-start))*iw);
  const badgeXs=rawXs.map(x=>Math.max(l+8,Math.min(w-r-8,x)));
  for(let i=badgeXs.length-2;i>=0;i--)badgeXs[i]=Math.min(badgeXs[i],badgeXs[i+1]-20);
  if(badgeXs[0]<l+8){const shift=l+8-badgeXs[0];for(let i=0;i<badgeXs.length;i++)badgeXs[i]+=shift;}
  const markers=events.map((item,index)=>{
    const x=rawXs[index],badgeX=badgeXs[index];
    const platform=item.platform==="YouTube"?"YouTube":"X";
    const color=item.migration?"#706d67":platform==="YouTube"?COLORS.YouTube:COLORS.X;
    return '<line data-event-marker="guide" x1="'+badgeX+'" y1="19" x2="'+x+'" y2="'+t+'" stroke="'+color+'" stroke-width="1"/><line data-event-marker="line" x1="'+x+'" y1="'+t+'" x2="'+x+'" y2="'+(t+ih)+'" stroke="'+color+'" stroke-width="1" stroke-dasharray="4 4"/><circle data-event-marker="badge" cx="'+badgeX+'" cy="11" r="8" fill="#fff" stroke="'+color+'"/><text data-event-marker="number" x="'+badgeX+'" y="14" text-anchor="middle" font-size="9" font-weight="800" fill="'+color+'">'+item.markerNumber+'</text>';
  }).join("");
  const legend='<div class="chart-legend">'+series.map(s=>'<span><i class="legend-dot" style="background:'+s.color+'"></i>'+esc(s.label)+'</span>').join("")+'</div>';
  return '<div class="chart-wrap"><svg viewBox="0 0 '+w+' '+h+'" width="100%" role="img">'+grid+lines+markers+ticks+'</svg></div>'+legend;
}
function entryBars(pages){
  const items=[...pages].sort((a,b)=>(b.visits-a.visits)||(b.pageviews-a.pageviews)).slice(0,6);
  const max=Math.max(1,...items.map(x=>x.visits));
  return items.map(x=>'<div class="entry-bar"><span><strong>'+esc(x.name)+'</strong><span class="path">'+esc(x.path)+'</span></span><div class="entry-track"><div class="entry-fill" style="width:'+((x.visits/max)*100)+'%"></div></div><strong>'+n(x.visits)+'</strong></div>').join("");
}
function channelColor(name){
  if(name==="X")return COLORS.X;
  if(name==="YouTube")return COLORS.YouTube;
  if(name==="Organic Search")return COLORS.Search;
  if(name==="Direct / Unknown")return COLORS.Direct;
  if(name==="Instagram")return "#925579";
  if(name==="Facebook")return "#426d9b";
  if(name==="Other SNS")return "#8a763a";
  if(name==="AI Assistant")return COLORS.AI;
  if(name==="Host Migration")return COLORS.legacyHost;
  return COLORS.Other;
}
function trafficMix(channels){
  const items=channels.filter(x=>x.name!=="Internal Navigation"&&x.name!=="Host Migration"&&x.visits>0);
  const total=items.reduce((s,x)=>s+x.visits,0);
  if(!total)return '<div class="muted">流入データなし</div>';
  let cursor=0;
  const stops=items.map(x=>{
    const start=cursor;
    cursor+=x.visits/total*100;
    return channelColor(x.name)+' '+start.toFixed(2)+'% '+cursor.toFixed(2)+'%';
  });
  const list=items.map(x=>'<div class="mix-row"><i class="legend-dot" style="background:'+channelColor(x.name)+'"></i><span>'+esc(x.name)+'</span><strong>'+n(x.visits)+' · '+((x.visits/total)*100).toFixed(0)+'%</strong></div>').join("");
  return '<div class="donut-grid"><div class="donut" style="background:conic-gradient('+stops.join(",")+')"><div class="donut-center">'+n(total)+'</div></div><div class="mix-list">'+list+'</div></div>';
}
function flowVisual(items){
  const list=items.slice(0,7);
  const max=Math.max(1,...list.map(x=>x.pageviews));
  if(!list.length)return '<div class="muted">内部遷移データなし</div>';
  return '<div class="flow-viz">'+list.map(x=>'<div class="flow-viz-row"><strong>'+esc(x.sourceName)+'</strong><span>→</span><strong>'+esc(x.destinationName)+'</strong><div class="flow-track"><div class="flow-fill" style="width:'+((x.pageviews/max)*100)+'%"></div></div><span class="flow-count">'+n(x.pageviews)+'</span></div>').join("")+'</div>';
}
function snsEntryChart(data,verified=false){
  if(!Array.isArray(data?.pages)||!data.pages.length)return '<div class="muted">SNS入口データを取得できませんでした。</div>';
  const channels=["X","Instagram","Other SNS"];
  const count=v=>Number.isSafeInteger(v)&&v>=0;
  const valid=p=>count(p?.total)&&channels.every(c=>count(p.values?.[c]))&&
    channels.reduce((sum,c)=>sum+p.values[c],0)===p.total;
  const pages=[...data.pages].sort((a,b)=>(count(b?.total)?b.total:0)-(count(a?.total)?a.total:0));
  const consistent=count(data.total)&&pages.every(valid)&&pages.reduce((sum,p)=>sum+p.total,0)===data.total;
  const exact=verified&&data.complete===true&&consistent;
  const empty=pages.filter(p=>valid(p)&&p.total===0);
  const active=pages.filter(p=>!valid(p)||p.total>0);
  const max=Math.max(1,...active.filter(valid).map(p=>p.total));
  const note=!consistent?'SNS入口の合計は未確認':exact?'判別できたSNS入口 '+n(data.total)+'件':
    data.total?'集計できたSNS入口 '+n(data.total)+'件（全体比は算出保留）':'この集計ではSNS入口を確認できませんでした。';
  const row=p=>{
    const name=esc(p?.name||'着地先不明');
    if(!valid(p)||(!exact&&p.total===0))return '<div class="sns-row"><div class="sns-heading"><strong>'+name+
      '</strong><span>'+(count(p?.total)&&p.total>0?n(p.total)+'件・内訳未確認':'未確認')+'</span></div></div>';
    return '<div class="sns-row"><div class="sns-heading"><strong>'+name+'</strong><span>'+n(p.total)+'件'+
      (exact&&data.total?' · SNS全体の'+(p.total/data.total*100).toFixed(0)+'%':'')+'</span></div>'+
      '<div class="sns-track" role="img" aria-label="'+esc(p.name+' '+channels.map(c=>c+' '+p.values[c]+'件').join('、'))+'">'+
      channels.map(c=>'<span style="width:'+(p.values[c]/max*100)+'%;background:'+channelColor(c)+'"></span>').join('')+'</div>'+
      '<div class="sns-breakdown">'+channels.map(c=>'<span><i class="legend-dot" style="background:'+channelColor(c)+'"></i>'+esc(c)+' '+n(p.values[c])+'</span>').join('')+'</div></div>';
  };
  return '<div class="sns-note">'+note+(consistent&&data.total>0&&data.total<30?' · 少数データ：傾向判断は保留':'')+
    (active.some(valid)?'<br>棒の共通目盛り：0〜'+n(max)+'件':'')+'</div>'+
    active.map(row).join('')+
    (empty.length?'<details class="zero-routes" '+(exact?'data-zero-sns':'data-unverified-sns')+'><summary>'+
      (exact?'SNS流入が0件の着地先':'今回の集計に記録のない着地先')+'（'+n(empty.length)+'）</summary>'+
      empty.map(row).join('')+'</details>':'')+
    '<div class="sns-note">入口回数（人数・SNSクリック数ではありません）。Direct / UnknownにSNS由来が含まれる場合があります。Other pagesは個別表示対象外のページ。</div>';
}
const CAMPAIGN_KEY="vaCampaigns";
function normalizeCampaignRecord(item){
  const platform=item?.platform==="YouTube"?"YouTube":"X";
  return {
    ...item,
    platform,
    label:String(item?.label||(platform==="YouTube"?"YOUTUBE VIDEO":"X POST")),
    postUrl:String(item?.postUrl||""),
    postId:String(item?.postId||""),
    authorName:String(item?.authorName||""),
    postText:String(item?.postText||""),
    postedAt:String(item?.postedAt||""),
    linkAddedAt:item?.linkAddedAt||"",
    measuredAt:item?.measuredAt||null,
    targetPath:normalizeTargetPath(item?.targetPath||"/"),
    impressions:item?.impressions===null||item?.impressions===undefined?null:Number(item.impressions),
    engagements:item?.engagements===null||item?.engagements===undefined?null:Number(item.engagements),
    details:item?.details===null||item?.details===undefined?null:Number(item.details),
    linkClicks:item?.linkClicks===null||item?.linkClicks===undefined?null:Number(item.linkClicks),
    views:item?.views===null||item?.views===undefined?null:Number(item.views),
    likes:item?.likes===null||item?.likes===undefined?null:Number(item.likes),
    avgViewPercentage:item?.avgViewPercentage===null||item?.avgViewPercentage===undefined?null:Number(item.avgViewPercentage)
  };
}
function getCampaigns(){
  try{
    const parsed=JSON.parse(localStorage.getItem(CAMPAIGN_KEY)||"[]");
    return Array.isArray(parsed)?parsed.map(normalizeCampaignRecord):[];
  }catch{return[]}
}
function saveCampaigns(items){
  localStorage.setItem(CAMPAIGN_KEY,JSON.stringify(items.map(normalizeCampaignRecord)));
}
function normalizeTargetPath(value){
  let out=String(value||"/").trim();
  if(!out.startsWith("/"))out="/"+out;
  if(out!=="/"&&!out.endsWith("/"))out+="/";
  return out;
}
function campaignPanel(){
  const campaigns=getCampaigns().sort((a,b)=>String(b.postedAt||"").localeCompare(String(a.postedAt||"")));
  const active=campaigns[0]||null;
  if(!active){
    return '<div class="muted">X / YouTubeのリンク追加日時を登録すると、施策開始を折れ線に重ね、1・24・72時間の前後比較ができます。各プラットフォーム数値は手入力・空欄は未取得です。</div>'+campaignFormHtml();
  }
  const funnel='<div class="muted">プラットフォーム側の数値は手入力の累積値です。未入力は未取得。旧X記録はplatform未指定でもXとして読み込みます。前後比較は投稿別の完全帰属・満足度を示すものではありません。</div>';
  const list='<div class="campaign-list">'+campaigns.map((x,i)=>'<div class="campaign-item"><span><strong>['+esc(x.platform)+'] '+esc(x.label)+'</strong> · 開始 '+esc(x.linkAddedAt?new Date(x.linkAddedAt).toLocaleString():"未登録")+' · '+esc(x.targetPath||"/")+(x.authorName?' · '+esc(x.authorName):'')+(x.postUrl?'<span class="path">'+esc(x.postUrl)+'</span>':'')+'</span><button type="button" data-campaign-delete="'+i+'">削除</button></div>').join("")+'</div>';
  const compare='<form id="campaignCompare"><label>比較する施策 <select name="campaign">'+campaigns.map((x,i)=>'<option value="'+i+'">['+esc(x.platform)+'] '+esc(x.label)+'</option>').join('')+'</select></label> <label>期間 <select name="hours"><option value="1">1時間</option><option value="24" selected>24時間</option><option value="72">72時間</option></select></label> <button>前後比較を取得</button></form><div id="campaignResult" aria-live="polite">施策を選んで取得してください。上部の期間選択とは独立しています。</div>';
  return funnel+compare+campaignFormHtml()+list;
}
function campaignFormHtml(){
  return '<form class="campaign-form" id="campaignForm">'+
    '<select name="platform" aria-label="プラットフォーム"><option value="X">X</option><option value="YouTube">YouTube</option></select>'+
    '<input name="postUrl" type="url" aria-label="投稿URL" placeholder="X URL（本文のみ自動取得）">'+
    '<input name="label" placeholder="投稿名" required>'+
    '<label>投稿日時（任意・端末の時刻）<input name="postedAt" type="datetime-local"></label>'+
    '<label>リンク追加・施策開始（端末の時刻）<input name="linkAddedAt" type="datetime-local" required></label>'+
    '<label>数値を確認した日時（入力時は必須）<input name="measuredAt" type="datetime-local"></label>'+
    '<input name="targetPath" placeholder="/basis-alarm/" required>'+
    '<input name="impressions" aria-label="指標1" type="number" min="0" step="0.1" placeholder="表示回数（未取得は空欄）">'+
    '<input name="engagements" aria-label="指標2" type="number" min="0" step="0.1" placeholder="反応数（任意）">'+
    '<input name="details" aria-label="指標3" type="number" min="0" step="0.1" placeholder="詳細クリック数（任意）">'+
    '<input name="linkClicks" aria-label="リンククリック数" type="number" min="0" step="0.1" placeholder="リンククリック数（任意）">'+
    '<button type="submit">ADD</button></form>';
}
function applyCampaignPlatform(form){
  const platform=form.elements.platform?.value==="YouTube"?"YouTube":"X";
  const url=form.elements.postUrl;
  const metric1=form.elements.impressions;
  const metric2=form.elements.engagements;
  const metric3=form.elements.details;
  const link=form.elements.linkClicks;
  if(platform==="YouTube"){
    if(url)url.placeholder="YouTube / Shorts URL（タイトル自動取得）";
    if(metric1){metric1.placeholder="再生回数（未取得は空欄）";metric1.setAttribute("aria-label","再生回数");}
    if(metric2){metric2.placeholder="高評価数（任意）";metric2.setAttribute("aria-label","高評価数");}
    if(metric3){metric3.placeholder="平均視聴率 %（任意）";metric3.setAttribute("aria-label","平均視聴率");}
    if(link)link.placeholder="リンククリック数（分かる場合のみ）";
  }else{
    if(url)url.placeholder="X URL（本文のみ自動取得）";
    if(metric1){metric1.placeholder="表示回数（未取得は空欄）";metric1.setAttribute("aria-label","表示回数");}
    if(metric2){metric2.placeholder="反応数（任意）";metric2.setAttribute("aria-label","反応数");}
    if(metric3){metric3.placeholder="詳細クリック数（任意）";metric3.setAttribute("aria-label","詳細クリック数");}
    if(link)link.placeholder="リンククリック数（任意）";
  }
}
function bindCampaignUi(){
  const compare=document.getElementById("campaignCompare");
  if(compare)compare.addEventListener("submit",async event=>{
    event.preventDefault();
    const out=document.getElementById("campaignResult");
    const active=getCampaigns().sort((a,b)=>String(b.postedAt||"").localeCompare(String(a.postedAt||"")))[Number(compare.elements.campaign.value)];
    if(!active?.linkAddedAt){out.textContent="旧記録にはリンク追加日時がありません。投稿日時から推定せず、新しく施策を登録してください。";return;}
    compare.querySelector('button').disabled=true;
    out.textContent="比較データを取得中…";
    try{
      const res=await fetch('/api/campaign?start='+encodeURIComponent(active.linkAddedAt)+'&hours='+compare.elements.hours.value+'&target='+encodeURIComponent(active.targetPath)+'&platform='+encodeURIComponent(active.platform),{cache:"no-store"});
      const data=await res.json();if(!res.ok||data.error)throw new Error(data.error||("HTTP "+res.status));
      const fmt=value=>new Date(value).toLocaleString();
      const metric=value=>value===null||value===undefined?'未取得':esc(value);
      const platform=active.platform==="YouTube"?"YouTube":"X";
      const rows=[[platform+'からの入口回数','platformEntries'],[platform+' → 対象ページの入口回数','targetEntries'],['対象 → 別ページのPV','nextPages']];
      const manual=platform==="YouTube"
        ?'YouTube手入力累積：再生 '+metric(active.views)+' ／ 高評価 '+metric(active.likes)+' ／ 平均視聴率 '+(active.avgViewPercentage===null||active.avgViewPercentage===undefined?'未取得':esc(active.avgViewPercentage)+'%')+' ／ リンククリック '+metric(active.linkClicks)
        :'X手入力累積：表示 '+metric(active.impressions)+' ／ リンククリック '+metric(active.linkClicks);
      out.innerHTML='<p>['+esc(platform)+'] '+esc(active.label)+' · '+(data.complete?'期間完了':'途中経過：経過時間に合わせて比較')+'（各 '+data.elapsedHours.toFixed(2)+' 時間）</p><p>前：'+esc(fmt(data.beforeStart))+' → '+esc(fmt(data.start))+'<br>後：'+esc(fmt(data.start))+' → '+esc(fmt(data.end))+'</p><table><thead><tr><th>指標</th><th>前</th><th>後</th><th>差</th></tr></thead><tbody>'+rows.map(([label,key])=>'<tr><td>'+label+'</td><td>'+data.before[key]+'</td><td>'+data.after[key]+'</td><td>'+(data.after[key]-data.before[key])+'</td></tr>').join('')+'</tbody></table><p>'+manual+'<br>確認日時：'+(active.measuredAt?esc(fmt(active.measuredAt)):'未登録')+'</p><p>入口回数は人数・クリック数ではありません。別ページPVは全流入元を含み、同一ページ遷移を除外。プラットフォーム側の累積値は前後比較に使っていません。YouTubeアプリ等でRefererが落ちる場合はDirect / Unknownになり得ます。'+(data.before.possiblyTruncated||data.after.possiblyTruncated?'取得上限に到達：部分集計の可能性があります。':'')+'</p>';
    }catch(error){out.textContent='取得失敗：'+error.message;}finally{compare.querySelector('button').disabled=false;}
  });
  const form=document.getElementById("campaignForm");
  if(form){
    const platform=form.elements.platform;
    const postUrl=form.elements.postUrl;
    applyCampaignPlatform(form);
    if(platform)platform.addEventListener("change",()=>{
      if(postUrl){
        postUrl.value="";
        postUrl.dataset.postId="";
        postUrl.dataset.authorName="";
        postUrl.dataset.postText="";
        postUrl.dataset.state="";
      }
      applyCampaignPlatform(form);
    });
    if(postUrl)postUrl.addEventListener("change",async()=>{
      const value=String(postUrl.value||"").trim();
      if(!value)return;
      const currentPlatform=form.elements.platform?.value==="YouTube"?"YouTube":"X";
      postUrl.dataset.state="loading";
      try{
        const endpoint=currentPlatform==="YouTube"?"/api/youtube-preview":"/api/x-preview";
        const res=await fetch(endpoint+'?url='+encodeURIComponent(value),{cache:"no-store"});
        const preview=await res.json();
        if(!res.ok||preview.error)throw new Error(preview.error||("HTTP "+res.status));
        postUrl.value=preview.url||value;
        postUrl.dataset.postId=preview.postId||preview.videoId||"";
        postUrl.dataset.authorName=preview.authorName||"";
        postUrl.dataset.postText=preview.text||preview.title||"";
        if(!form.elements.label.value){
          const base=(preview.title||preview.text||"").replace(/\\s+/g," ").trim();
          form.elements.label.value=base?base.slice(0,60):(preview.authorName||(currentPlatform==="YouTube"?"YOUTUBE VIDEO":"X POST"));
        }
        postUrl.dataset.state="ready";
      }catch(err){
        postUrl.dataset.state="error";
        alert((currentPlatform==="YouTube"?"YouTube動画":"X投稿")+"の読込に失敗: "+err.message);
      }
    });
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const fd=new FormData(form);
      const numeric=name=>String(fd.get(name)||'').trim()===''?null:Number(fd.get(name));
      const currentPlatform=String(fd.get("platform")||"X")==="YouTube"?"YouTube":"X";
      if(['impressions','engagements','details','linkClicks'].some(name=>numeric(name)!==null)&&!fd.get('measuredAt')){alert(currentPlatform+'数値を確認した日時を入力してください。');return;}
      if(new Date(String(fd.get('linkAddedAt'))).getTime()>Date.now()){alert('施策開始日時は過去の日時を入力してください。');return;}
      const items=getCampaigns();
      const metric1=numeric("impressions"),metric2=numeric("engagements"),metric3=numeric("details");
      items.push({
        platform:currentPlatform,
        label:String(fd.get("label")||(currentPlatform==="YouTube"?"YOUTUBE VIDEO":"X POST")),
        postUrl:String(fd.get("postUrl")||""),
        postId:String(form.elements.postUrl?.dataset.postId||""),
        authorName:String(form.elements.postUrl?.dataset.authorName||""),
        postText:String(form.elements.postUrl?.dataset.postText||""),
        postedAt:String(fd.get("postedAt")||""),
        linkAddedAt:new Date(String(fd.get("linkAddedAt"))).toISOString(),
        measuredAt:fd.get("measuredAt")?new Date(String(fd.get("measuredAt"))).toISOString():null,
        schemaVersion:3,
        targetPath:normalizeTargetPath(fd.get("targetPath")),
        impressions:currentPlatform==="X"?metric1:null,
        engagements:currentPlatform==="X"?metric2:null,
        details:currentPlatform==="X"?metric3:null,
        views:currentPlatform==="YouTube"?metric1:null,
        likes:currentPlatform==="YouTube"?metric2:null,
        avgViewPercentage:currentPlatform==="YouTube"?metric3:null,
        linkClicks:numeric("linkClicks")
      });
      saveCampaigns(items);
      render(window.__vaLastData);
      document.querySelector('details.campaign').open=true;
    });
  }
  document.querySelectorAll("[data-campaign-delete]").forEach(btn=>btn.addEventListener("click",()=>{
    const items=getCampaigns().sort((a,b)=>String(b.postedAt||"").localeCompare(String(a.postedAt||"")));
    items.splice(Number(btn.dataset.campaignDelete),1);
    saveCampaigns(items);
    render(window.__vaLastData);
  }));
}
function bucketStatusLabel(status){
  return String(status||"UNSAMPLED").split("/").map(part=>part.trim()).filter(Boolean).map(part=>({
    PARTIAL:"集計途中",
    SHORT:"短期間",
    MIGRATION:"移行期間",
    SAMPLED:"サンプル集計",
    ESTIMATE:"推定値",
    UNSAMPLED:"サンプリングなし"
  }[part]||part)).join(" / ");
}
function bucketComparison(points){
  if(!points?.length)return "";
  let previous=null;
  const body=points.map(point=>{
    const visits=Number(point.visits||0);
    const canCompare=Boolean(point.comparable);
    const diff=previous&&previous.comparable&&canCompare?visits-previous.visits:null;
    const deltaText=diff===null?"—":(diff>0?"+":"")+n(diff);
    previous={visits,comparable:canCompare};
    const status=String(point.status||"UNSAMPLED");
    const cls=status.includes("PARTIAL")||status.includes("SHORT")||status.includes("MIGRATION")?"partial":status.includes("ESTIMATE")?"estimate":"";
    return '<tr><td class="period-cell"><strong>'+esc(point.label||bucketLabel(point.bucket))+'</strong></td>'+
      '<td><span class="bucket-status '+cls+'">'+esc(bucketStatusLabel(status))+'</span>'+(Number(point.sampleInterval||1)>1?'<span class="path">サンプル間隔 ×'+n(point.sampleInterval)+'</span>':'')+'</td>'+
      '<td class="num">'+n(point.pageviews)+'</td><td class="num">'+n(visits)+'</td><td class="num">'+n(point.x)+'</td>'+
      '<td class="num">'+n(point.search)+'</td><td class="num">'+n(point.direct)+'</td><td class="num">'+n(point.internalPV)+'</td><td class="num">'+deltaText+'</td></tr>';
  }).join("");
  return '<section class="card bucket-compare"><div class="section-head"><div class="section-title">期間比較</div><span>同じ長さ・同条件の期間だけ前期間と比較 · 集計途中/短期間/移行期間は比較対象外</span></div>'+
    '<table><thead><tr><th>期間</th><th>データ状態</th><th class="num">PV</th><th class="num">訪問数</th><th class="num">X</th><th class="num">検索</th><th class="num">直接・参照元不明</th><th class="num">内部PV</th><th class="num">訪問数差</th></tr></thead><tbody>'+body+'</tbody></table></section>';
}

function render(data){
  window.__vaLastData=data;
  window.__vaWindowStart=data.windowStart;
  window.__vaWindowEnd=data.windowEnd;
  const nc=data.current,np=data.previous;
  const legacy=data.legacy||{};
  const lc=legacy.current||{pageviews:0,visits:0,pages:[],channels:[],referrers:[],flows:[],countries:[],devices:[]};
  const c=data.combined?.current||nc,p=data.combined?.previous||np;
  const compareDelta=(current,previous)=>data.compareMode==="none"?'<div class="delta">比較対象なし</div>':delta(current,previous);
  document.getElementById("period").textContent=data.windowLabel || windowKey;
  document.getElementById("updated").textContent='更新 '+new Date(data.generatedAt).toLocaleString("ja-JP");
  const xNow=c.channels.find(x=>x.name==="X")?.visits||0;
  const xPrev=p.channels.find(x=>x.name==="X")?.visits||0;
  const youtubeNow=c.channels.find(x=>x.name==="YouTube")?.visits||0;
  const searchNow=c.channels.find(x=>x.name==="Organic Search")?.visits||0;
  const searchPrev=p.channels.find(x=>x.name==="Organic Search")?.visits||0;
  const structuralFlows=c.flowSummary||c.flows||[];
  const detailFlows=c.flows||structuralFlows;
  const entryFlows=structuralFlows.filter(x=>x.visits>0 && x.channel!=="Internal Navigation" && x.channel!=="Host Migration");
  const internalFlows=structuralFlows.filter(x=>x.channel==="Internal Navigation"&&x.sourceCleanPath!==x.destinationPath);
  const migrationFlows=structuralFlows.filter(x=>x.channel==="Host Migration");
  const entryFlowDetails=detailFlows.filter(x=>x.visits>0 && x.channel!=="Internal Navigation" && x.channel!=="Host Migration");
  const internalFlowDetails=detailFlows.filter(x=>x.channel==="Internal Navigation"&&x.sourceCleanPath!==x.destinationPath);
  const migrationFlowDetails=detailFlows.filter(x=>x.channel==="Host Migration");

  // Presentation only: require valid totals, the right complete section and
  // unsampled reconciliation of BOTH metrics before hiding any zero.
  const nonnegativeInt = value => Number.isSafeInteger(value) && value >= 0;
  const validCounters = row => nonnegativeInt(row?.visits) && nonnegativeInt(row?.pageviews);
  const reliableRows = (items, key) => Array.isArray(items) && items.every(validCounters)
    && c.completeness?.[key] === true && c.sampling?.[key] === 1 && c.sampling?.total === 1
    && c.integrity?.status === "PASS" && c.sampleInterval === 1 && c.quality === "UNSAMPLED"
    && data.availability?.rangeClipped === false && validCounters(c)
    && items.reduce((sum,row)=>sum+row.visits,0) === c.visits
    && items.reduce((sum,row)=>sum+row.pageviews,0) === c.pageviews;
  const hasFlow = row => row.visits > 0 || row.pageviews > 0;
  const exactChannels = reliableRows(c.channels,"channels");
  const zeroChannels = exactChannels ? c.channels.filter(row=>!hasFlow(row)) : [];
  const visibleChannels = exactChannels ? c.channels.filter(hasFlow) : c.channels;
  const channelBlock =
    '<section id="channel-pv" class="card channels"><div class="section-head"><div class="section-title">CHANNELS / PV</div></div>'+
    (exactChannels ? '' : '<p class="path" data-channel-zero-unverified>0表示は観測分のみ。経路なしとは確定できません。</p>')+
    '<div data-active-channels>'+rows(visibleChannels,visibleChannels.length)+'</div>'+
    (zeroChannels.length ? '<details class="zero-routes" data-zero-channels><summary>記録のない経路 '+n(zeroChannels.length)+'件</summary>'+
      '<div class="path">この期間はPV・訪問ともに0。</div>'+rows(zeroChannels,zeroChannels.length)+'</details>' : '')+'</section>';
  const rawStructuralFlows = c.flowSummary ?? c.flows;
  const flowKey = Array.isArray(c.flowSummary) ? "flowSummary" : "flows";
  const exactFlows = reliableRows(rawStructuralFlows,flowKey);
  const flowBlock = (id,title,description,items) => {
    const active = exactFlows ? items.filter(hasFlow) : items;
    if (active.length) return '<section class="card flow"><div class="section-head"><div class="section-title">'+title+
      '</div><span>'+description+'</span></div>'+flowVisual(active)+'</section>';
    if (exactFlows) return '<details class="card drawer zero-routes" data-zero-flow="'+id+'"><summary><span>'+title+
      '</span><span class="drawer-meta">記録なし</span></summary><div class="drawer-content"><div class="path">'+
      description+'。この期間に該当する記録はありません。</div></div></details>';
    const unavailable = !Array.isArray(rawStructuralFlows) || c.completeness?.[flowKey] == null;
    return '<section class="card flow"><div class="section-head"><div class="section-title">'+title+
      '</div><span>'+description+'</span></div><div class="path" data-flow-status="'+(unavailable?'unavailable':'incomplete')+'">'+
      (unavailable?'経路データを取得できませんでした。':'表示できる記録なし。完全な非抽出集計ではないため、0件とは確定できません。')+'</div></section>';
  };

  const campaigns=getCampaigns();
  const newTrend=data.trend||[];
  const trend=data.combined?.trend||newTrend;
  const legacyTrend=legacy.trend||[];
  const transitionTrend=hostTrendPoints(newTrend,legacyTrend);
  const watchEntry=c.pages.filter(x=>["Basis Alarm","Pierce Duofon","Cyma Time-O-Vox"].includes(x.name)).reduce((s,x)=>s+x.visits,0);
  const watchShare=c.visits?(watchEntry/c.visits)*100:0;
  const unmapped=c.pages.filter(x=>!x.mapped);
  const audit=unmapped.length
    ? '<section class="card audit"><strong>MAPPING AUDIT</strong> · 未登録Path '+unmapped.map(x=>esc(x.path)).join(", ")+'</section>'
    : '';
  const flowRows=(items,internal=false)=>items.slice(0,20).map(x=>
    '<tr><td><strong>'+esc(x.sourceName)+'</strong>'+
    (x.sourceHost?'<span class="path">'+esc(x.sourceHost+(x.sourcePath||""))+'</span>':'')+
    '<span class="path">'+esc(x.country)+' · '+esc(x.device)+'</span>'+
    '</td><td>→</td><td><strong>'+esc(x.destinationName)+'</strong>'+
    (!x.destinationMapped?'<span class="flag">UNMAPPED</span>':'')+
    '<span class="path">'+esc(x.destinationPath)+'</span></td>'+
    '<td class="num">'+n(x.pageviews)+'</td><td class="num">'+n(x.visits)+'</td></tr>'
  ).join("");
  const lowSample=c.visits<30?'<section class="card low-sample"><strong>LOW SAMPLE</strong><span>'+n(c.visits)+' visits · まだ傾向断定は保留</span></section>':'';
  const archiveCoverage=c.archiveCoverage||{};
  // This script runs inside the browser, not the Worker module scope.
  // Keep its operational IG + FB calculation self-contained.
  const instagramRawVisits=c.channels.filter(x=>x.name==="Instagram").reduce((sum,x)=>sum+Number(x.visits||0),0);
  const facebookRawVisits=c.channels.filter(x=>x.name==="Facebook").reduce((sum,x)=>sum+Number(x.visits||0),0);
  const instagramOperational={
    instagramRaw:instagramRawVisits,
    facebookRaw:facebookRawVisits,
    instagramOperational:instagramRawVisits+facebookRawVisits
  };
  const rawFbChannel=c.channels.find(x=>x.name==="Facebook")||{visits:0,pageviews:0};
  const reportingChannels=c.channels.filter(x=>x.name!=="Facebook").map(x=>x.name==="Instagram"
    ?{...x,visits:Number(x.visits||0)+Number(rawFbChannel.visits||0),pageviews:Number(x.pageviews||0)+Number(rawFbChannel.pageviews||0)}
    :x);
  if(!reportingChannels.some(x=>x.name==="Instagram")) reportingChannels.push({
    name:"Instagram",visits:Number(rawFbChannel.visits||0),pageviews:Number(rawFbChannel.pageviews||0)
  });
  const reconcile = (${reconcileVisitChannels.toString()});
  const unknownLandings = (${summarizeUnknownLandings.toString()})(c);
  const classifiedVisits = reportingChannels.reduce((sum,row)=>sum+Number(row.visits||0),0);
  const channelAudit = reconcile(c, classifiedVisits);
  const auditLabels = {MATCH:"一致",MISMATCH:"差あり",SAMPLED_MISMATCH:"推計で差あり",PARTIAL:"一部のみ",UNKNOWN_COVERAGE:"完全性未確認",UNKNOWN_SAMPLING:"計測条件未確認",UNAVAILABLE:"取得できず"};
  const renderedCount = value=>value===null?"—":n(value);
  const deltaCount = channelAudit.totalMinusIncludedVisits;
  const auditGap = deltaCount===null?"—":(deltaCount>0?"+":"")+n(deltaCount);
  const unknownShare = channelAudit.status==="MATCH" && channelAudit.sampled!==null && c.visits>0 && unknownLandings.visits!==null
    ? (100*unknownLandings.visits/c.visits).toFixed(1)+"%" : "—";
  const remainingLandings = unknownLandings.observedVisits===null ? null : unknownLandings.observedVisits-unknownLandings.shownVisits;
  const attributionAudit =
    '<section id="attribution-audit" class="card flow" aria-labelledby="attribution-audit-title">'+
    '<div class="section-head"><div class="section-title" id="attribution-audit-title">参照元不明の入口</div><span>選択中の期間 · 新旧ホスト合算 · 訪問数</span></div>'+
    '<div class="path">全訪問 '+n(c.visits)+' ／ 分類の合計 '+renderedCount(channelAudit.includedVisits)+' ／ 差 '+auditGap+
    '（'+esc(auditLabels[channelAudit.status])+(channelAudit.sampled===true?'・推計':'')+'）</div>'+
    '<p>直接・参照元不明：<strong>'+renderedCount(unknownLandings.visits)+'</strong> ／ 全訪問に対する割合 <strong>'+unknownShare+'</strong>'+
    (channelAudit.sampled===true?'（推計）':'')+'。参照元が記録されなかった訪問も含みます。直打ちやブックマークだけではありません。</p>'+
    (unknownLandings.rows.length?'<table><thead><tr><th scope="col">参照元不明の着地先（記録分の上位8件）</th><th scope="col" class="num">訪問</th></tr></thead><tbody>'+
    unknownLandings.rows.map(row=>'<tr><td><strong>'+esc(row.name)+'</strong><span class="path">'+esc(row.path)+'</span></td><td class="num">'+n(row.visits)+'</td></tr>').join("")+
    (remainingLandings>0?'<tr><td>ほかの入口ページ</td><td class="num">'+n(remainingLandings)+'</td></tr>':'')+'</tbody></table>'
    :'<p class="path">'+(unknownLandings.status==="MATCH"&&unknownLandings.visits===0?'この期間は対象の訪問がありません。':'表示できる入口の内訳はありません。')+'</p>')+
    '<div class="path">入口の内訳 '+renderedCount(unknownLandings.observedVisits)+' ／ 不明の分類 '+renderedCount(unknownLandings.visits)+
    '（'+esc(auditLabels[unknownLandings.status])+(unknownLandings.sampled===true?'・推計':'')+'）。合わない分の流入元は推定しません。</div></section>';
  const reportingTrend=trend.map(x=>({...x,instagramOperational:Number(x.instagram||0)+Number(x.facebook||0)}));
  const reportingSnsEntries=Array.isArray(c.snsEntries?.pages)?{...c.snsEntries,pages:c.snsEntries.pages.map(p=>({
    ...p,values:{...p?.values,Instagram:nonnegativeInt(p?.values?.Instagram)&&nonnegativeInt(p?.values?.Facebook)
      ?p.values.Instagram+p.values.Facebook:null,Facebook:0}
  }))}:null;
  // Equal grand totals can conceal opposing errors across channels.
  const exactSns=exactFlows&&exactChannels&&c.completeness?.entries===true&&c.sampling?.entries===1&&
    reportingSnsEntries!==null&&["X","Instagram","Other SNS"].every(channel=>{
      const matches=value=>value===channel||(channel==="Instagram"&&value==="Facebook");
      const visits=(rows,key)=>rows.reduce((sum,row)=>sum+(matches(row[key])?row.visits:0),0);
      const landed=reportingSnsEntries.pages.reduce((sum,p)=>sum+p.values[channel],0);
      return landed===visits(c.channels,"name")&&landed===visits(rawStructuralFlows,"channel");
    });
  const archiveQualityNote=Number(archiveCoverage.eligibleHostDays||0)>0
    ? '<section class="card low-sample"><strong>HISTORICAL ARCHIVE</strong><span>非サンプリングで期限内保存した期間: '+
      n(archiveCoverage.archivedHostDays||0)+' / '+n(archiveCoverage.eligibleHostDays)+
      ' host-days · 保存前・欠落期間はCloudflareの推定値のまま。過去の実数は復元できません。</span></section>'
    : '';
  const instagramOperationalNote='<section class="card low-sample"><strong>INSTAGRAM FUNNEL (OPERATIONAL)</strong><span>'+n(instagramOperational.instagramOperational)+' visits (IG raw '+n(instagramOperational.instagramRaw)+' + FB raw '+n(instagramOperational.facebookRaw)+'). FB→Instagramはユーザー指定の運用集計。生Refererは変更せず、Instagram利用者の証明ではありません。</span></section>';
  const sampledSections=Object.entries(c.sampling||{}).filter(([,value])=>Number(value||1)>1).map(([key,value])=>key+' ×'+n(value));
  const incompleteSections=Object.entries(c.completeness||{}).filter(([,complete])=>complete===false).map(([key])=>key);
  const integrity=c.integrity||{};
  const integrityFailures=integrity.failures||[];
  const integrityDrift=integrity.estimateDrift||[];
  const dataQualityNote=(sampledSections.length||incompleteSections.length||integrityFailures.length||integrityDrift.length)
    ? '<section class="card low-sample"><strong>DATA QUALITY · '+esc(integrity.status||"UNKNOWN")+'</strong><span>'+
      (sampledSections.length?'Sampling: '+esc(sampledSections.join(", ")):'Sampling: none')+
      (incompleteSections.length?' · Row limit reached / completeness not guaranteed: '+esc(incompleteSections.join(", ")):'')+
      (integrityFailures.length?' · Arithmetic mismatch: '+esc(integrityFailures.map(item=>item.name+" "+(item.delta>0?"+":"")+item.delta).join(", ")):'')+
      (integrityDrift.length?' · Sample estimate drift: '+esc(integrityDrift.map(item=>item.name+" "+(item.delta>0?"+":"")+item.delta).join(", ")):'')+
      '</span></section>'
    : '';
  const trafficSeries=[{key:"pageviews",label:"Page views",color:COLORS.pageviews},{key:"visits",label:"Visits",color:COLORS.visits}];
  const hostSeries=[{key:"newVisits",label:"NEW · "+data.host,color:COLORS.newHost},{key:"legacyVisits",label:"OLD · "+(legacy.host||HOST_MIGRATION.oldHost),color:COLORS.legacyHost}];
  const acquisitionSeries=[{key:"x",label:"X",color:COLORS.X},{key:"youtube",label:"YouTube",color:COLORS.YouTube},{key:"search",label:"Search",color:COLORS.Search},{key:"direct",label:"Direct / Unknown",color:COLORS.Direct},{key:"instagramOperational",label:"Instagram (IG + FB)",color:channelColor("Instagram")},{key:"otherSns",label:"Other SNS",color:channelColor("Other SNS")}];
  const availability=data.availability||{};
  const availabilityNote=availability.rangeClipped
    ? '<section class="card low-sample"><strong>RANGE CLIPPED</strong><span>計測開始前は集計せず '+esc(new Date(availability.availableFrom).toLocaleString("ja-JP"))+' から表示</span></section>'
    : '';
  document.getElementById("content").innerHTML=
  '<div class="path">'+esc(HOST_MIGRATION.note)+'</div>'+
  '<div class="grid analytics-grid">'+audit+availabilityNote+instagramOperationalNote+archiveQualityNote+dataQualityNote+lowSample+
    '<section class="card host-scope"><div class="section-head"><div class="section-title">TOTAL + HOST BREAKDOWN</div><span>合計はhost別Visitsの足し算。ユニーク人数ではありません</span></div><div class="host-grid">'+
      '<div class="host-block"><span class="path">TOTAL · NEW + OLD</span><strong>'+n(c.visits)+' visits</strong><div class="delta">'+n(c.pageviews)+' page views · '+esc(c.quality||"UNSAMPLED")+(Number(c.sampleInterval||1)>1?' · sample ×'+n(c.sampleInterval):'')+'</div></div>'+
      '<div class="host-block"><span class="path">NEW · '+esc(data.host)+'</span><strong>'+n(nc.visits)+' visits</strong><div class="delta">'+n(nc.pageviews)+' page views · '+(c.visits?((nc.visits/c.visits)*100).toFixed(0):0)+'%</div></div>'+
      '<div class="host-block"><span class="path">OLD · '+esc(legacy.host||HOST_MIGRATION.oldHost)+'</span><strong>'+n(lc.visits)+' visits</strong><div class="delta">'+n(lc.pageviews)+' page views · '+(c.visits?((lc.visits/c.visits)*100).toFixed(0):0)+'%</div></div>'+
    '</div></section>'+
    attributionAudit+
    eventIndex(campaigns)+
    bucketComparison(trend)+
    '<section class="card kpi"><div class="label">TOTAL VISITS</div><div class="value">'+n(c.visits)+'</div>'+compareDelta(c.visits,p.visits)+'</section>'+
    '<section class="card kpi"><div class="label">TOTAL PAGE VIEWS</div><div class="value">'+n(c.pageviews)+'</div>'+compareDelta(c.pageviews,p.pageviews)+'</section>'+
    '<section class="card kpi"><div class="label">X VISITS</div><div class="value">'+n(xNow)+'</div>'+compareDelta(xNow,xPrev)+'</section>'+
    '<section class="card kpi"><div class="label">ORGANIC SEARCH</div><div class="value">'+n(searchNow)+'</div>'+compareDelta(searchNow,searchPrev)+'</section>'+
    '<section class="card kpi"><div class="label">YOUTUBE VISITS</div><div class="value">'+n(youtubeNow)+'</div><div class="delta">Referer判別。0は流入なし／Referer消失を区別不可</div></section>'+
    '<section class="card kpi"><div class="label">WATCH ENTRY SHARE</div><div class="value">'+watchShare.toFixed(0)+'%</div><div class="delta">全流入 '+n(c.visits)+'件中 '+n(watchEntry)+'件</div></section>'+
    '<section class="card chart-card"><div class="section-head"><div class="section-title">HOST TRANSITION · VISITS</div><span>旧・新を別系列で表示</span></div>'+lineChart(transitionTrend,hostSeries,campaigns,true)+((data.trendWarning||legacy.trendWarning)?'<div class="path">'+esc([data.trendWarning,legacy.trendWarning].filter(Boolean).join(" / "))+'</div>':'')+'</section>'+
    '<section class="card primary-chart"><div class="section-head"><div class="section-title">TOTAL TRAFFIC TREND</div><span>'+esc(data.combined?.trendBucket||data.trendBucket||"no bucket")+'</span></div>'+lineChart(trend,trafficSeries,campaigns,true)+(data.combined?.trendWarning?'<div class="path">'+esc(data.combined.trendWarning)+'</div>':'')+'</section>'+
    '<section class="card summary-chart"><div class="section-head"><div class="section-title">TRAFFIC MIX</div><span>Visits構成</span></div>'+trafficMix(reportingChannels)+'</section>'+
    '<section class="card primary-chart"><div class="section-head"><div class="section-title">TOTAL ACQUISITION TREND</div><span>新旧合算・流入元別</span></div>'+lineChart(reportingTrend,acquisitionSeries,campaigns,true)+'</section>'+
    '<section class="card summary-chart"><div class="section-head"><div class="section-title">ENTRY PAGES</div><span>入口回数</span></div>'+entryBars(c.pages)+'</section>'+
    '<section class="card flow"><div class="section-head"><div class="section-title">SNS → SITE ENTRY</div><span>判別できたSNS流入の着地先</span></div>'+snsEntryChart(reportingSnsEntries,exactSns)+'</section>'+
    flowBlock("internal","SITE FLOW","同一ホスト内のページ間遷移",internalFlows)+
    flowBlock("migration","HOST MIGRATION FLOW","旧ホスト ↔ 新ホスト。SITE FLOWから分離",migrationFlows)+
    '<details class="card drawer campaign"><summary><span>CAMPAIGN FUNNEL</span><span class="drawer-meta">投稿ログはこのブラウザだけに保存</span></summary><div class="drawer-content">'+campaignPanel(entryFlows,internalFlows)+'</div></details>'+
    '<section class="card pages"><div class="section-head"><div class="section-title">PAGES</div><span>'+n(c.pages.length)+' paths</span></div><table><thead><tr><th>PAGE</th><th class="num">PV</th><th class="num">ENTRY VISITS</th></tr></thead><tbody>'+
      c.pages.slice(0,20).map(x=>'<tr><td><strong>'+esc(x.name)+'</strong>'+(!x.mapped?'<span class="flag">UNMAPPED</span>':'')+'<span class="path">'+esc(x.path)+'</span></td><td class="num">'+n(x.pageviews)+'</td><td class="num">'+n(x.visits)+'</td></tr>').join("")+
    '</tbody></table></section>'+
    channelBlock+
    '<details class="card drawer raw"><summary><span>LEGACY HOST DETAILS</span><span class="drawer-meta">'+esc(legacy.host||HOST_MIGRATION.oldHost)+' · 別計測</span></summary><div class="drawer-content detail-grid">'+
      '<section class="card pages"><div class="section-head"><div class="section-title">OLD HOST PAGES</div><span>'+n(lc.pages.length)+' paths</span></div><table><thead><tr><th>PAGE</th><th class="num">PV</th><th class="num">ENTRY VISITS</th></tr></thead><tbody>'+lc.pages.slice(0,20).map(x=>'<tr><td><strong>'+esc(x.name)+'</strong><span class="path">'+esc(x.path)+'</span></td><td class="num">'+n(x.pageviews)+'</td><td class="num">'+n(x.visits)+'</td></tr>').join("")+'</tbody></table></section>'+
      '<section class="card channels"><div class="section-head"><div class="section-title">OLD HOST CHANNELS / PV</div></div>'+rows(lc.channels,10)+'</section>'+
    '</div></details>'+
    '<details class="card drawer raw"><summary><span>RAW / AUDIT TABLES</span><span class="drawer-meta">流入元・内部遷移・国・端末の詳細</span></summary><div class="drawer-content detail-grid">'+
    '<section class="card flow"><div class="section-head"><div class="section-title">ENTRY SOURCE → PAGE</div><span>同一行で取得</span></div><table><thead><tr><th>SOURCE</th><th></th><th>DESTINATION</th><th class="num">PV</th><th class="num">ENTRY VISITS</th></tr></thead><tbody>'+flowRows(entryFlowDetails)+'</tbody></table></section>'+
    (migrationFlows.length?'<section class="card flow"><div class="section-head"><div class="section-title">HOST MIGRATION</div><span>旧・新ホスト間の遷移</span></div><table><thead><tr><th>FROM</th><th></th><th>TO</th><th class="num">PV</th><th class="num">VISITS</th></tr></thead><tbody>'+flowRows(migrationFlowDetails,true)+'</tbody></table></section>':'')+
    '<section class="card flow"><div class="section-head"><div class="section-title">SITE FLOW</div><span>同一ホスト内の内部遷移</span></div><table><thead><tr><th>FROM</th><th></th><th>TO</th><th class="num">PV</th><th class="num">VISITS</th></tr></thead><tbody>'+flowRows(internalFlowDetails,true)+'</tbody></table></section>'+
    '<section class="card referrers"><div class="section-head"><div class="section-title">REFERRERS</div><span>raw host</span></div><table><thead><tr><th>HOST</th><th class="num">PV</th><th class="num">ENTRY VISITS</th></tr></thead><tbody>'+
      c.referrers.slice(0,20).map(x=>'<tr><td><strong>'+esc(x.host||"Direct / Unknown")+'</strong>'+(x.path?'<span class="path">'+esc(x.path)+'</span>':'')+'</td><td class="num">'+n(x.pageviews)+'</td><td class="num">'+n(x.visits)+'</td></tr>').join("")+
    '</tbody></table></section>'+
    '<section class="card half"><div class="section-head"><div class="section-title">COUNTRIES</div></div>'+rows(c.countries,10)+'</section>'+
    '<section class="card half"><div class="section-head"><div class="section-title">DEVICES</div></div>'+rows(c.devices,10)+'</section>'+
    '</div></details>'+
  '</div>';
  bindCampaignUi();
}
const DISCOVERY_KEY="vaDiscoverySnapshotsV1";
const INDEX_KEY="vaIndexStatusV1";
const KEY_PAGES=[
  {name:"TOP",path:"/"},
  {name:"HISTORY",path:"/history/"},
  {name:"OWNER'S NOTES",path:"/owners-notes/"},
  {name:"Basis Alarm",path:"/basis-alarm/"},
  {name:"Pierce Duofon",path:"/pierce-duofon/"},
  {name:"Cyma Time-O-Vox",path:"/cyma-time-o-vox/"}
];

function getDiscoverySnapshots(fallback=[]){
  try{
    const parsed=JSON.parse(localStorage.getItem(DISCOVERY_KEY)||"[]");
    return Array.isArray(parsed)?parsed:fallback;
  }catch{return fallback}
}
function saveDiscoverySnapshots(items){
  localStorage.setItem(DISCOVERY_KEY,JSON.stringify(items.slice(-20)));
}
function getIndexStatus(){
  try{
    const parsed=JSON.parse(localStorage.getItem(INDEX_KEY)||"{}");
    return parsed&&typeof parsed==="object"?parsed:{};
  }catch{return{}}
}
function saveIndexStatus(value){
  localStorage.setItem(INDEX_KEY,JSON.stringify(value));
}
function normHeader(value){
  return String(value||"").trim().toLowerCase().replace(/[\\s_\\-（）()％%]/g,"");
}
function detectMetric(header){
  const h=normHeader(header);
  if(["clicks","click","クリック数","クリック"].includes(h))return "clicks";
  if(["impressions","impression","表示回数","インプレッション数","インプレッション"].includes(h))return "impressions";
  if(["ctr","クリック率"].includes(h))return "ctr";
  if(["position","avgposition","averageposition","掲載順位","平均掲載順位"].includes(h))return "position";
  return null;
}
function detectDimension(header){
  const h=normHeader(header);
  if(["date","日付"].includes(h))return "date";
  if(["query","queries","topqueries","クエリ","上位のクエリ"].includes(h))return "query";
  if(["page","pages","toppages","ページ","上位のページ"].includes(h))return "page";
  if(["country","countries","国","国名"].includes(h))return "country";
  if(["device","devices","デバイス"].includes(h))return "device";
  if(["searchappearance","検索での見え方"].includes(h))return "appearance";
  return "other";
}
function parseNumber(value){
  const raw=String(value??"").trim().replace(/,/g,"").replace(/[~－—-]$/,"");
  if(!raw)return 0;
  if(raw.endsWith("%"))return Number(raw.slice(0,-1))||0;
  return Number(raw)||0;
}
function parseCsv(text){
  const rows=[]; let row=[]; let cell=""; let quoted=false;
  const src=String(text||"").replace(/^\\uFEFF/,"");
  for(let i=0;i<src.length;i++){
    const ch=src[i];
    if(quoted){
      if(ch==='"'&&src[i+1]==='"'){cell+='"';i++;}
      else if(ch==='"'){quoted=false;}
      else cell+=ch;
    }else{
      if(ch==='"')quoted=true;
      else if(ch===","){row.push(cell);cell="";}
      else if(ch==="\\n"){row.push(cell);rows.push(row);row=[];cell="";}
      else if(ch!=="\\r")cell+=ch;
    }
  }
  if(cell.length||row.length){row.push(cell);rows.push(row);}
  return rows.filter(r=>r.some(v=>String(v).trim()!==""));
}
function normalizeCsvFile(name,text){
  const matrix=parseCsv(text);
  if(matrix.length<2)throw new Error(name+": データ行がありません");
  const headers=matrix[0].map(v=>String(v).trim());
  const metricCols={};
  headers.forEach((h,i)=>{const key=detectMetric(h);if(key)metricCols[key]=i;});
  const dimIndex=headers.findIndex(h=>!detectMetric(h));
  const dimension=dimIndex>=0?detectDimension(headers[dimIndex]):"other";
  const rows=matrix.slice(1).map(r=>({
    key:dimIndex>=0?String(r[dimIndex]||"").trim():"",
    clicks:metricCols.clicks!==undefined?parseNumber(r[metricCols.clicks]):0,
    impressions:metricCols.impressions!==undefined?parseNumber(r[metricCols.impressions]):0,
    ctr:metricCols.ctr!==undefined?parseNumber(r[metricCols.ctr]):0,
    position:metricCols.position!==undefined?parseNumber(r[metricCols.position]):0
  })).filter(r=>r.key||r.clicks||r.impressions||r.ctr||r.position);
  return {name,dimension,headers,rows};
}
function snapshotSummary(files,kind){
  const dateFile=files.find(f=>f.dimension==="date");
  const source=dateFile||files.find(f=>f.rows.length)||null;
  if(!source)return {clicks:0,impressions:0,ctr:0,position:0,estimated:true};
  const impressions=source.rows.reduce((s,r)=>s+r.impressions,0);
  const clicks=kind==="seo"?source.rows.reduce((s,r)=>s+r.clicks,0):0;
  const ctr=impressions?clicks/impressions*100:0;
  const weightedPos=source.rows.reduce((s,r)=>s+(r.position*r.impressions),0);
  const position=impressions?weightedPos/impressions:0;
  return {clicks,impressions,ctr,position,estimated:!dateFile};
}
// The importer fills absent columns with zero. Keep the stored data and export
// contract intact; use the source headers to distinguish unavailable metrics.
function discoveryHas(file,key){
  return file?.headers?.some(h=>detectMetric(h)===key);
}
function discoveryMetric(file,row,key){
  const value=row?.[key];
  if(!discoveryHas(file,key)||!Number.isFinite(value))return "未確認";
  if(key==="ctr")return discoveryHas(file,"impressions")&&row.impressions>0?value.toFixed(1)+"%":"未確認";
  if(key==="position")return value>=1?value.toFixed(1):"未確認";
  return n(value);
}
function discoveryDateFile(snapshot){
  const dates=snapshot?.files?.filter(f=>f.dimension==="date");
  return dates?.length===1&&dates[0].rows?.length?dates[0]:null;
}
function discoveryTotal(snapshot,key,unreadable=false){
  if(!snapshot)return unreadable?"未確認":"未取込";
  const file=discoveryDateFile(snapshot);
  if(key==="ctr"&&!discoveryHas(file,"clicks"))return "未確認";
  if(key==="position")return discoveryAveragePosition(snapshot)?.toFixed(1) ?? "未確認";
  return discoveryMetric(file,snapshot.summary,key);
}
// Snapshots do not record the search type or filters. Import order alone
// cannot establish equivalent periods, so omit cross-snapshot diagnoses.
function discoveryDiagnosis(latest,indexedCount,unreadable){
  if(unreadable)return {label:"未確認",detail:"保存したCSVの履歴を読み取れません。"};
  if(!latest)return {label:"未取込",detail:"Search Consoleの通常検索CSVを選択してください。"};
  if(discoveryTotal(latest,"impressions")==="未確認")return {label:"未確認",detail:"集計には表示回数の列がある日付別CSVが1件必要です。"};
  if(indexedCount<KEY_PAGES.length)return {label:"INDEX CHECK",detail:"主要ページのインデックス登録状況を確認してください。"};
  if(latest.summary.impressions===0)return {label:"表示回数 0",detail:"今回の日付別CSVでの値です。"};
  return {label:"OBSERVE",detail:"表示回数とクリック数をページ別・検索語別に確認してください。"};
}
function discoveryTrend(snapshot){
  const file=discoveryDateFile(snapshot);
  if(!file?.rows?.length)return '<div class="muted">日付CSVを同時に読み込むと時系列が出ます。</div>';
  const points=file.rows
    .map(r=>({bucket:r.key,impressions:r.impressions,clicks:r.clicks}))
    .sort((a,b)=>bucketTime(a.bucket)-bucketTime(b.bucket));
  const series=(snapshot.kind==="seo"
    ?[{key:"impressions",label:"Impressions",color:COLORS.Search},{key:"clicks",label:"Clicks",color:COLORS.visits}]
    :[{key:"impressions",label:"Google AI impressions",color:COLORS.AI}]).filter(s=>discoveryHas(file,s.key));
  if(!series.length)return '<div class="muted">時系列に使える列がありません。</div>';
  const prevStart=window.__vaWindowStart,prevEnd=window.__vaWindowEnd;
  window.__vaWindowStart=points[0]?.bucket;window.__vaWindowEnd=points[points.length-1]?.bucket;
  const out=lineChart(points,series,[]);
  window.__vaWindowStart=prevStart;window.__vaWindowEnd=prevEnd;
  return out;
}
function discoveryTopRows(snapshot){
  if(!snapshot)return "";
  const files=snapshot.files.filter(f=>f.dimension==="page"||f.dimension==="query");
  if(!files.length){
    const fallback=["country","device","appearance"].map(d=>snapshot.files.find(f=>f.dimension===d)).find(Boolean);
    if(!fallback)return "";
    files.push(fallback);
  }
  const note=files.some(f=>f.dimension==="page")&&files.some(f=>f.dimension==="query")
    ? '<div class="discovery-status">ページと検索語は別集計です。同じ順位でも、どの検索語でどのページが表示されたかは分かりません。</div>':"";
  return note+files.map(file=>{
    const rows=[...file.rows].sort((a,b)=>b.impressions-a.impressions).slice(0,10);
    const metrics=snapshot.kind==="seo"?["impressions","clicks","ctr","position"]:["impressions"];
    const name=esc(file.dimension.toUpperCase());
    return '<section class="card index-table"><div class="section-head"><div class="section-title">DRILLDOWN / '+name+'</div><span>'+(snapshot.kind==="seo"?"SEO":"GOOGLE AI")+' · '+esc(file.name)+' · '+rows.length+' / '+file.rows.length+' 行</span></div>'+
      '<table><thead><tr><th>'+name+'</th><th class="num">IMP</th>'+(snapshot.kind==="seo"?'<th class="num">CLICK</th><th class="num">CTR</th><th class="num">POS</th>':'')+'</tr></thead><tbody>'+
      rows.map(r=>'<tr><td>'+esc(r.key)+'</td>'+metrics.map(k=>'<td class="num">'+discoveryMetric(file,r,k)+'</td>').join("")+'</tr>').join("")+
      '</tbody></table></section>';
  }).join("");
}
function renderDiscoveryInbox(){
  const mount=document.getElementById("discovery");
  const wasOpen=Boolean(mount.querySelector("details.discovery-shell")?.open);
  const snapshots=getDiscoverySnapshots(null);
  const unreadable=!snapshots||snapshots.some(s=>!s||!Array.isArray(s.files)||s.files.some(f=>
    !Array.isArray(f?.headers)||!Array.isArray(f?.rows)||f.rows.some(r=>!r||typeof r!=="object")));
  const history=(unreadable?[]:snapshots).sort((a,b)=>String(b.importedAt).localeCompare(String(a.importedAt)));
  const latestSeo=history.find(x=>x.kind==="seo");
  const latestGeo=history.find(x=>x.kind==="geo");
  const hasPrior=history.length>Number(Boolean(latestSeo))+Number(Boolean(latestGeo));
  const indexState=getIndexStatus();
  const indexedCount=KEY_PAGES.filter(p=>indexState[p.path]?.status==="indexed").length;
  const diagnosis=discoveryDiagnosis(latestSeo,indexedCount,unreadable);
  const kpi=(label,snapshot,key)=>'<section class="card seo-kpi"><div class="label">'+label+'</div><div class="value">'+
    discoveryTotal(snapshot,key,unreadable)+'</div><div class="delta">日付別CSV'+(key==="position"?"・表示回数で加重":"")+'</div></section>';
  const indexRows=KEY_PAGES.map(p=>{
    const state=indexState[p.path]||{status:"unknown",checkedAt:""};
    return '<tr><td><strong>'+esc(p.name)+'</strong><span class="path">'+esc(p.path)+'</span></td><td><select class="index-select" data-index-path="'+esc(p.path)+'"><option value="unknown" '+(state.status==="unknown"?"selected":"")+'>未確認</option><option value="indexed" '+(state.status==="indexed"?"selected":"")+'>INDEXED</option><option value="not_indexed" '+(state.status==="not_indexed"?"selected":"")+'>NOT INDEXED</option></select></td><td>'+esc(state.checkedAt||"—")+'</td></tr>';
  }).join("");
  const historyHtml=history.slice(0,6).map(x=>'<div class="snapshot-item"><span><strong>'+(x.kind==="seo"?"SEO":"GOOGLE AI")+'</strong> · '+new Date(x.importedAt).toLocaleString("ja-JP")+' · '+x.files.length+' files</span><span>IMP '+discoveryTotal(x,"impressions")+(x.kind==="seo"?' / CLICK '+discoveryTotal(x,"clicks"):'')+'</span></div>').join("");
  mount.innerHTML=
    '<details class="discovery-shell" '+(wasOpen?'open':'')+'><summary><span>DISCOVERY / SEO &amp; GEO TOOLS</span><span class="drawer-meta">INDEX '+indexedCount+'/'+KEY_PAGES.length+' · '+esc(diagnosis.label)+'</span></summary><div class="discovery"><div class="grid">'+
      '<section class="card inbox"><div class="section-head"><div class="section-title">DISCOVERY INBOX / ZERO-COST</div><span>Search Console CSVをローカル保存</span></div>'+
        '<div class="inbox-controls"><select id="discoveryKind"><option value="seo">通常SEO</option><option value="geo">Google生成AI</option></select><input id="discoveryFiles" type="file" accept=".csv,text/csv" multiple><button id="importDiscovery" type="button">IMPORT</button></div>'+
        '<div class="drop-note">Search Consoleで「エクスポート → CSV」。CSVが複数ならまとめて選択。API・Google Cloud・課金経路は使わない。データはこのブラウザのlocalStorageだけに保存。</div>'+
        (hasPrior?'<div class="drop-note">検索タイプ・絞り込み条件を検証できないため、前回比は保留しています。</div>':'')+
      '</section>'+
      '<section class="card seo-kpi"><div class="label">INDEX STATUS</div><div class="value">'+indexedCount+'/'+KEY_PAGES.length+'</div><div class="delta">手動URL検査の記録</div></section>'+
      kpi("SEO IMPRESSIONS",latestSeo,"impressions")+
      kpi("SEO CLICKS",latestSeo,"clicks")+
      kpi("SEO CTR",latestSeo,"ctr")+
      kpi("AVG POSITION",latestSeo,"position")+
      kpi("GOOGLE AI IMP",latestGeo,"impressions")+
      '<section class="card health diagnostic"><div class="label">DISCOVERY HEALTH</div><div class="value" style="font-size:22px">'+esc(diagnosis.label)+'</div><div class="delta">'+esc(diagnosis.detail)+'</div></section>'+
      '<section class="card chart-card"><div class="section-head"><div class="section-title">SEO VISIBILITY TREND</div><span>imported CSV</span></div>'+discoveryTrend(latestSeo)+'</section>'+
      (latestGeo?'<section class="card chart-card"><div class="section-head"><div class="section-title">GOOGLE AI VISIBILITY TREND</div><span>imported CSV</span></div>'+discoveryTrend(latestGeo)+'</section>':'')+
      discoveryTopRows(latestSeo)+
      discoveryTopRows(latestGeo)+
      '<section class="card index-table"><div class="section-head"><div class="section-title">INDEX STATUS / MANUAL</div><span>Search Console URL検査の結果だけ記録</span></div><table><thead><tr><th>PAGE</th><th>STATUS</th><th>CHECKED</th></tr></thead><tbody>'+indexRows+'</tbody></table></section>'+
      '<section class="card inbox"><div class="section-head"><div class="section-title">IMPORT HISTORY</div><button id="clearDiscovery" type="button">CLEAR</button></div><div class="snapshot-list">'+(historyHtml||'<div class="muted">'+(unreadable?'履歴を読み取れません。':'未取込')+'</div>')+'</div></section>'+
    '</div></div></details>';
  bindDiscoveryInbox();
}
function bindDiscoveryInbox(){
  const importBtn=document.getElementById("importDiscovery");
  if(importBtn)importBtn.addEventListener("click",async()=>{
    const input=document.getElementById("discoveryFiles");
    const kind=document.getElementById("discoveryKind")?.value||"seo";
    const files=[...(input?.files||[])];
    if(!files.length){alert("CSVを選んでください");return;}
    try{
      const normalized=[];
      for(const file of files){
        if(!file.name.toLowerCase().endsWith(".csv"))continue;
        normalized.push(normalizeCsvFile(file.name,await file.text()));
      }
      if(!normalized.length)throw new Error("CSVを読めませんでした");
      const snapshot={kind,importedAt:new Date().toISOString(),files:normalized,summary:snapshotSummary(normalized,kind)};
      const items=getDiscoverySnapshots();items.push(snapshot);saveDiscoverySnapshots(items);
      renderDiscoveryInbox();
    }catch(err){alert("Import失敗: "+err.message);}
  });
  document.querySelectorAll("[data-index-path]").forEach(select=>select.addEventListener("change",()=>{
    const state=getIndexStatus();
    state[select.dataset.indexPath]={status:select.value,checkedAt:new Date().toLocaleDateString("ja-JP")};
    saveIndexStatus(state);renderDiscoveryInbox();
  }));
  const clear=document.getElementById("clearDiscovery");
  if(clear)clear.addEventListener("click",()=>{
    if(confirm("SEO/GEO Import履歴をこのブラウザから消しますか？")){
      localStorage.removeItem(DISCOVERY_KEY);renderDiscoveryInbox();
    }
  });
}

${discoveryAveragePosition.toString()}
${buildDiscoveryShare.toString()}
function recordingPlaysBlock(data) {
  if(data.status==='disabled') return '<p>未計測（集計停止中）</p>';
  if(data.status==='unmeasured') return '<p>未計測。この期間は集計の対象外です。</p>';
  const missing='<p>再生データを取得できませんでした。</p>';
  if(!['measured','partial'].includes(data.status)||!Number.isSafeInteger(data.total)||!data.rows?.length) return missing;
  const names={
    'cyma-time-o-vox':'CYMA Time-O-Vox','pierce-wecker':'Pierce Duofon · WECKER',
    'pierce-signal':'Pierce Duofon · SIGNAL','wittnauer-10wa':'Wittnauer 10WA',
    'citizen-alarm':'Citizen Alarm','basis-alarm':'Basis Alarm',
    'westclox-watchlarm':'Westclox Watchlarm','arsa-blind-alarm':'ARSA Blind Alarm'
  };
  const stamp=value=>new Date(value).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',dateStyle:'short',timeStyle:'short'});
  const rows=data.rows.filter(row=>Object.hasOwn(names,row.id));
  const sourceRows=rows.map(row=>{
    const top=row.id==='pierce-wecker'||row.id==='citizen-alarm'?n(row.top):'–';
    return '<tr><th scope="row">'+names[row.id]+'</th><td class="num">'+top+'</td><td class="num">'+n(row.room)+'</td><td class="num">'+n(row.plays)+'</td></tr>';
  }).join('');
  const languageRows=rows.map(row=>'<tr><th scope="row">'+names[row.id]+'</th><td class="num">'+n(row.locales.ja)+'</td><td class="num">'+n(row.locales.en)+'</td><td class="num">'+n(row.locales.de)+'</td></tr>').join('');
  return '<p><strong>'+n(data.total)+'回</strong>　'+esc(stamp(data.windowStart))+' ～ '+esc(stamp(data.windowEnd))+' JST（分単位）</p>'+
    (data.status==='partial'?'<p>集計開始前は未計測。開始後の分だけを表示しています。</p>':'')+
    '<table aria-label="掲載場所別の再生回数"><thead><tr><th scope="col">音源</th><th scope="col" class="num">TOP</th><th scope="col" class="num">試聴室</th><th scope="col" class="num">計</th></tr></thead><tbody>'+sourceRows+'</tbody></table>'+
    '<details><summary>ページの言語別に見る</summary><table aria-label="言語別の再生回数"><thead><tr><th scope="col">音源</th><th scope="col" class="num">日本語</th><th scope="col" class="num">英語</th><th scope="col" class="num">ドイツ語</th></tr></thead><tbody>'+languageRows+'</tbody></table></details>'+
    '<p>再生位置が計0.4秒進むと1回。一時停止からの再開は含みません。「–」はTOPにない音源です。</p>'+
    '<p>人数や最後まで聴いた回数ではありません。0回は記録がないという意味です。計測のオフ、通信エラー、受付上限で届かなかった再生は含みません。</p>';
}

let recordingRequest;
async function loadRecordingPlays(query) {
  const target=document.getElementById('recording-results');
  if(!target || typeof AbortController!=="function") return;
  recordingRequest?.abort();
  const controller=recordingRequest=new AbortController();
  target.textContent='再生データを読み込み中…';
  try {
    const response=await fetch('/api/recording-plays?'+query,{cache:'no-store',signal:controller.signal,redirect:'error'});
    const data=await response.json();
    if(!response.ok||data.range!==new URLSearchParams(query).get('range')) throw new Error();
    if(controller===recordingRequest) target.innerHTML=recordingPlaysBlock(data);
  } catch {
    if(controller===recordingRequest) target.innerHTML=recordingPlaysBlock({status:'unavailable'});
  }
}

function analyticsQuery(){
  const params=new URLSearchParams();
  params.set("range",windowKey);
  params.set("bucket",bucketKey);
  if(windowKey==="custom"){
    params.set("start",document.getElementById("customStart").value);
    params.set("end",document.getElementById("customEnd").value);
  }
  return params;
}
function initCustomDates(){
  const now=new Date();
  const end=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
  const startDate=new Date(now.getTime()-6*24*60*60*1000);
  const start=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(startDate);
  document.getElementById("customStart").value=start;
  document.getElementById("customEnd").value=end;
}
let analyticsSequence=0;
async function load(){
  const seq=++analyticsSequence;
  const query=analyticsQuery().toString();
  void loadRecordingPlays(query);
  document.getElementById("content").innerHTML='<div class="card">Loading Cloudflare Web Analytics…</div>';
  try{
    const res=await fetch('/api/analytics?'+query,{cache:"no-store"});
    const data=await res.json();
    if(seq!==analyticsSequence) return;
    if(!res.ok||data.error)throw new Error(data.error||('HTTP '+res.status));
    if(data.dashboardUiVersion&&data.dashboardUiVersion!==DASHBOARD_UI_VERSION){
      window.location.reload();
      return;
    }
    render(data);
  }catch(err){
    if(seq!==analyticsSequence) return;
    document.getElementById("content").innerHTML='<div class="error">'+esc(err.message)+'</div>';
  }
}
document.querySelectorAll("[data-window]").forEach(btn=>btn.addEventListener("click",()=>{
  windowKey=btn.dataset.window;
  document.querySelectorAll("[data-window]").forEach(x=>x.classList.toggle("active",x===btn));
  load();
}));
document.getElementById("customApply").addEventListener("click",()=>{
  if(!document.getElementById("customStart").value||!document.getElementById("customEnd").value){alert("開始日と終了日を指定してください");return;}
  windowKey="custom";
  document.querySelectorAll("[data-window]").forEach(x=>x.classList.remove("active"));
  load();
});
document.getElementById("bucketSelect").addEventListener("change",(event)=>{
  bucketKey=event.target.value||"auto";
  load();
});
// Safari/iOS require the Clipboard API call inside the original click handler.
// The ClipboardItem's promised Blob allows the analytics request to finish later
// without losing the gesture. Do not display "COPIED" until the write resolves.
function writeGeneratedClipboard(makeText){
  if(!navigator.clipboard)return Promise.reject(new Error("Clipboard API unavailable"));
  const textPromise=Promise.resolve().then(makeText).then(value=>String(value));
  if(typeof ClipboardItem!=="undefined"&&typeof navigator.clipboard.write==="function"){
    try{
      const item=new ClipboardItem({"text/plain":textPromise.then(value=>new Blob([value],{type:"text/plain"}))});
      return navigator.clipboard.write([item]);
    }catch(error){
      textPromise.catch(()=>{});
      return Promise.reject(error);
    }
  }
  // Compatibility fallback. Some browsers allow writeText after the request;
  // WebKit is covered by the ClipboardItem branch above.
  return textPromise.then(value=>navigator.clipboard.writeText(value));
}
document.getElementById("aiShare").addEventListener("click",async()=>{
  const button=document.getElementById("aiShare");
  const original=button.textContent;
  button.disabled=true;
  button.textContent="COPYING…";
  // Invoke the clipboard write synchronously inside the user gesture.
  const copying=writeGeneratedClipboard(async()=>{
    const shareParams=analyticsQuery();shareParams.set("ttl","604800");
    const linkResponse=await fetch("/api/ai-share-link?"+shareParams.toString(),{cache:"no-store"});
    const linkData=await linkResponse.json();
    if(!linkResponse.ok||linkData.error)throw new Error(linkData.error||("HTTP "+linkResponse.status));
    const exportResponse=await fetch(linkData.url,{cache:"no-store"});
    const exportData=await exportResponse.json();
    if(!exportResponse.ok||exportData.error)throw new Error(exportData.error||("HTTP "+exportResponse.status));
    return JSON.stringify({...exportData,discovery:buildDiscoveryShare(localStorage),
      discoveryScope:"Browser-imported SEO/GEO and manual index records attached by AI COPY; server analytics limitations apply only to the server export."});
  });
  try{
    await copying;
    button.textContent="COPIED";
  }catch(error){
    button.textContent="ERROR";
    alert("AI COPY: 自動コピーに失敗しました。"+error.message);
  }finally{
    setTimeout(()=>{button.textContent=original;button.disabled=false;},1800);
  }
});
document.getElementById("refresh").addEventListener("click",()=>{window.location.reload();});
initCustomDates();
renderDiscoveryInbox();
load();
</script>
</body>
</html>`;
