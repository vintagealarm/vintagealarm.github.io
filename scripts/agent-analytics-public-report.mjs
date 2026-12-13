// GitHub Actions-only, additive checking of the public aggregate report.
// Do not change source queries or the protected Worker's reporting paths.
import { buildAgentAnalyticsReport as buildSafeReport } from "../cloudflare/analytics-dashboard/agent-analytics-report.js";

const numberOf = (value) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;

export function buildAgentAnalyticsReport(payload, rangeKey) {
  const report = buildSafeReport(payload, rangeKey);
  const current = payload.combined.current;
  const getChannel = (name) => (current.channels || [])
    .filter((row) => row?.name === name)
    .reduce((sum, row) => sum + numberOf(row?.visits), 0);
  const hostMigration = getChannel("Host Migration");
  const internalNavigation = getChannel("Internal Navigation");
  const channels = { ...report.channels, hostMigration, internalNavigation };

  // Raw social counters are a second view of Instagram operational, not new visits.
  const { instagramRaw, facebookRaw, ...disjointChannels } = channels;
  const includedVisits = Object.values(disjointChannels).reduce((sum, count) => sum + count, 0);
  const totalMinusIncludedVisits = report.visits - includedVisits;
  const channelCoverage = current.completeness?.channels ?? current.completeness?.referrers;
  const maxRelevantInterval = Math.max(
    numberOf(current.sampleInterval), numberOf(current.sampling?.total),
    numberOf(current.sampling?.channels ?? current.sampling?.referrers),
  );
  const status = channelCoverage === false ? "PARTIAL"
    : channelCoverage !== true ? "UNKNOWN_COVERAGE"
    : totalMinusIncludedVisits === 0 ? "MATCH"
    : maxRelevantInterval > 1 ? "SAMPLED_MISMATCH" : "MISMATCH";

  return {
    ...report,
    channels,
    channelReconciliation: { includedVisits, totalMinusIncludedVisits, status },
  };
}
