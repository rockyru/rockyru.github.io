#!/usr/bin/env bash
# Renders the 1200×630 Open Graph cards in images/og-*.png with headless Chrome.
# Usage: tools/og/build.sh [name]   (run from anywhere; needs Google Chrome installed; name renders one card)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp="$(mktemp -d)"
only="${1:-}"

render() { # name kicker title sub size tint
  [ -n "$only" ] && [ "$only" != "$1" ] && return 0
  local out="$root/images/og-$1.png"
  python3 - "$here/card.html" "$tmp/$1.html" "$2" "$3" "$4" "$5" "$6" "file://$root" <<'PY'
import sys
src, dst, kicker, title, sub, size, tint, root = sys.argv[1:]
s = open(src).read()
for k, v in {"%KICKER%": kicker, "%TITLE%": title, "%SUB%": sub, "%SIZE%": size, "%TINT%": tint, "%ROOT%": root}.items():
    s = s.replace(k, v)
open(dst, "w").write(s)
PY
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=1200,630 \
    --virtual-time-budget=4000 --screenshot="$out" "file://$tmp/$1.html" 2>/dev/null
  echo "wrote $out"
}

render default "Ruther Bergonia" "Software for one desk, <em>or a whole country.</em>" \
  "Systems architect and full-stack engineer in Manila. Maker of nostd, DXLAB, Sprntr, CNTXTQRY and RE:GOV." 88px "#dce8ff"

render services "Sprntr by Ruther Bergonia" "Move business faster. <em>From ₱999 a month.</em>" \
  "A website, online booking and customer records for Philippine service businesses." 88px "#dce8ff"

render work "Case studies by Ruther Bergonia" "Systems people use at work." \
  "SURI, GO-ARAL, ARIA and TRACE for UP Manila, and RBUILDS, an AI engineering team." 92px "#e1f3ea"

render aria "ARIA case study" "AI that knows when not to answer." \
  "Answers research inquiries only from approved sources, and hands anything else to a person." 88px "#fff1cc"

render trace "TRACE case study" "One workspace for the research team." \
  "Tasks, milestones, files, budget and procurement for UP Manila research teams, on the same records as SURI." 86px "#ece8fb"

render rbuilds "RBUILDS case study" "An AI engineering team, with a human at every gate." \
  "Claude agents code, review, test and deploy. I approve the plans, the commands and the merges." 76px "#eef2f8"

rm -rf "$tmp"
