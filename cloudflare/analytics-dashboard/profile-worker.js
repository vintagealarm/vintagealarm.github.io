import baseWorker from "./worker.js";

const AI_READABLE_RELAY = "https://vintage-alarm-ai-relay.pages.dev/";
const AI_READABLE_TTL_SECONDS = 15 * 60;

export const X_PROFILE_TRACKING = Object.freeze({
  path: "/x/",
  name: "X Profile",
  url: "https://vintagealarm.github.io/x/",
  eventLabel: "Xプロフィール専用URL発行",
  eventAt: "2026-09-11T14:18:50.000Z",
});

export const WATCH_PAGE_NAMES = Object.freeze({
  "/basis-alarm/": "Basis Alarm",
  "/wittnauer-10wa/": "Wittnauer Cal.10WA",
  "/pierce-duofon/": "Pierce Duofon",
  "/cyma-time-o-vox/": "Cyma Time-O-Vox",
  "/citizen-alarm/": "Citizen Alarm",
  "/westclox-watchlarm/": "Westclox Watchlarm",
  "/arsa-blind-alarm/": "ARSA Blind Alarm",
});

export const STATIC_PAGE_NAMES = Object.freeze({
  "/": "TOP",
  "/owners-notes/": "OWNER\'S NOTES",
  "/sources/": "SOURCES",
  "/cyma-time-o-vox/owners-note/": "Cyma OWNER\'S NOTE",
  "/history/smartwatch/": "Smartwatch / HISTORY",
});

export const ENGLISH_GATEWAY_NAMES = Object.freeze({
  "/en/": "English Entry",
  "/en/owners-notes/": "OWNER\'S NOTES (EN)",
  "/en/sources/": "SOURCES (EN)",
  "/en/basis-alarm/": "Basis Alarm (EN)",
  "/en/wittnauer-10wa/": "Wittnauer Cal.10WA (EN)",
  "/en/pierce-duofon/": "Pierce Duofon (EN)",
  "/en/cyma-time-o-vox/": "Cyma Time-O-Vox (EN)",
  "/en/citizen-alarm/": "Citizen Alarm (EN)",
  "/en/westclox-watchlarm/": "Westclox Watchlarm (EN)",
  "/en/arsa-blind-alarm/": "ARSA Blind Alarm (EN)",
});

export const GERMAN_GATEWAY_NAMES = Object.freeze({
  "/de/": "German Entry",
  "/de/owners-notes/": "OWNER\'S NOTES (DE)",
  "/de/sources/": "SOURCES (DE)",
  "/de/basis-alarm/": "Basis Alarm (DE)",
  "/de/wittnauer-10wa/": "Wittnauer Cal.10WA (DE)",
  "/de/pierce-duofon/": "Pierce Duofon (DE)",
  "/de/cyma-time-o-vox/": "Cyma Time-O-Vox (DE)",
  "/de/citizen-alarm/": "Citizen Alarm (DE)",
  "/de/westclox-watchlarm/": "Westclox Watchlarm (DE)",
  "/de/arsa-blind-alarm/": "ARSA Blind Alarm (DE)",
});

