import vm from "node:vm";
import worker, { aggregateSnsEntries, aggregateTrendBuckets, buildPeriodIntegrity, campaignWindow, campaignSummary, classifyReferrer, mapWithConcurrency, mergePeriodData, mergeTrendPoints, normalizeTrendBucket, parseYouTubeVideoUrl, resolveAnalyticsRange, splitPeriod } from "./worker.js";
import assert from "node:assert/strict";

const integrityBase = {
  pageviews: 10,
  visits: 8,
  completeness: { pages: true, channels: true, referrers: true, flowSummary: true, flows: true, entries: true, countries: true, devices: true },
  sampling: { total: 1, pages: 1, channels: 1, referrers: 1, flowSummary: 1, flows: 1, entries: 1, countries: 1, devices: 1 },
  pages: [{ pageviews: 10, visits: 8 }],
  channels: [{ name: "Direct / Unknown", visits: 8 }],
  flowSummary: [{ pageviews: 10, visits: 8 }],
  flows: [{ pageviews: 7, visits: 5 }],
  countries: [{ name: "Japan", pageviews: 10 }],
  devices: [{ name: "Desktop", pageviews: 10 }],
};
const integrityPass = buildPeriodIntegrity(integrityBase);
assert.equal(integrityPass.status, "PASS");
assert.equal(integrityPass.failures.length, 0);
const integrityDrift = buildPeriodIntegrity({
  ...integrityBase,
  sampling: { ...integrityBase.sampling, flowSummary: 10 },
  flowSummary: [{ pageviews: 9, visits: 8 }],
});
assert.equal(integrityDrift.status, "ESTIMATE_DRIFT");
assert.equal(integrityDrift.failures.length, 0, "sampled estimate drift must not be promoted to hard failure");
assert.equal(integrityDrift.estimateDrift[0]?.name, "flowSummary.pageviews");
const integrityFail = buildPeriodIntegrity({
  ...integrityBase,
  countries: [{ name: "Japan", pageviews: 9 }],
});
assert.equal(integrityFail.status, "FAIL");
assert.equal(integrityFail.failures[0]?.name, "countries.pageviews");
const integrityPartial = buildPeriodIntegrity({
  ...integrityBase,
  completeness: { ...integrityBase.completeness, countries: false },
  countries: [{ name: "Japan", pageviews: 9 }],
});
assert.equal(integrityPartial.status, "PARTIAL");
assert.equal(integrityPartial.skipped[0]?.name, "countries.pageviews");

const start = '2026-09-08T00:00:00Z';
const partial = campaignWindow(start, 24, Date.parse(start) + 3600000);
assert.equal(partial.complete, false);
assert.equal(partial.elapsedHours, 1);
assert.equal(Date.parse(partial.start) - Date.parse(partial.beforeStart), Date.parse(partial.end) - Date.parse(partial.start));
assert.equal(campaignWindow(start, 24, Date.parse(start) + 48 * 3600000).elapsedHours, 24);
assert.throws(() => campaignWindow(start, 2));
assert.throws(() => campaignWindow('invalid', 24));
assert.throws(() => campaignWindow(start, 24, Date.parse(start) - 1));
const shorts = parseYouTubeVideoUrl("https://youtube.com/shorts/MWoqA4L2wdM?si=test");
assert.equal(shorts.videoId, "MWoqA4L2wdM");
assert.equal(shorts.kind, "shorts");
assert.equal(shorts.canonicalUrl, "https://www.youtube.com/shorts/MWoqA4L2wdM");
const shortLink = parseYouTubeVideoUrl("https://youtu.be/MWoqA4L2wdM?si=test");
assert.equal(shortLink.videoId, "MWoqA4L2wdM");
assert.equal(shortLink.kind, "video");
assert.equal(shortLink.canonicalUrl, "https://www.youtube.com/watch?v=MWoqA4L2wdM");
const watchLink = parseYouTubeVideoUrl("https://www.youtube.com/watch?v=MWoqA4L2wdM&feature=share");
assert.equal(watchLink.videoId, "MWoqA4L2wdM");
assert.throws(() => parseYouTubeVideoUrl("https://example.com/watch?v=MWoqA4L2wdM"));
const flow = (destination, source, count) => ({ count, dimensions: { requestPath: destination, refererHost: 'vintagealarm.github.io', refererPath: source }, sum: { visits: 0 } });
const summary = campaignSummary({ viewer: { accounts: [{ entries: [], flows: [flow('/cyma-time-o-vox/', '/cyma-time-o-vox/', 9), flow('/pierce-duofon/', '/cyma-time-o-vox/', 2)] }] } }, '/cyma-time-o-vox/');
assert.equal(summary.nextPages, 2);
assert.equal(summary.xEntries, 0);
const platformData = { viewer: { accounts: [{ entries: [
  { dimensions: { requestPath: "/basis-alarm/", refererHost: "youtube.com" }, sum: { visits: 3 } },
  { dimensions: { requestPath: "/basis-alarm/", refererHost: "t.co" }, sum: { visits: 2 } },
], flows: [] }] } };
const youtubeSummary = campaignSummary(platformData, "/basis-alarm/", "YouTube");
assert.equal(youtubeSummary.platformEntries, 3);
assert.equal(youtubeSummary.youtubeEntries, 3);
assert.equal(youtubeSummary.xEntries, 0);
assert.equal(youtubeSummary.targetEntries, 3);
const xSummary = campaignSummary(platformData, "/basis-alarm/", "X");
assert.equal(xSummary.platformEntries, 2);
assert.equal(xSummary.xEntries, 2);
assert.equal(xSummary.youtubeEntries, 0);
assert.throws(() => campaignSummary({}, '/'));

