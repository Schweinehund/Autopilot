---
phase: quick
plan: 261204-w0j
subsystem: docs/recipes (macOS secure baseline, macOS CIS Level 1), Phase 161.12 records
tags: [recipe-21, recipe-23, screensaver, custom-profile, row-84, 999.61]
status: complete
requires:
  - quick 261204-vht (row 84 follow-up reading, 71/25)
provides:
  - recipe 21 Step 5 Screensaver settings as a separate device-channel Custom profile (macOS Baseline - Screensaver) with a minimal .mobileconfig
  - recipe 23 prose naming the follow-up reading
  - backlog 999.61 shared-fix bullet
affects:
  - backlog 999.61 (still open for the re-projection)
tech-stack:
  added: []
  patterns: [five-object count kept, the extra profile named as a companion in every count sentence]
key-files:
  created:
    - .planning/quick/261204-w0j-16112-recipe-21-screensaver-route/261204-w0j-SUMMARY.md
  modified:
    - docs/recipes/21-mac-secure-baseline.md
    - docs/index.md
    - docs/admin-setup-macos/00-overview.md
    - scripts/docs-style/_DISPOSITIONS.tsv
    - docs/recipes/23-mac-cis-level-1-compliance.md
    - .planning/ROADMAP.md
    - .planning/STATE.md
decisions:
  - "The five-object count stays and every count sentence names the Screensaver profile as a companion, so the leaf's COUNT_PAIRS and STEP_COUNT need no change"
  - "idleTime moves to the Custom profile with askForPassword and askForPasswordDelay, under recipe 21's one-domain-one-object rule and Apple's multiple: false; it is [PILOT] there because the pilot payload carried only the two keys"
  - "The Step 5 heading and the catalog object name stay, so recipe 23's Step 5 anchors hold"
metrics:
  duration: about 50 minutes (estimate)
  completed: 2026-12-05
actuals:
  tokens: 14700   # chars/4 over git diff 8721ea0c..b0fc3bd6 (58722 chars, context lines included)
  tasks: 2
  commits: 2      # measured before this SUMMARY's commit; that commit makes 3
plan_head_before: 8721ea0cffa69247f33059f63a1915d4256c7755
plan_head_after: b0fc3bd6424fecd235f816f9b44bd6f826f2e0c4
---

# Quick 261204-w0j: recipe 21 Step 5 Screensaver route correction

Recipe 21 Step 5 no longer puts the Screensaver keys in the settings catalog profile. A new screen lock paragraph builds `macOS Baseline - Screensaver`, a Templates > Custom profile on the device channel. It quotes the catalog's Module Name dependency error, dated 2026-12-05, and prints a minimal `.mobileconfig` with `com.example` identifiers and `REPLACE-WITH-UUIDGEN-OUTPUT` placeholders. It also says what the pilot proved: one Mac on macOS 27.2.1, two keys, no `moduleName`, and row 84 passed.

## Commits

| Task | Commit | Subject |
|---|---|---|
| 1 | f32dfa38 | recipe 21 Step 5 moves the Screensaver settings to a separate Custom profile, because the settings catalog refuses the group without a module name |
| 2 | b0fc3bd6 | recipe 23 names the row 84 follow-up reading (71 pass, 25 fail) and the corrected Step 5 route; 999.61 records the shared fix; STATE quick row |

Measured: `git rev-list --count 8721ea0c..HEAD` = 2 before this SUMMARY's commit. That commit also carries the PLAN.

## Gates (before / after)

| Gate | Before (BASE 8721ea0c) | After Task 1 | After Task 2 |
|---|---|---|---|
| leaf 161.12 | Result: 11 PASS, 0 FAIL, 0 SKIPPED | same | same |
| leaf 161.9 | Result: 7 PASS, 0 FAIL, 0 SKIPPED | same | same |
| leaf 161.10 | Result: 8 PASS, 0 FAIL, 0 SKIPPED | same | same |
| leaf 161.11 | Result: 9 PASS, 0 FAIL, 0 SKIPPED | same | same |
| mutants | MUTANTS-OK killed=26 survived=0 broken=0 control=pass | same | same |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped | same | same |
| C17 | C17 summary: 260 files checked, 0 with violations, 0 total violations | same | same |
| nav-hub | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total | same | same |
| verify-meaning | self-test 10/10 | vs BASE: 3 changed .md, 4 findings (1 frontmatter, 3 label-drift), all dispositioned; PASS | vs f32dfa38: 2 changed .md, 0 findings; PASS |
| judge worklist | n/a | 2 hunks | 0 hunks |
| apex check-phase-159 | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) | same | same |
| needle scan | n/a | needles=33 excluded=5 corpusFiles=661 files=4324 hits=0 hitFiles=0 | same; the SUMMARY commit's scan (PLAN and SUMMARY staged) reads files=4326 hits=0 hitFiles=0 |

