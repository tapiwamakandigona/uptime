const assert = require("node:assert/strict");
const report = require("./incident.cjs");
const lead = "- **Lead API** (convex.site/lead): HTTP 500";
const site = "- **VoltZW** (https://zesa.tapiwa.me): HTTP 503";
async function simulate(FAILS, number=8, HEALTHY=FAILS?"false":"true") {
  const events = [];
  const push = value => events.push(value);
  const issue = {number, title:"🔴 Site down", user:{login:"github-actions[bot]"},
    body:"Automated check failed at yesterday\n\n"+lead+"\n\n[Run](url)"};
  const issues = {
    listForRepo:async()=>({data:number?[issue]:[]}),
    create:async()=>push("create"),
    update:async i=>push(i.state||"update")
  };
  const core = {warning:()=>push("warn"),setFailed:()=>push("fail"),
    summary:{addRaw:()=>({write:async()=>push("summary")})}};
  await report({github:{rest:{issues}},context:{repo:{}},core},{FAILS,HEALTHY});
  return events;
}
(async()=>{
  assert.deepEqual(await simulate(lead),["warn","summary"]);
  assert.deepEqual(await simulate(lead,0),["create","fail"]);
  assert.deepEqual(await simulate(lead,9),["fail"]);
  assert.deepEqual(await simulate(site+"\n"+lead),["update","fail"]);
  assert.deepEqual(await simulate(lead.replace("500","503")),["update","fail"]);
  assert.deepEqual(await simulate(""),["closed"]);
  assert.deepEqual(await simulate("",0),[]);
  assert.deepEqual(await simulate("",8,"false"),["fail"]);
  console.log("8 incident scenarios passed");
})();