const entry = (requestPath, refererHost, visits) => ({ dimensions: { requestPath, refererHost }, sum: { visits } });
const aggregated = aggregateSnsEntries([
  entry("/orima1995-creator.github.io/cyma-time-o-vox/", "t.co", 4),
  entry("/cyma-time-o-vox", "x.com", 1),
  entry("/pierce-duofon/", "m.facebook.com", 2),
  entry("/pierce-duofon/", "m.facebook.com", 2),
  entry("/pierce-duofon/", "instagram.com", 2),
  entry("/unknown/", "t.co", 1),
  entry("/basis-alarm/", "google.com", 9),
  entry("/basis-alarm/", "", 8),
  entry("/basis-alarm/", "vintagealarm.github.io", 7),
]);
assert.equal(aggregated.total, 12);
assert.deepEqual(aggregated.pages.map(p => p.total), [5, 6, 0, 1]);
assert.equal(aggregated.pages[1].values.Facebook, 4);
assert.equal(aggregateSnsEntries([]).total, 0);
assert.equal(aggregateSnsEntries([]).complete, true);
assert.equal(aggregateSnsEntries(undefined).complete, false);
assert.equal(aggregateSnsEntries(Array.from({ length: 1000 }, () => entry("/", "t.co", 1))).complete, false);

assert.equal(classifyReferrer("gemini.google.com"), "AI Assistant", "Gemini must not be swallowed by google.* Organic Search");
assert.equal(classifyReferrer("www.google.com"), "Organic Search", "normal Google search must remain Organic Search");
assert.equal(classifyReferrer("google.co.jp"), "Organic Search");

const thirtyDayRanges = splitPeriod("2026-08-11T12:00:00Z", "2026-09-10T12:00:00Z");
assert.equal(thirtyDayRanges.length, 5);
assert.equal(thirtyDayRanges[0].start.toISOString(), "2026-08-11T12:00:00.000Z");
assert.equal(thirtyDayRanges.at(-1).end.toISOString(), "2026-09-10T12:00:00.000Z");
assert.equal(thirtyDayRanges.at(-1).start.toISOString(), "2026-09-03T12:00:00.000Z");
assert.equal(thirtyDayRanges[0].end.toISOString(), "2026-08-13T12:00:00.000Z");
const sevenDayRange = splitPeriod("2026-09-03T12:00:00Z", "2026-09-10T12:00:00Z");
assert.deepEqual(thirtyDayRanges.at(-1), sevenDayRange[0], "30D tail must match standalone 7D");
assert.ok(thirtyDayRanges.every((range, index) =>
  range.end - range.start <= 7 * 24 * 60 * 60 * 1000 &&
  (!index || range.start.getTime() === thirtyDayRanges[index - 1].end.getTime())
));
const rangeUrl = new URL("https://dashboard.test/api/analytics?range=custom&start=2026-09-01&end=2026-09-21&bucket=7d");
const resolvedRange = resolveAnalyticsRange(rangeUrl, new Date("2026-09-22T00:00:00+09:00"));
assert.equal(resolvedRange.start.toISOString(), "2026-09-07T21:41:34.000Z");
assert.equal(resolvedRange.end.toISOString(), "2026-09-21T15:00:00.000Z");
assert.equal(resolvedRange.rangeClipped, true);
assert.equal(resolvedRange.previousStart, null);
assert.throws(() => resolveAnalyticsRange(
  new URL("https://dashboard.test/api/analytics?range=custom&start=2026-09-01&end=2026-09-07"),
  new Date("2026-09-22T00:00:00+09:00"),
));
assert.equal(normalizeTrendBucket("auto", 3 * 3600000).key, "30m");
assert.equal(normalizeTrendBucket("auto", 7 * 24 * 3600000).key, "1d");
assert.equal(normalizeTrendBucket("auto", 30 * 24 * 3600000).key, "7d");
const grouped = aggregateTrendBuckets([
  { bucket: "2026-09-08", pageviews: 4, visits: 3, direct: 2, internalPV: 1, sampleInterval: 10 },
  { bucket: "2026-09-15", pageviews: 5, visits: 4, sampleInterval: 1 },
], "7d", resolvedRange.start, resolvedRange.end, resolvedRange.end);
assert.deepEqual(grouped.map(row => [row.label, row.pageviews, row.visits, row.status, row.comparable]), [
  ["9/8–9/14", 4, 3, "PARTIAL / MIGRATION / SAMPLED / ESTIMATE", false],
  ["9/15–9/21", 5, 4, "UNSAMPLED", true],
]);
assert.equal(grouped[0].internalPV, 1);

const shortWeek = aggregateTrendBuckets([
  { bucket: "2026-09-29", pageviews: 2, visits: 2, sampleInterval: 1 },
  { bucket: "2026-09-30", pageviews: 1, visits: 1, sampleInterval: 1 },
], "7d", new Date("2026-09-29T00:00:00+09:00"), new Date("2026-10-01T00:00:00+09:00"), new Date("2026-10-02T00:00:00+09:00"));
assert.deepEqual(shortWeek.map(row => [row.label, row.status, row.comparable]), [
  ["9/29–9/30", "SHORT / UNSAMPLED", false],
]);

let activeMaps = 0;
let maxActiveMaps = 0;
const mapped = await mapWithConcurrency([1,2,3,4,5], 2, async (value) => {
  activeMaps += 1;
  maxActiveMaps = Math.max(maxActiveMaps, activeMaps);
  await new Promise((resolve) => setTimeout(resolve, 1));
  activeMaps -= 1;
  return value * 2;
});
assert.deepEqual(mapped, [2,4,6,8,10]);
assert.equal(maxActiveMaps, 2);

