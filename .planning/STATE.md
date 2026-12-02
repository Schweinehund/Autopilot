---
gsd_state_version: "1.0"
milestone: v1.23
milestone_name: phase summary (Phases 160-167) — IN PROGRESS
current_phase: "161.10"
current_phase_name: macOS Location Services enforcement recipe through Intune (scheduled shell script, time zone, Setup Assistant pane)
status: executing
stopped_at: Completed 161.9-05-PLAN.md
last_updated: "2026-12-02T21:12:50.141Z"
last_activity: 2026-12-02
last_activity_desc: Phase 161.10 execution started
state_head: ac528aac5d8aab9d4c5d08e210413ad513c0f72f
progress:
  total_phases: 18
  completed_phases: 2
  total_plans: 63
  completed_plans: 55
  percent: 11
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-11-21 after Phase 161.1)

**Core value:** IT teams can independently provision, troubleshoot, and manage Windows, macOS, iOS/iPadOS, Android, and Linux devices through Microsoft Intune / Entra ID without escalating to engineering — and find those answers as clean, correctly-cited results in the Copilot Studio / SharePoint knowledge base. As of v1.22 the corpus reads as one voice under a single adopted writing standard, proven not to have changed any document's meaning, with the standard carried forward into how new documents are authored.
**Current focus:** Phase 161.10 — macOS Location Services enforcement recipe through Intune (scheduled shell script, time zone, Setup Assistant pane)

## Current Position

Phase 161.9 (macOS secure baseline recipe through Intune, inserted 2026-11-27 under /goal, Jira RTS-1041) — PLANS 1-5 COMPLETE 2026-11-28, VERIFIED human_needed (4/4), SECURED 48/48 (0 open), code review (0 critical, 6 warnings, 5 info) and ponytail (PT-1..PT-12) dispositioned: WR-02..05 and PT-1..PT-7 fixed in quick 261128-cfx (leaf now 7 checks), the rest in backlog 999.39 (WR-06 is 999.34); owner pilot declined 2026-11-28 and owed as UAT test 1, recipe 21 Draft; owner ruled the DDM Passcode fallback stays pilot-only (D-09 unchanged). After PLANNED (5 sequential plans, checker 0 blockers, decision coverage 31/31) and DISCUSSED: grill tree Q1-Q28, Finder 42 / Adversary disproved 8 and downgraded 10 / Referee 36 real (0 Critical, 13 Medium, 23 Low) and 6 false positives plus Q29-Q34, CONTEXT D-01..D-31, SBL-01..03; next /gsd-plan-phase 161.9. Its D-06 plan corrects guide 03 (Firewall :259, :267, :269; Gatekeeper :277; Restrictions pointer), guide 06:61 and recipe 13 (:116, :118 and one Step 4 line), bracketed by the named validators and the content-pin diff.

Phase 161.8 (macOS Microsoft 365 apps deployment and configuration documents through Intune, inserted 2026-11-27 under /goal, Jira RTS-1038) — PLANS 1-5 COMPLETE 2026-11-27, VERIFIED human_needed (5/5), SECURED 47/47 (0 open), ponytail PT-1..PT-7 fixed (quick 261127-hhm) and PT-8..PT-11 plus code review WR-01..WR-04 in backlog 999.32, owner pilot DECLINED 2026-11-27 and owed as a verify-work human test: recipe 20 (RE-255) and guide 14 (RE-256) stay Draft with their `[PILOT]` tags unread (leaf 7/7, apex 117/0/0, registry 250 rows, Approved 238, canaries 250 and 238, ledger found 234 missing 0 after ponytail row M235), OFC-01, OFC-02 and OFC-04 flipped in Draft-allowed form, the Phase 161.8 carry-forwards block below holds the hand-offs; next /gsd-verify-work 161.8 (pilot UAT) and /gsd-secure-phase 161.8 after any pilot write-back (161.8-05: post-wave comparison, identifier and tenant counts 0, D-31 scope notes on Phase 167 success criterion 3 and HARN-04 and the needle list landed before the checkpoint, decline recorded after it; 161.8-04: one fresh claude -p judge over recipe 20, guide 14 and 25 changed ranges read TOTALS entries=384 supported=362 not_supported=22 with 15 fixes accepted and 7 Document C entries declined by word-diff proof, one read-only adversarial review confirmed 38 findings and every one is dispositioned (32 accepted, 2 declined, 2 blocked on owner rulings M-4 the D-06 Mac-with-Office reading and M-5 pilot-first on the shared profile, 1 deferred by the four-file cap to /gsd-quick, 1 Medium not itemized by the report), the Critical Folder Backup rollback fixed, ledger now 233 rows found 233 missing 0, leaf 7 PASS, check-phase-161.5 8 PASS and the 161.5 quote checker found 250 at baseline; four decision problems (D-08 with D-27, D-20, D-05 with D-04, D-06) go to the owner before the 161.8-05 pilot; 161.8-03: recipe 17 and guide 13 now describe one Microsoft AutoUpdate profile shared with recipe 20, dated pilot lines byte-identical by content hash, check-phase-161.5 8 PASS and the 161.5 quote checker found 250 missing 0 equal before and after, the leaf at 7 PASS with 29 wiring pairs, OFC-03 flipped, owner sentence below at the 2026-11-26 note; 161.8-02: recipe 20 RE-255 and guide 14 RE-256 landed as Draft with the filename-map canary at 250, check-phase-161.8 at 7 PASS, the four plan-02 surfaces wired with exact numstat, apex 117/0/0 in 105 s, ledger found 222 missing 0, no requirement flipped; 161.8-01: GATE-BASELINE at c9e96425 with apex 117/0/0 in 103 s, ledger found 220 missing 0, GUID/serial/tenant counts 0, preference surface re-measured at 138 summed entries, ROADMAP line 31 now 48/48 across 16 phases, 161.4 scope note and backlog 999.24-999.31 landed, check-phase-54 32/0/0 both sides, no requirement flipped; execution closed at 161.8-05) after PLANNED (5 sequential plans, checker 0 blockers and 2 budget warnings dispositioned, decision coverage 34/34) after DISCUSSED: grill tree Q1-Q24, Finder 49 / Adversary disproved 1 and downgraded 6 / Referee 48 real incl. 3 Critical plus Q25-Q41, CONTEXT D-01..D-34, OFC-01..04. Its D-18 plan edits recipe 17 and guide 13 (the Microsoft AutoUpdate profile lines, dated [PILOT] lines untouched); the owner is told before the 161.5-05 pilot resumes at Step 7. Owner tenant action (not docs): the tenant's Defender Microsoft AutoUpdate profile is renamed and extended only by the owner, after the D-06 reading.
Phase: 161.10 (macOS Location Services enforcement recipe through Intune (scheduled shell script, time zone, Setup Assistant pane)) — EXECUTING (inserted 2026-12-02 under /goal, Jira RTS-1048; CONTEXT D-01..D-31, five sequential plans)
Plan: 5 of 5 (161.10-01 to 161.10-04 done: fact-check judge 218 entries 10 not supported, 8 fixed and 2 ledger repairs; adversarial review 18 confirmed, 16 fixed, 1 deferred (M4, unhedged "turns on" in the index row, overview line and recipe 21 See Also, owed to /gsd-quick), 1 declined; ledger 126/0; apex 117/0/0)
Status: Executing Phase 161.10
Phase: 161.9 (macOS secure baseline recipe through Intune (firewall, Gatekeeper, screen lock and login window, restrictions)) — PLANS 1-5 COMPLETE 2026-11-28, owner pilot DECLINED 2026-11-28 and owed as a verify-work human test: recipe 21 (RE-257) stays Draft with every `[PILOT]` tag unread (leaf 6/6, judge 239/245 with 6 fixed, adversarial 22 confirmed 20 fixed and 2 declined, apex 117/0/0, registry 251 rows, Approved 238, canaries 251 and 238, ledger found 169 missing 0); SBL-01 and SBL-03 flip in Draft-allowed form at the 161.9-05 boundary, SBL-02 closed at 161.9-03; the Phase 161.9 carry-forwards block below holds the hand-offs; next /gsd-verify-work 161.9 (pilot UAT), then the /goal phase-close activities and /gsd-secure-phase 161.9
Plan: 5 of 5 complete (161.9-01 to 161.9-05 done)
Status: Phase 161.9 plans complete; verification, code review and secure-phase owed
Phase: 161.7 (macOS FileVault disk encryption recipe through Intune) — PLANS 1-4 COMPLETE, owner pilot DECLINED 2026-11-26 and owed as a verify-work human test: recipe 19 (RE-254) stays Draft with its 27 `[PILOT]` tags unread (leaf 6/6, judge 152/158 with 6 fixed, adversarial 19 confirmed and applied, diff-scoped judge 18/19 with E11 fixed, apex 117/0/0, registry 248 rows, Approved 238, canaries 248 and 238); FVE-01 and FVE-02 flipped in Draft-allowed form; 161.7-04 closed with the Phase 161.7 carry-forwards block below; next /gsd-verify-work 161.7 (pilot UAT) and /gsd-secure-phase 161.7 after any pilot write-back. Open tenant action (owner, not docs): the only macOS FileVault policy found (name searches FileVault, Encrypt, FDE, Disk; Endpoint security disk encryption holds only Windows BitLocker policies) has an enrollmentProfileName filter listing two profile names, and the enrollment profile the owner created for the Defender Macs is not one of them; the owner answered that the Defender Macs are covered, which conflicts with that filter unless another policy carries FileVault settings under a different name (not checked: settings inside other Settings Catalog policies) or the filter changed; the enrollment profile list read on 2026-11-26 (17 rows) did not show the owner's profile, so that list is partial or stale. Ask the owner what covers them. Phase 161.6 (macOS software update enforcement recipe using declarative device management (DDM) through Intune) — VERIFIED human_needed (5/5), SECURED 29/29; OWNER PILOT IN PROGRESS; the Plan, Status and Next lines below are its record.
Plan: 5 of 5 complete. The owner first declined the pilot, then started it on 2026-11-25 (browser-driven, recipe 18 Steps 1-6); UAT test 1 in 161.6-UAT.md is the pilot record (notes 2 and 3).
Status: Pilot done so far, all readings committed to recipe 18 as bold [PILOT]: Step 1 (two legacy update profiles found, neither assigned), Step 2 (pilot group assigned, 2 Macs; broad group created as a Dynamic Device group, rule device.deviceOSType -eq "MacMDM", pilot excluded at policy assignment), Step 3 values (Delay in Days pilot 3 / broad 10, Install Time 12:00, deferrals pilot 2 / broad 7 for minor, major and system, Notifications default true), Steps 4-5 pilot policies created and assigned to the pilot group only (Software Update Settings: deferrals 2, Download / Install OS Updates / Install Security Update AlwaysOn, Program Enrollment AlwaysOff; Enforce Latest: Delay 3, Install Time 12:00). Readings: catalog names and preview / (Unsupported) labels; Enforce Latest scheduled a major upgrade (26.5.2 to 27.2.1, notification text recorded); Delay in Days counted from policy creation for an already-posted update; deadline shown in the notification, not in System Settings (Verification pass rule amended to read the notification); automatic update controls on and greyed out and no beta option while enforcement assigned; Supervised Yes for both pilot Macs. Tenant object names are in the Intune admin center (policies named "macOS - DDM Software Update Settings - Pilot" and "macOS - DDM Enforce Latest - Pilot").
Next (resume here): (1) read in Intune whether both pilot policies report Success and the pilot Mac's per-device "macOS software updates" report (current version, pending version, install state, install reason); (2) after the scheduled deadline 2026-11-29 12:00 local, ask the owner whether the 26.5.2 pilot Mac upgraded to 27.2.1 on its own and its OS version after; (3) if both pass, create the broad group's two policies (Delay 10, deferrals 7, same other values) assigned to the broad group with the pilot group under Excluded groups; record each reading in recipe 18, run the leaf, check-phase-54, C17, nav-hub and check-prose-style, commit; (4) then the D-24 status decision (Approved only if the pilot passed; flip-then-register with the publish canary 238 to 239 in one commit) via /gsd-verify-work 161.6. Before any further pilot write-back the SECURITY carried obligation applies: no tenant, device or user names in docs; land backlog 999.16 or re-run /gsd-secure-phase 161.6 after write-back. 161.5-05, 161.3-04 and 161-04 are still paused at owner checkpoints.
Also in progress (2026-11-26): (a) Phase 161.5-05 recipe 17 owner pilot: Steps 1-6 done and committed as [PILOT] (e9cc4fe7, 8db992eb, 55cbe4c9, 5efbce24, 05093bbc): real_time, no other filter, no existing MAU profile, the five profiles at 6f37485b plus the Defender MAU profile and com.microsoft.wdav.xml (tamper audit) in the owner's Downloads folder (defender-mac-profiles), seven Custom profiles created on Device channel and assigned to the Defender profiles group (0 devices at creation). Resume at Step 7: once a Mac enrolls into that group, read all seven profiles' check-in reports for Succeeded and the owner's `sudo profiles show -type configuration` output, then Step 8 onboarding. Before Step 7 resumes (Phase 161.8 plan 03, 2026-11-27): recipe 17 and guide 13 now name the Microsoft AutoUpdate profile without the Defender prefix and describe it as one profile shared with recipe 20; the profile already uploaded is unchanged and Step 7 needs no new action; renaming the tenant's profile to match and extending it with the Office records are owner actions, taken only after recipe 20 Step 3's reading and after confirming which Macs the Defender profiles group reaches. The owner plans to wipe and ADE re-enroll the pilot Mac for the SentinelOne and GlobalProtect pilots; recipe 18's 26.5.2 pilot Mac must not be wiped before the 2026-11-29 deadline. (b) Phase 161.7 (macOS FileVault recipe, inserted 2026-11-26 under /goal): discuss done (grill tree, Finder 37 / Adversary / Referee 36 real, CONTEXT D-01..D-31, D-02 amended to no scoped correction), FVE-01..02, Jira RTS-1034; next /gsd-plan-phase 161.7. Owner answered on 2026-11-26 which enrollment profile the Defender Macs use; see the open tenant action on the Phase line.
Last activity: 2026-12-02 -- Completed 161.10-04 (one fresh judge 218/208, adversarial review 18 confirmed 16 fixed; script fence ls_changed fix plus a sixth stubbed case in the leaf)
Last activity: 2026-12-02 -- Completed 161.10-03 (guide 02 row Show plus skip key, end-user sentence, recipe 18 and 21 See Also; verify-meaning 1 finding dispositioned; LOC-02 flipped)
Last activity: 2026-12-02 -- Completed 161.10-02 (recipe 22 RE-259 Draft: ten Steps, seven Ask-the-admin blocks, both script fences checked by the leaf; index and overview wiring; ledger 120/0)
Last activity: 2026-12-02 -- Completed 161.10-01 (pre-edit gate baseline, ledger and line-label proofs, RE-259 / docs/recipes/22-mac-location-services.md / title adopted, LOC-01..03 verified unchecked)
Last activity: 2026-12-02 — Phase 161.10 execution started
Last activity: 2026-12-02 - Completed quick task 261202-cua: macOS end-user guide RE-258 Draft (commits 945288cb, b87d9302, 4bbad1eb; apex 117/0/0)
Last activity: 2026-11-28 -- Completed 161.9-05 (post-wave gates, D-28 notes and needle list, owner declined the recipe 21 pilot 2026-11-28, recipe 21 stays Draft, SBL-01 and SBL-03 flipped Draft-allowed, carry-forwards block written)
Last activity: 2026-11-28 -- Completed 161.9-04 (fact-check rubric and 211979-byte packet, one fresh judge 245 entries 6 not SUPPORTED all fixed, one read-only adversarial review Referee confirmed 22 findings 20 fixed 2 declined, ledger 169 rows, apex 117/0/0; carry-forwards: index and overview carry no pilot marker for recipe 21, L2 runbook 11 firewall lines stay with backlog 999.37, verify-meaning against the 161.9-03 BASE lists three STATE.md and REQUIREMENTS.md findings from the 03 close-out, D-10 and D-13 premises were wrong)
Last activity: 2026-11-28 -- Completed 161.9-03 (guide 03 Firewall and Gatekeeper corrections, guide 06 row, recipe 13 cells and Stealth Mode caution, D-06 style judge 13 hunks 9 preserved 4 dispositioned, 18-gate bracket equal, apex 117/0/0; SBL-02 closed)
Last activity: 2026-11-28 — Completed 161.9-02 (recipe 21 RE-257 Draft with 18 Case 2 blocks, registry row, filename-map canary 251, six-check leaf, index and overview wiring; apex 117/0/0 in 103 s)
Last activity: 2026-11-27 - Completed 161.8-05 (post-wave gates, D-31 notes and needle list, owner declined the recipe 20 pilot 2026-11-27, recipe 20 and guide 14 stay Draft, OFC-01/02/04 flipped, carry-forwards block written); after quick task 261127-hhm (161.8 ponytail PT-1 to PT-7)
Previous activity: 2026-11-25 - recipe 18 owner pilot Steps 1-6 and Verification readings (commits 001e761e, c7e2b4fd, dbe8cc16, 11795422, 42976f81).

