---
phase: quick
plan: 261203-h3o
subsystem: docs
tags: [macos, platform-sso, laps, intune, 999.51]
status: complete
quick_id: 261203-h3o
commits: 4
plan_head_before: 5a8046263cd27986ba920a7f507713bb88f049eb
plan_head_after: 10b916dd3543900f3ec1f5bc61cad6e9dd02eb6b
requirements: []
key-files:
  modified:
    - docs/admin-setup-macos/07-platform-sso-setup.md
    - docs/admin-setup-macos/08-auth-methods-deep-dive.md
    - docs/l1-runbooks/37-macos-local-password-reset.md
    - docs/admin-setup-macos/02-enrollment-profile.md
    - docs/recipes/22-mac-location-services.md
    - docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md
    - docs/recipes/13-macos-zero-trust-compliant-device-access.md
    - scripts/docs-style/_DISPOSITIONS.tsv
  created:
    - .planning/quick/261203-h3o-999-51-doc-fixes-e1-e7-macos-psso-author/261203-h3o-gates.sh
    - .planning/quick/261203-h3o-999-51-doc-fixes-e1-e7-macos-psso-author/261203-h3o-SOURCES.md
    - .planning/quick/261203-h3o-999-51-doc-fixes-e1-e7-macos-psso-author/261203-h3o-BRACKET.md
    - .planning/quick/261203-h3o-999-51-doc-fixes-e1-e7-macos-psso-author/261203-h3o-STYLE-VERIFY-PACKET.md
    - .planning/quick/261203-h3o-999-51-doc-fixes-e1-e7-macos-psso-author/261203-h3o-style-verify-r1.txt
---

# Quick 261203-h3o: 999.51 document fixes E1 to E7 Summary

Seven macOS document errors from the 2026-12-03 CISO research are fixed with first-party quotes fetched during the run: the Platform SSO guides now quote Microsoft's "Standard and Admin" limit and say what the Secure Enclave build does not check, the LAPS pages name Microsoft's real location, role and limits, recipe 22 and the Installomator license are corrected, and recipe 13 records the open CIS stealth mode question.

## Commits

| Hash | Content |
|------|---------|
| ee46fcc5 | Task 1 (tracer): sources, gate script, before bracket, guide 07 (E1, E3), guide 08 (E2) |
| 2c264879 | Task 2: runbook 37 and guide 02 (E4), recipe 22 (E5), pipeline doc (E6), recipe 13 (E7) |
| d9dc05f9 | Style-verify packet (plus the needle-scan line in BRACKET) |
| 10b916dd | Judge output, dispositions, one judge fix in guide 07, SOURCES addition, after bracket |

## What changed per item (hand-back for ROADMAP 999.51)

- **E1** (guide 07): the New User Authorization Mode and User Authorization Mode rows quote "Currently, **Standard** and **Admin** values are supported.", say `Groups` is in Apple's schema, and no longer recommend `Groups` or just-in-time admin.
- **E2** (guide 08): the NUAL notes gain one bullet with the same Microsoft quote for both modes.
- **E3** (guide 07): the FileVault Policy row quotes Apple's two offline sentences in place of the disabled-account example; a new paragraph after "Why the lock screen isn't the Entra password" says the build sets none of `FileVaultPolicy`, `LoginPolicy` or `UnlockPolicy`, that `AttemptAuthentication` and `RequireAuthentication` are Password-only (Apple quote), that nothing checks Entra at unlock (tagged "reasoning, not an Apple statement"), and recommends the Intune remote lock at account-disable time (Microsoft quote "Set a six-digit recovery PIN.").
- **E4** (runbook 37, guide 02): both name **Passwords and keys** > **Local administrator account password**, the custom role (Microsoft quote), the secure token limit (Microsoft quote) and the known issue before macOS 26.4 (two Microsoft quotes). Runbook 37 lost the "Show local administrator password" button and the "Account" field, which no fetched Microsoft page contains.
- **E5** (recipe 22): the compliance row quotes the What's New 2607 sentence and the Bash discovery script sentence; `[ASSUMED]` reasoning and the guide 05 link stay.
- **E6** (pipeline doc): "MIT-licensed" became "Apache-2.0-licensed" (GitHub API `spdx_id`); the "900+" figure is dropped (no first-party source gives it).
- **E7** (recipe 13): one paragraph cites the mSCP CIS Level 1 baseline and rule `system_settings_firewall_stealth_mode_enable`, and says the compliance check is pending a security decision. Guidance and table are byte-unchanged. **Note added, CISO ruling still pending: keep E7 open.**

## E5 verdicts (guide 05 and L2 runbook 13 left byte-unchanged)

- guide 05: no now-false statement. It never mentions custom compliance; I read it whole. Its line 19 scope sentence lists the built-in checks, and "no security baselines" concerns baselines.
- L2 runbook 13: no now-false statement. Step 5 says "for each compliance setting type" and lists five checks without claiming completeness; it skipped Gatekeeper before 2607, so the release did not make it false.

## Gates