const periodPart = (count, visits, path, sampleInterval = 1) => ({ viewer: { accounts: [{
  total: [{ count, sum: { visits }, avg: { sampleInterval } }],
  pages: [{ count, sum: { visits }, avg: { sampleInterval }, dimensions: { requestPath: path } }],
  referers: [], flows: [], entries: [], countries: [], devices: [],
}] } });
const mergedPeriod = mergePeriodData([periodPart(20, 20, "/", 1), periodPart(6, 6, "/", 10)]);
assert.equal(mergedPeriod.viewer.accounts[0].total[0].count, 26);
assert.equal(mergedPeriod.viewer.accounts[0].total[0].sum.visits, 26);
assert.equal(mergedPeriod.viewer.accounts[0].pages[0].count, 26);
assert.equal(mergedPeriod.viewer.accounts[0].total[0].avg.sampleInterval, 10);
assert.equal(mergedPeriod.viewer.accounts[0].pages[0].avg.sampleInterval, 10, 'merged grouped rows must retain the worst sample interval');
assert.equal(mergedPeriod.viewer.accounts[0].completeness.pages, true, 'merged grouped-row coverage must be explicit');
const mergedTrend = mergeTrendPoints([
  [{ bucket: "2026-09-09", pageviews: 20, visits: 20, x: 0, sampleInterval: 1 }],
  [{ bucket: "2026-09-09", pageviews: 2, visits: 2, x: 1, sampleInterval: 10 }, { bucket: "2026-09-10", pageviews: 4, visits: 4, x: 1, sampleInterval: 1 }],
]);
assert.deepEqual(mergedTrend.map(point => [point.bucket, point.pageviews, point.visits, point.x, point.sampleInterval]), [
  ["2026-09-09", 22, 22, 1, 10],
  ["2026-09-10", 4, 4, 1, 1],
]);

