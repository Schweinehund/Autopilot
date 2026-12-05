---
phase: quick
plan: 261204-tb2
subsystem: docs/recipes (macOS CIS Level 1), Phase 161.12 records
tags: [recipe-23, pilot, cis, write-back, leaf, mutants]
status: complete
requires:
  - quick 261204-p95 (pre-build pilot write-back, Pilot grammar, PILOT_PIN 41/55/1)
provides:
  - recipe 23 Pilot cells holding both pilot readings with 29 moved marks
  - leaf post-build grammar, moved-mark check and PILOT_PIN 70/26/29
  - mutants M24, M25
affects:
  - backlog 999.56 (done), 999.61 (still open, gains the post-build bullet)
tech-stack:
  added: []
  patterns: [two-reading Pilot cell grammar, count-only needle and host-shape scans]
key-files:
  created:
    - .planning/quick/261204-tb2-16112-post-build-pilot-write-back/261204-tb2-BRACKET.md
    - .planning/quick/261204-tb2-16112-post-build-pilot-write-back/261204-tb2-PILOT-READING.md
    - .planning/quick/261204-tb2-16112-post-build-pilot-write-back/261204-tb2-WRITE-SET.md
  modified:
    - docs/recipes/23-mac-cis-level-1-compliance.md
    - scripts/validation/check-phase-161.12.mjs
    - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs
    - .planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/161.12-EVIDENCE.md
    - .planning/ROADMAP.md
    - .planning/STATE.md
decisions:
  - "The orchestrator's answers override the plan: 33 deployed keys (30 + 3), the same pilot Mac, the derived 58 + 17 - 5 = 70 arithmetic, and the STATE edit plus committing READING and WRITE-SET approved"
metrics:
  duration: about 50 minutes (estimate; no start time was recorded)
  completed: 2026-12-04
actuals:
  tokens: 32500   # chars/4 over the realized diff BASE..HEAD (130232 chars)
  tasks: 3
  commits: 3
plan_head_before: 7c7843de55e40dfa249986e8f6d7746cddaf56a7
plan_head_after: 2b76244e40dc9568621dfa350aac5e7255e5831f
---

# Quick 261204-tb2: post-build pilot write-back for recipe 23 and the 161.12 records

Recipe 23 now records the owner's post-build pilot reading (70 of 96 pass, 26 fail) beside the pre-build one in all 96 script-checked Pilot cells. The 29 rows that moved from fail to pass carry a moved mark. Verification gains a post-build block that says plainly the reading came from a pilot-only deployment as two pilot custom profiles. The leaf pins 41/55/1 and 70/26/29, and 25 of 25 mutants are killed.

## Commits

| Task | Commit | Subject |
|---|---|---|
| 1 | e14cdd66 | recipe 23 records the 2026-12-04 post-build pilot reading (70 of 96) beside the pre-build one, with the leaf's post-build grammar, the 70/26/29 pin and mutants M24, M25 |
| 2 | a62ae93b | 161.12 EVIDENCE post-build pilot outcome, backlog 999.56 done, the 999.61 settled rows and the STATE status |
| 3 | 2b76244e | style-verify, after bracket and apex |

Measured: `git rev-list --count 7c7843de..HEAD` = 3. The PLAN and this SUMMARY stay uncommitted for the orchestrator.

## Gates (before / after)

| Gate | Before | After |
|---|---|---|
| leaf | Result: 11 PASS, 0 FAIL, 0 SKIPPED | same |
| leaf FIXTURES | 15 ledger, ... | 17 ledger, ... (the two post-build fixtures) |
| leaf LEDGER | ... Pilot 41 pass, 55 fail, 1 not read (read 2026-12-04, pre-build) | same, plus `; post-build pilot 70 pass, 26 fail, 29 moved` |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped | same |
| C17 | C17 summary: 260 files checked, 0 with violations, 0 total violations | same |
| nav-hub | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total | same |
| mutants | MUTANTS-OK killed=23 survived=0 broken=0 control=pass | MUTANTS-OK killed=25 survived=0 broken=0 control=pass |
| apex check-phase-159 | not run before (plan runs it once at the end) | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) |
| verify-meaning vs BASE | n/a | PASS: no undispositioned findings. (1 split-verb finding, id 672bca3e330e, on recipe 23 line 176: row 94 Projected cell, text unchanged, resurfaced because the row Pilot cell changed; already dispositioned KEEP by quick 261204-06r TSV row 40; no new row) |
| judge-packets | n/a | 0 packets; the write-back stays "not independently re-checked" |

Plan verifies: ROWS-OK, T1-DOC-OK, T1-LEAF-OK, T2-RECORDS-OK, T2-BACKLOG-OK, T2-54-OK, T3-STYLE-OK, T3-BRACKET-OK and LIVE-EQUAL all printed. No gate failed.

Needle scans (count-only, from the private ledger) and host-shape scans, one per commit:

- Task 1: `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4317 hits=0 hitFiles=0`; `host-shape scan: local=0 macmodel=0 at=0 total=0`
- Task 2: `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4319 hits=0 hitFiles=0`; `host-shape scan: local=0 macmodel=0 at=0 total=0`
- Task 3: `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4319 hits=0 hitFiles=0`; `host-shape scan: local=0 macmodel=0 at=0 total=0`
- End of run: `committed host-shape total=0` over every added line since BASE.
- This SUMMARY (staged temporarily, then unstaged): `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4320 hits=0 hitFiles=0`; host-shape counts 0, 0, 0.

## Deviations from Plan

### Orchestrator rulings applied (they take precedence over the plan text)