All 22 rows of `## After` in BRACKET equal `## Before` (14 check-phase leaves, C17 259/0/0, nav-hub 0, prose 0 findings, pins 563/0, map 8/0, bundle 15/0, verify-meaning self-test 10/10, apex 117 PASS / 0 FAIL / 0 SKIPPED, 110 s before and 122 s after). check-phase-54 re-run after the final commit: 32 passed. verify-meaning: 1 finding (runbook 37 placeholder, id c02e773e2599), 1 disposition row, final line `PASS: no undispositioned findings.` Four needle scans recorded, each hits=0.

Style judge: one fresh `claude -p` process (loggedIn true, authMethod claude.ai), `TOTALS: hunks=18 preserved=16 not_preserved=2`.
- Hunk 3 (guide 07 FileVault row), DRIFT, accepted: the row had dropped "enforce online password re-validation". Restored ahead of the Apple quotes; Apple's RequireAuthentication line supports it. The disabled-account example stays removed.
- Hunk 15 (recipe 22 link text), DRIFT, declined: "covers the built-in macOS compliance settings" matches guide 05's scope sentence; the judge's context did not hold guide 05.

## Deviations from Plan

**1. [Rule 1 - plan premise wrong] Guide 08 Version History already had a data row.** The plan said the table was empty and the Author was `--`. The table held the v1.15 row (Author em dash). The new row went in as the first data row with the em dash Author (the Approved-docs rule: copy the current first data row's Author cell); the v1.15 row stays the last line, no trailing newline.

**2. [Process] SRC directory was not empty.** The scratchpad already held older saved files. I fetched the nine sources over their names, checked the mtimes, and copied only the ten fresh files into a new empty directory before building SOURCES.

**3. [Process] Plan-checker advisory applied.** The `to map an Entra group` and `cut off a disabled account` gates did match the old text (count 1 at base, 0 after), so they were not trivial; I also added anchors on the actual removed sentences (the Groups mode and just-in-time rows and "enforce online password re-validation"), recorded in BRACKET. The last anchor is now 1 after the judge fix, and BRACKET says so.

**4. [Judge fix, hunk 3] T3 changed.** The pinned T3 text starts "Password method; enforce online password re-validation." instead of "Password method only.". Every quote gate still holds.

**5. [Rule 2 - source gap] "Enrollment programs" had no SOURCES line.** T7 and T8 name the permission category; the fetched LAPS page carries it (lines 87, 167, 185 of the fetch) but SOURCES did not. I added those three shell-copied lines to S4 in the final commit. The judge's packet held SOURCES without them; it did not flag the category.

**6. [Process] The judge ran from the repository root, not the scratchpad.** `--setting-sources project` therefore loaded this repository's settings. The output holds only the table and the TOTALS line, with hunks=18 and 16+2=18, so I kept it.

**7. [Process] The packet commit also carried BRACKET** (its needle-scan line), so the four commits each hold one scan line.

**8. [Process] The apex ran with `CHECK_PHASE_NESTED=` set to empty** rather than unset. It took 122 s and ran all 117 checks.

## Hand-back facts

- The saved `psso2.md` is a Learn 404 page; the "Currently, **Standard** and **Admin**" quote lives on the configure-platform-sso-scenarios-macos page (S1, 2 occurrences). The mSCP `main` branch has no `baselines/cis_lvl1.yaml`; `tahoe` is used.
- The pipeline doc links `installomator.com`; the GitHub API reports `installomator.org` as the homepage. Not edited.
- My own `grep -rlE` for `Local admin(istrator)? password`, `AttemptAuthentication` and `RequireAuthentication` over `docs/` finds only guides 07, 08, 03, `macos-lifecycle/00-ade-lifecycle.md` and recipe 12; guide 03, recipe 12 and the lifecycle doc use them in Password-method or rotation-interval contexts and repeat none of the E1 to E4 claims. No doc still says "just-in-time admin" or "Show local administrator password".
- Guide 08's NUAL table and the note under it still say `Groups` is an allowed value ("the allowed values are Standard / Admin / Groups only", line 303). T5 now says Intune does not support `Groups` for either mode. That is the Apple schema versus Intune distinction, left as planned; the verifier may want to read lines 303 to 305 together.
- Runbook 37 Path B: whether the secure-token-less LAPS account can unlock FileVault or reset a secure-token user's password has no source in this run, so no sentence says it.
- Orchestrator-owned and not touched: ROADMAP.md, STATE.md, REQUIREMENTS.md, this SUMMARY, the PLAN. Nothing is pushed.

## Known Stubs

None.

## Self-Check: PASSED

- Four commits exist and descend from the base (`git rev-list --count 5a80462..HEAD` = 4).
- The seven docs, the TSV, and the five quick-directory files exist; only the seven docs and the TSV differ from the base outside `.planning/`.
- T1-DOCS-OK, GATES-EQUAL, T2-DOCS-OK, T2-SCOPE-GATES-OK, T3-RECORD-OK and STYLE-OK all printed.
