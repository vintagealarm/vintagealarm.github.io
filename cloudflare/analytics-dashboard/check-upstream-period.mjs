import assert from "node:assert/strict";
import worker from "./worker.js";

const password = "fixture-only";
const headers = {Authorization:"Basic "+Buffer.from("admin:"+password).toString("base64")};
const request = range => new Request("https://dashboard.test/api/analytics?range="+range,{headers});
const clean = () => Object.fromEntries([
  "total","pages","channels","referers","flowSummary","flows","entries","countries","devices",
].map(key=>[key,[]]));

function fixture(periodResponse){
  return {
    DASHBOARD_PASSWORD:password,CF_API_TOKEN:"fixture",CF_ACCOUNT_ID:"fixture",
    ANALYTICS_FETCH: async (_url,options)=>{
      const body = JSON.parse(options.body);
      const conditions = body.variables.filter.AND;
      const host = conditions.find(item=>item.requestHost)?.requestHost;
      const date = conditions.find(item=>item.datetime_geq)?.datetime_geq;
      const accounts = body.query.includes("VintageAlarmTrend")
        ? [{totals:[],acquisition:[],navigation:[]}]
        : periodResponse(host,date);
      return Response.json({data:{viewer:{accounts}}});
    },
  };
}

const zero = await worker.fetch(request("7d"),fixture(()=>[clean()]));
assert.equal(zero.status,200,"valid empty arrays still represent a usable zero period");
const {combined:{current}} = await zero.json();
assert.equal(current.visits,0);
assert.equal(current.pageviews,0);
assert.equal(current.completeness.channels,true);
assert.equal(current.completeness.flowSummary,true);
assert.equal(current.sampleInterval,1);
assert.equal(current.quality,"UNSAMPLED");

async function assertUnavailable(source,message,range="7d"){
  const response = await worker.fetch(request(range),fixture(source));
  assert.equal(response.status,500,message);
  const payload = await response.json();
  assert.match(payload.error,/upstream period data unavailable/i);
  assert.equal(payload.combined,undefined,"no fabricated zero/partial report");
}

await assertUnavailable(()=>[],"upstream account absence is not measured zero");
await assertUnavailable(()=>[{...clean(),channels:null}],"malformed alias is not unobserved traffic");
const slices = new Set();
await assertUnavailable((host,date)=>{
  slices.add(host+date);
  return slices.size>1?[]:[clean()];
},"valid mixed with missing slices is not a complete observation","30d");
assert.ok(slices.size>=2,"mixed test must query more than one slice");
console.log("Analytics upstream: usable empty arrays, missing account/alias, mixed slices PASS");