No gate failed.

- **First verify-meaning run.** It reported `FAIL: 4 undispositioned finding(s)` because the default dispositions path resolves against the working directory. With `--dispositions scripts/docs-style/_DISPOSITIONS.tsv` and the four new KEEP lines, it reads `PASS: no undispositioned findings.`
- **Judge worklist.** The two hunks are the deleted catalog rows for `askForPassword` and `askForPasswordDelay`. Each lost "must" is inside an Apple quote that the new Screensaver table carries verbatim (1 occurrence each, measured by grep). No fresh-context judge was run.
- **Plist check.** The `.mobileconfig` example parses with Python `plistlib`. `plutil -lint` wasn't run, because this host is Windows.

## Deviations from Plan

1. **[Rule 2] `idleTime` moved too.** The plan names three rows, and `idleTime` is a fourth row of the same `com.apple.screensaver` domain. Leaving it in the catalog would split one domain across two objects, which recipe 21's Step 1 rule forbids. It would also put two Screensaver payloads on a Mac, and Apple's declaration lists `multiple: false` for that payload. In the new profile, `idleTime` is tagged `[PILOT]`, because the pilot payload carried only `askForPassword` and `askForPasswordDelay`. The plan doesn't record whether the tenant's shared custom profile carries `idleTime`, so the recipe and the tenant can differ on that key.
2. **[Rule 1] Recipe 23 Verification sentence.** The sentence "a gap in the tenant build, not in this recipe or recipe 21" became false once the catalog refusal was known. It now says that the catalog doesn't save the settings without a module name, so recipe 21 Step 5 uses a separate Custom profile.
3. **Hub entries.** `docs/index.md` and `docs/admin-setup-macos/00-overview.md` add "and a Screensaver Custom profile" after the pinned "five independently assignable Intune objects". Each file gets a Version History row dated 2026-12-05.
4. **Recipe 23 Draft line and STATE Status line.** The plan names the callout, the ledger intro and the count line. The Draft line said "two pilot readings" too, so it now names the follow-up reading. The STATE Status line said the shared fix was still owed, so it now says the fix is applied.
5. **Step 8 sentence.** "This recipe prints no identifier value" now reads "This step prints no identifier value", because Step 5 now prints example identifiers.

## Hand-back

- **(a) Object name.** The catalog profile keeps its name `macOS Baseline - Gatekeeper, Screen Lock and Login Window`, and Step 5 keeps its heading, although the screen lock keys now live in `macOS Baseline - Screensaver`. A rename would change the anchor that recipe 23 links to and every Step 9, Verification and Rollback reference. The owner can decide whether to rename it.
- **(b) Alternative not taken.** Folding the payload into Step 8's `macOS Baseline - CIS Preferences` profile would have kept the five objects without a companion. The owner chose a separate profile, so this alternative wasn't used.
- **(c) Still owed.** The 999.61 re-projection.
- **(e) Proof scope is a choice.** Recipe 21 tags a profile that holds only the Screensaver payload `[PILOT]`, because the vht reading added the payload to an existing pilot custom profile. The plan says the tenant now has a separate profile. If that profile has been read as installed, the orchestrator can widen the sentence.
- **(f) Disposition breadth.** The three label-drift ids hash only the label strings (`[PILOT]`, `The declaration`, `Login Window`), so they can silence a later drift of those labels in recipe 21.
- **(g) Dates.** The two hub Version History rows are dated 2026-12-05, one day after the row above them, which is the same class as vht hand-back (b).
- **(h) Not run.** The host-shape scan, a fresh-context judge on the 2 worklist hunks, and `plutil -lint`. The example omits the DOCTYPE line.
- **(i) Public-repo checks.** The committed PLAN spells out the private ledger path with the account name. 13 tracked `.planning` files held a literal `C:/Users/` path at BASE, the vht PLAN among them, so this follows precedent. The private ledger holds 1 screensaver entry, and the needle scan read 0 hits with `macOS Baseline - Screensaver` in the tree. The orchestrator can still compare the tenant profile's literal name against the recipe.
- **(j) Sibling docs.** A search of `docs/` for `screensaver`, `askForPassword` and `screen lock` found no other page that states the catalog route.
- **(d) Unchanged on purpose.** The recipe 21 Step 1 inventory sentence "On 2026-11-29 no settings catalog policy or Custom profile carried a Screensaver payload" is a dated observation and stays.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/recipes/21-mac-secure-baseline.md, docs/recipes/23-mac-cis-level-1-compliance.md, docs/index.md, docs/admin-setup-macos/00-overview.md, scripts/docs-style/_DISPOSITIONS.tsv, .planning/ROADMAP.md, .planning/STATE.md
- FOUND commits: f32dfa38, b0fc3bd6 (both ancestors of HEAD)