## Performance Metrics

**Velocity across milestones:**

- v1.0: 10 phases, 24 plans — shipped 2026-04-10
- v1.1: 9 phases, 18 plans — shipped 2026-04-13
- v1.2: 6 phases, 20 plans — shipped 2026-04-15
- v1.3: 8 phases, 44 plans — shipped 2026-04-19
- v1.4: 9 phases, 40 plans — shipped 2026-04-24
- v1.4.1: 5 phases, 33 plans — shipped 2026-04-25
- v1.5: 14 phases, 101 plans — shipped 2026-05-07
- v1.6: 5 phases (62-66), 30 plans — shipped 2026-05-25
- v1.7: 4 phases (67-70), 15 plans — shipped 2026-05-29
- v1.8: 4 phases (71-74), 13 plans — shipped 2026-06-08
- v1.9: 8 phases (75-82), 19 plans — shipped 2026-06-22
- v1.10: 6 phases (83-88), 16 plans — shipped 2026-06-24
- v1.11: 5 phases (89-93), 13 plans — shipped 2026-06-26
- v1.12: 2 phases (94-95), 5 plans — shipped 2026-06-26
- v1.13: 5 phases (96-100), 14 plans — shipped 2026-06-29
- v1.14: 12 phases (101-112), 38 plans — shipped 2026-07-02
- v1.15: 7 phases (113-119), 40 plans — shipped 2026-07-06
- v1.16: 6 phases (120-125), 38 plans — shipped 2026-07-10
- v1.17: 3 phases (126-128), 11 plans — shipped 2026-07-11
- v1.18: 6 phases (129-134), 17 plans — shipped 2026-07-20
- v1.19: 4 phases (135-138), 12 plans — shipped 2026-08-04
- v1.20: 6 phases (139-144), 44 plans — shipped 2026-08-18
- v1.21: 9 phases (145-153), 48 plans, 131 tasks — shipped 2026-08-30
- v1.22: 6 phases (154-159), 43 plans, 130 tasks — shipped 2026-09-10 (10 days, 2026-08-31 → 2026-09-10)

**Per-plan duration history (v1.0–v1.22):** archived per milestone in `.planning/milestones/vX.Y-phases/*/*-SUMMARY.md` frontmatter and in `.planning/MILESTONES.md`. v1.22's 43-row per-plan table lived here through the close and is reproducible from the archived summaries (`grep -h '^duration:' .planning/milestones/v1.22-phases/*/*-SUMMARY.md`). Re-populated per-plan as v1.23 phases execute.
**Per-Plan Metrics:**

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 160 P01 | 12min | 2 tasks | 3 files |
| Phase 160 P02 | 3h10min | 6 tasks | 8 files |
| Phase 160 P03 | 30min | 3 tasks | 2 files |
| Phase 161 P01 | 16min | 3 tasks | 4 files |
| Phase 161 P02 | 15min | 3 tasks | 5 files |
| Phase 161 P03 | 35min | 3 tasks | 3 files |
| Phase 161.1 P01 | 58 min | 3 tasks | 5 files |
| Phase 161.1 P02 | 45 min | 2 tasks | 42 files |
| Phase 161.1 P03 | 25 min | 2 tasks | 6 files |
| Phase 161.1 P04 | 15 min | 2 tasks | 4 files |
| Phase 161.1 P05 | 30 min | 2 tasks | 7 files |
| Phase 161.1 P06 | 6 min | 2 tasks | 7 files |
| Phase 161.1 P07 | 13 min | 2 tasks | 6 files |
| Phase 161.1 P08 | 20 min | 2 tasks | 5 files |
| Phase 161.1 P09 | 14 min | 3 tasks | 9 files |
| Phase 161.1 P10 | 8 min | 2 tasks | 2 files |
| Phase 161.1 P11 | 10 min | 2 tasks | 10 files |
| Phase 161.1 P12 | 51 min | 2 tasks | 26 files |
| Phase 161.1 P13 | 20 min | 3 tasks | 9 files |
| Phase 161.2 P01 | owner-gated | 3 tasks | 5 files |
| Phase 161.2 P02 | 25min | 1 tasks | 3 files |
| Phase 161.2 P03 | 25 min | 2 tasks | 7 files |
| Phase 161.2 P04 | 30 min | 2 tasks | 4 files |
| Phase 161.2 P05 | about 1 hour | 2 tasks | 8 files |
| Phase 161.2 P06 | 8 min | 2 tasks | 1 files |
| Phase 161.2 P07 | 4 min | 1 tasks | 3 files |
| Phase 161.2 P08 | 17 min | 2 tasks | 10 files |
| Phase 161.2 P09 | 50 min | 3 tasks | 23 files |
| Phase 161.2 P10 | 75 min | 3 tasks | 12 files |
| Phase 161.3 P01 | 16 min | 3 tasks | 5 files |
| Phase 161.3 P02 | 20 min | 3 tasks | 12 files |
| Phase 161.5 P01 | 40min | 3 tasks | 5 files |
| Phase 161.5 P02 | 2h | 3 tasks | 7 files |
| Phase 161.5 P03 | 25 min | 3 tasks | 12 files |
| Phase 161.5 P04 | 35 min | 3 tasks | 11 files |
| Phase 161.6 P01 | 12 min | 2 tasks | 4 files |
| Phase 161.6 P02 | 25 min | 3 tasks | 11 files |
| Phase 161.6 P03 | 25 min | 3 tasks | 9 files |
| Phase 161.6 P04 | 37 min | 3 tasks | 13 files |
| Phase 161.6 P05 | 15 min | 3 tasks | 4 files |
| Phase 161.7 P01 | 20 min | 2 tasks | 4 files |
| Phase 161.7 P02 | 31 min | 3 tasks | 14 files |
| Phase 161.7 P03 | 48 min | 3 tasks | 12 files |
| Phase 161.7 P04 | 25min | 3 tasks | 4 files |
| Phase 161.8 P01 | 25min | 2 tasks | 3 files |
| Phase 161.8 P02 | 26min | 3 tasks | 12 files |
| Phase 161.8 P03 | 15min | 2 tasks | 5 files |
| Phase 161.8 P04 | 50min | 3 tasks | 13 files |
| Phase 161.8 P05 | 55min | 3 tasks | 5 files |
| Phase 161.9 P01 | 14 min | 3 tasks | 3 files |
| Phase 161.9 P02 | 31 min | 3 tasks | 8 files |
| Phase 161.9 P03 | 25 min | 3 tasks | 9 files |
| Phase 161.9 P05 | 40min | 3 tasks | 5 files |

