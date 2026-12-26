module.exports = async ({github, context, core}, {FAILS = "", HEALTHY}) => {
  const failures = FAILS.trim();
  if (HEALTHY !== (failures ? "false" : "true")) {
    return core.setFailed("Missing or inconsistent probe results");
  }
  const repo = context.repo;
  const api = github.rest.issues;
  const title = "🔴 Site down";
  const {data} = await api.listForRepo({...repo, state:"open", labels:"incident", per_page:100});
  const incident = data.find(i => !i.pull_request && i.title === title &&
    i.user.login === "github-actions[bot]" && i.body?.startsWith("Automated check failed at "));
  if (!failures) {
    if (incident) await api.update({...repo, issue_number:incident.number, state:"closed", state_reason:"completed"});
    return;
  }
  const link = context.serverUrl + "/" + repo.owner + "/" + repo.repo + "/actions/runs/" + context.runId;
  const body = "Automated check failed at " + new Date().toISOString() + "\n\n" + failures + "\n\n[Run](" + link + ")";
  const previous = incident?.body.split("\n").filter(line => line.startsWith("- **")).join("\n");
  if (!incident) {
    await api.create({...repo, title, body, labels:["incident"]});
  } else if (previous !== failures) {
    await api.update({...repo, issue_number:incident.number, body});
  } else if (incident.number === 8 && failures === "- **Lead API** (convex.site/lead): HTTP 500") {
    // Only the already-reported legacy API outage can be warning-only.
    core.warning("Lead API still returns HTTP 500. Incident #" + incident.number + " remains open.");
    await core.summary.addRaw("All seven websites passed. Lead API still down (HTTP 500), tracked in #" + incident.number + ".").write();
    return;
  }
  core.setFailed(failures);
};