const apiPassword = "api-test-password";
const apiAuth = Buffer.from(`admin:${apiPassword}`).toString("base64");
const queriedHosts = [];
const fakeAnalyticsFetch = async (_url, options) => {
  const request = JSON.parse(options.body);
  const host = request.variables.filter.AND.find(part => part.requestHost)?.requestHost;
  queriedHosts.push(host);
  const value = host === "vintagealarm.github.io" ? 5 : 9;
  const visitValue = host === "vintagealarm.github.io" ? 4 : 9;
  const isNewHost = host === "vintagealarm.github.io";
  const referers = isNewHost
    ? [
        { count: 2, sum: { visits: 2 }, avg: { sampleInterval: 1 }, dimensions: { refererHost: "orima1995-create.github.io", refererPath: "/" } },
        { count: 1, sum: { visits: 0 }, avg: { sampleInterval: 1 }, dimensions: { refererHost: "vintagealarm.github.io", refererPath: "/cyma-time-o-vox/" } },
      ]
    : [
        { count: 1, sum: { visits: 0 }, avg: { sampleInterval: 1 }, dimensions: { refererHost: "orima1995-create.github.io", refererPath: "/" } },
      ];
  const flows = isNewHost
    ? [
        { count: 2, sum: { visits: 2 }, avg: { sampleInterval: 10 }, dimensions: { requestPath: "/cyma-time-o-vox/", refererHost: "orima1995-create.github.io", refererPath: "/", countryName: "JP", deviceType: "desktop" } },
        { count: 1, sum: { visits: 0 }, avg: { sampleInterval: 1 }, dimensions: { requestPath: "/pierce-duofon/", refererHost: "vintagealarm.github.io", refererPath: "/cyma-time-o-vox/", countryName: "JP", deviceType: "desktop" } },
      ]
    : [
        { count: 1, sum: { visits: 0 }, avg: { sampleInterval: 1 }, dimensions: { requestPath: "/", refererHost: "orima1995-create.github.io", refererPath: "/", countryName: "JP", deviceType: "desktop" } },
      ];
  const channels = isNewHost
    ? [
        { count: 2, sum: { visits: 2 }, avg: { sampleInterval: 1 }, dimensions: { refererHost: "orima1995-create.github.io" } },
        { count: 2, sum: { visits: 2 }, avg: { sampleInterval: 1 }, dimensions: { refererHost: "" } },
        { count: 1, sum: { visits: 0 }, avg: { sampleInterval: 1 }, dimensions: { refererHost: "vintagealarm.github.io" } },
      ]
    : [
        { count: 9, sum: { visits: 9 }, avg: { sampleInterval: 1 }, dimensions: { refererHost: "" } },
      ];
  const flowSummary = isNewHost
    ? [
        { count: 2, sum: { visits: 2 }, avg: { sampleInterval: 1 }, dimensions: { requestPath: "/cyma-time-o-vox/", refererHost: "orima1995-create.github.io", refererPath: "/" } },
        { count: 1, sum: { visits: 0 }, avg: { sampleInterval: 1 }, dimensions: { requestPath: "/pierce-duofon/", refererHost: "vintagealarm.github.io", refererPath: "/cyma-time-o-vox/" } },
        { count: 2, sum: { visits: 2 }, avg: { sampleInterval: 1 }, dimensions: { requestPath: "/", refererHost: "", refererPath: "" } },
      ]
    : [
        { count: 9, sum: { visits: 9 }, avg: { sampleInterval: 1 }, dimensions: { requestPath: "/", refererHost: "", refererPath: "" } },
      ];
  const queryStart = request.variables.filter.AND.find(part => part.datetime_geq)?.datetime_geq || "2026-09-10T00:00:00Z";
  const trendBucket = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(queryStart));
  const account = request.query.includes("VintageAlarmTrend")
    ? { totals: [{ count: value, sum: { visits: visitValue }, avg: { sampleInterval: 1 }, dimensions: { bucket: trendBucket } }], acquisition: [], navigation: [] }
    : {
        total: [{ count: value, sum: { visits: visitValue }, avg: { sampleInterval: 1 } }],
        pages: [{ count: value, sum: { visits: visitValue }, avg: { sampleInterval: 1 }, dimensions: { requestPath: "/" } }],
        channels, referers, flowSummary, flows, entries: [],
        countries: [{ count: value, avg: { sampleInterval: 1 }, dimensions: { countryName: isNewHost ? "CA" : "JP" } }],
        devices: [{ count: value, avg: { sampleInterval: 1 }, dimensions: { deviceType: "desktop" } }],
      };
  return new Response(JSON.stringify({ data: { viewer: { accounts: [account] } } }), {
    headers: { "Content-Type": "application/json" },
  });
};
const analyticsEnv = {
  DASHBOARD_PASSWORD: apiPassword,
  CF_API_TOKEN: "test-token",
  CF_ACCOUNT_ID: "test-account",
  REQUEST_HOST: "vintagealarm.github.io",
  LEGACY_REQUEST_HOST: "orima1995-create.github.io",
  ANALYTICS_FETCH: fakeAnalyticsFetch,
};
const analyticsApiResponse = await worker.fetch(
  new Request("https://dashboard.test/api/analytics?window=7d", { headers: { Authorization: `Basic ${apiAuth}` } }),
  analyticsEnv,
);
assert.equal(analyticsApiResponse.status, 200);
const analyticsPayload = await analyticsApiResponse.json();
assert.equal(analyticsPayload.host, "vintagealarm.github.io");
assert.equal(analyticsPayload.current.visits, 4);
assert.equal(analyticsPayload.legacy.host, "orima1995-create.github.io");
assert.equal(analyticsPayload.legacy.current.visits, 9);
assert.equal(analyticsPayload.combined.current.visits, 13);
assert.equal(analyticsPayload.combined.current.pageviews, 14);
assert.equal(analyticsPayload.combined.trend[0].visits, 13);
assert.equal(analyticsPayload.current.sampleInterval, 10, 'period quality must use the worst grouped-query sample interval');
assert.equal(analyticsPayload.current.sampling.flows, 10, 'flow sampling metadata must be exposed separately');
assert.equal(analyticsPayload.current.sampling.flowSummary, 1, 'structural flow totals must have independent sampling metadata');
assert.equal(analyticsPayload.current.sampling.channels, 1, 'low-cardinality channel totals must have independent sampling metadata');
assert.equal(analyticsPayload.current.integrity.status, "PASS", 'sampled diagnostic flow rows must not invalidate exact structural totals');
assert.equal(analyticsPayload.current.quality, "SAMPLED / ESTIMATE", 'group sampling must prevent false UNSAMPLED labeling');
assert.equal(analyticsPayload.current.completeness.flows, true, 'flow row coverage must be explicit');
assert.equal(analyticsPayload.current.countries[0].name, "Canada", 'country codes must be normalized consistently');
assert.equal(analyticsPayload.current.channels.find(row => row.name === "Host Migration")?.visits, 2);
assert.equal(analyticsPayload.current.channels.find(row => row.name === "Direct / Unknown")?.visits, 2);
const directFlow = analyticsPayload.current.flowSummary.find(row => row.channel === "Direct / Unknown");
assert.equal(directFlow?.sourceName, "Direct / Unknown", "no-referrer entries must not be displayed as confirmed Direct traffic");
assert.equal(analyticsPayload.current.channels.find(row => row.name === "Internal Navigation")?.visits, 0);
const migrationFlow = analyticsPayload.current.flowSummary.find(row => row.channel === "Host Migration");
assert.equal(migrationFlow?.sourceHost, "orima1995-create.github.io");
assert.equal(migrationFlow?.destinationHost, "vintagealarm.github.io");
assert.equal(migrationFlow?.destinationPath, "/cyma-time-o-vox/");
const sameHostFlow = analyticsPayload.current.flowSummary.find(row => row.channel === "Internal Navigation");
assert.equal(sameHostFlow?.sourceCleanPath, "/cyma-time-o-vox/");
assert.equal(sameHostFlow?.destinationPath, "/pierce-duofon/");
assert.equal(queriedHosts.filter(host => host === "vintagealarm.github.io").length, 3);
assert.equal(queriedHosts.filter(host => host === "orima1995-create.github.io").length, 3);

const shareResponse = await worker.fetch(
  new Request("https://dashboard.test/api/ai-share-link?window=7d&ttl=900", { headers: { Authorization: `Basic ${apiAuth}` } }),
  analyticsEnv,
);
assert.equal(shareResponse.status, 200);
const sharePayload = await shareResponse.json();
const exportResponse = await worker.fetch(new Request(sharePayload.url), analyticsEnv);
assert.equal(exportResponse.status, 200);
const exportPayload = await exportResponse.json();
assert.equal(exportPayload.current.migrationFlows.length, 1);
assert.equal(exportPayload.current.migrationFlows[0].channel, "Host Migration");
assert.equal(exportPayload.current.internalFlows.length, 1);
assert.equal(exportPayload.current.internalFlows[0].channel, "Internal Navigation");
assert.equal(exportPayload.current.externalEntryFlows.some(row => row.channel === "Host Migration"), false);
assert.equal(exportPayload.current.flowRowsComplete, true);
assert.equal(exportPayload.current.sampling.flows, 10, 'AI export must retain per-section sampling metadata');
assert.equal(exportPayload.current.sampling.flowSummary, 1, 'AI export must retain structural-flow sampling metadata');
assert.equal(exportPayload.current.integrity.status, "PASS", 'AI export must retain structural integrity result');
assert.equal(exportPayload.current.completeness.flows, true, 'AI export must retain row coverage metadata');
assert.match(exportPayload.limitations.visits, /not unique people or users/i, 'AI export must state that Visits are not people');
assert.match(exportPayload.limitations.direct, /must not be read as confirmed typed\/bookmarked traffic/i, 'AI export must preserve Direct / Unknown uncertainty');