const WATCH_SLUGS = new Set(
  Object.keys(WATCH_PAGE_NAMES).map((path) => path.replace(/^\//, "").replace(/\/$/, "")),
);

function localizedWatchNames(map, locale) {
  return Object.entries(map)
    .filter(([path]) => {
      const match = path.match(new RegExp("^/" + locale + "/([^/]+)/$"));
      return Boolean(match && WATCH_SLUGS.has(match[1]));
    })
    .map(([, name]) => name);
}

export const WATCH_ENTRY_PAGE_NAMES = Object.freeze([
  ...Object.values(WATCH_PAGE_NAMES),
  ...localizedWatchNames(ENGLISH_GATEWAY_NAMES, "en"),
  ...localizedWatchNames(GERMAN_GATEWAY_NAMES, "de"),
]);

export const HISTORY_GATEWAY_NAMES = Object.freeze({
  "/history/": "HISTORY",
  "/en/history/": "HISTORY (EN)",
  "/de/history/": "HISTORY (DE)",
});

export const RESEARCH_PAGE_NAMES = Object.freeze({
  "/research/": "RESEARCH",
  "/en/research/": "RESEARCH (EN)",
  "/de/research/": "RESEARCH (DE)",
  "/research/arsa-blind-alarm/": "ARSA Blind Alarm Research",
  "/how-they-ring/": "How They Ring",
  "/en/how-they-ring/": "How They Ring (EN)",
  "/de/how-they-ring/": "How They Ring (DE)",
  "/arsa-blind-alarm/tactile-dials/": "ARSA Blind Alarm｜指で読む腕時計",
  "/en/arsa-blind-alarm/tactile-dials/": "ARSA Blind Alarm | Reading a Watch by Touch (EN)",
  "/de/arsa-blind-alarm/tactile-dials/": "ARSA Blind Alarm | Die Zeit mit den Fingerspitzen lesen (DE)",
  "/cyma-time-o-vox/chronometre/": "Cyma Time-O-Vox Chronomètre",
  "/en/cyma-time-o-vox/chronometre/": "Cyma Time-O-Vox Chronomètre (EN)",
  "/de/cyma-time-o-vox/chronometre/": "Cyma Time-O-Vox Chronomètre (DE)",
});

export const TRACKED_PAGE_NAMES = Object.freeze({
  ...STATIC_PAGE_NAMES,
  ...WATCH_PAGE_NAMES,
  ...ENGLISH_GATEWAY_NAMES,
  ...GERMAN_GATEWAY_NAMES,
  ...HISTORY_GATEWAY_NAMES,
  ...RESEARCH_PAGE_NAMES,
});

const SNS_PAGE_NAMES = Object.freeze({
  ...TRACKED_PAGE_NAMES,
  [X_PROFILE_TRACKING.path]: X_PROFILE_TRACKING.name,
});

const TREND_BUCKET_MS = Object.freeze({
  datetimeFiveMinutes: 5 * 60 * 1000,
  datetimeFifteenMinutes: 15 * 60 * 1000,
  datetimeHour: 60 * 60 * 1000,
  date: 24 * 60 * 60 * 1000,
  "30m": 30 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "1d": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
});

function mappedPageName(path) {
  if (path === X_PROFILE_TRACKING.path) return X_PROFILE_TRACKING.name;
  return TRACKED_PAGE_NAMES[path] || "";
}

function patchPage(row) {
  if (!row) return row;
  const name = mappedPageName(row.path);
  if (!name) return row;
  return { ...row, name, mapped: true };
}

function patchFlow(flow) {
  if (!flow) return flow;
  const out = { ...flow };
  const destinationName = mappedPageName(out.destinationPath);
  if (destinationName) {
    out.destinationName = destinationName;
    out.destinationMapped = true;
  }
  const sourcePath = out.sourceCleanPath || out.sourcePath;
  const sourceName = mappedPageName(sourcePath);
  if (sourceName) out.sourceName = sourceName;
  return out;
}

function patchSnsEntries(period) {
  const channels = ["X", "Instagram", "Facebook", "Other SNS"];
  const emptyValues = () => Object.fromEntries(channels.map((channel) => [channel, 0]));
  const source = period?.snsEntries || { pages: [], total: 0, complete: false };
  const sourcePages = Array.isArray(source.pages) ? source.pages : [];
  const sourceByPath = new Map(sourcePages.map((row) => [row.path, row]));
  const sourceOther = sourceByPath.get("other") || { path: "other", name: "Other pages", values: emptyValues(), total: 0 };

  const pages = Object.entries(SNS_PAGE_NAMES).map(([path, name]) => {
    const existing = sourceByPath.get(path);
    return {
      path,
      name,
      values: { ...emptyValues(), ...(existing?.values || {}) },
      total: Number(existing?.total || 0),
    };
  });
  const byPath = new Map(pages.map((row) => [row.path, row]));
  const other = {
    path: "other",
    name: "Other pages",
    values: { ...emptyValues(), ...(sourceOther.values || {}) },
    total: Number(sourceOther.total || 0),
  };

  // The base worker already has exact SNS totals from its entry query, but only
  // separates the original three WATCH pages. Reallocate later tracked pages
  // from "Other pages" using flow rows. The full dashboard has `flows`; the
  // signed AI export intentionally exposes only `externalEntryFlows`.
  const newlyMappedPaths = new Set(
    Object.keys(SNS_PAGE_NAMES).filter((path) => !sourceByPath.has(path)),
  );
  const flowRows = Array.isArray(period?.flowSummary)
    ? period.flowSummary
    : Array.isArray(period?.flows)
      ? period.flows
      : Array.isArray(period?.externalEntryFlows)
        ? period.externalEntryFlows
        : [];
  for (const flow of flowRows) {
    if (!newlyMappedPaths.has(flow?.destinationPath) || !channels.includes(flow?.channel)) continue;
    const visits = Number(flow?.visits || 0);
    if (visits <= 0) continue;
    const row = byPath.get(flow.destinationPath);
    if (!row) continue;
    row.values[flow.channel] += visits;
    row.total += visits;
    other.values[flow.channel] = Math.max(0, Number(other.values[flow.channel] || 0) - visits);
    other.total = Math.max(0, other.total - visits);
  }

  const rows = [...pages, other];
  const flowRowsComplete = Array.isArray(period?.flowSummary)
    ? period?.completeness?.flowSummary !== false && period.flowSummary.length < 1000
    : Array.isArray(period?.flows)
      ? period?.completeness?.flows !== false && period.flows.length < 200
      : period?.flowRowsComplete !== false;
  return {
    pages: rows,
    total: Number(source.total || rows.reduce((sum, row) => sum + row.total, 0)),
    complete: Boolean(source.complete) && flowRowsComplete,
  };
}

function countProfileEntries(period) {
  return (period?.pages || [])
    .filter((row) => row?.path === X_PROFILE_TRACKING.path)
    .reduce((sum, row) => sum + Number(row?.visits || 0), 0);
}

function bucketStartMs(value) {
  if (!value) return NaN;
  const parsed = Date.parse(String(value));
  if (Number.isFinite(parsed)) return parsed;
  const dateOnly = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(dateOnly) ? dateOnly : NaN;
}

export function buildFreshness(payload) {
  const queryAt = payload?.generatedAt || null;
  const queryAtMs = bucketStartMs(queryAt);
  const trend = Array.isArray(payload?.combined?.trend)
    ? payload.combined.trend
    : Array.isArray(payload?.trend)
      ? payload.trend
      : [];
  const bucketKind = payload?.combined?.trendBucket || payload?.trendBucket || null;
  const bucketWidthMs = TREND_BUCKET_MS[bucketKind] || 0;

  let latest = null;
  let latestMs = -Infinity;
  for (const row of trend) {
    if (Number(row?.pageviews || 0) <= 0 && Number(row?.visits || 0) <= 0) continue;
    const startMs = bucketStartMs(row?.bucketStart || row?.bucket);
    if (!Number.isFinite(startMs) || startMs <= latestMs) continue;
    latest = row;
    latestMs = startMs;
  }

  if (!latest || !Number.isFinite(latestMs)) {
    return {
      queryOk: true,
      queryAt,
      bucketKind,
      latestEventBucket: null,
      latestNonZeroBucket: null,
      bucketStart: null,
      bucketEnd: null,
      naturalBucketEnd: null,
      bucketOpen: false,
      eventGapSeconds: null,
      eventGapLowerBoundSeconds: null,
      note: "No non-zero aggregate bucket exists in the selected window. This does not distinguish no traffic from delayed ingestion.",
    };
  }

  const explicitEndMs = bucketStartMs(latest?.bucketEnd);
  const naturalEndMs = Number.isFinite(explicitEndMs)
    ? explicitEndMs
    : (bucketWidthMs ? latestMs + bucketWidthMs : latestMs);
  const bucketOpen = Number.isFinite(queryAtMs) && naturalEndMs > queryAtMs;
  const observedEndMs = Number.isFinite(queryAtMs)
    ? Math.min(naturalEndMs, queryAtMs)
    : naturalEndMs;
  const gapLowerBoundMs = Number.isFinite(queryAtMs)
    ? Math.max(0, queryAtMs - naturalEndMs)
    : null;
  const latestBucket = String(latest.bucket || latest.bucketStart || "");

  return {
    queryOk: true,
    queryAt,
    bucketKind,
    latestEventBucket: latestBucket,
    latestNonZeroBucket: latestBucket,
    bucketStart: new Date(latestMs).toISOString(),
    bucketEnd: observedEndMs > latestMs ? new Date(observedEndMs).toISOString() : null,
    naturalBucketEnd: naturalEndMs > latestMs ? new Date(naturalEndMs).toISOString() : null,
    bucketOpen,
    eventGapSeconds: gapLowerBoundMs == null ? null : Math.floor(gapLowerBoundMs / 1000),
    eventGapLowerBoundSeconds: gapLowerBoundMs == null ? null : Math.floor(gapLowerBoundMs / 1000),
    note: "This is the latest non-zero aggregate bucket, not the timestamp of the last page view. GAP LOWER BOUND is zero while that bucket is still open and must not be read as zero ingestion lag.",
  };
}

export function patchPeriod(period) {
  if (!period || typeof period !== "object") return period;
  const patched = { ...period };
  if (Array.isArray(patched.pages)) patched.pages = patched.pages.map(patchPage);
  if (Array.isArray(patched.entryPages)) patched.entryPages = patched.entryPages.map(patchPage);
  if (Array.isArray(patched.flowSummary)) patched.flowSummary = patched.flowSummary.map(patchFlow);
  if (Array.isArray(patched.flows)) patched.flows = patched.flows.map(patchFlow);
  if (Array.isArray(patched.externalEntryFlows)) patched.externalEntryFlows = patched.externalEntryFlows.map(patchFlow);
  if (Array.isArray(patched.internalFlows)) patched.internalFlows = patched.internalFlows.map(patchFlow);
  if (Array.isArray(patched.migrationFlows)) patched.migrationFlows = patched.migrationFlows.map(patchFlow);
  patched.snsEntries = patchSnsEntries(patched);
  patched.xProfileEntries = countProfileEntries(patched);
  return patched;
}

export function patchAnalyticsPayload(payload) {
  if (!payload || typeof payload !== "object" || payload.error) return payload;

  const patched = { ...payload, profileTracking: X_PROFILE_TRACKING };
  patched.current = patchPeriod(payload.current);
  patched.previous = patchPeriod(payload.previous);

  if (payload.legacy) {
    patched.legacy = {
      ...payload.legacy,
      current: patchPeriod(payload.legacy.current),
      previous: patchPeriod(payload.legacy.previous),
    };
  }

  if (payload.combined) {
    patched.combined = {
      ...payload.combined,
      current: patchPeriod(payload.combined.current),
      previous: patchPeriod(payload.combined.previous),
    };
  }

  patched.freshness = buildFreshness(patched);
  return patched;
}

export function patchDashboardHtml(html) {
  const systemEvent = JSON.stringify({
    platform: "X Profile",
    label: X_PROFILE_TRACKING.eventLabel,
    postUrl: X_PROFILE_TRACKING.url,
    postedAt: X_PROFILE_TRACKING.eventAt,
    linkAddedAt: X_PROFILE_TRACKING.eventAt,
    targetPath: X_PROFILE_TRACKING.path,
    system: true,
  });

  const aiReadableHandler = `
document.getElementById("aiReadable")?.addEventListener("click",async()=>{
  const button=document.getElementById("aiReadable");
  const original=button.textContent;
  button.disabled=true;
  button.textContent="COPYING…";
  // This call must occur before any await: Safari loses transient activation
  // if we fetch the signed URL first, then call clipboard.writeText().
  const copying=writeGeneratedClipboard(async()=>{
    const params=typeof analyticsQuery==="function"?analyticsQuery():new URLSearchParams({range:windowKey});
    const response=await fetch('/api/ai-readable-link?'+params.toString(),{cache:"no-store"});
    const data=await response.json();
    if(!response.ok||data.error)throw new Error(data.error||("HTTP "+response.status));
    const sharedUrl=new URL(data.url);
    const discovery=buildDiscoveryShare(localStorage,true);
    sharedUrl.hash+=(sharedUrl.hash?";":"")+"discovery="+encodeURIComponent(JSON.stringify(discovery));
    return sharedUrl.toString();
  });
  try{
    await copying;
    button.textContent="COPIED";
  }catch(error){
    button.textContent="ERROR";
    alert("AI URL: 自動コピーに失敗しました。"+error.message);
  }finally{
    setTimeout(()=>{button.textContent=original;button.disabled=false;},1800);
  }
});
`;

  const freshnessRenderer = `const statusEl=document.getElementById("updated");
  const freshness=data.freshness||{};
  const fmtFreshTime=(value)=>value?new Intl.DateTimeFormat("ja-JP",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(value)):"—";
  const fmtFreshGap=(seconds)=>{if(seconds==null)return "—";const mins=Math.floor(Number(seconds)/60);if(mins<1)return "<1m";if(mins<60)return mins+"m";const hours=Math.floor(mins/60);const rest=mins%60;return hours+"h"+(rest?rest+"m":"");};
  if(statusEl){
    const queryTime=fmtFreshTime(freshness.queryAt||data.generatedAt);
    const latestBucket=freshness.latestNonZeroBucket||freshness.latestEventBucket;
    if(latestBucket){
      const range=freshness.bucketEnd?fmtFreshTime(freshness.bucketStart)+"–"+fmtFreshTime(freshness.bucketEnd):fmtFreshTime(freshness.bucketStart);
      const open=freshness.bucketOpen?" · 集計中bucket":"";
      const gap=freshness.eventGapLowerBoundSeconds??freshness.eventGapSeconds;
      statusEl.textContent="QUERY OK "+queryTime+" · LATEST NONZERO BUCKET "+range+open+" · GAP LOWER BOUND ≥"+fmtFreshGap(gap);
    }else{
      statusEl.textContent="QUERY OK "+queryTime+" · 非ゼロbucketなし（選択期間）";
    }
    statusEl.title="LATEST NONZERO BUCKETは最後のイベント時刻ではなくCloudflareの集計bucketです。GAP LOWER BOUNDはそのbucket終了からの下限値で、集計中bucketでは0でも計測遅延0を意味しません。";
  }`;

  return String(html)
    .replace(
      '["Basis Alarm","Pierce Duofon","Cyma Time-O-Vox"]',
      JSON.stringify(WATCH_ENTRY_PAGE_NAMES),
    )
    .replace(
      '{name:"Cyma Time-O-Vox",path:"/cyma-time-o-vox/"}\n];',
      '{name:"Cyma Time-O-Vox",path:"/cyma-time-o-vox/"},\n  {name:"Cyma Time-O-Vox Chronomètre",path:"/cyma-time-o-vox/chronometre/"},\n  {name:"Wittnauer Cal.10WA",path:"/wittnauer-10wa/"},\n  {name:"How They Ring",path:"/how-they-ring/"},\n  {name:"How They Ring (EN)",path:"/en/how-they-ring/"},\n  {name:"How They Ring (DE)",path:"/de/how-they-ring/"},\n  {name:"Citizen Alarm",path:"/citizen-alarm/"},\n  {name:"Westclox Watchlarm",path:"/westclox-watchlarm/"},\n  {name:"English Entry",path:"/en/"},\n  {name:"OWNER\'S NOTES (EN)",path:"/en/owners-notes/"},\n  {name:"Basis Alarm (EN)",path:"/en/basis-alarm/"},\n  {name:"Pierce Duofon (EN)",path:"/en/pierce-duofon/"},\n  {name:"Cyma Time-O-Vox (EN)",path:"/en/cyma-time-o-vox/"},\n  {name:"Citizen Alarm (EN)",path:"/en/citizen-alarm/"},\n  {name:"Westclox Watchlarm (EN)",path:"/en/westclox-watchlarm/"},\n  {name:"German Entry",path:"/de/"},\n  {name:"OWNER\'S NOTES (DE)",path:"/de/owners-notes/"},\n  {name:"Pierce Duofon (DE)",path:"/de/pierce-duofon/"},\n  {name:"Cyma Time-O-Vox (DE)",path:"/de/cyma-time-o-vox/"},\n  {name:"Westclox Watchlarm (DE)",path:"/de/westclox-watchlarm/"},\n  {name:"HISTORY",path:"/history/"},\n  {name:"HISTORY (EN)",path:"/en/history/"},\n  {name:"HISTORY (DE)",path:"/de/history/"}\n];',
    )
    .replace(
      '<button class="refresh" id="aiShare">AI COPY</button>',
      '<button class="refresh" id="aiShare">AI COPY</button>\n<button class="refresh" id="aiReadable">AI URL</button>',
    )
    .replace(
      "const campaigns=getCampaigns();",
      `const campaigns=[...getCampaigns(),${systemEvent}];`,
    )
    .replace(
      'const platform=item.migration?"MIGRATION":item.platform==="YouTube"?"YOUTUBE":"X";',
      'const platform=item.migration?"MIGRATION":item.platform==="X Profile"?"X PROFILE":item.platform==="YouTube"?"YOUTUBE":"X";',
    )
    .replace(
      'const platform=item.platform==="YouTube"?"YouTube":"X";',
      'const platform=item.platform==="X Profile"?"X Profile":item.platform==="YouTube"?"YouTube":"X";',
    )
    .replace(
      'const color=item.migration?"#706d67":platform==="YouTube"?COLORS.YouTube:COLORS.X;',
      'const color=item.migration?"#706d67":platform==="X Profile"?"#13766e":platform==="YouTube"?COLORS.YouTube:COLORS.X;',
    )
    .replace(
      "eventIndex(campaigns)+",
      'eventIndex(campaigns)+\'<section class="card kpi"><div class="label">X PROFILE ENTRY</div><div class="value">\'+n(c.xProfileEntries||0)+\'</div><div class="delta">専用URL /x/ の入口</div></section>\'+',
    )
    .replace(
      'document.getElementById("updated").textContent=\'更新 \'+new Date(data.generatedAt).toLocaleString("ja-JP");',
      freshnessRenderer,
    )
    .replace(
      'document.getElementById("refresh").addEventListener("click",()=>{window.location.reload();});',
      aiReadableHandler+'document.getElementById("refresh").addEventListener("click",()=>{window.location.reload();});',
    );
}

function cloneResponse(response, body) {
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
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

async function aiReadableLinkResponse(request, url, env, ctx) {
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

  const relayUrl = new URL(AI_READABLE_RELAY);
  relayUrl.searchParams.set("source", signed.url);

  // Validate the actual signed export before giving the user a link.
  // This proves server-side delivery, not acceptance by every AI reader.
  try {
    const probe = await fetch(relayUrl.toString(), {
      headers: { Accept: "text/markdown" },
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
    const body = await probe.text();
    if (!probe.ok || probe.headers.get("X-Analytics-Export") !== "vintage-alarm-ai-export-v1" || !body.startsWith("# VINTAGE ALARM ANALYTICS")) {
      return jsonResponse({ error: `共有先のデータ取得を確認できませんでした（HTTP ${probe.status}）。時間をおいて再度お試しください。` }, 502);
    }
  } catch {
    return jsonResponse({ error: "共有先に接続できませんでした。時間をおいて再度お試しください。" }, 502);
  }

  return jsonResponse({
    url: relayUrl.toString(),
    expiresAt: signed.expiresAt,
    ttlSeconds: AI_READABLE_TTL_SECONDS,
    format: "text/html",
    deliveryVerified: true,
    scope: "aggregate analytics read-only",
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/ai-readable-link") {
      return aiReadableLinkResponse(request, url, env, ctx);
    }

    const response = await baseWorker.fetch(request, env, ctx);
    if (!response.ok) return response;

    if (url.pathname === "/" || url.pathname === "/index.html") {
      return cloneResponse(response, patchDashboardHtml(await response.text()));
    }

    if (url.pathname === "/api/analytics" || url.pathname === "/api/ai-export") {
      const payload = patchAnalyticsPayload(await response.json());
      return cloneResponse(response, JSON.stringify(payload));
    }

    return response;
  },
};
