// Only for the GitHub report. Date-only Cloudflare groups lose the UTC offset;
// use the Worker's timestamped hours, then aggregate BEFORE the public row cap.
import { aggregateTrendBuckets } from "../cloudflare/analytics-dashboard/worker.js";

export function jstSevenDayTrend(payload) {
  const start = Date.parse(payload?.windowStart);
  const end = Date.parse(payload?.windowEnd);
  if (!(start < end) || payload?.bucketKey !== "1h") return [];
  const hours = [];
  for (const host of [payload, payload.legacy]) {
    if (host?.trendWarning || !Array.isArray(host?.trend) ||
        !["datetimeHour", "datetimeFifteenMinutes"].includes(host.trendSourceBucket)) return [];
    const seen = new Set();
    let visits = 0, pageviews = 0;
    for (const hour of host.trend) {
      const time = Date.parse(hour?.bucket);
      // Missing totals can surface as zero-valued acquisition-only rows.
      // Never materialize missing hours/days as measured zeros.
      if (!Number.isFinite(time) || time % 3600000 || time + 3600000 <= start || time >= end ||
          seen.has(time) || !Number.isSafeInteger(hour.visits) || hour.visits < 0 ||
          !Number.isSafeInteger(hour.pageviews) || hour.pageviews <= 0 ||
          !Number.isFinite(hour.sampleInterval) || hour.sampleInterval < 1) return [];
      seen.add(time);
      visits += hour.visits;
      pageviews += hour.pageviews;
      hours.push(hour);
    }
    // Suppress an incomplete series instead of presenting one host as both.
    // Period totals and their independent quality / sample flags are untouched.
    if (host.current?.visits !== visits || host.current?.pageviews !== pageviews) return [];
  }
  return aggregateTrendBuckets(hours, "1d", start, end, end);
}