const password = "ci-test-password";
const auth = Buffer.from(`admin:${password}`).toString("base64");
const response = await worker.fetch(
  new Request("https://dashboard.test/", {
    headers: { Authorization: `Basic ${auth}` },
  }),
  { DASHBOARD_PASSWORD: password },
);

if (!response.ok) {
  throw new Error(`Dashboard HTML request failed: HTTP ${response.status}`);
}

const html = await response.text();
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map((match) => match[1])
  .filter((script) => script.trim());

if (!scripts.length) {
  throw new Error("No inline dashboard script found in generated HTML.");
}

scripts.forEach((script, index) => {
  try {
    new vm.Script(script, { filename: `dashboard-inline-${index + 1}.js` });
  } catch (error) {
    console.error(`Generated dashboard script ${index + 1} is invalid.`);
    throw error;
  }
});

const dashboardScript = scripts.join("\n");
assert.ok(html.includes("SNS → SITE ENTRY"));
assert.ok(html.includes("HOST MIGRATION FLOW"));
assert.ok(html.includes("SITE FLOWから分離"));
assert.ok(html.includes("同一ホスト内の内部遷移"));
assert.ok(html.includes("DATA QUALITY"), "dashboard must expose sampling/row-limit quality warnings");
assert.ok(dashboardScript.includes('x.channel!=="Internal Navigation" && x.channel!=="Host Migration"'), "external acquisition flow must exclude host migration");
assert.ok(html.includes('data-window="all"'));
assert.ok(html.includes('id="customApply"'));
assert.ok(html.includes('id="bucketSelect"'));
assert.ok(html.includes("期間比較"));
assert.ok(html.includes("<th>期間</th><th>データ状態</th>"));
assert.ok(html.includes("集計途中"));
assert.ok(html.includes("サンプル集計"));
assert.ok(html.includes("サンプリングなし"));
assert.ok(html.includes("サンプル間隔 ×"));
assert.ok(html.includes("直接・参照元不明"));
assert.ok(!html.includes(">BUCKET COMPARISON<"));
assert.ok(html.includes(".bucket-compare{grid-column:1/-1}"), "bucket comparison must span the analytics grid");
assert.ok(html.includes("GROUP BY"));
assert.ok(html.includes("比較対象なし"));
// SNS entry rows must render highest-count first without mutating the source payload.
const snsSource = dashboardScript.slice(dashboardScript.indexOf('function channelColor('), dashboardScript.indexOf('const CAMPAIGN_KEY='));
const snsContext = vm.createContext({
  n: value => String(Number(value || 0)),
  esc: value => String(value),
  COLORS: { X: '#111', YouTube: '#f00', Search: '#080', Direct: '#888', AI: '#609', legacyHost: '#555', Other: '#999' }
});
vm.runInContext(snsSource, snsContext);
const snsEntry = vm.runInContext('snsEntryChart', snsContext);
const snsFixture = {
  total: 7,
  complete: true,
  pages: [
    { name: 'Zero', total: 0, values: { X: 0, Instagram: 0, Facebook: 0, 'Other SNS': 0 } },
    { name: 'Top A', total: 3, values: { X: 3, Instagram: 0, Facebook: 0, 'Other SNS': 0 } },
    { name: 'Middle', total: 1, values: { X: 1, Instagram: 0, Facebook: 0, 'Other SNS': 0 } },
    { name: 'Top B', total: 3, values: { X: 0, Instagram: 0, Facebook: 3, 'Other SNS': 0 } }
  ]
};
const snsRendered = snsEntry(snsFixture);
assert.ok(snsRendered.indexOf('Top A') < snsRendered.indexOf('Top B'));
assert.ok(snsRendered.indexOf('Top B') < snsRendered.indexOf('Middle'));
assert.ok(snsRendered.indexOf('Middle') < snsRendered.indexOf('Zero'));
assert.deepEqual(snsFixture.pages.map(row => row.name), ['Zero', 'Top A', 'Middle', 'Top B']);
// Exercise the actual generated chart function without the dashboard's DOM boot.
const chartSource = dashboardScript.slice(dashboardScript.indexOf('const HOST_MIGRATION ='), dashboardScript.indexOf('function entryBars('));
assert.ok(chartSource.includes('function lineChart('));
const chartContext = vm.createContext({
  window: { __vaWindowStart: '2026-09-03T00:00:00Z', __vaWindowEnd: '2026-09-10T14:00:00Z' },
  bucketTime: v => Date.parse(v), bucketLabel: v => v, esc: v => String(v),
  COLORS: { X: '#111', YouTube: '#f00' }
});
vm.runInContext(chartSource, chartContext);
const chart = vm.runInContext('lineChart', chartContext);
const points = [{ bucket: '2026-09-03T00:00:00Z', visits: 1 }, { bucket: '2026-09-10T00:00:00Z', visits: 2 }];
const series = [{ key: 'visits', label: 'Visits', color: '#111' }];
const campaigns = [{ linkAddedAt: '2026-09-09T16:00:00Z', platform: 'YouTube', label: 'VIDEO' }, { linkAddedAt: '2026-09-09T17:00:00Z', platform: 'X', label: 'POST' }];
const marked = chart(points, series, campaigns, true);
assert.ok(!marked.includes('HOST MIGRATION'));
assert.ok(!marked.includes('VIDEO'));
assert.ok(!marked.includes('POST'));
const markerNumbers = [...marked.matchAll(/<text data-event-marker="number"[^>]*>(\d+)<\/text>/g)].map(match => Number(match[1]));
assert.deepEqual(markerNumbers, [1, 2, 3]);
const badgeXs = [...marked.matchAll(/<circle data-event-marker="badge" cx="([^"]+)"/g)].map(match => Number(match[1]));
assert.equal(badgeXs.length, 3);
assert.ok(badgeXs.every((x, index) => !index || x - badgeXs[index - 1] >= 20));
const indexHtml = vm.runInContext('eventIndex', chartContext)(campaigns);
assert.ok(indexHtml.includes('HOST MIGRATION'));
assert.ok(indexHtml.includes('YOUTUBE'));
assert.ok(indexHtml.includes('VIDEO'));
assert.ok(indexHtml.includes('X'));
assert.ok(indexHtml.includes('POST'));
assert.equal(campaigns.length, 2); // Fixed events must never enter saved campaign records.
assert.ok(!chart(points, series, campaigns).includes('HOST MIGRATION')); // Discovery charts are separate.
chartContext.window.__vaWindowStart = '2026-09-11T00:00:00Z';
chartContext.window.__vaWindowEnd = '2026-09-12T00:00:00Z';
assert.ok(!chart(points, series, [], true).includes('HOST MIGRATION'));
assert.ok(chart([], series, [], true).includes('時系列データなし'));
const requiredFragments = [
  "/^\\d{4}-\\d{2}-\\d{2}$/",
  "/\\s+/g",
  "/[\\s_\\-（）()％%]/g",
  "/^\\uFEFF/",
  'ch==="\\n"',
  'ch!=="\\r"',
];

