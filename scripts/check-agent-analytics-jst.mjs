// Synthetic, local-only regression: exercise the actual scheduled CLI without credentials or network.
// Run directly: node scripts/check-agent-analytics-jst.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scenario = process.env.VA_SYNTHETIC_JST;
if (!scenario) {
  for (const scenario of ["normal", "missing", "empty", "fallback", "dense", "sampled", "unavailable", "one-host", "missing-metric"]) {
    const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
      encoding: "utf8",
      env: { VA_SYNTHETIC_JST: scenario, CLOUDFLARE_API_TOKEN: "fixture-only", CLOUDFLARE_ACCOUNT_ID: "fixture-only" },
    });
    assert.equal(child.status, 0, scenario + ": " + child.stderr);
  }
  console.log("Agent collector JST boundaries, no invented zeros, safe output: OK");
} else {
  const RealDate = Date;
  const clock = Date.parse("2031-02-08T19:45:52.000Z");
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [clock])); }
    static now() { return clock; }
  };
  const data = scenario === "empty" ? [] : scenario === "dense"
    ? Array.from({ length: 96 }, (_, i) => [new Date(clock - 1000 - i * 3600000).toISOString(), 1, 1])
    : [
      ["2031-02-01T21:12:00Z", 0, 9], ["2031-02-01T21:07:00Z", 0, 7, true],
      ["2031-02-02T15:06:00Z", 3, 5], ["2031-02-05T07:35:00Z", 8, 17],
      ["2031-02-08T19:30:00Z", 5, 19],
    ];
  const aliases = ["total","pages","channels","referers","flowSummary","flows","entries","countries","devices"];
  const answer = a => Response.json({ data: { viewer: { accounts: [a] } } });
  const hidden = "not-public.example.test";
  let fallbackUsed = false;
  globalThis.fetch = async (_target, options) => {
    const { query, variables } = JSON.parse(options.body);
    const conditions = variables.filter.AND;
    const host = conditions.find(c => c.requestHost)?.requestHost;
    const { datetime_geq: lo, datetime_lt: hi } = conditions.find(c => c.datetime_geq);
    const is7d = +new Date(hi) === clock && Date.parse(hi) - Date.parse(lo) === 7 * 86400000;
    const events = data.filter(([ts,,,old]) => !!old === host.startsWith("orima") && Date.parse(ts) >= Date.parse(lo) && Date.parse(ts) < Date.parse(hi));
    const sampleInterval = scenario === "sampled" ? 10 : 1;
    const row = (v, p, dims) => ({ count: p, sum: { visits: v }, avg: {sampleInterval}, dimensions: dims });
    if (!query.includes("VintageAlarmTrend")) {
      const summary = row(events.reduce((s,e)=>s+e[1],0), events.reduce((s,e)=>s+e[2],0),
        { requestPath:"/"+hidden+"/", refererHost:hidden, refererPath:"/private", countryName:hidden, deviceType:hidden });
      return answer(Object.fromEntries(aliases.map(k => [k, events.length ? [summary] : []])));
    }
    const field = query.match(/bucket: (\w+)/)[1];
    if (is7d && scenario === "unavailable") return Response.json({ errors:[{message:hidden}] });
    if (is7d && scenario === "fallback" && field === "datetimeHour") {
      fallbackUsed = true;
      return Response.json({ errors:[{ message:"fixture-only hourly field unavailable" }] });
    }
    const points = events.map(([ts,v,p]) => row(v,p,{bucket:field === "date" ? ts.slice(0,10) : ts.slice(0,13)+":00:00Z"}));
    if (is7d && scenario === "missing" && host.startsWith("orima")) {
      return answer({acquisition:points,navigation:[]});
    }
    if (is7d && scenario === "one-host" && host.startsWith("orima")) return answer({totals:[],acquisition:[],navigation:[]});
    if (is7d && scenario === "missing-metric" && points.length) delete points[0].count;
    return answer({ totals:points, acquisition:[], navigation:[] });
  };
  const logs = [];
  console.log = s => logs.push(s);
  await import("./agent-analytics-report.mjs");
  assert.equal(logs.length, 3);
  assert(!logs.join("").includes(hidden) && !logs.join("").includes("fixture-only"));
  const {windows} = JSON.parse(logs[1]);
  const week = windows["7d"];
  if (["missing", "empty", "missing-metric", "one-host", "unavailable"].includes(scenario)) {
    assert.deepEqual(week.trend, [], "missing rows are not measured zeros");
    assert.equal(week.pageviews, scenario === "empty" ? 0 : 57);
  } else if (scenario === "dense") {
    assert.equal(week.trend.reduce((s,r)=>s+r.pageviews,0),96,"regroup before 31-row public cap");
  } else {
    assert.equal(week.pageviews, 57);
    assert.equal(week.trend.reduce((s,r)=>s+r.pageviews,0),57,"preserve early UTC rows for both hosts");
    assert.deepEqual(week.trend.map(r=>[r.bucket,r.visits,r.pageviews]),[
      ["2/2",0,16],["2/3",3,5],["2/5",8,17],["2/9",5,19],
    ]);
    assert(week.trend[0].status.includes("PARTIAL") && week.trend.at(-1).status.includes("PARTIAL"));
    assert(!week.trend.some(r=>r.bucket.includes(":")),"hour rows must not appear in the 7d public result");
    assert.equal(week.trend[0].sampleInterval,scenario === "sampled" ? 10 : 1);
    if (scenario === "fallback") assert(fallbackUsed);
    assert.equal(windows["24h"].pageviews,19);
    assert.equal(windows["30d"].pageviews,57);
    assert.equal(windows.all.pageviews,57);
  }
  assert.equal(week.longRangeArchive, "NOT_ACCESSIBLE_IN_GITHUB_ACTIONS");
}
