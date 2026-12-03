# Quick 261203-h3o gate bracket

H3O_BASE = 5a8046263cd27986ba920a7f507713bb88f049eb

APEX SECONDS before = 110

## Removal anchors (guide 07, plan-checker advisory)

Old sentences removed from guide 07; each count is base/after, so the removal check can fail.

- base 1, after 0: `or `Groups` to map an Entra group`
- base 1, after 0: `Groups` mode for just-in-time admin via live Entra group membership`
- base 1, after 0: `the one option with a plausible single-user use`
- base 1, after 0: `enforce online password re-validation`
- base 1, after 0: `for example cut off a disabled account`

Note: guide 08 Version History already had one data row (the v1.15 row, Author em dash), unlike the plan's premise of an empty table. The new row went in as the first data row with that Author cell.

## E5 verdicts

E5 VERDICT guide 05: no now-false statement. It never mentions custom compliance; its line 19 scope sentence lists the built-in checks ("covering System Integrity Protection, OS version/build requirements, password rules, FileVault encryption, firewall, and Gatekeeper checks") and the "no Intune security baselines" claim is about baselines, which release 2607 did not change.
E5 VERDICT L2 runbook 13: no now-false statement. Step 5 says "for each compliance setting type" and lists SIP, FileVault, firewall, OS version and password checks; it never claims the list is exhaustive and it skipped Gatekeeper before 2607, so the custom compliance release did not make it false. Scenario 5 (Gatekeeper without enforcement profile) is about built-in settings and stays true.

## Needle scans

needle-scan: needles=33 excluded=5 corpusFiles=661 files=4137 hits=0 hitFiles=0
needle-scan: needles=33 excluded=5 corpusFiles=661 files=4137 hits=0 hitFiles=0
needle-scan: needles=33 excluded=5 corpusFiles=661 files=4138 hits=0 hitFiles=0

## Before

| Gate | Line |
|---|---|
| check-phase-50 | Summary: 26 passed, 0 failed, 0 skipped |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped |
| check-phase-55 | Summary: 32 passed, 0 failed, 0 skipped |
| check-phase-74 | Result: 31 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-76 | Result: 2 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-77 | Result: 2 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-81 | Result: 9 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-97 | Result: 16 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-98 | Result: 14 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-99 | Result: 23 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.1 | Result: 11 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.7 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.9 | Result: 7 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.10 | Result: 8 PASS, 0 FAIL, 0 SKIPPED |
| C17 | C17 summary: 259 files checked, 0 with violations, 0 total violations |
| nav-hub | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total |
| prose | check-prose-style summary: all assertions PASS -- 0 findings across the gated slice |
| pins | {"pins":563,"zero":0} |
| map self-test | 8 passed, 0 failed |
| bundle self-test | 15 passed, 0 failed |
| verify-meaning self-test | PASS: 10/10 self-test assertions |
| apex | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) |
