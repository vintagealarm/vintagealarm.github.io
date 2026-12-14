// Keep the same calculation in the dashboard and both share formats.
export function discoveryAveragePosition(snapshot) {
  const dates = snapshot?.files?.filter(file => file.dimension === 'date');
  if (dates?.length !== 1 || !dates[0].rows.length) return null;
  const file = dates[0];
  const headers = file.headers.map(value => String(value || '').trim().toLowerCase().replace(/[\s_\-（）()％%]/g, ''));
  if (!headers.some(h => ['impressions', 'impression', '表示回数', 'インプレッション数', 'インプレッション'].includes(h)) ||
      !headers.some(h => ['position', 'avgposition', 'averageposition', '掲載順位', '平均掲載順位'].includes(h))) return null;
  if (file.rows.some(row => !Number.isFinite(row.impressions) || row.impressions < 0)) return null;
  const observed = file.rows.filter(row => row.impressions > 0);
  if (!observed.length || observed.some(row => !Number.isFinite(row.position) || row.position < 1)) return null;
  const weight = observed.reduce((sum, row) => sum + row.impressions, 0);
  const average = observed.reduce((sum, row) => sum + row.position * row.impressions, 0) / weight;
  return Number.isFinite(average) ? average : null;
}

// This function and its calculation helper are embedded in the dashboard.
export function buildDiscoveryShare(storage, compact = false) {
  const result = {
    schemaVersion: 'vintage-alarm-discovery-share-v1',
    source: 'browser-local-import',
    verification: 'user-imported; not verified by the analytics server',
    automaticRetrieval: false,
    periodPolicy: 'Import periods are independent of the selected analytics window.',
    geoPolicy: 'Imported GEO metrics are not proof of AI citations or answer accuracy.',
  };
  let snapshots;
  try {
    snapshots = JSON.parse(storage.getItem('vaDiscoverySnapshotsV1') || '[]');
    if (!Array.isArray(snapshots)) throw new Error('Invalid snapshot list');
    for (const item of snapshots) {
      if (!item || !['seo', 'geo'].includes(item.kind) || !Array.isArray(item.files) ||
          !Number.isFinite(Date.parse(item.importedAt)) ||
          item.files.some(file => !file || !Array.isArray(file.rows) || !Array.isArray(file.headers) ||
            file.rows.some(row => !row || typeof row !== 'object'))) {
        throw new Error('Invalid snapshot');
      }
    }
  } catch {
    result.seo = result.geo = { status: 'UNREADABLE', latest: null };
  }
  if (snapshots && Array.isArray(snapshots) && !result.seo) {
    for (const kind of ['seo', 'geo']) {
      const items = snapshots.filter(item => item.kind === kind)
        .sort((a, b) => b.importedAt.localeCompare(a.importedAt));
      const records = items.map(item => {
        const dates = item.files.filter(file => file.dimension === 'date')
          .flatMap(file => file.rows.map(row => row.key))
          .filter(key => /^\d{4}-\d{2}-\d{2}$/.test(key)).sort();
        // Preserve the imported summary without treating importer-filled zeros
        // as evidence that an absent CSV column measured zero.
        const source = item.files.find(file => file.dimension === 'date') || item.files.find(file => file.rows.length);
        const headers = source?.headers.join(' ') || '';
        const patterns = { clicks: /click|クリック/i, impressions: /impression|表示回数/i,
          ctr: /ctr|クリック率/i };
        const summary = {};
        for (const [metric, pattern] of Object.entries(patterns)) {
          const value = item.summary?.[metric];
          summary[metric] = (kind === 'seo' || metric === 'impressions') && pattern.test(headers) && typeof value === 'number' && Number.isFinite(value) ? value : null;
        }
        summary.position = kind === 'seo' ? discoveryAveragePosition(item) : null;
        return {
          importedAt: item.importedAt,
          dataPeriod: dates.length ? { start: dates[0], end: dates.at(-1), basis: 'observed CSV date rows' } : null,
          summary, estimated: item.summary?.estimated ?? null,
          ...(compact ? {} : { files: item.files }),
        };
      });
      result[kind] = { status: records.length ? 'IMPORTED' : 'NOT_IMPORTED', latest: records[0] || null,
        ...(compact ? { scope: 'latest summary only; full rows in AI COPY' } : { snapshots: records }) };
    }
  }
  try {
    const state = JSON.parse(storage.getItem('vaIndexStatusV1') || '{}');
    if (!state || Array.isArray(state) || typeof state !== 'object') throw new Error('Invalid index state');
    const rows = Object.entries(state).map(([path, value]) => {
      if (!value || !['unknown', 'indexed', 'not_indexed'].includes(value.status)) throw new Error('Invalid index row');
      return { path, status: value.status, checkedAt: value.checkedAt || null };
    });
    result.index = { status: rows.length ? 'MANUAL_RECORDS' : 'NOT_CHECKED',
      ...(compact ? { recordedPages: rows.length } : { rows }) };
  } catch {
    result.index = { status: 'UNREADABLE' };
  }
  return result;
}