for (const fragment of requiredFragments) {
  if (!dashboardScript.includes(fragment)) {
    throw new Error(`Generated dashboard script lost required escape sequence: ${fragment}`);
  }
}

const contentIndex = html.indexOf('<div id="content"></div>');
const discoveryIndex = html.indexOf('<div id="discovery"></div>');
if (contentIndex < 0 || discoveryIndex < 0 || contentIndex > discoveryIndex) {
  throw new Error("Analytics content must render before discovery tools.");
}

const requiredLayoutFragments = [
  'class="card primary-chart"',
  'class="card summary-chart"',
  'class="card drawer campaign"',
  'class="card drawer raw"',
  'class="discovery-shell"',
  '["Basis Alarm","Pierce Duofon","Cyma Time-O-Vox"]',
  '{name:"Basis Alarm",path:"/basis-alarm/"}',
  'option value="YouTube"',
  '"/api/youtube-preview"',
  'key:"youtube",label:"YouTube"',
  'TOTAL + HOST BREAKDOWN',
  'HOST TRANSITION · VISITS',
  'LEGACY HOST DETAILS',
  'function hostTrendPoints(',
  'function eventIndex(',
  'TOTAL VISITS',
  'YOUTUBE VISITS',
];

for (const fragment of requiredLayoutFragments) {
  if (!html.includes(fragment)) {
    throw new Error(`Generated dashboard HTML lost required layout fragment: ${fragment}`);
  }
}


// Browser-runtime regression: the generated inline script does NOT inherit
// Worker module imports. Reproduce Safari's former ReferenceError by running
// the actual render(data) function with only browser globals and UI helpers.
assert.ok(!dashboardScript.includes('operationalInstagramBreakdown('),
  'browser-inline script must not call the Worker-only operationalInstagramBreakdown import');
