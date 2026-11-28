# Quick 261128-cfx gate bracket

CFX_BASE = 7252dcac26b209be7781ce9521c28f75d30b063d

Auth reading at CFX_BASE: `claude auth status` reports loggedIn true (claude.ai, firstParty).

Orchestrator amendment 2: HEAD moved from db536b6d (planning) to 7252dcac (quick 261128-bel finished, working tree clean); the before bracket is taken at 7252dcac. Every gate was green, so no row carries an `other agent:` attribution.

## Before

| Gate | Line |
|---|---|
| check-phase-97 | Result: 16 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-81 | Result: 9 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-122 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.1 | Result: 11 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.2 | Result: 12 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.3 | Result: 8 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.5 | Result: 8 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.6 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.7 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.8 | Result: 7 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.9 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| C17 | C17 summary: 257 files checked, 0 with violations, 0 total violations |
| nav-hub | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total |
| prose | check-prose-style summary: all assertions PASS -- 0 findings across the gated slice |
| quote | found 169, missing 0 |
| ledger rows | 169 |
| research non-ascii | 0 |
| pins | {"pins":563,"zero":0} |
| verify-meaning self-test | PASS: 10/10 self-test assertions |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped |
| apex (check-phase-159) | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) (112 seconds) |
