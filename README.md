# uptime

Free uptime monitoring for the tapiwa.me product sites, running on GitHub Actions
(public repo = unlimited free minutes).

Every 15 minutes it checks:

| Site | Check |
|---|---|
| [ledgerfarm.tapiwa.me](https://ledgerfarm.tapiwa.me) | HTTP 200 + content marker |
| [stubcheck.tapiwa.me](https://stubcheck.tapiwa.me) | HTTP 200 + content marker |
| [rescue.tapiwa.me](https://rescue.tapiwa.me) | HTTP 200 + content marker |
| Lead API (Convex) | endpoint not 5xx |

On failure it opens (or comments on) an issue labeled `incident`; on recovery it
closes it automatically. No secrets are used — only the built-in Actions token.

![uptime](https://github.com/tapiwamakandigona/uptime/actions/workflows/uptime.yml/badge.svg)
