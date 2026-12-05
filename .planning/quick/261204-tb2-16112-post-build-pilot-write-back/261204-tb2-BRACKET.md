# Quick 261204-tb2 bracket

BASE = 7c7843de55e40dfa249986e8f6d7746cddaf56a7

before leaf: Result: 11 PASS, 0 FAIL, 0 SKIPPED
before leaf FIXTURES: 15 ledger, 6 pins, 13 identifier, 3 placeholder, 7 parser, 7 fence, 6 counts and 8 routes cases
before leaf LEDGER: 97 rows in exact mode of 97 baseline IDs; documented-route 46, check-only 43, default-state 3, decision-pending-CISO 4, exception 0, manual-audit 1; 58 project to pass; Pilot 41 pass, 55 fail, 1 not read (read 2026-12-04, pre-build)
before 54: Summary: 32 passed, 0 failed, 0 skipped
before c17: C17 summary: 260 files checked, 0 with violations, 0 total violations
before navhub: check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total
before mutants: MUTANTS-OK killed=23 survived=0 broken=0 control=pass
before PILOT counts: all=139 tick=40 bold=2
claude auth: loggedIn=true authMethod=claude.ai

## Needle scans

- docs(quick-261204-tb2): recipe 23 records the 2026-12-04 post-build pilot reading (70 of 96) beside the pre-build one, with the leaf's post-build grammar, the 70/26/29 pin and mutants M24, M25: needle-scan: needles=33 excluded=5 corpusFiles=661 files=4317 hits=0 hitFiles=0
- docs(quick-261204-tb2): 161.12 EVIDENCE post-build pilot outcome, backlog 999.56 done, the 999.61 settled rows and the STATE status: needle-scan: needles=33 excluded=5 corpusFiles=661 files=4319 hits=0 hitFiles=0
- docs(quick-261204-tb2): style-verify, after bracket and apex: needle-scan: needles=33 excluded=5 corpusFiles=661 files=4319 hits=0 hitFiles=0

## Host-shape scans

- docs(quick-261204-tb2): recipe 23 records the 2026-12-04 post-build pilot reading (70 of 96) beside the pre-build one, with the leaf's post-build grammar, the 70/26/29 pin and mutants M24, M25: host-shape scan: local=0 macmodel=0 at=0 total=0
- docs(quick-261204-tb2): 161.12 EVIDENCE post-build pilot outcome, backlog 999.56 done, the 999.61 settled rows and the STATE status: host-shape scan: local=0 macmodel=0 at=0 total=0
- docs(quick-261204-tb2): style-verify, after bracket and apex: host-shape scan: local=0 macmodel=0 at=0 total=0

## Mutants

MUTANTS-OK killed=25 survived=0 broken=0 control=pass

## Style verify

verify-meaning (python -I scripts/docs-style/verify-meaning.py <BASE> --dispositions scripts/docs-style/_DISPOSITIONS.tsv): self-test 10/10; 6 changed .md, 1 finding, dispositioned (silent) by an existing _DISPOSITIONS.tsv row; no new TSV row; judge worklist 0 hunks. Final line: PASS: no undispositioned findings.
judge-packets: 0 packets
judge-packets detail: 0 hunks, 0 files, 8 bins requested, 0 bins non-empty. The write-back stays labelled "not independently re-checked" (EVIDENCE already says so).

## After bracket

after leaf: Result: 11 PASS, 0 FAIL, 0 SKIPPED
after leaf FIXTURES: 17 ledger, 6 pins, 13 identifier, 3 placeholder, 7 parser, 7 fence, 6 counts and 8 routes cases
  delta: 15 ledger to 17 ledger (the post-build pilot and moved-mark fixtures)
after leaf LEDGER: 97 rows in exact mode of 97 baseline IDs; documented-route 46, check-only 43, default-state 3, decision-pending-CISO 4, exception 0, manual-audit 1; 58 project to pass; Pilot 41 pass, 55 fail, 1 not read (read 2026-12-04, pre-build); post-build pilot 70 pass, 26 fail, 29 moved
  delta: only the appended post-build pilot tally
after 54: Summary: 32 passed, 0 failed, 0 skipped
after c17: C17 summary: 260 files checked, 0 with violations, 0 total violations
after navhub: check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total
after mutants: MUTANTS-OK killed=25 survived=0 broken=0 control=pass
  delta: 23 to 25 (M24 moved mark, M25 post-build pin)
apex: Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)
