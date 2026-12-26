# Uptime

GitHub Actions requests a check every 15 minutes. Actual scheduling can be delayed.
Run `bash check.sh` locally. Run `node incident.test.cjs` to test incident handling.

The checks require HTTP 200 and a content marker on VoltZW, its token retrieval
page, the portfolio, Emberdelve, FPS hub, FPS V5 and LedgerFarm. The Convex
lead endpoint receives an OPTIONS request only. Transport errors and 5xx
responses fail that probe. This does not test delivery of a lead.

Transient network and server errors get up to two retries. The script exits
nonzero for any failed probe. The workflow tracks the current failure list
in one bot-owned incident, updating it when failures change and closing it
only after all probes pass. Unchanged failures do not generate comments.

The ongoing [incident #8](https://github.com/tapiwamakandigona/uptime/issues/8)
has one exception. When all seven sites pass and the only failure is the same
Lead API HTTP 500 already recorded in #8, the workflow emits a warning and
a job summary. The incident stays open. A green workflow during this incident
does not imply API recovery. New incidents and changes fail the workflow.