const renderBegin=dashboardScript.indexOf('function render(data){');
const renderEnd=dashboardScript.indexOf('const DISCOVERY_KEY=',renderBegin);
assert.ok(renderBegin>=0&&renderEnd>renderBegin,'unable to locate generated browser render()');
const domNodes=new Map();
const uiState={mix:null,sns:null,acquisition:null};
const renderSandbox=vm.createContext({
  window:{}, windowKey:'7d',
  document:{getElementById(id){
    if(!domNodes.has(id))domNodes.set(id,{textContent:'',innerHTML:''});
    return domNodes.get(id);
  }},
  HOST_MIGRATION:{note:'HOST MIGRATION (test)',oldHost:'old.test'},
  COLORS:{pageviews:'#111',visits:'#222',newHost:'#333',legacyHost:'#444',X:'#555',YouTube:'#666',Search:'#777',Direct:'#888'},
  n:v=>String(Number(v||0)),
  esc:v=>String(v??''),
  delta:()=>'<span>delta</span>',
  getCampaigns:()=>[],hostTrendPoints:(current,legacy)=>[...current,...legacy],
  eventIndex:()=>'',bucketComparison:()=>'',lineChart:(trend,series)=>{
    if(series.some(x=>x.key==='instagramOperational'))uiState.acquisition={trend,series};
    return '<svg></svg>';
  },
  trafficMix:channels=>{uiState.mix=channels;return '<div>mix</div>';},
  entryBars:()=>'',snsEntryChart:data=>{uiState.sns=data;return '<div>sns</div>';},
  flowVisual:()=>'',campaignPanel:()=>'',rows:()=>'',bindCampaignUi:()=>{},
  channelColor:()=>"#555"
});
vm.runInContext(dashboardScript.slice(renderBegin,renderEnd),renderSandbox,{filename:'generated-dashboard-render.js'});
for(const range of ['24h','7d','30d','all']){
  const current={
    visits:6,pageviews:6,quality:range==='30d'||range==='all'?'SAMPLED / ESTIMATE':'UNSAMPLED',
    sampleInterval:range==='30d'||range==='all'?10:1,
    pages:[{name:'Sound',path:'/en/how-they-ring/',mapped:true,visits:3,pageviews:3}],
    channels:[
      {name:'Instagram',visits:1,pageviews:1},
      {name:'Facebook',visits:2,pageviews:2},
      {name:'Direct / Unknown',visits:3,pageviews:3}
    ],
    flowSummary:[
      {channel:"Direct / Unknown",destinationPath:"/en/how-they-ring/",destinationName:"Sound",visits:1},
      {channel:"Direct / Unknown",destinationPath:"/en/how-they-ring/",destinationName:"Sound",visits:1},
      {channel:"Direct / Unknown",destinationPath:"/x/",destinationName:"X profile path",visits:1},
      {channel:"X",destinationPath:"/x/",destinationName:"X profile path",visits:2},
      {channel:"Internal Navigation",destinationPath:"/internal-only/",visits:8}
    ],
    flows:[],referrers:[],countries:[],devices:[],
    sampling:{total:1,channels:1,flowSummary:1},completeness:{channels:true,flowSummary:true},
    integrity:{status:'PASS'},
    snsEntries:{total:3,complete:true,pages:[{
      name:'Sound',path:'/en/how-they-ring/',total:3,
      values:{X:0,Instagram:1,Facebook:2,'Other SNS':0}
    }]}
  };
  renderSandbox.__payload={
    host:'vintagealarm.github.io',windowLabel:range,generatedAt:'2026-11-11T11:33:00Z',
    current,previous:current,legacy:{host:'old.test',current:{...current,pages:[],channels:[]},previous:current},
    combined:{current,previous:current,trend:[{
      bucket:'2026-11-11T11:00:00Z',visits:6,pageviews:6,instagram:1,facebook:2
    }]},
    compareMode:range==='all'?'none':'previous-period'
  };
  assert.doesNotThrow(()=>vm.runInContext('render(__payload)',renderSandbox),
    'actual generated browser render() must work for '+range+' without imported module globals');
  const htmlOut=domNodes.get('content').innerHTML;
  assert.ok(htmlOut.includes('TOTAL + HOST BREAKDOWN')&&htmlOut.includes('TRAFFIC MIX'),
    range+' must display dashboard KPI and traffic panels');
  const box=htmlOut.split('id="attribution-audit"')[1]?.split('</section>')[0];
  assert.ok(box&&box.includes('参照元不明の入口')&&box.includes('50.0%'),range+' must report the verified unknown share');
  assert.ok(box.includes('Sound')&&box.includes('/x/')&&box.includes('一致'),range+' must show destination rows and audited channel equality');
  assert.ok(!box.includes('/internal-only/'),range+' must not misclassify internal navigation as unknown');
  assert.ok(uiState.acquisition.series.some(x=>x.key==='direct'&&x.label==='Direct / Unknown'));
  assert.ok(htmlOut.includes('3 visits (IG raw 1 + FB raw 2)'),
    range+' must display user-confirmed Instagram operational total');
  assert.equal(uiState.mix.find(x=>x.name==='Instagram')?.visits,3,
    range+' traffic mix must combine Instagram and Facebook');
  assert.ok(!uiState.mix.some(x=>x.name==='Facebook'),
    range+' traffic mix must not double-count Facebook');
  assert.equal(uiState.acquisition.trend[0].instagramOperational,3,
    range+' acquisition trend must combine IG and FB');
  assert.equal(uiState.sns.pages[0].values.Instagram,3,
    range+' SNS landing visual must combine IG and FB');
}

console.log(`Generated dashboard JavaScript OK (${scripts.length} inline script(s)).`);

await import("./check-upstream-period.mjs");

// Fold only positively verified empty routes in the actual generated render.
const rowsStart=dashboardScript.indexOf('function rows(');
const rowsEnd=dashboardScript.indexOf('const COLORS=',rowsStart);
assert.ok(rowsStart>=0 && rowsEnd>rowsStart, 'generated channel row renderer exists');
vm.runInContext(dashboardScript.slice(rowsStart,rowsEnd),renderSandbox,{filename:'generated-channel-rows.js'});
const routePayload=structuredClone(renderSandbox.__payload);
const cleanRouteCurrent={...routePayload.combined.current,
  visits:1,pageviews:2,quality:"UNSAMPLED",sampleInterval:1,
  completeness:{channels:true,flowSummary:true},
  sampling:{total:1,channels:1,flowSummary:1},integrity:{status:"PASS"},
  channels:[{name:"X",visits:1,pageviews:1},
    {name:"Internal Navigation",visits:0,pageviews:1},{name:"YouTube",visits:0,pageviews:0}],
  flowSummary:[{channel:"X",visits:1,pageviews:1,sourcePath:"",destinationPath:"/x/"},
    {channel:"Internal Navigation",visits:0,pageviews:1,sourcePath:"/x/",destinationPath:"/history/"}],
};
function renderedRoutes(current,availability={rangeClipped:false}){
  renderSandbox.__payload={...routePayload,availability,current,combined:{...routePayload.combined,current}};
  vm.runInContext('render(__payload)',renderSandbox);
  return domNodes.get('content').innerHTML;
}
const exactRoutes=renderedRoutes(cleanRouteCurrent);
assert.match(exactRoutes,/<details class="zero-routes" data-zero-channels>/,'measured empty channels fold');
const mainRoutes=exactRoutes.split('data-active-channels>')[1].split('</div><details')[0];
assert.match(mainRoutes,/Internal Navigation/,'PV-only route remains visible');
assert.doesNotMatch(mainRoutes,/YouTube/,'the measured empty route is inside the fold only');
for(const [each,availability] of [
  [{...cleanRouteCurrent,quality:"SAMPLED / ESTIMATE",sampleInterval:10}, {rangeClipped:false}],
  [cleanRouteCurrent, null],
  [cleanRouteCurrent, {rangeClipped:true}],
  [{...cleanRouteCurrent,completeness:{channels:false,flowSummary:false}}, {rangeClipped:false}],
]){
  const html=renderedRoutes(each,availability);
  assert.doesNotMatch(html,/<details class="zero-routes" data-zero-channels>/,'unverified completeness may not fold');
  assert.match(html,/data-channel-zero-unverified/);
}