1. **Key table: 33 keys, deployed = the drafted write-set.** EVIDENCE says pilot custom profile 1 holds 30 keys (including the nested `com.apple.timed` `TMAutomaticTimeOnlyEnabled` key) and profile 2 holds the 3 `com.apple.MCX` keys. It no longer says that "one drafted key was left out". The deployment line reads "30 and 3 keys".
2. **PB4 (recipe 23 Verification), rows 76, 86 and 84.** The plan said "the draft of those profiles sets...". The text now reads "Row 76 moved to pass after a pilot profile arrived that sets its `SHOWFULLNAME` key to `true`, the value that recipe 21 recommends." Row 86 says "the pilot profiles set `allowAssistant` and no ironwood key" and "The reading doesn't show what made row 86 pass". Row 84 says "The pilot profiles don't carry its `askForPassword` key". Row 86's cause stays unclaimed, and its ironwood `[PILOT]` in the OS notes cell is unchanged. The EVIDENCE row lines and the 999.61 bullet follow the same wording ("the pilot profiles", not "the drafted pilot profiles").
3. **Same Mac.** PB1 reads "the same pilot Mac read `rules=96 fail=26`" (the plan said "the pilot Mac read"). EVIDENCE gains "- The Mac: both readings came from the same pilot Mac." Neither line says how this was confirmed or gives any identifier.
4. **Two Task 1 verify needles changed** to match ruling 3, in the scratchpad copy of the second verify only: the PB1 needle gained "same", and `same pilot Mac` changed from want 0 to want 1. Every other needle ran verbatim.
5. **70 over 58** uses the planner's derived arithmetic (58 + 17 - 5 = 70), which the first verify re-checked against the ledger (44/3/11 projected passes; 10, 7 and 5 named rows).

### Other changes

- **MUT header comment:** a comma-separated list ("..., by quick 261204-p95 to 23 mutants (M22, M23), and by quick 261204-tb2 to 25 mutants (M24, M25).") replaced the plan's bare append, to keep the list grammatical.
- **WRITE-SET line endings:** the working copy was CRLF. Git normalized it to LF on commit (repository eol setting). The content is otherwise as received and holds no scratchpad path.
- **Windows trap:** a quoted heredoc collapsed `\\d` in the leaf-edit scratch script. I rewrote that one replacement with `String.raw`. The committed leaf regex is correct, as the leaf's own fixtures and M24 show.
- **Google style:** the fixed text was kept as drafted, apart from the rulings above. The checker flagged "were applied" (passive) and "admin" on the new lines. Both stay: "before the routes were applied" is the ledger's existing phrasing, which the kept sentences repeat, and recipe 23 uses "admin" as its house term (20 uses).

## Hand-back (a) to (h)

- **(a) Key table: resolved by the orchestrator.** The deployed profiles are the write-set's two files split into two profiles (30 + 3 = 33 keys), and READING now says so. Row 76 is recorded as moving after a profile setting `SHOWFULLNAME` to `true` arrived. Row 86 is an observed pass with no cause claimed, and its ledger ironwood `[PILOT]` stays.
- **(b) Same Mac: resolved by the orchestrator.** Recipe 23 and EVIDENCE say "the same pilot Mac" and record nothing about how this was confirmed.
- **(c) 70 over 58: resolved.** Every moved row was already in the 58. The surplus is 17 check-only and unknown rows that pass with no route, less 5 projected passes that still fail (29, 59, 80, 87 and 84).
- **(d) Row 84** stays undetermined under quick 261204-p95's ruling. It isn't counted as a fifteenth contradiction, because the pilot profiles don't carry `askForPassword`. The owner's Device Management check is still owed (999.61).
- **(e) `/gsd-secure-phase 161.12` should re-run.** Recipe 23, EVIDENCE and the committed READING and WRITE-SET now hold a second posture reading of one real Mac (26 failing public mSCP IDs and a UTC check time) and the pilot deployment's shape (a one-Mac pilot group, and two pilot custom profiles with 30 and 3 keys). This is the same class as AR-161.12-02, with no host, serial or user.
- **(f) Literal host-name check, orchestrator only.** The executor never held the host name, so it couldn't run this check. Set `HN` in your own shell, then run `g=$(git grep --untracked -l -i -F -e "$HN"); printf '%s' "$g" | grep -c .` and `L=$(git log -p 7c7843de55e40dfa249986e8f6d7746cddaf56a7..HEAD) && printf '%s\n' "$L" | grep -c -i -F -e "$HN"`. Both must print 0. Empty output from the second means `git log` failed, so count it as a failed check, not a pass.
- **(g) Left unchanged on purpose:** the banner, the Summary sentence, What the User Sees, Step 3, Step 6, the frontmatter (`status: Draft`), every Projected, Route, Scope and OS notes cell (row 86's ironwood tag included), and the pre-build Verification blocks other than P1's last sentence. VERIFICATION, UAT and SECURITY aren't annotated. The phase stays verified passed, and re-verification is the orchestrator's call. `[PILOT]` counts moved 139 to 140 (all), 40 to 40 (backticked) and 2 to 3 (bold).
- **(h)** The gate table, the scan lines and the deviations are recorded in this SUMMARY's earlier sections, and in full in BRACKET.

This quick edits neither 161.12 RESEARCH nor `sources/`, so the 161.5 quote checker and the 161.10 line check aren't run.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/recipes/23-mac-cis-level-1-compliance.md, scripts/validation/check-phase-161.12.mjs, 261203-vbe-mutants.mjs, 161.12-EVIDENCE.md, 261204-tb2-BRACKET.md, 261204-tb2-PILOT-READING.md, 261204-tb2-WRITE-SET.md
- FOUND commits: e14cdd66, a62ae93b, 2b76244e (all ancestors of HEAD)
