#!/bin/bash
# Phase 161.2 UAT test 1: read-only collector for the recipe 14 pilot Mac.
# Prints only allowlisted readings (161.2-VERIFICATION.md, Human Verification):
# yes/no, counts, states and public vendor identifiers. It never prints the
# hostname, serial, user, site token, console URL, agent UUID or raw status output.
#
# Usage (as an administrator; Terminal needs Full Disk Access for the TCC read):
#   sudo bash 161.2-pilot-collect.sh [<TOKEN_FILE_PATH>]
#   bash 161.2-pilot-collect.sh --selftest
# shortcut: the agent status wording is [ASSUMED]; loaded/connected print "unknown"
# until a pilot run shows the real wording, then adjust status_flag's keys.

set -u
APP="/Applications/SentinelOne/SentinelOne Extensions.app"
RECEIPT="com.sentinelone.pkg.sentinel-agent"
PAYLOADS="com.apple.system-extension-policy com.apple.TCC.configuration-profile-policy com.apple.webcontent-filter com.apple.servicemanagement com.apple.notificationsettings"

# systemextensionsctl list -> "category<TAB>teamID<TAB>bundleID<TAB>state" per extension row
parse_sysext() {
  awk '
    /^--- com\.apple\.system_extension\./ { cat=$2; sub(/^com\.apple\.system_extension\./, "", cat); next }
    /\[/ {
      tid=""; bid=""
      for (i = 1; i <= NF; i++) if ($i ~ /^[A-Z0-9][A-Z0-9][A-Z0-9][A-Z0-9][A-Z0-9][A-Z0-9][A-Z0-9][A-Z0-9][A-Z0-9][A-Z0-9]$/) { tid=$i; bid=$(i+1); break }
      if (tid == "") next
      st=$0; sub(/^.*\[/, "", st); sub(/\].*$/, "", st)
      print cat "\t" tid "\t" bid "\t" st
    }'
}

# Reads status text on stdin; prints yes/no/unknown for the first line matching key $1. Never echoes the line.
status_flag() {
  tr 'A-Z' 'a-z' | awk -v k="$1" '
    !done && $0 ~ k {
      if ($0 ~ /(^|[^a-z])(yes|true)([^a-z]|$)/) r="yes"
      else if ($0 ~ /(^|[^a-z])(no|false|not)([^a-z]|$)/) r="no"
      else r="unknown"
      done=1
    }
    END { print (done ? r : "unknown") }'
}

# profiles show -output stdout-xml on stdin -> "payloadType<TAB>count" for payloads in profiles that
# name com.sentinelone or team $1. shortcut: splits profiles at each ProfileIdentifier key [ASSUMED layout];
# the unfiltered "all" count printed beside it shows if the split is wrong.
count_s1_payloads() {
  awk -v team="$1" -v types="$PAYLOADS" '
    function flush() { if (chunk ~ /com\.sentinelone/ || (team != "" && index(chunk, team))) for (t in want) { c = chunk; while ((i = index(c, "<string>" t "</string>"))) { n[t]++; c = substr(c, i + 1) } } chunk = "" }
    BEGIN { split(types, a, " "); for (k in a) { want[a[k]] = 1; n[a[k]] = 0 } }
    /<key>ProfileIdentifier<\/key>/ { flush() }
    { chunk = chunk $0 "\n" }
    END { flush(); for (k = 1; k in a; k++) print a[k] "\t" n[a[k]] }'
}

selftest() {
  local fx out fail=0
  fx=$'2 extension(s)\n--- com.apple.system_extension.network_extension (Go to \'System Settings\')\nenabled\tactive\tteamID\tbundleID (version)\tname\t[state]\n\t*\tAAAAAAAAA1\tcom.vendor.net (1.0/1)\tcom.vendor.net\t[activated enabled]\n\t*\tBBBBBBBBB2\tcom.other.ext (2/1)\tOtherExt\t[activated waiting for user]\n--- com.apple.system_extension.endpoint_security\n*\t*\tAAAAAAAAA1\tcom.vendor.es (1.0/1)\tES\t[activated enabled]'
  out=$(printf '%s\n' "$fx" | parse_sysext)
  [ "$(printf '%s\n' "$out" | wc -l | tr -d ' ')" = 3 ] || { echo "FAIL rows: $out"; fail=1; }
  printf '%s\n' "$out" | grep -q $'^network_extension\tAAAAAAAAA1\tcom.vendor.net\tactivated enabled$' || { echo "FAIL row1"; fail=1; }
  printf '%s\n' "$out" | grep -q $'^network_extension\tBBBBBBBBB2\tcom.other.ext\tactivated waiting for user$' || { echo "FAIL row2"; fail=1; }
  printf '%s\n' "$out" | grep -q $'^endpoint_security\tAAAAAAAAA1\tcom.vendor.es\tactivated enabled$' || { echo "FAIL row3"; fail=1; }
  [ "$(printf 'Agent Loaded: yes\nConnected: no\n' | status_flag loaded)" = yes ] || { echo "FAIL loaded"; fail=1; }
  [ "$(printf 'Agent Loaded: yes\nConnected: no\n' | status_flag connected)" = no ] || { echo "FAIL connected"; fail=1; }
  [ "$(printf 'something else\n' | status_flag connected)" = unknown ] || { echo "FAIL unknown"; fail=1; }
  [ "$(printf '' | status_flag loaded)" = unknown ] || { echo "FAIL empty"; fail=1; }
  fx=$'<dict><key>ProfileIdentifier</key><string>other</string>\n<string>com.apple.TCC.configuration-profile-policy</string><string>com.other.app</string>\n<key>ProfileDisplayName</key><string>SentinelOne - System Extensions</string>\n<key>ProfileIdentifier</key><string>s1a</string>\n<string>com.apple.system-extension-policy</string><string>AAAAAAAAA1</string>\n<key>ProfileIdentifier</key><string>s1b</string>\n<string>com.apple.TCC.configuration-profile-policy</string><string>com.sentinelone.x</string></dict>'
  out=$(printf '%s\n' "$fx" | count_s1_payloads AAAAAAAAA1)
  printf '%s\n' "$out" | grep -q $'^com.apple.system-extension-policy\t1$' || { echo "FAIL profile sysext: $out"; fail=1; }
  printf '%s\n' "$out" | grep -q $'^com.apple.TCC.configuration-profile-policy\t1$' || { echo "FAIL profile tcc: $out"; fail=1; }
  printf '%s\n' "$out" | grep -q $'^com.apple.webcontent-filter\t0$' || { echo "FAIL profile filter: $out"; fail=1; }
  [ "$fail" = 0 ] && echo "selftest: PASS"
  return "$fail"
}

[ "${1:-}" = "--selftest" ] && { selftest; exit $?; }
[ "$(id -u)" = 0 ] || { echo "Run with sudo (as an administrator)."; exit 1; }

echo "== ITEM 1"
echo "date: $(date +%F)"
case "$(uname -m)" in arm64) echo "mac class: Apple silicon";; x86_64) echo "mac class: Intel";; *) echo "mac class: unknown";; esac
echo "macOS: $(sw_vers -productVersion | cut -d. -f1-2)"
echo "agent version (receipt): $(pkgutil --pkg-info "$RECEIPT" 2>/dev/null | awk '/^version:/{print $2}')"

