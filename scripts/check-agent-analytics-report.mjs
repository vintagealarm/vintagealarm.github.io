import { strict as assert } from "node:assert";
import { operationalInstagramBreakdown } from "../cloudflare/analytics-dashboard/agent-analytics-report.js";
import { buildAgentAnalyticsReport } from "./agent-analytics-public-report.mjs";
import { aiExportPeriod } from "../cloudflare/analytics-dashboard/worker.js";
import { buildAiFallbackFragment } from "../cloudflare/analytics-dashboard/entry-worker.js";

const current = {
  visits: 5, pageviews: 5, quality: "UNSAMPLED", sampleInterval: 1,
  integrity: { status: "PASS" },
  completeness: { pages: true },
  channels: [
    { name: "Instagram", visits: 0 },
    { name: "Facebook", visits: 2 },
    { name: "Direct / Unknown", visits: 3 },
  ],
  pages: [
    { path: "/en/how-they-ring/", visits: 2, pageviews: 2 },
    { path: "/en/history/", visits: 1, pageviews: 1 },
  ],
};
const op=operationalInstagramBreakdown(current);
assert.deepEqual([op.instagramRaw,op.facebookRaw,op.instagramOperational],[0,2,2],
  "FB must be counted under Instagram operation without rewriting the raw referrer");
const mixed=operationalInstagramBreakdown({ channels: [
  { name: "Instagram", visits: 4 }, { name: "Facebook", visits: 3 },
] });
assert.equal(mixed.instagramOperational, 7, "Instagram operational should not double-count raw visits");
assert.equal(aiExportPeriod(current).operationalInstagram.instagramOperational,2,
  "signed AI export should retain the user-designated FB→Instagram attribution");

const payload = {
  generatedAt: "2026-11-10T03:00:00Z", windowStart: "2026-11-09T03:00:00Z",
  windowEnd: "2026-11-10T03:00:00Z", compareMode: "previous-period",
  combined: { current, previous: { visits: 3, pageviews: 3 },
    trend: [{ label: "11/9", visits: 5, pageviews: 5, status: "UNSAMPLED", sampleInterval: 1 }] },
};
const report=buildAgentAnalyticsReport(payload,"24h");
assert.equal(report.visits,5);
assert.equal(report.channels.instagramOperational,2);
assert.equal(report.channels.instagramRaw,0);
assert.equal(report.channels.facebookRaw,2);
assert.equal(report.channels.directUnknown,3);
assert.equal(report.previousVisits,3);
assert.equal(report.quality,"UNSAMPLED");
assert(!JSON.stringify(report).includes("cf_api"), "no API credentials in public report");
assert(!("countries" in report) && !("devices" in report) && !("arrivalProbe" in report),
  "country, devices and arrival probes must never be public report fields");
assert.deepEqual(report.topPages.map(x=>x.path),["/en/how-they-ring/","/en/history/"]);
assert.equal(report.longRangeArchive,"NOT_ACCESSIBLE_IN_GITHUB_ACTIONS");
assert.throws(()=>buildAgentAnalyticsReport({error:"bad"},"7d"), /Missing analytics payload/);

const withChannels = (override) => buildAgentAnalyticsReport({
  ...payload, combined: { ...payload.combined, current: { ...current, ...override } },
}, "30d");
const distinct = withChannels({
  visits: 10,
  completeness: { pages: true, channels: true },
  channels: [
    { name: "Instagram", visits: 1 }, { name: "Facebook", visits: 2 },
    { name: "Direct / Unknown", visits: 2 }, { name: "Organic Search", visits: 1 },
    { name: "Host Migration", visits: 3 }, { name: "Internal Navigation", visits: 1 },
  ],
});
assert.equal(distinct.channels.hostMigration, 3, "publish the existing aggregate Host Migration category");
assert.equal(distinct.channels.internalNavigation, 1, "publish the existing aggregate Internal Navigation category");
assert.deepEqual(distinct.channelReconciliation, {
  includedVisits: 10, totalMinusIncludedVisits: 0, status: "MATCH",
}, "Instagram raw and Facebook raw must not be counted a second time");
assert.equal(report.channelReconciliation.status, "UNKNOWN_COVERAGE", "a matched subtotal is not proof of complete output");
assert.equal(withChannels({
  completeness: { channels: false, referrers: true }, visits: 9,
}).channelReconciliation.status, "PARTIAL", "explicit channel incompleteness takes precedence");
const unmatched = withChannels({
  visits: 7, completeness: { referrers: true }, channels: [
    ...current.channels, { name: "Future unlisted category must not leak", visits: 2 },
  ],
});
assert.deepEqual(unmatched.channelReconciliation, {
  includedVisits: 5, totalMinusIncludedVisits: 2, status: "MISMATCH",
}, "a difference must not be assigned to known channels without source evidence");
assert(!JSON.stringify(unmatched).includes("Future unlisted category must not leak"), "do not expose unknown raw labels");
assert.deepEqual(withChannels({
  visits: 4, quality: "SAMPLED / ESTIMATE", sampleInterval: 10, completeness: { channels: true },
}).channelReconciliation, {
  includedVisits: 5, totalMinusIncludedVisits: -1, status: "SAMPLED_MISMATCH",
}, "signed sampled differences cannot be called confirmed attribution");
assert.equal(withChannels({
  visits: 4, sampleInterval: 1, sampling: { channels: 10 }, completeness: { channels: true },
}).channelReconciliation.status, "SAMPLED_MISMATCH", "channel-specific sampling also caps confidence");

const va2=buildAiFallbackFragment({
  generatedAt: payload.generatedAt, windowKey: "24h", rangeKey: "24h", bucketKey: "1h",
  current, previous: payload.combined.previous,
  combined: { ...payload.combined, current: aiExportPeriod(current) },
});
assert(va2.includes(";instagramOperational=2;"),"portable VA2 must show Instagram operational including Facebook");
assert(va2.includes(";instagram=0;facebook=2;"), "portable VA2 must keep raw Facebook and Instagram fields");
console.log("Agent analytics public-scope, channel reconciliation and FB→Instagram reporting regressions: OK");
