#!/usr/bin/env bash
# Prints one "| gate | last line |" row per fast gate, in a fixed order. Run from the repository root.
for v in 50 54 55 74 76 77 81 97 98 99 161.1 161.7 161.9 161.10; do
  printf '| check-phase-%s | %s |\n' "$v" "$(node scripts/validation/check-phase-$v.mjs 2>&1 | tr -d '\r' | grep -E '^(Result|Summary):' | tail -1)"
done
printf '| C17 | %s |\n' "$(node scripts/validation/c17-eee-contract.mjs 2>&1 | tr -d '\r' | tail -1)"
printf '| nav-hub | %s |\n' "$(node scripts/validation/check-nav-hub-links.mjs 2>&1 | tr -d '\r' | tail -1)"
printf '| prose | %s |\n' "$(python scripts/validation/check-prose-style.py 2>&1 | tr -d '\r' | tail -1)"
printf '| pins | %s |\n' "$(node -e "const fs=require('fs'),p=require('path');const pins=fs.readFileSync('scripts/docs-style/_CONTENT-PINS.txt','utf8').split(/\r?\n/).filter(l=>l!=='');const walk=(d,o=[])=>{for(const n of fs.readdirSync(d)){const a=p.join(d,n);if(fs.statSync(a).isDirectory())walk(a,o);else if(a.endsWith('.md'))o.push(a)}return o};const texts=walk('docs').map(f=>fs.readFileSync(f,'utf8').replace(/\r/g,''));console.log(JSON.stringify({pins:pins.length,zero:pins.filter(x=>!texts.some(t=>t.includes(x))).length}))")"
printf '| map self-test | %s |\n' "$(node scripts/pipeline/build-filename-map.mjs --self-test 2>&1 | tr -d '\r' | tail -1)"
printf '| bundle self-test | %s |\n' "$(node scripts/pipeline/build-publish-bundle.mjs --self-test 2>&1 | tr -d '\r' | tail -1)"
printf '| verify-meaning self-test | %s |\n' "$(python scripts/docs-style/verify-meaning.py --self-test 2>&1 | tr -d '\r' | tail -1)"