echo "== ITEM 3"
TEAM=$(codesign -dv --verbose=4 "$APP" 2>&1 | sed -n 's/^TeamIdentifier=//p')
echo "team ID: ${TEAM:-not found}"
echo "agent app bundle ID: $(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Contents/Info.plist" 2>/dev/null || echo 'not found')"
SYSEXT=$(systemextensionsctl list 2>/dev/null | parse_sysext)
printf '%s\n' "$SYSEXT" | awk -F'\t' -v t="$TEAM" '$2==t {print "extension: " $3 " | category: " $1 " | state: " $4}'
for ext in "$APP"/Contents/Library/SystemExtensions/*.systemextension; do
  [ -d "$ext" ] || continue
  if /usr/libexec/PlistBuddy -c 'Print :NetworkExtension:NEProviderClasses' "$ext/Contents/Info.plist" 2>/dev/null | grep -q 'com.apple.networkextension.filter-data'; then
    echo "filter data provider: $(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$ext/Contents/Info.plist")"
    echo "filter provider requirement: $(codesign -d -r- "$ext" 2>/dev/null | sed -n 's/^.*designated => //p')"
  fi
done
TCC=$(sqlite3 "/Library/Application Support/com.apple.TCC/TCC.db" "SELECT client, client_type, auth_value FROM access WHERE service='kTCCServiceSystemPolicyAllFiles' AND (client LIKE 'com.sentinelone.%' OR client LIKE '/Library/Sentinel%' OR client LIKE '/Applications/SentinelOne%');" 2>&1)
if printf '%s' "$TCC" | grep -q 'authorization denied\|unable to open'; then
  echo "full disk access rows: not read (give Terminal Full Disk Access, reopen Terminal)"
else
  # Map every SentinelOne bundle on disk to its bundle ID, so each FDA row gets a requirement.
  MAP=$(find /Library/Sentinel "/Applications/SentinelOne" \( -name '*.app' -o -name '*.bundle' -o -name '*.systemextension' \) 2>/dev/null | while IFS= read -r b; do
    id=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$b/Contents/Info.plist" 2>/dev/null) && printf '%s\t%s\n' "$id" "$b"; done)
  printf '%s\n' "$TCC" | while IFS='|' read -r client ctype auth; do
    [ -n "$client" ] || continue
    path="$client"; [ "$ctype" = 0 ] && path=$(printf '%s\n' "$MAP" | awk -F'\t' -v c="$client" '$1==c {print $2; exit}')
    req="not found"; [ -n "$path" ] && req=$(codesign -d -r- "$path" 2>/dev/null | sed -n 's/^.*designated => //p')
    echo "full disk access: $client | type: $([ "$ctype" = 0 ] && echo bundleID || echo path) | auth_value: $auth | path: ${path:-not found} | requirement: ${req:-not found}"
  done
fi

echo "== ITEM 4"
if [ -n "${1:-}" ]; then
  echo "token file path checked: $1"
  [ -e "$1" ] && echo "token file still present: yes" || echo "token file still present: no"
else
  echo "token file still present: not read (pass <TOKEN_FILE_PATH> as the first argument)"
fi

echo "== ITEM 6"
CTL=""; for c in /usr/local/bin/sentinelctl /Library/Sentinel/sentinel-agent.bundle/Contents/MacOS/sentinelctl; do [ -x "$c" ] && CTL="$c" && break; done
if [ -n "$CTL" ]; then
  ST=$("$CTL" status 2>&1)
  echo "agent loaded: $(printf '%s\n' "$ST" | status_flag loaded) [ASSUMED parse]"
  echo "agent connected: $(printf '%s\n' "$ST" | status_flag connected) [ASSUMED parse]"
  echo "status command: $CTL status"
else
  echo "agent status command: not found"
fi

echo "== PROFILES (Verification: six profiles landed)"
PX=$(profiles show -output stdout-xml 2>/dev/null)
S1P=$(printf '%s\n' "$PX" | count_s1_payloads "$TEAM")
for p in $PAYLOADS; do
  echo "payload $p: SentinelOne $(printf '%s\n' "$S1P" | awk -F'\t' -v t="$p" '$1==t {print $2}') | all $(printf '%s' "$PX" | grep -c "<string>$p</string>")"
done
echo "(expected SentinelOne: system-extension-policy 2, each other payload 1)"

echo "== ITEM 11"
echo "other vendors' network extensions: $(printf '%s\n' "$SYSEXT" | awk -F'\t' -v t="$TEAM" '$1=="network_extension" && $2!=t' | grep -c .)"
echo "https reachability (apple.com): $(curl -sS -o /dev/null -m 10 -w '%{http_code}' https://www.apple.com 2>/dev/null || echo fail)"

echo "== NOT SCRIPTABLE: items 2 (Intune picker), 5 (prompts seen), 7 (try to disable), 8 (View report), 9 (uninstall), 10 (TLS), 12 (your ruling)"
