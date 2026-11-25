---
quick_id: 261125-h4c
status: complete
commits: 2
plan_head_before: db7a83502fce0df1f8d10155f3989b081a167546
plan_head_after: 22b985980dcca04e979f4fbfde49899441e28eff
---

# Quick 261125-h4c summary

Phase 161.5 ponytail findings PT-1..PT-5, fixed before the owner pilot. PT-6..PT-10 stay in backlog 999.12-999.14.

- **PT-1** (e99d6bfc) `scripts/validation/check-phase-161.5.mjs`: the FILENAME rule now runs on every walked path before the binary-extension skip, so a `.zip` onboarding or offboarding name is flagged. The NOSECRETS loop is factored into `collect()` + `scanFiles()`, and the FIXTURES check drives that real path over a temp tree (removed in a `finally`). Negative control: a zero-byte onboarding-named `.zip` placed in `docs/` made the leaf FAIL (`FILENAME=1`), then was removed; a mutated copy of the leaf with the old order made the new fixture FAIL ("did not flag the .zip onboarding name once (got 0)"), then was removed. `.gitignore` gained `*WindowsDefenderATPOnboarding*` and `*DefenderATPOffboarding*` (checked with `git check-ignore`; nothing tracked matched).
- **PT-2** (e99d6bfc) same leaf: the GUID allowlist is now every GUID in `sources/`, computed at run time (129); the GUID rule covers the two documents plus the phase directory outside `sources/`, `factcheck/` and `discuss/` (22 files). Fixture: "The org ID was <run-time GUID>" in the temp phase directory is flagged once, the same GUID under `sources/` is not. FIELD is unchanged (D-17).
- **PT-3** (22b98598) recipe 17 rung 1 and guide 13 Offboarding and Uninstall: the `disabled` copy gets its own outer `PayloadIdentifier` and `PayloadUUID` (for example from `uuidgen`), keeps the `com.microsoft.wdav` name and inner payload type; the removal-by-identifier risk is tagged reasoning and the clean-apply claim `[ASSUMED]`. Plan 05 item 12 now asks the pilot for the rung 1 reading.
- **PT-4** (22b98598) recipe 17 Step 10 says to run it before adding Macs to `<PROFILES_GROUP>` or `<APP_GROUP>`; rung 1 re-enable and guide 13 say to remove the Mac from the copy's group and confirm `tamper_protection` matches the main profile (`audit` in the pilot, `block` after Step 10); guide Renewal row says "before you add more Macs". The "might fail to apply" quote is ledger row M119.
- **PT-5** (22b98598) recipe 17 Step 2 "No other filter" Consequence-if-wrong cell now describes the wrong-answer outcome.

## Gate output

- `node scripts/validation/check-phase-161.5.mjs`: `Result: 8 PASS, 0 FAIL, 0 SKIPPED`; NOSECRETS detail `FIELD 0, FILENAME 0, GUID 0 across 674 files (GUID rule on 22); allowlist 129`; FIXTURES detail `... allowlist of 129, 4 rules fire, 4 stay silent, 3 file-name cases, real scan path 2 cases`.
- Quote checker on RESEARCH: `found 250, missing 0`.
- C17: `252 files checked, 0 with violations, 0 total violations`.
- check-nav-hub-links: `0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`.
- check-phase-54: `32 passed, 0 failed, 0 skipped`.
- 161.1 leaf `11 PASS, 0 FAIL, 0 SKIPPED`; 161.2 leaf `12 PASS, 0 FAIL, 0 SKIPPED`; 161.3 leaf `8 PASS, 0 FAIL, 0 SKIPPED`.
- build-filename-map self-test: `8 passed, 0 failed`.

## Deviations

None. `commits: 2` counts the two fix commits; this SUMMARY and the STATE.md row land in a third docs commit. ROADMAP.md untouched; no push.