## Accumulated Context

### Decisions

**Carried-forward durable architectural decisions (v1.14–v1.22):**

- Sequential-on-main-tree per `use_worktrees:false`; atomic harness commits; frozen-aware via `_lib/frozen-at-close.mjs`; non-current-milestone predecessor frozen surfaces BYTE-UNCHANGED except explicitly-scoped, recorded D-00a exceptions (v1.22 recorded one: `check-phase-135.mjs`'s `RECIPE` check, Phase 155).
- WINDOWS-CLONE-DEEPNEST-TIMEOUT-01: Linux GHA chain validators authoritative (held v1.12–v1.22); the within-apex curve stays healthy (~2 min for `check-phase-159` at HEAD, 117 checks).
- Adversarial review at discuss-phase for gray-area scoping decisions (user memory `feedback_adversarial_review_preference.md`).
- Back-anchor pin recovery precedent (V117→V121; **V122 due at the v1.23 close**): recover the close-gate SHA via the subject-line pair discriminator `git log --all --format="%H|%s" | awk -F'|' '$2 ~ /vX\.Y/ && $2 ~ /MILESTONE CLOSE/'`, count=1 — never the dual-token `--grep --all-match` form. Insert strictly **before** the `V14` entry; `V-140-V14PIN` asserts `V14` stays the object's last key.
- A later `check-phase-N` validator can pin an earlier one's EXACT call-site string verbatim — grep before editing any frozen validator line (memory `reference_frozen_callsite_pinning.md`).
- Archival-drift close blocker: archiving `.planning/phases/NNN/` can break predecessor validators reading hardcoded `phases/` paths — scan for archived-path reads and re-run the apex on the moved tree before committing at every close (memory `reference_archival_drift_close_blocker.md`). v1.22: zero drift, fourth consecutive close.
- `.planning/REQUIREMENTS.md` is never deleted at close — `check-phase-54.mjs` live-reads it and `.planning/ROADMAP.md` (`V-54-21` negative filename assertion, `V-54-32` non-empty). Baseline `check-phase-54` on both sides of any rewrite of either file.
- Both `gsd query phase.complete` (on a milestone's last phase) and `gsd query milestone.complete` re-derive STATE.md's `milestone_name:` from the first `### vX.Y …` ROADMAP sub-heading — if it still says "— IN PROGRESS", that is what lands. Grep the frontmatter after either call and restore by hand (memory `reference_phase_complete_mis_derives_milestone_name.md`).
- Recipe promotion is flip-then-register: the publish bundle's `checkDivergence` guard fail-closes on a registry-Approved row whose frontmatter still reads Draft (Phase 155, owner-ruled 2026-09-02). Recipe executable assets live outside `docs/` under `assets/recipes/NN-*/`, referenced by relative path and enforced by the corpus link checker.
- `KEEP_LINE` is the only thing protecting a hand-adjudicated style revert; a blanket TSV row that splits a real label pair is deleted from the TSV, not worked around. Always pass `_CONTENT-PINS.txt` to `sweep3.py`. The narrow `INTRODUCED=0` reading of `verify2.py` is the gate signal; its Part A counts move at every measurement by construction.
- `must` is the dangerous style rewrite, not the flattened assertion — STRENGTHENED outnumbered INVERTED 26 to 19; passive→active is the only rule that can invent a fact. "Never mandate a rule set whose checker cannot report zero on work already accepted" is now written into `docs/_standards/EEE-SOP-standard.md`.
- A written audit log is not evidence — verify any claimed fix against git history (`audit-claimed-fixes.mjs` per-claim before/after counts; `git log -S` is the wrong pickaxe for a string removed and re-added in equal measure). Live measurement supersedes every carried figure, and a zero delta is itself a recorded result.
- A negative control must derive its needle in-process and report counts only — a command or table row that quotes the value it asserts is absent both leaks it and inverts its own verdict (`VERIFIER-SECRET-ECHO-CLASS`; recurred at two sites in v1.22).
- Line numbers are convenience pointers, never identity; coordinate rows go stale inside their own phase.

*(Full v1.0–v1.22 execution-decision logs are archived in `.planning/milestones/vX.Y-MILESTONE-AUDIT.md`, `.planning/MILESTONES.md` and each milestone's `vX.Y-ROADMAP.md`. The per-plan D-NN decision ledger for v1.22's own Phases 154-159 lives in `.planning/milestones/v1.22-phases/*/*-SUMMARY.md`, `159-EVIDENCE.md` and `.planning/milestones/v1.22-ROADMAP.md`.)*

- [Phase 160]: D-28 amendment appended to ROADMAP SC2 and REQUIREMENTS LIC-02 by direct Edit (D-39 carve-out); 160-GATE-BASELINE.json records a genuine ROADMAP.md byte-count drift from 160-DRAFTS.md caused by an intervening plan-authoring commit, unrelated to the edit target. — Pre-edit baseline and the SC2/LIC-02 amendment must both land before 160-02/160-03 touch the corpus; check-phase-54 32/0 both sides confirms the amendment did not break a live-read assertion.
- [Phase 160]: Task 1 pilot licensing checkpoint resolved DECLINED (2026-09-14); LIC-01 flipped at the plan boundary regardless per D-30
- [Phase 160]: Task 4 fact-check round 1 failed mostly due to an incomplete packet (missing source table + pre-edit RE-237 citations), not content defects; corrected packet reached 34/38 then 4/4 PRESERVED
- [Phase 160]: Task 5 remedy-cell hedge wording tuned from a flat 'until confirmed otherwise' assertion to a neutral 'targeting' label after the meaning-preservation judge flagged a certainty downgrade (WEAKENED -> PRESERVED)
- [Phase 160]: 160-03: Notes-cell rewrite judged with a hand-built claude -p packet (zero modals; automated judge-packets.py would emit nothing); returned PRESERVED as process 6 of the phase's fact-check/judge count
- [Phase 160]: 160-03: no new fact-check round ran for the ruling clause or new blockquote; both reuse 160-02-cleared sentences, named explicitly by 160-FACTCHECK.md round/entry number in 160-EVIDENCE.md
- [Phase 160]: 160-03: post-edit apex check-phase-159.mjs 117 PASS / 0 FAIL at 119s, matching plan 01's 116s pre-edit anchor -- Phase 160's three plans introduced zero structural drift
- [Phase 161]: No requirements.mark-complete call was made in 161-01; requirements: [] is the sole flip control, VND-01/02/03 remain unchecked — cmdRequirementsMarkComplete has no dry-run parameter and would flip VND-02/VND-03 before their content exists (D-40)
- [Phase 161]: The four D-27 amendment strings were extracted programmatically from 161-DRAFTS.md's fenced blocks and appended via exact-match line replacement rather than retyped — eliminates transcription risk for byte-exact strings up to 1,850 characters (D-27, D-38, D-55, D-56)
- [Phase 161]: Phase 161 Plan 02: E-N3 header wrap used the pre-authorized alternate break to keep the mandated single-line needle intact, producing a zero-deletion NOTICE diff instead of the expected one-line replace
- [Phase 161]: Phase 161 Plan 02: employer-name scrub needle derived in-process from an out-of-repository staging file (never persisted in the repo, per Phase 155-03's own design); count 0 across all files this plan creates or edits
- [Phase 161]: Phase 161 Plan 03: three fresh-context confirmation rounds (D-52 cap) all found zero PROTECTED-list breaches in RemoveBloat.ps1; the round-3 residual (a Dell hardcoded-path uninstaller trio and one registry write) was folded into the README and recorded as a named open finding on the README surface itself, not only in the evidence file — D-52 requires a suppressed residual never be the outcome at the round cap
- [Phase 161.1]: 161.1-01: owner confirmed the published-contract triples as proposed (RE-244/245/246, recipe filenames 11-/12-/13-, three D-08 titles) on 2026-11-18
- [Phase 161.1]: 161.1-01: the D-53 note on Phase 167 SC3 and HARN-04 uses the marker [SCOPE NOTE, D-53], so the SUCCESS-CRITERION AMENDMENT count stays 3 and 3 for 161-04
- [Phase 161.1]: 161.1-02: A6 RESOLVED against Google's policy source (array of strings, com.google.Chrome plist and profile identifier); pilot Mac keeps one Chrome extension install test
- [Phase 161.1]: 161.1-02: D-38 candidate list is exactly three entries (TLS host list WRONG, DF-9 device-group remedy, account-creation-actor claim); recipes state only CONFIRMED or REFINED ledger rows
- [Phase 161.1]: 161.1-03: RE-244 registered as the first Draft registry row; filename-map canary 238, publish-bundle canary stays 237; check-phase-161.1 leaf is standalone (9 checks, no chain, no process launch)
- [Phase 161.1]: 161.1-04: Step 7 states both Microsoft assignment-filter statements and recommends no filter on the three policies
- [Phase 161.1]: 161.1-04: rollback rung 2 states only the macOS 13 and 14 device steps Microsoft documents and says the page has none for macOS 15 or later
- [Phase 161.1]: 161.1-04: Account settings step links the enrollment-profile guide only so recipe 11 names no creator of the first local account (D-49)
- [Phase 161.1]: Recipe 12 states no MFA-registration prerequisite; only DF-3 per-user MFA, scoped to the Password method
- [Phase 161.1]: D-47 note names the two 2019 iMacs as Macs Apple's T2 list does not name, since the absence row C-127 is an inference
- [Phase 161.1]: 161.1-06: Step 6 states no until-next-sign-in claim about FileVault Defer; no ledger row says when Defer finishes (C-076, C-284 cited)
- [Phase 161.1]: 161.1-06: DF-9 conflict class in recipe 13 Step 1 is hedged (found no Microsoft page, C-212 NOT FOUND) and deferred to the rollout sign-in log
- [Phase 161.1]: 161.1-07: policy 1 starts with Include set to the pilot group and widens to All users at stage 3, resolving the plan's Step 7 action against D-43
- [Phase 161.1]: 161.1-07: the bootstrap exclusion is a group of users, and the recipe says it found no Microsoft page describing a device-group exclusion (C-218 NOT FOUND) instead of asserting a Conditional Access limit
- [Phase 161.1]: 161.1-08: pilot run 2026-11-19 on recipe 11 only; RE-244 promoted to Approved (canary 238); recipes 12 and 13 stay Draft, recipe 13 not exercised (policy 1 never created)
- [Phase 161.1]: 2026-11-21 owner ruling: recipes 12 (RE-245) and 13 (RE-246) stay Draft; UAT tests 1 and 2 recorded as deferred follow-ups, test 3 (recipe 11 path A1 + Touch ID, macOS 26.5.2) passed and landed as second-pilot [PILOT] lines (3483a04d, d5bf0f45)
- [Phase 161.1]: 161.1-10: DF-9 premise hedged to not confirmed in Microsoft documentation (pilot item 6 not found, no PILOT tag); remedy is a static user group of enrolling users, conditional on the sign-in log showing the block (D-44)
- [Phase 161.1]: 161.1-10: RE-124 and RE-205 left byte-unchanged; no WRONG ledger row names either and D-49 reaches RE-123 only
- [Phase 161.1]: 161.1-11: sentences stating a source is absent rest on NOT FOUND rows the build script refuses, so they map none reasoning and the judge checks their hedge wording
- [Phase 161.1]: 161.1-11: D-38 packet is built from the RE-123 git diff (changed line before and after), not retyped EVIDENCE summaries
- [Phase 161.1]: 161.1-12: an extract-gap fact-check verdict is fixed by widening the ledger quote to the verbatim saved passage and rebuilding the packet, not by rewriting a supported sentence
- [Phase 161.1]: 161.1-12: rewrites made after the third and last fact-check round carry a one-line note on each recipe and are open finding OF-1 until 161.1-13 re-checks them in a fresh process
- [Phase 161.1]: 161.1-13: the owner-run adversarial review (2026-11-20) confirmed 26 findings (1 critical, 11 medium, 14 low) and 14 false positives; 23 fixes applied, 3 accepted as hedges, none declined except recipe 12's part of finding 16; every fix is labeled not independently re-checked because the twelve-process fact-check cap was reached
- [Phase 161.1]: 161.1-13: phase outcomes in one line: pilot run 2026-11-19 on recipe 11 path A2 only, so RE-244 is Approved and RE-245 and RE-246 stay Draft; the DF-9 variant on RE-123 is hedged with a static user group remedy; the fact check was fresh-process (12 of 12, no NOT RUN)
- [Phase 161.1]: 161.1-13: recipe 13 makes the policy 2 group order a rule, not a test result: add a user only after Platform SSO registration completes and remove the user before any re-registration; Temporary Access Pass and the onboarding exclusion are not offered as bootstrap paths because no saved source says they meet or bypass the strength
- [Phase 161.1]: 161.1-13: the '161.1' CHAIN_EXTRA wiring and the apex count 126 (an assumption) are handed to Phase 167 in EVIDENCE; check-phase-159.mjs is byte-identical to the baseline SHA (D-53)
- [Phase 161.2]: 161.2-01: recipe 14 amended to RE-247 14-mac-sentinelone-agent.md H1 'Mac with SentinelOne Agent: Silent Intune Deployment' (adversarial review); admin guide RE-248 as proposed
- [Phase 161.2]: 161.2-02: ledger Doc column uses R14/G12/04; seed L-30 (staging token) not printed per D-47, L-26 not cited for the RemovableSystemExtensions consequence per D-45
- [Phase 161.2]: 161.2-03: management-host secrets pattern ends in a word boundary, proven by a negative control against the network-monitoring bundle ID — Without the boundary the pattern matches inside reverse-DNS bundle IDs a pilot may legitimately record
- [Phase 161.2]: 161.2-03: statements with no claim row are labelled reasoning or [ASSUMED], never promoted to fact — Site-token scope, ADE user-approved MDM and the universal package have only PILOT-ONLY or no ledger rows
- [Phase 161.2]: 161.2-04: token file name and path stay a placeholder in both scripts, marked [ASSUMED] (D-06); post-install removal carries an [ASSUMED] that the installer has read the token by then
- [Phase 161.2]: 161.2-05: admin guide 12 states no console click path, upgrade command or uninstall verb; console upgrade and uninstall behavior is labeled not documented in any citable source
- [Phase 161.2]: 161.2-05: decommission step (move the extension from NonRemovableFromUISystemExtensions to RemovableSystemExtensions before uninstall) is conditional on a pilot reading of an uninstall prompt
- [Phase 161.2]: 161.2-05: recipe 14 Sync sentence corrected to Microsoft's own statement (C-173); 161.2-09 re-reads it
- [Phase 161.2]: 161.2-06 pilot declined by the orchestrator under the owner /goal delegation (not personally answered); item 12 is no ruling; both documents stay Draft
- [Phase 161.2]: 161.2-08: triage-tree bullet for recipe 14 says not yet pilot-tested, not known-good (pilot declined)
- [Phase 161.2]: 161.2-09: judge runs use --setting-sources project; extract gaps fixed by widening ledger quotes; docs/index.md and 04-app-deployment.md residuals (OF-2, OF-3) carried to 161.2-10
- [Phase 161.2]: 161.2-10: pilot declined by the orchestrator under the owner /goal delegation, so recipe 14 and guide 12 stay Draft and nothing was promoted; publish-bundle canary stays 238
- [Phase 161.2]: 161.2-10: adversarial review ran 2026-11-22, 22 Referee-confirmed fixes all accepted and applied (C1 later-Mac gate gap, C2 token-file hardening); one fresh claude -p round judged them (Process 9, 9 of 12), post-round rewrites labelled not independently re-checked
- [Phase 161.2]: 161.2-10: fact-check mode was fresh-process claude -p (9 of 12 processes); the D-52 correction landed in 161.2-07 (the unsupported signing auto-detection parenthetical removed); docs/index.md recipe row hedged by owner delegation (OF-2 closed)
- [Phase 161.3]: 161.3-01: baseline SHA is 94d39fdd; the Jira hook mapping.json commit between plan creation and the run touches no validated surface
- [Phase 161.3]: 161.3-01: quote checker fails on malformed ledger rows as well as missing, empty, duplicate and unreadable ones
- [Phase 161.3]: 161.3-02: the recipe prints a corrected pre-install script and records each vendor template defect as a failure row; the FDA entry uses Authorization Allow read from codesign; the 03 VPN edit stays scoped to path, one softened bullet and a pointer
- [Phase 161.5]: 161.5-02: Defender-specific MAU profile copied from Microsoft's updates page; global xplat MAU file rejected (global ChannelName changes every MAU app)
- [Phase 161.5]: Plan 161.5-03: guide 13 states the sysext upload as this build's departure from Microsoft's Settings catalog step, and words macOS risk-based compliance from Microsoft's supported-platform list with absence tagged ASSUMED
- [Phase 161.5]: 161.5-04: judge verdicts from the 150-character excerpt window were closed with new ledger rows (25 added), all 32 judge and 41 adversarial dispositions accepted, review ran on the claude -p route with forked Adversary/Referee sharing context
- [Phase 161.6]: 161.6-01: plan verify counts a pre-existing em dash as added non-ASCII when a line is rewritten; net count (removed 2, added 1) shows no new non-ASCII byte, dash kept
- [Phase 161.6]: Recipe 18 title fixed as Mac with Declarative Software Updates: Intune Enforcement and Settings; all seven Ask-the-admin defaults labeled as this recipe's design defaults
- [Phase 161.6]: WARNING callouts in recipe 18 use the GitHub-alert form under the 200-character blockquote cap
- [Phase 161.6]: 161.6-03: guide 02's macOS 13 eligibility keeps the announcement's future tense (Intune announced MDM update support would end shortly after Apple OS 26 releases), never 'ended' (D-28, F8)
- [Phase 161.6]: 161.6-03: the fresh style judge's STRENGTHENED, drift and lost-fact findings (5 of 6) were fixed in the text; only the removed Apple Business Manager bullet was accepted as the intended D-02 change
- [Phase 161.6]: 161.6-04: a fact-check or review decline is recorded only after a word diff against the phase base shows the flagged text unchanged; the unchanged text goes to backlog 999.15
- [Phase 161.6]: 161.6-04: wording restored for the style judge keeps its words and gains a reasoning label when the fact-check judge faults it; all 36 adversarial findings were accepted
- [Phase 161.6]: Recipe 18 stays Draft: the owner declined the pilot on 2026-11-25 (relayed by the orchestrator; the executor did not see the dialog), so no status rule reading exists and no docs byte, registry row or canary changed
- [Phase 161.7]: 161.7-01: guide 03 links the SentinelOne guide by file name only (RE-248 ID count 0); the D-03 pin is the file-name link
- [Phase 161.7]: Plan 161.7-02: recipe 19 (RE-254) stays Draft, FVE-01 and FVE-02 not declared by this plan; canary 248, publish-bundle canary 238, leaf 6 PASS, apex 117/0/0 — Requirements flip in 161.7-04 after the fact check and the pilot (D-17)
- [Phase 161.7]: Await final configuration line cites Platform SSO recipes 11 and 12 only; D-29's Defender mention dropped because recipe 17 never mentions the setting — No corpus or saved-source statement supports the Defender half
- [Phase 161.7]: 161.7-03: the Step 5 device-group default stays (D-06) with Microsoft's device-group caution quoted beside it; the extend-row reach sentence is labeled reasoning (D-07)
- [Phase 161.7]: 161.7-04: owner declined the recipe 19 pilot 2026-11-26; recipe 19 stays Draft, canaries 248 and 238 unchanged, pilot owed as verify-work human test
- [Phase 161.8]: 161.8-01 committed on master in the main working tree as the sequential-executor instruction directs; no push, no branch rewrite
- [Phase 161.8]: Guide 04 carries neither RE-247 nor RE-248 as text (counts 0); check-phase-161.2 pins it by link, recorded as measured in the baseline
- [Phase 161.8]: 161.8-02 committed on master in the main working tree as the sequential-executor instruction directs; no push, no branch rewrite
- [Phase 161.8]: Outlook keys in guide 14 are labeled both (not new Outlook only) as reasoning, because the saved page carries no new-Outlook comment on those four rows; ledger rows M221 and M222 added
- [Phase 161.8]: 161.8-03: the Microsoft AutoUpdate profile is the primary name in recipe 17 and guide 13; recipe 17's copy instruction adds only Defender's record so recipe 20's Office records survive; dated pilot lines byte-identical by content hash
- [Phase 161.8]: 161.8-04: four-file cap on docs fixes read as at most four files touched; recipe 17 line 107 deferred to /gsd-quick, review Medium 4 and 5 blocked on owner rulings (D-06, D-04 with D-05)
- [Phase 161.8]: 161.8-04: Rung 2 follows D-21 (push 0, wait for check-in, then remove) with the removal labeled reasoning and PILOT; Folder Backup rollback removes the silent and wizard keys first (ledger M223)
- [Phase 161.8]: 161.8-05: the owner declined the recipe 20 pilot (2026-11-27), recorded from the orchestrator's relay of the owner's dialog answer; recipe 20 and guide 14 stay Draft, publish canary 238, no docs byte changed
- [Phase 161.8]: 161.8-05: needles re-measured at HEAD after two quick tasks edited docs and the ledger during the checkpoint wait; only the 161.8 quote checker moved (233 to 234)
- [Phase 161.9]: 161.9-01: RE-257 / docs/recipes/21-mac-secure-baseline.md / title Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune adopted by the orchestrator under the owner's /goal delegation (D-25) — One-way published-contract triple; next free RE ID and recipe number; recorded in 161.9-EVIDENCE Task 2 section
- [Phase 161.9]: 161.9-02: recipe 21 (RE-257, Draft) ships as a nine-step device recipe with four independently assignable objects and eighteen Case 2 Ask-the-admin blocks; the leaf floor equals the authored block count (D-16, PT-8) — The leaf carries no tenant check because the source todo holds no backtick span; its identifier guard is the GUID and serial rules with an empty allowlist; wiring pairs enter the leaf in the commit that lands each link; the filename-map canary is 251 and the publish-bundle canary stays 238 for a Draft row.
- [Phase 161.9]: 161.9-04: the fact-check judge round only labeled, re-quoted or tagged text, so it needed no ledger row, while the adversarial review found real source errors (Apple's Mac restrictions table has a Content caching row, the Security > Passcode and (Restrictions) catalog paths are iOS/iPadOS-tab text, guide 13 builds no device control) and fixed them from new ledger rows M56 and A109 to A113 — The index and overview carry no pilot marker for recipe 21 (finding L14 declined under the 161.9-02 wiring rule) and the L2 runbook 11 firewall lines stay with backlog 999.37 (L17); CONTEXT is not edited for the wrong D-10 and D-13 premises, and RESEARCH amendments 15 to 17 record them
- [Phase 161.9]: 161.9-03: guide 03 Firewall now points to Endpoint security > Firewall (macOS firewall profile) with the settings catalog route kept as a PILOT-tagged alternative, and states only the sourced sharing-services effect of Block all incoming connections; the management-traffic claim and check-in symptom are removed

### Pending Todos

- [2026-11-18] [docs] Document Knox Manage management of Galaxy Tab Active4 Pro and Active5 — [todo file](.planning/todos/pending/2026-11-18-document-knox-manage-management-of-galaxy-tab-active4-pro-an.md)
- [2026-11-20] [docs] Add macOS SentinelOne recipe and admin documentation — [todo file](.planning/todos/pending/2026-11-19-add-macos-sentinelone-recipe-and-admin-documentation.md)
- [2026-11-23] [docs] Add Intune PKCS certificate deployment document set — [todo file](.planning/todos/pending/2026-11-23-add-intune-pkcs-certificate-deployment-document-set.md)
- [2026-11-25] [docs] Add Android Microsoft Defender for Endpoint onboarding and configuration documents — [todo file](.planning/todos/pending/2026-11-25-add-android-defender-for-endpoint-onboarding-and-configuration-docs.md)
- [2026-11-25] [docs] Add iOS/iPadOS Microsoft Defender for Endpoint onboarding and configuration documents — [todo file](.planning/todos/pending/2026-11-25-add-ios-defender-for-endpoint-onboarding-and-configuration-docs.md)
- [2026-11-25] [docs] Add Linux Microsoft Defender for Endpoint onboarding and configuration documents — [todo file](.planning/todos/pending/2026-11-25-add-linux-defender-for-endpoint-onboarding-and-configuration-docs.md)
- [2026-11-25] [docs] Add macOS software update recipe using declarative device management (DDM) — [todo file](.planning/todos/pending/2026-11-25-add-macos-ddm-software-update-recipe.md)
- [2026-11-25] [docs] Add macOS Microsoft Defender for Endpoint onboarding and configuration documents — [todo file](.planning/todos/pending/2026-11-25-add-macos-defender-for-endpoint-onboarding-and-configuration-docs.md)
- [2026-11-25] [docs] Add macOS FileVault disk encryption recipe — [todo file](.planning/todos/pending/2026-11-25-add-macos-filevault-recipe.md)
- [2026-11-25] [docs] Add macOS secure baseline recipe (firewall, Gatekeeper, screen lock, restrictions) — [todo file](.planning/todos/pending/2026-11-25-add-macos-secure-baseline-recipe.md)
- [2026-11-25] [docs] Add Windows client Microsoft Defender for Endpoint onboarding and configuration documents — [todo file](.planning/todos/pending/2026-11-25-add-windows-defender-for-endpoint-onboarding-and-configuration-docs.md)
- [2026-11-25] [docs] Add Windows Server Microsoft Defender for Endpoint onboarding documents — [todo file](.planning/todos/pending/2026-11-25-add-windows-server-defender-for-endpoint-onboarding-docs.md)
- [2026-11-26] [docs] Add macOS Microsoft 365 apps and configuration recipe — [todo file](.planning/todos/pending/2026-11-26-add-macos-microsoft-365-apps-and-configuration-recipe.md)

### Blockers/Concerns

No open blockers. v1.22 shipped clean: 39/39 Validated, 6/6 phases verified, milestone audit `passed`, apex `check-phase-159` 117/0/0 measured before and after archival, three-axis re-audit owner-ruled all-green at `828df055` (240 jobs, 0 failures). `origin/master` carried `828df055` at archive time with the close-out commits and this archive pushed together with tag `v1.22` — re-measure `origin/master...master` at v1.23 scoping rather than assuming it still holds.

**Phase 160 carry-forwards (2026-09-15):**

- **The pilot device is still unactivated.** The owner declined the slmgr reading at 160-02 (still shows the activation watermark). The ruling is worded as the standard PLUS a MAK-entitlement prerequisite; no plan in v1.23 asserts an activation state until a device is actually activated. Shell Launcher re-test stays DEFERRED.
- **160-REVIEW.md left 2 advisory warnings on RE-237** (WR-01 unlinked "Reversibility notes" reference; WR-02 the new Standard row routes unconditionally to multi-app while the unchanged activation-status table still routes activated Enterprise to Shell Launcher) plus 2 info items. Not gaps against LIC-01/LIC-02; a `/gsd-code-review 160 --fix` or a Phase 161+ HYG task can take them.
- **`/gsd-secure-phase 160` not yet run** — security enforcement is active and no 160-SECURITY.md exists.

**Phase 161.1 carry-forwards (2026-11-20; phase COMPLETE 2026-11-21, verification passed, SECURITY 55/55 closed):**

- **Nothing owed from a declined step.** The pilot ran (2026-11-19, recipe 11, path A2), the fresh-process fact check ran (12 of 12 processes), and the adversarial review ran (2026-11-20, 26 confirmed findings, all dispositioned in `161.1-ADVERSARIAL.md`).
- **Recipes 12 and 13 stay Draft by owner ruling (2026-11-21).** Their UAT items are deferred follow-ups in `161.1-UAT.md`, not promoted to the ROADMAP backlog (owner choice). Recipe 13's policy 1 was never created on the pilot tenant and policy 2 was never tested. The new recipe 13 Step 10 item 3 test (does policy 2 stop the registration sign-in) is how a tenant settles the ordering rule; promoting either recipe needs a pilot and moves the publish-bundle canary (flip-then-register).
- **Not independently re-checked (OF-1, extended).** The round 3 rewrites from 161.1-12 and every fix from 161.1-13 were written after the twelve-process cap and were never judged by a fresh process; each recipe's one-line fact-check note says so, and `161.1-FACTCHECK.md` lists each fix with the label. Re-checking needs a new process budget.
- **RE-123 lines 110 and 112 (OF-2)** assert the ADE enrollment profile as the account source with no first-party page behind it (ledger row C-239 is NOT FOUND); outside the D-38 diff, never judged.
- **Packets are stale (OF-4) and the judge loaded the owner's user-level instructions (OF-5).** Recorded in `161.1-FACTCHECK.md`; no action unless the fact check is repeated.
- **Three owner findings from 161.1-10, not edited anywhere:** RE-121 lacks Learn's password-expiry warning (row C-242); RE-123 and RE-205 assert Company Portal is "not VPP" with no first-party source (row C-222); RE-124's pre-2018 non-T2 Intel Mac sentence is unverified for the T1 MacBook Pros. A fourth note: RE-123's Known Silent Blockers intro still counts DF-9 as a certain blocker.
- **Recipe 11 follow-ups:** the second pilot (path A1 + Touch ID, macOS 26.5.2) did not walk the Verification checklist and did not test path A1 on macOS 15 or the 15.3 floor; FileVault Force Enable, the Touch ID pane hidden and the rollback rungs remain untested. The four owner-approved post-phase edits (Unable to Sign-In wording, legacy SSO profile leak via user-group include, `createFirstUserDuringSetupEnabled` quirk, recovery-key menu path "Passwords and keys") are still owed. Code review IN-08 (re-stamp `last_verified`/`review_by`) is an owner decision; WR-01..06 and IN-01..06 (phase scripts) stay open.
- **Phase 161 plan 161-04:** its C17 files-checked figure of 237 was already stale before this phase; the live figure is 246 (243 baseline plus the three recipes). The `SUCCESS-CRITERION AMENDMENT` count stays 3 and 3. Detail is in EVIDENCE `## Hand-off to Phase 161 plan 161-04`.
- **Phase 167:** the needle list in EVIDENCE `## Needle list handed to Phase 167 (HARN-04)` carries the leaf path, its eleven check IDs, the `'161.1'` `CHAIN_EXTRA` addition and why, the apex count 126 as an assumption Phase 167 owns, the registry rows, both canaries (240 and 238), the six wiring surfaces and the 31 of 31 coverage figure.
- **Jira (D-39):** satisfied by the existing Story RTS-1011 under Epic RTS-1008. Its transitions belong to the Jira Stop hook: In Progress while STATE points at 161.1, Done only after verification. This plan made no Jira call, and the folded todo is left for the harness to close through its `resolves_phase` line.

**Phase 161.2 carry-forwards (2026-11-22; plans 1-10 executed, quick 261122-5pt applied, verified human_needed, secured 49/49):**

- **The owner pilot is deferred and owed as a verify-work human test.** It was declined at 161.2-06 under the owner's /goal delegation (items 1-11 unread, item 12 has no ruling, A1..A16 unsettled). Both documents (RE-247 recipe 14 and RE-248 guide 12) stay Draft and nothing was promoted, so the publish-bundle canary stays 238 and the Approved count 238. EDR-01 and EDR-02 flip at the 161.2-10 boundary even though both documents stay Draft: the flip is harness-owned and runs from this plan's frontmatter.
- **Adversarial review ran; nothing is owed from it.** 22 Referee-confirmed fixes were accepted and applied (`161.2-ADVERSARIAL.md`). One fresh `claude -p` round judged them (Process 9, 9 of 12 phase processes). All later rewrites (the post-Process-9 sentences, OF-1, and quick task 261122-5pt) were judged in Processes 10 and 11 (11 of 12 used; SC4 closed); each document's single Fact-check note says so and names one backlogged script edge case (999.5).
- **Open fact-check findings in `161.2-FACTCHECK.md`:** OF-1 closed by Processes 10-11; OF-4 (judge variance), OF-5 (the judge loaded the owner's user-level instruction file), OF-6 (the "What breaks if misconfigured" callouts carry the hedge in the section legend and not inside each sentence; an owner call) and OF-7 (advisory). OF-2 (the `docs/index.md` recipe row) is closed by the owner-approved hedge in 161.2-10.
- **Out-of-scope findings, already in the ROADMAP backlog:** 999.1 (runbook 13 Sync advice, OSF-1), 999.2 (PPPC Settings Catalog path, OSF-2), 999.3 (the `04-app-deployment.md` navigation path, also OF-3) and 999.4 (the `02-enrollment-profile.md` ADE path, OSF-3). Read the backlog entries; they are not re-described here.
- **Phase 161 plan 161-04 is still paused.** Its asserted C17 files-checked figure of 237 was stale before 161.1; the live figure is 248 after this phase (246 plus the two documents). The `SUCCESS-CRITERION AMENDMENT` count stayed 3 and 3. Detail is in EVIDENCE `## Hand-off to Phase 161 plan 161-04`.
- **Phase 167:** the needle list in EVIDENCE `## Needle list handed to Phase 167 (HARN-04)` carries the leaf path, its twelve check IDs, the `'161.2'` `CHAIN_EXTRA` addition and why, the apex count 127 as an assumption Phase 167 owns, the registry rows (242, both documents Draft), both canaries (242 and 238), the seven wiring surfaces and three barred hubs, and the 34 of 34 coverage figure. `check-phase-159.mjs` is byte-identical to the baseline SHA.
- **Jira (D-29):** satisfied by the existing Story RTS-1022 under Epic RTS-1008. Its transitions belong to the Jira Stop hook: In Progress while STATE points at 161.2, Done only after verification. This plan made no Jira call, and the folded todo is left for the harness to close through its `resolves_phase` line.

**Phase 161.6 carry-forwards (2026-11-25; plans 1-5 executed, ponytail quick fixes 261125-n9o and 261125-nx8 applied):**

- **The owner pilot was declined (DECLINED 2026-11-25) and is owed as a verify-work human test.** The owner answered "Decline for now" through the orchestrator's question dialog; the 161.6-05 executor recorded it from the dispatch message and did not see the dialog (EVIDENCE `## Task 3 (161.6-05): Pilot outcome`). All ten items read `not read`; no pilot value was invented, no docs byte changed, and no redaction script ran. Recipe 18 (RE-253) stays Draft under the D-24 status rule, so the publish-bundle canary and the Approved count both stay 238 and the registry reads 247 rows. The `[PILOT]` tags stay unread, including the seven outside the ten-item list (settings-policy macOS floor, InstallSecurityUpdate(s) key spelling, InstallOSUpdates on a major upgrade, the Step 8 pilot gap, a Mac asleep or on battery at Install Time, an already-due update at the next Install Time, InstallOSUpdates on a held group). UPD-01 and UPD-03 flip at the 161.6-05 boundary in their Draft-allowed forms, harness-owned; UPD-02 flipped at 161.6-03. Promoting recipe 18 needs a pilot, then flip-then-register (frontmatter, visible block, RE-253 row, publish canary 238 to 239 in one commit); the shared ADE pilot Mac also serves the 161.2, 161.3 and 161.5 pilots, so run it after those or with an Install Time outside their sessions.
- **All three review routes ran; nothing is owed from a NOT RUN line.** The D-04 style judge ran as one fresh `claude -p` process (TOTALS hunks=22 preserved=16 not_preserved=6; fixes applied after it), the D-23 fact-check judge as one fresh process (entries=138 supported=119 not_supported=19; 19 dispositions, 8 declined on word-diff proof and appended to backlog 999.15), and the adversarial review as one fresh read-only `claude -p` process (Referee confirmed 36, all 36 accepted). Ponytail review `161.6-PONYTAIL-REVIEW.md` (PT-1..PT-9): PT-1..PT-3, PT-5, PT-6, PT-8 and PT-9 fixed by quick 261125-n9o, PT-4 by quick 261125-nx8, PT-7 and the leaf lean cut in backlog 999.16.
- **Not independently re-checked.** D-23 allows one judge run, so the 161.6-03 style fixes, every 161.6-04 fix (33 recipe 18 edits, guide 02 and recipe 05 edits, nine new ledger rows), the ponytail quick fixes and the PT-4 deletion were never judged by a fresh process. A pilot write-back would have been in the same state; none happened.
- **Recipe 18 joins Phase 161.4's label scope (D-20)** and the Phase 162 glossary note (D-25): link Supervision from `_glossary-macos.md`, never link "Deadline" because the glossary's Deadline entry is the ABM migration deadline.
- **Backlog 999.15 (D-05, guide 02 re-verification)** carries the past-tense OS 26/27 cutover wording, the CatalogURL claim, the 404 and body-less `dmu` citations, the lapsed review window, recipe 05's iOS blade lines and the eight declined fact-check lines; **999.16** carries PT-7 and the leaf lean cut.
- **Phase 167 (D-27):** the needle list is in `161.6-EVIDENCE.md` `## Needle list handed to Phase 167 (HARN-04)`, re-measured beside it at `## Task 3 (161.6-05): Needle list re-measured` (all values equal). Phase 167 adds `'161.6'` to `CHAIN_EXTRA` beside `30`, `31`, `'161.1'`, `'161.2'`, `'161.3'` and `'161.5'`; the leaf is `scripts/validation/check-phase-161.6.mjs` (6 PASS), and `sources/` must stay beside the phase directory at archival. The apex is byte-identical to its baseline and reads 117 PASS.
- **Jira:** transitions belong to the Jira Stop hook (In Progress while STATE points at 161.6, Done only after verification); this plan made no Jira call.

**Phase 161.7 carry-forwards (2026-11-26; plans 1-4 executed, ponytail quick fixes 261126-sjd and 261126-u33 applied):**

- **The owner pilot was declined (DECLINED 2026-11-26) and is owed as a verify-work human test.** The owner chose "Decline the pilot now"; the 161.7-04 executor recorded it from the dispatch message and did not see the dialog (EVIDENCE `## Task 3 (161.7-04): Pilot outcome`). All ten items read `not read`; no pilot value was invented, no docs byte changed, and no redaction script ran. Recipe 19 (RE-254) stays Draft under the D-22 status rule, so the publish-bundle canary and the Approved count both stay 238 and the registry reads 248 rows. The 27 `[PILOT]` tags stay unread. The owner's 2026-11-26 readings of the existing FileVault policy's settings (in `161.7-04-RESUME.md`) came from a configured policy, not from a Mac running the recipe, so they are not pilot readings and were not written back. FVE-01 and FVE-02 flip at the 161.7-04 boundary in their Draft-allowed forms, harness-owned. Promoting recipe 19 needs a pilot that includes the D-05 reading from an already-enrolled Mac inside the filter (a re-enrollment cannot give it), then flip-then-register (frontmatter, visible block, RE-254 row, publish canary 238 to 239 in one commit). The pilot waits on recipe 18's pilot Mac clearing its 2026-11-29 deadline and on the shared ADE Mac being wiped for the 161.2, 161.3 and 161.5 pilots.
- **All three review routes ran; nothing is owed from a NOT RUN line, and no Document B decline needs carrying.** One fresh-process fact-check judge on recipe 19 and the wiring lines (158 entries, 152 supported, 6 fixed), one fresh read-only adversarial review (Finder 32, Referee confirmed 19, all applied), a diff-scoped second judge run after quick 261126-sjd (19 entries, 18 supported; E11 and E6 fixed in quick 261126-u33), and the ponytail review (PT-1..PT-5 by quick 261126-sjd, PT-6 and PT-7 by quick 261126-u33; PT-8 and PT-9 remain in backlog 999.23).
- **Not independently re-checked.** D-20 allows one judge round, so the 161.7-03 fixes, the quick 261126-sjd text and the E11 and E6 sentences from quick 261126-u33 were never judged by a fresh process. A pilot write-back would have been in the same state; none happened. Re-run `/gsd-secure-phase 161.7` after any later pilot write-back (re-audit 2026-11-27: SECURITY holds 30 closed, 0 open-deferred, 0 open).
- **Recipe 19 joins Phase 161.4's label scope (D-31).**
- **Backlog 999.17 to 999.22 (D-30)** carry the runbook 37 key rotation step, the recipes 11 and 12 Step 6 consolidation, the glossary FileVault Recovery Key entry for Phase 162, guide 02's Account type row, guide 03's FileVault section re-verification and the Microsoft sources still missing for recipe 19; **999.23** carries PT-8 and PT-9.
- **Owner tenant action (no names):** make sure every macOS enrollment profile in use, including the one the Defender Macs enroll through, is in the existing FileVault policy's enrollment-profile filter, or that another policy covers those Macs; pilot the filter change first, per recipe 19 Step 1, because a changed filter reaches every Mac it matches. This is independent of the pilot and still open (see the Phase line).
- **Phase 167 (D-18):** the needle list is in `161.7-EVIDENCE.md` `## Needle list handed to Phase 167 (HARN-04)`, re-measured beside it at `## Task 3 (161.7-04): Needle list re-measured` (quote checker 179 to 185 is the only value that moved, from the ponytail ledger rows). Phase 167 adds `'161.7'` to `CHAIN_EXTRA` beside `30`, `31`, `'161.1'`, `'161.2'`, `'161.3'`, `'161.5'` and `'161.6'`; the leaf is `scripts/validation/check-phase-161.7.mjs` (6 PASS), and `sources/` must stay beside the phase directory at archival. The apex is byte-identical to its baseline and reads 117 PASS.
- **Jira:** Story RTS-1034 transitions belong to the Jira Stop hook (In Progress while STATE points at 161.7, Done only after verification); this plan made no Jira call.

**Phase 161.8 carry-forwards (2026-11-27; plans 1-5 executed, ponytail quick fixes 261127-hhm and ruling quick 261127-gk0 applied):**

- **The owner pilot was declined (DECLINED 2026-11-27) and is owed as a verify-work human test.** The owner chose "Decline for now"; the 161.8-05 executor recorded it from the orchestrator's resume message and did not see the dialog (EVIDENCE `## Task 3 (161.8-05): Pilot outcome`). All ten items read `not read`; no pilot value was invented, no docs byte changed in plan 05 and no redaction script ran. Recipe 20 (RE-255) and guide 14 (RE-256) stay Draft under the D-25 status rule with their `[PILOT]` tags unread (25 in recipe 20, 21 in guide 14), the registry at 250 rows, Approved 238 and the publish canary at 238. OFC-01, OFC-02 and OFC-04 flip in their Draft-allowed form at the 161.8-05 boundary. The pilot needs the shared ADE pilot Mac after its planned wipe and re-enrollment and only after recipe 18's pilot Mac clears its 2026-11-29 deadline.
- **All three review routes ran; nothing is owed from a NOT RUN line.** One fresh-process fact-check judge (384 entries, 362 supported, 22 not supported, 15 fixes accepted), one fresh read-only adversarial review (Finder 72 raised, Referee confirmed 38, every one dispositioned), a second adversarial review of the four plan-04 rulings (Finder 26, Adversary disproved 3 and downgraded 6, Referee 23 real including 1 Critical; rulings R1 to R4 applied by quick 261127-gk0 and CONTEXT D-35, which closed the blocked items M-4 and M-5 and the deferred L-26), and the /ponytail review at phase close (PT-1 to PT-7 fixed by quick 261127-hhm; PT-8 to PT-11 added as backlog 999.32). Document C declines carried from 161.8-04: 7 judge entries declined by word-diff proof, their rows sitting in the 161.5 ledger (M48, M81 to M84, M138, M195). Review Medium M-10 was counted by the report but not itemized. No redaction count applies (no pilot paste).
- **Not independently re-checked.** D-30 allows one judge round, so the 161.8-04 fixes, the quick 261127-gk0 text applying R1 to R4 and the quick 261127-hhm text applying PT-1 to PT-7 were never judged by a fresh process. Re-run `/gsd-secure-phase 161.8` after any later pilot write-back.
- **Recipe 20 and guide 14 join Phase 161.4's label scope (D-33).**
- **Backlog 999.24 to 999.31 (D-32)** carry the items the phase deferred, and **999.32** carries PT-8 to PT-11 (the leaf's Ask-the-admin floor of 9 against 12 blocks and its two wiring entries on one line, repeated long quotes in recipe 20 and guide 14, the `13^th^` carets in guide 14, and the planning-file bulk including the 209 KB fact-check packet for the post-close deletion list).
- **Owner tenant actions (no names):** rename the tenant's Microsoft AutoUpdate profile to match the docs name, and extend it with the Office records only after recipe 20 Step 3's reading and after confirming which Macs the Defender profiles group reaches (D-05, D-06, D-18, D-32); recipe 20 now pilots the combined profile as a copy on its own app group, excluded from the existing profile (R2).
- **Phase 167 (D-31):** the needle list is in `161.8-EVIDENCE.md` `## Needle list handed to Phase 167 (HARN-04)`, re-measured beside it at `## Task 3 (161.8-05): Needle list re-measured` (the 161.8 quote checker 233 to 234 is the only value that moved, from ledger row M235). Phase 167 adds `'161.8'` to `CHAIN_EXTRA` beside `30`, `31`, `'161.1'`, `'161.2'`, `'161.3'`, `'161.5'`, `'161.6'` and `'161.7'`; the leaf is `scripts/validation/check-phase-161.8.mjs` (7 checks, `EXPECT_TENANT_SPANS` 1, 29 wiring pairs). V-161.8-TENANT fails closed if the source todo leaves both `.planning/todos/pending/` and `.planning/todos/completed/`, and its docs-deletion dependency means recipe 17's dated note that names the earlier Microsoft AutoUpdate row must stay. The two `[SCOPE NOTE, 161.8 D-31]` sentences are on ROADMAP Phase 167 success criterion 3 and the REQUIREMENTS HARN-04 bullet.
- **Jira:** Story RTS-1038 transitions belong to the Jira Stop hook (In Progress while STATE points at 161.8, Done only after verification); this plan made no Jira call.

**Phase 161.9 carry-forwards (2026-11-28; plans 1-5 executed):**

- **The owner pilot was declined (DECLINED 2026-11-28, order token `later`) and is owed as a verify-work human test (UAT test 1), as recipes 19 and 20.** The owner chose "Decline for now"; the 161.9-05 executor recorded it from the orchestrator's resume message and did not see the dialog (EVIDENCE `## Task 3 (161.9-05): Pilot outcome`). All nine items read `not read`; no pilot value was invented, no docs byte changed in plan 05 and no redaction script ran (no redaction count). Recipe 21 (RE-257) stays Draft under the D-26 status rule with every `[PILOT]` tag unread, the registry at 251 rows, Approved 238, the filename-map canary 251 and the publish canary 238. SBL-01 and SBL-03 flip in their Draft-allowed form at the 161.9-05 boundary; SBL-02 closed at 161.9-03. The pilot needs the shared ADE pilot Mac after its planned wipe and re-enrollment, only after recipe 18's pilot Mac clears its 2026-11-29 deadline, and the order against the paused 161.5-05 and 161.8 pilots (U7) is still the owner's to settle (`later`). Re-run `/gsd-secure-phase 161.9` after any later pilot write-back.
- **All three review routes ran; nothing is owed from a NOT RUN line.** One fresh-process fact-check judge (245 entries, 239 supported, 6 not supported, all six accepted and fixed), one fresh read-only adversarial review (Referee confirmed 22 findings, 20 accepted and fixed, 2 declined with reasons: L14, no pilot marker in the index or overview for recipe 21, and L17, L2 runbook 11 lines 137 and 158 to 160 left to backlog 999.37), and D-06's style judge (13 hunks, 9 preserved, 4 dispositioned). Redaction count: none (no pilot paste). No Document B decline was carried beyond L14 and L17.
- **Not independently re-checked.** D-28 allows one judge round, so the 161.9-04 fixes (4 fact-check edits, 22 review edits and ledger rows M56 and A109 to A113) were never judged by a fresh process, and no pilot write-back exists to check. verify-meaning against the 161.9-03 BASE lists three STATE.md and REQUIREMENTS.md findings from 03's close-out; they are recorded in EVIDENCE, not dispositioned. D-10 and D-13 rested on wrong premises; RESEARCH amendments 15 to 17 record the corrections and CONTEXT is unchanged.
- **Recipe 21 joins Phase 161.4's label scope (D-26 note, `[SCOPE NOTE, 161.9 D-26]` on the 161.4 Goal).**
- **Backlog 999.33 to 999.38 (D-28, U1, U3):** guest-account key source (999.33), Stealth Mode caution in the compliance guide (999.34), Lock Screen Message payload (999.35), Defender device control for read-only USB (999.36), the firewall exception line in L2 runbook 11 (999.37, U1) and the unsourced Gatekeeper override lines in guides 03 and 06 (999.38, U3). Resolutions: U1 and U3 left alone (backlog), U2 adopted (guide 03 Firewall bullets and Gatekeeper labels corrected in 161.9-03), U4 adopted (the 161.4 scope note), U5 and U6 applied in 161.9-02 (Step 6 restrictions and the supervision Prerequisite), U7 deferred to the owner by the `later` token.
- **Phase-close activities still owed under D-28:** the owner's /goal ponytail audit (its issues become backlog entries at close), code review, `/gsd-verify-work 161.9` (the pilot UAT) and `/gsd-secure-phase 161.9`.
- **Phase 167 (D-28):** the needle list is in `161.9-EVIDENCE.md` `## Needle list handed to Phase 167 (HARN-04)`, re-measured beside it at `## Task 3 (161.9-05): Needle list re-measured` (no value moved). Phase 167 adds `'161.9'` to `CHAIN_EXTRA` beside `30`, `31`, `'161.1'`, `'161.2'`, `'161.3'`, `'161.5'`, `'161.6'`, `'161.7'` and `'161.8'`; the leaf is `scripts/validation/check-phase-161.9.mjs` (7 checks, `DOC.minDecisionBlocks` 18, 17 wiring pairs over 5 surfaces). The leaf has no source-todo dependency and no tenant check; the 161.9 phase directory must move whole at archival so `sources/` stays beside the research ledger. The two `[SCOPE NOTE, 161.9 D-28]` sentences are on ROADMAP Phase 167 success criterion 3 and the REQUIREMENTS HARN-04 bullet.
- **Jira:** Story RTS-1041 transitions belong to the Jira Stop hook (In Progress while STATE points at 161.9, Done only after verification); this plan made no Jira call.

**Live watch items carried into v1.23:**

- **`V122-PIN-DEFERRAL` is mandatory at the v1.23 close (its HARN phase).** Insert `MILESTONE_CLOSE_SHAS.V122` strictly before the `V14` entry in `frozen-at-close.mjs`, never appended, plus `readAtV122Close`/`lsTreeAtV122Close`. The pin target is the v1.22 close-gate commit (`0399e715` per `v1.22-DEFERRED-CLEANUP.md` Part A) — re-confirm with the subject-line pair discriminator at plan time, count=1. Seventh link in the unbroken V117→V122 chain.
- **`C17-FROZEN-AWARE-RESIDUE-V22`** — `v1.22-milestone-audit.mjs` is live-HEAD by construction (no `V122` pin exists yet); ordinary newborn-harness state, resolves when the pin lands. Convert alongside it, as v1.22 did for v1.21's harness, and include the `existsSync` doc-path gates (CR-01 class), not only the reads.
- **9 audit items remain structurally un-suppressible** (`DEFER-121-07-A` table rows, see `## Deferred Items`) — surfaced again at this close, still named by no requirement. Filling the nine `YYYY-MM-DD` Version-History placeholders is a one-commit HYG candidate for v1.23.
- **`SAFETYNET-DEAD-PINS-4`, `PROTECT-SEGMENT-BOUNDARY-SPLIT` (WINDOWS #16), `WRAPPED-LOOKBEHIND-GUARD`, `NON-IDEMPOTENT-RULE-SETS`, `AUDIT-RUNNER-REVIEW-158`, `PHASE-158-CARRIED-RESIDUE`** — each defined with its measured value in `v1.22-DEFERRED-CLEANUP.md` Part A.
- **Glossary zero-margin hazard remains live.** Re-measure glossary `last_verified` / `review_by` at plan time; Phase 157 deliberately froze those fields when adding five terms.
- **The corpus-wide past-due `review_by` sweep (217 of 271 at v1.22 scoping) stays OUT** until a milestone names it; no validator compares `review_by` to today.
- **Untracked at archive time and left alone:** `.claude/skills/fireworks-tech-graph/` (a user-added skill directory, not part of any milestone).

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 261122-5pt | 161.2 pre-verification fixes from review dispositions (PT-1..7, WR-01/02/03/05/09) | 2026-11-22 | 5c9647a8 | [261122-5pt-161-2-pre-verification-fixes-from-review](./quick/261122-5pt-161-2-pre-verification-fixes-from-review/) |
| 261125-04n | 161.3 ponytail fixes (PT-1..5, PT-8), D-21 anchor-check removal, recipe 15 pilot-Mac Step 2 readings and FDA values | 2026-11-25 | df43e211 | [261125-04n-161-3-ponytail-fixes-and-owner-step-2-re](./quick/261125-04n-161-3-ponytail-fixes-and-owner-step-2-re/) |
| 261125-0x8 | Backlog 999.8 before the recipe 15 pilot: empty-value guard, Step 2 stop condition and PKG_ID, quote-checker exports | 2026-11-25 | 7ba80ef2 | [261125-0x8-999-8-recipe-15-empty-value-guard-step-2](./quick/261125-0x8-999-8-recipe-15-empty-value-guard-step-2/) |
| 261125-0yb | Backlog 999.11: macOS configuration profiles guide Wi-Fi and Email template paths | 2026-11-25 | d3312b6a | [261125-0yb-999-11-macos-configuration-profiles-guid](./quick/261125-0yb-999-11-macos-configuration-profiles-guid/) |
| 261125-djq | Recipe 16: name Intune-managed Macs Mac-<serial> with a root shell script (RE-250 Draft) | 2026-11-25 | 7502af2c | [261125-djq-recipe-16-name-macs-mac-serial-with-an-i](./quick/261125-djq-recipe-16-name-macs-mac-serial-with-an-i/) |
| 261125-h4c | 161.5 ponytail PT-1..PT-5 before the owner pilot: secrets guard filename order and GUID scope, rung 1 copy identifier, Step 10 order, filter row | 2026-11-25 | 22b98598 | [261125-h4c-161-5-ponytail-pt-1-pt-5-fixes-before-th](./quick/261125-h4c-161-5-ponytail-pt-1-pt-5-fixes-before-th/) |
| 261125-n9o | 161.6 ponytail PT-1..PT-3, PT-5, PT-6, PT-8, PT-9 before the owner pilot: Install Time default for off or unplugged Macs, held-group InstallOSUpdates and the 90-day cap, leaf serial rule widened to S/N and Mac- names, recipe 18 source name, backstop heading, Deferral pointer | 2026-11-25 | c025ba0a | [261125-n9o-161-6-ponytail-pt-1-pt-3-pt-5-pt-6-pt-8-](./quick/261125-n9o-161-6-ponytail-pt-1-pt-3-pt-5-pt-6-pt-8-/) |
| 261125-nx8 | 161.6 PT-4: delete the two unsourced shorten phrases in recipe 05's Step 7 Deferral row (D-28 line), gate bracket equal before and after | 2026-11-25 | 56a57e89 | [261125-nx8-161-6-pt-4-delete-the-two-unsourced-shor](./quick/261125-nx8-161-6-pt-4-delete-the-two-unsourced-shor/) |
| 261126-sjd | 161.7 ponytail fixes before the owner pilot: PT-1 pilot-first route for an existing FileVault policy, PT-2 Step 8 key handling and method choice, PT-3 filter -in list form, PT-4 serial-rule lookbehind, PT-5 S/N and linksTo self-tests (PT-6..PT-9 to backlog 999.23) | 2026-11-26 | 9f0f92c9 | [261126-sjd-apply-phase-161-7-ponytail-findings-pt-1](./quick/261126-sjd-apply-phase-161-7-ponytail-findings-pt-1/) |
| 261126-u33 | 161.7 pre-pilot gates: diff-scoped judge E11 (user-group pilot route not covered) and E6 (fold-back status check), ponytail PT-6 attribution and PT-7 leaf key separator | 2026-11-26 | 66811de3 | [261126-u33-161-7-pre-pilot-gates-judge-e11-pt-6-pt-](./quick/261126-u33-161-7-pre-pilot-gates-judge-e11-pt-6-pt-/) |
| 261127-gk0 | Apply the 161.8 plan-04 rulings R1-R4 (reading Mac, static pilot ring, 12h vs 13h, restart wording) to recipe 20 and guide 14, CONTEXT D-35, ledger M120 retired and M234 added, recipe 17 link capitalized | 2026-11-27 | c76fc633 | [261127-gk0-apply-the-161-8-plan-04-rulings-r1-r4-to](./quick/261127-gk0-apply-the-161-8-plan-04-rulings-r1-r4-to/) |
| 261127-hhm | 161.8 ponytail PT-1 (profiles ahead of the app for later Macs) and PT-2 to PT-7 fixed in recipe 20 and guide 14; ledger M235 | 2026-11-27 | 742e5ef9 | [261127-hhm-fix-161-8-ponytail-pt-1-to-pt-7-in-recip](./quick/261127-hhm-fix-161-8-ponytail-pt-1-to-pt-7-in-recip/) |
| 261128-ajp | Recipe 20 Step 2 existing-install routes made concrete (App Store copy removed first, volume-licensed copy upgraded in place), Step 3 note for a single pilot Mac (owner direction 2026-11-28; 161.8 D-35/D-08 amendment owed), Version History section; ledger M236-M237 | 2026-11-28 | dc055158 | [261128-ajp-recipe-20-step-2-existing-install-routes](./quick/261128-ajp-recipe-20-step-2-existing-install-routes/) |
| 261128-bel | Office-only Microsoft AutoUpdate profile for Macs without Defender (owner direction 2026-11-28, Defender is a POC): two disjoint profiles, combined on `<PROFILES_GROUP>`, Office-only on new `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded; all three groups assigned (static); guide 14, recipe 17 and guide 13 pointers; 161.8 CONTEXT D-36; ledger M238; judge R19/G01 applied; recipe 17 :116/:146 to backlog 999.40 | 2026-11-28 | 46cb7f1d | [261128-bel-office-only-microsoft-autoupdate-profile](./quick/261128-bel-office-only-microsoft-autoupdate-profile/) |
| 261128-cfx | 161.9 review fixes: firewall rollout waits for full reach before Replace and stays pilot-first (WR-02, PT-1, PT-3), `moduleName` route with the D-09 fallback (WR-03), iCloud data caution (WR-04, PT-4), Extend copy route (PT-2), passcode minutes (PT-5), on-device restriction checks (WR-05), guide 03 and overview wording (PT-6), leaf V-161.9-NOCLAIM (PT-7, leaf 7 PASS); ledger M57, A114 | 2026-11-28 | 36c595da | [261128-cfx-161-9-review-fixes](./quick/261128-cfx-161-9-review-fixes/) |
| 261202-cua | Draft the macOS end-user guide (power on, Setup Assistant, first steps at the desktop); RE-258 Draft | 2026-12-02 | 4bbad1eb | [261202-cua-draft-the-macos-end-user-guide-this-shou](./quick/261202-cua-draft-the-macos-end-user-guide-this-shou/) |

### Roadmap Evolution

- Phase 161.1 inserted after Phase 161: macOS Platform SSO recipes (Secure Enclave key, password sync) and zero-trust configuration (URGENT)
- Phase 161.2 inserted after Phase 161: macOS SentinelOne agent deployment recipe and admin documentation through Intune (owner priority after 161.1, todo 2026-11-19) (URGENT)
- Phase 161.3 inserted after Phase 161: macOS Palo Alto GlobalProtect VPN client recipe through Intune (owner /goal 2026-11-24, while 161.2 pilot UAT is pending) (URGENT)
- Phase 161.4 inserted after Phase 161: Recipe reasoning-label convention (promoted from backlog 999.10, Phase 161.3 ponytail PT-11, owner /goal 2026-11-24) (URGENT)
- Phase 161.5 inserted after Phase 161.4: macOS Microsoft Defender for Endpoint onboarding and configuration documents through Intune (owner /goal 2026-11-25, todo 2026-11-25; other Defender platforms captured as five pending todos)
- Phase 161.6 inserted after Phase 161.5: macOS software update enforcement recipe using DDM through Intune (owner /goal 2026-11-25, todo 2026-11-25-add-macos-ddm-software-update-recipe; queued behind 161.5's owner pilot) (URGENT)
- Phase 161.7 inserted after Phase 161: macOS FileVault disk encryption recipe through Intune (source todo 2026-11-25-add-macos-filevault-recipe.md)
- Phase 161.8 inserted after Phase 161: macOS Microsoft 365 apps deployment and configuration documents through Intune (source todo 2026-11-26-add-macos-microsoft-365-apps-and-configuration-recipe.md) (URGENT)
- Phase 161.9 inserted after Phase 161: macOS secure baseline recipe through Intune (source todo 2026-11-25-add-macos-secure-baseline-recipe.md; owner /goal 2026-11-27)
- Phase 161.10 inserted after Phase 161: macOS Location Services enforcement recipe through Intune (scheduled shell script, time zone, Setup Assistant pane), inserted 2026-12-02 under /goal

## Deferred Items

Items acknowledged and deferred at milestone close, most recent first. Acknowledgment is **verdict-preserving and self-invalidating** — it never rewrites an artifact's own verdict, and the suppression lapses automatically the moment the artifact changes, so a stale acknowledgment can never hide a new problem.

**v1.22 close (2026-09-10) — 0 newly acknowledged.** The pre-close artifact audit reported 9 open items and 26 previously-acknowledged items still suppressed (4 `uat_gaps`, 5 `verification_gaps`, 17 `deferred_items`, all from the v1.21 close). **Zero** are in v1.22's own scope: v1.22 shipped 39/39 requirements Validated, 6/6 phases verified, and a milestone audit of `passed`. The 9 open items are the same un-acknowledgeable table rows disclosed below; the CLI writer was re-probed at this close (`no deferred item matched --text`) and still cannot address them. No new STATE.md rows were written because nothing new was acknowledged.

**v1.21 close (2026-08-30) — 26 acknowledged.** Every one is an **archived-milestone carry-forward** (v1.0 through v1.17). **Zero** are in v1.21's own scope: v1.21 shipped 58/58 requirements Validated, 9/9 phases verified, and a milestone audit of `passed`. Full 26-row table archived in `.planning/milestones/v1.21-MILESTONE-AUDIT.md` (mirrors the table that lived here through v1.21's own close).

### Not acknowledgeable — carried forward unsuppressed (9)

Nine open items could **not** be acknowledged by any sanctioned path. All nine are GFM **table rows** in `.planning/milestones/v1.16-phases/121-structural-retrofit-glossaries-lifecycle-end-user-guides/deferred-items.md`, belonging to a single deferral, `DEFER-121-07-A` — unfilled `YYYY-MM-DD` Version-History date placeholders in 9 documents, self-rated **Low / cosmetic** by its own author:

```
docs/_glossary.md                                  docs/android-lifecycle/02-provisioning-methods.md
docs/_glossary-linux.md                            docs/android-lifecycle/03-android-version-matrix.md
docs/ios-lifecycle/00-enrollment-overview.md       docs/linux-lifecycle/00-enrollment-overview.md
docs/android-lifecycle/00-enrollment-overview.md   docs/linux-lifecycle/01-linux-prerequisites.md
docs/android-lifecycle/01-android-prerequisites.md
```

**Why they cannot be acknowledged.** For `deferred_items` the suppression marker is the entry's own `status:` field set to `acknowledged`. That works for heading and bullet entries. It cannot work for table rows: `parseDeferredItemsWithStatus` appends rows from `parseDeferredTableItems` with a hardcoded empty status, so no status a human writes is ever read back. The CLI writer refuses them outright, and its own source comments describe table rows as *"permanently un-acknowledgeable via the CLI writer — a known, deliberate limitation"*.

**Why not fixed instead.** The remediation is trivial — fill `2026-07-07` into 9 Version-History rows — but no v1.22 requirement names this fix, so it is not in scope. It remains a candidate for a future milestone's HYG-class requirement.

**They will resurface at every future milestone close** until either the 9 dates are filled by a scoped requirement or `deferred-items.md` gains a table-row acknowledgment path.

**They resurfaced at the v1.22 close exactly as predicted** and will at every future milestone close until either the 9 dates are filled by a scoped requirement or `deferred-items.md` gains a table-row acknowledgment path.

## Session Continuity

Last session: 2026-11-28T13:28:18.860Z
Stopped at: Completed 161.9-05-PLAN.md
Resume file: None
Next action: `/gsd-execute-phase 161` (resumes 161-04 at Task 2; safe-resume gate will flag the three Task 1 commits)

## Operator Next Steps

0. **Phase 160 COMPLETE 2026-09-15** (3/3 plans, verified `passed` 3/3, code review 0 critical / 2 warning / 2 info, apex 117/0 before and after). LIC-01 and LIC-02 Validated. Next: `/gsd-secure-phase 160`, then `/gsd-discuss-phase 161` (Vendor De-Bloat into the Kiosk Baseline; no CONTEXT.md yet).

1. **v1.22 SHIPPED, ARCHIVED & TAGGED 2026-09-10.** All six pillars closed and archived: ROADMAP and REQUIREMENTS snapshots in `.planning/milestones/v1.22-{ROADMAP,REQUIREMENTS}.md`, phase directories in `.planning/milestones/v1.22-phases/`, the milestone audit and deferred-cleanup ledger beside them. The apex was re-run on the moved tree before this commit — 117 PASS / 0 FAIL / 0 SKIPPED, byte-identical to the pre-archival reading — and that result is recorded here, in `MILESTONES.md`, in `PROJECT.md` and in the annotated `v1.22` tag on the archive commit, per HARN-05/HARN-06's D-12 amendment. `git push origin master v1.22` was run explicitly after tagging.

2. **Next: `/gsd-new-milestone` for v1.23, starting at Phase 160.** Backlog source `.planning/milestones/v1.22-DEFERRED-CLEANUP.md`. `V122-PIN-DEFERRAL` and `C17-FROZEN-AWARE-RESIDUE-V22` are the mandatory harness-close obligations; the HARN cluster stays its own final phase and never batches with content work.

3. **Durable close-time carve-outs for this repo** (eighth consecutive milestone applying them):
   - **Never `git rm .planning/REQUIREMENTS.md`.** `check-phase-54.mjs` live-reads it outside the frozen-at-close mechanism; `/gsd-new-milestone` overwrites it anyway.
   - **`.planning/ROADMAP.md` is also live-read** by `check-phase-54` (`V-54-21`/`V-54-32`). The close-time shrink goes through the write-guard sentinel (`printf '.planning/ROADMAP.md\n' > .planning/.gsd-allow-shrink`) with `check-phase-54.mjs` and `check-phase-61.mjs` run immediately after — both green at this close (32/0/0, 34/0/0).
   - **The `milestone.complete` summarizer is not usable as-is.** At this close its task count was right for the first time (130, matching summary frontmatter) but it emitted 43 per-plan bullets as "accomplishments", flattened these Operator Next Steps to one line, and mis-derived `milestone_name` from the ROADMAP's "— IN PROGRESS" sub-heading. Rewrite the `MILESTONES.md` entry, restore the frontmatter and re-author this section by hand every close; better, flip the `### vX.Y phase summary … — IN PROGRESS` sub-heading to SHIPPED at the close gate so neither CLI can mis-derive it.
   - **Re-run the apex on the moved tree before committing the archive**, and scan `scripts/validation/` for live reads of `.planning/phases/` paths first (this close found only comments).