// Exercise the SNS card after production URL mapping and IG+FB merging.
// The channel test above stubs this renderer and cannot catch missing folds.
const { patchPeriod } = await import('./profile-worker.js');
vm.runInContext(snsSource,renderSandbox,{filename:'generated-sns-rows.js'});
const snsVisits=(destinationPath,channel,visits)=>({destinationPath,channel,visits,pageviews:visits});
const snsPeriod=patchPeriod({
  ...cleanRouteCurrent,visits:10,pageviews:10,
  sampling:{...cleanRouteCurrent.sampling,entries:1},
  completeness:{...cleanRouteCurrent.completeness,entries:true},
  channels:[['X',6],['Facebook',3],['Instagram',1]].map(([name,visits])=>({name,visits,pageviews:visits})),
  flowSummary:[snsVisits('/x/','X',6),snsVisits('/how-they-ring/','Facebook',3),snsVisits('/how-they-ring/','Instagram',1)],
  snsEntries:{total:10,complete:true,pages:[{path:'other',name:'Other pages',total:10,
    values:{X:6,Instagram:1,Facebook:3,'Other SNS':0}}]},
});
function snsCard(period,availability){
  return renderedRoutes(period,availability).split('SNS → SITE ENTRY</div>')[1].split('</section>')[0];
}
const snsSnapshot=structuredClone(snsPeriod);
const mappedSns=snsCard(snsPeriod);
const [expandedSns,foldedSns]=mappedSns.split('<details');
assert.equal((mappedSns.match(/<details/g)||[]).length,1);
assert.match(foldedSns,/^ class="zero-routes" data-zero-sns><summary>/,'closed on first render');
assert.equal((expandedSns.match(/class="sns-row"/g)||[]).length,2);
assert.match(expandedSns,/X Profile.*6件.*How They Ring.*4件.*Instagram 4/s);
assert.doesNotMatch(expandedSns,/SOURCES|OWNER'S NOTES|<strong>TOP<|Facebook/);
assert.match(foldedSns,/<strong>TOP<.*OWNER'S NOTES.*SOURCES/s);
assert.match(foldedSns,/Cyma OWNER'S NOTE/);
assert.equal((foldedSns.match(/class="sns-row"/g)||[]).length,snsPeriod.snsEntries.pages.length-2);
assert.deepEqual(snsPeriod,snsSnapshot);
const mergedIg={...snsPeriod,channels:snsPeriod.channels.map(x=>x.name==='Facebook'?{...x,name:'Instagram'}:x)};
assert.match(snsCard(mergedIg),/data-zero-sns/,'IG and FB share one reporting channel');
const onlyZero=snsPeriod.snsEntries.pages.find(row=>row.name==='TOP');
const noHits={...snsPeriod,visits:0,pageviews:0,channels:[],flowSummary:[],snsEntries:{pages:[onlyZero],total:0,complete:true}};
assert.match(snsCard(noHits),/判別できたSNS入口 0件.*data-zero-sns/s);
assert.doesNotMatch(snsCard({...snsPeriod,snsEntries:{...snsPeriod.snsEntries,
  pages:snsPeriod.snsEntries.pages.filter(p=>p.total>0)}}),/<details/);
for(const bad of [null,{pages:[],total:0}, {pages:null,total:0}]){
  assert.match(snsCard({...snsPeriod,snsEntries:bad}),/取得できません/);
}
for(const [overrides,availability] of [
  // The same grand total can conceal opposite errors between SNS channels.
  [{channels:snsPeriod.channels.map(x=>x.name==='X'?{...x,name:'Other SNS'}:x)}],
  [{flowSummary:snsPeriod.flowSummary.map(x=>x.channel==='Facebook'?{...x,channel:'X'}:x)}],
  [{snsEntries:{...snsPeriod.snsEntries,pages:snsPeriod.snsEntries.pages.map(x=>
    x.name==='X Profile'?{...x,values:{...x.values,X:5,'Other SNS':1}}:x)}}],
  [{channels:[{name:'Direct / Unknown',visits:10,pageviews:10}]}],
  [{flowSummary:[snsVisits('/x/','Direct / Unknown',10)]}],
  [{quality:'SAMPLED / ESTIMATE',sampleInterval:10}],
  [{sampling:{...snsPeriod.sampling,entries:2}}],
  [{sampling:{...snsPeriod.sampling,flowSummary:2}}],
  [{completeness:{...snsPeriod.completeness,entries:false}}],
  [{completeness:{...snsPeriod.completeness,flowSummary:false}}],
  [{snsEntries:{...snsPeriod.snsEntries,complete:false}}],
  [{snsEntries:{...snsPeriod.snsEntries,total:42}}],
  [{},{rangeClipped:true}],
]){
  const card=snsCard({...snsPeriod,...overrides},availability);
  assert.match(card.split('<details')[0],/X Profile.*How They Ring/s);
  assert.match(card,/<details class="zero-routes" data-unverified-sns><summary>/);
  assert.doesNotMatch(card.split('<details')[1],/>0件|data-zero-sns/);
}
for(const bad of [null,'0',-1,NaN]){
  const invalid={...onlyZero,values:{...onlyZero.values,Instagram:bad}};
  const partial=snsCard({...noHits,snsEntries:{...noHits.snsEntries,pages:[invalid]}});
  assert.match(partial,/未確認/);
  assert.doesNotMatch(partial,/data-zero-sns|>0件|判別できたSNS入口 0件/);
}
