#!/usr/bin/env bash
# Uptime + content checks for tapiwa.me product sites.
# Exit non-zero if any site is down or serving wrong content.
set -u
FAILS=""

check() {
  local name="$1" url="$2" marker="$3"
  local code body
  body=$(curl -sL --max-time 30 -w "\n%{http_code}" "$url" 2>/dev/null)
  code=$(echo "$body" | tail -1)
  if [ "$code" != "200" ]; then
    FAILS="$FAILS\n- **$name** ($url): HTTP $code"
    echo "FAIL $name http=$code"
  elif ! echo "$body" | grep -q "$marker"; then
    FAILS="$FAILS\n- **$name** ($url): HTTP 200 but content marker '$marker' missing (blank/wrong page?)"
    echo "FAIL $name marker-missing"
  else
    echo "OK $name"
  fi
}

# Revenue/traffic sites first: zesa.tapiwa.me carries ~90% of Search clicks (Search Console, 28 d to 2026-12-18).
check "VoltZW"         "https://zesa.tapiwa.me"                        "ZESA"
check "VoltZW token"   "https://zesa.tapiwa.me/retrieve-zesa-token/"   "token"
check "Portfolio"      "https://tapiwa.me"                             "Tapiwa Makandigona"
check "Emberdelve"     "https://tapiwa.me/emberdelve/"                 "Emberdelve"
check "FPS hub"        "https://fps.tapiwa.me"                         "FPS ARENA"
check "FPS V5"         "https://fps.tapiwa.me/v5/"                     "FPS"
check "LedgerFarm"     "https://ledgerfarm.tapiwa.me"                  "LedgerFarm"
# Retired 2026-12-18: StubCheck and SheetRescue return 404 (sites taken down), so they kept the monitor red.
# lead API health (OPTIONS should not 5xx; endpoint is CORS-open POST)
api_code=$(curl -s -o /dev/null --max-time 30 -w "%{http_code}" -X OPTIONS "https://outgoing-aardvark-849.convex.site/lead")
if [ "${api_code:0:1}" = "5" ] || [ "$api_code" = "000" ]; then
  FAILS="$FAILS\n- **Lead API** (convex.site/lead): HTTP $api_code"
  echo "FAIL lead-api http=$api_code"
else
  echo "OK lead-api ($api_code)"
fi

if [ -n "$FAILS" ]; then
  printf "FAILS<<EOM\n$(echo -e "$FAILS")\nEOM\n" >> "${GITHUB_OUTPUT:-/dev/null}" 2>/dev/null || true
  echo -e "Failures:$FAILS"
  exit 1
fi
echo "All checks passed."
