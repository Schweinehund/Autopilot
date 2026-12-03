---
phase: quick-261203-h3o
verified: 2026-12-03T00:00:00Z
status: passed
score: 8/8 must-haves verified
behavior_unverified: 0
overrides_applied: 0
advisory:
  - finding: "Guide 08 line 303 still says 'the allowed values are Standard / Admin / Groups only' and the new line-305 bullet says Intune does not support Groups. Read together they are consistent (Apple schema vs Intune support), but line 303 is unqualified."
    category: other
    reason: "Optional wording polish; not a contradiction. A later pass could add 'in Apple's schema' to line 303."
    evidence_status: "none provided"
---

# Quick 261203-h3o: 999.51 E1-E7 Verification Report

**Goal:** 999.51 doc fixes E1-E7 (macOS PSSO authorization, LAPS, custom compliance, Installomator license; E7 note-only; E5 may leave guide 05 and L2 runbook 13 unchanged).
**Verified:** 2026-12-03 against commits ee46fcc5, 2c264879, d9dc05f9, 10b916dd (base 5a804626).
**Status:** passed
**Re-verification:** No, initial verification.

## Must-have truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| E1 | Guide 07 NUAL and UAL rows quote Microsoft's "Currently, Standard and Admin..." line, say Groups is Apple-schema, and no longer recommend Groups or JIT admin | VERIFIED | `git diff` shows both rows replaced (T1/T2 text). Repo-wide grep for `just-in-time admin`, `map an Entra group`, `cut off a disabled` finds nothing in `docs/`. |
| E2 | Guide 08 NUAL notes carry the same quote for both modes | VERIFIED | New last bullet at line 305. See the consistency judgment below. |
| E3 | FileVault row quotes Apple offline sentences; Secure Enclave section says no policies set, Password-only values (Apple quote), nothing checks Entra (tagged reasoning), recommends remote lock | VERIFIED | New paragraph "What disabling the Entra account doesn't stop" in guide 07. The "reasoning, not an Apple statement" tag is present. The remote lock is phrased as a recommendation ("send ... at the time you disable the account"). The judge fix restored "enforce online password re-validation" in the row. |
| E4 | Runbook 37 and guide 02 name Passwords and keys > Local administrator account password, custom role, secure token, pre-26.4 known issue; unverifiable button and Account field gone from runbook 37 | VERIFIED | Diffs show all five items in both docs; the old "Show local administrator password" and "Account name displayed" lines are removed; the B2 placeholder is shortened. |
| E5 | Recipe 22 compliance row quotes What's New 2607, keeps `[ASSUMED]` and the guide 05 link; guide 05 and L2 runbook 13 byte-unchanged with a verdict | VERIFIED | Recipe 22 row diff matches T12/T13. `git diff 5a804626 HEAD` over guide 05, L2 runbook 13, `docs/_registry`, ROADMAP, REQUIREMENTS, `scripts/validation` and the content pins is empty. Both E5 VERDICT lines are in BRACKET ("no now-false statement"). That verdict is reasonable: guide 05 never mentions custom compliance, and L2 13 does not claim an exhaustive list. |
| E6 | Pipeline doc says Apache-2.0 and no 900+ | VERIFIED | The 4-diff-line change is exactly two blockquote lines. Independent fetch: `"spdx_id":"Apache-2.0"`. |
| E7 | Recipe 13 guidance byte-unchanged, one paragraph citing the mSCP CIS Level 1 rule and saying the check is pending a security decision | VERIFIED | Diff is +2 lines (blank and paragraph). The Stealth Mode guidance paragraph is untouched and the table is unchanged. The rule id `system_settings_firewall_stealth_mode_enable` is at S8 line 89, title "Enable Firewall Stealth Mode" is at S9. |
| Q | Every added vendor quote is in SOURCES (built from fetched bytes); After equals Before; needle scans 0; verify-meaning passes; judge ruled on every hunk | VERIFIED | See below. |

## Specific checks requested

**1. Quotes verbatim and SOURCES from real bytes.** I re-fetched S1-S8 into a fresh directory. Byte counts and sha256 prefixes equal the SOURCES header for all eight (14b7e636..., d46b718b..., dfc365e4..., f8518d1e..., 926521c2..., 6f7f0093..., dc2b555f..., 950cfea3...). That proves SOURCES was shell-built from the same bytes, not paraphrased. Each quote the docs add occurs in the fresh fetch: S1 x2, S2 offline sentence x1, "isn't set..." x3, "Only use when `AuthenticationMethod` is `Password`." (present on the AttemptAuthentication and RequireAuthentication bullets of all three policies), S3 PIN step x1, all five S4 LAPS quotes x1 each plus "Enrollment programs" x3, S5 x1, S6 x1. The S9 title was fetched live and matches. "Only use when Password" applies to RequireAuthentication and AttemptAuthentication as the doc says; AllowOfflineGracePeriod's "works with RequireAuthentication" is supported by S2 line 400.

**2. Guide 08 lines 298-305.** The table column is the Apple plist "Allowed Values", and the preceding notes are framed as Apple schema. The new bullet immediately after says Microsoft's page supports only Standard and Admin and that `Groups` is an Apple-schema value Intune does not support. I judge this consistent rather than contradictory: Apple schema versus Intune support. Residual advisory: line 303 is unqualified ("allowed values are ... Groups only"). That is a wording nit, not a blocker. The "doesn't support" sentence drops Microsoft's "Currently", a mild inference that sits directly beside the verbatim quote.

**3. Tenant values and local paths.** Scanning every added line in `docs/` and the TSV, and every committed file in the quick directory, for GUIDs, emails, drive paths, `Users/`, `AppData`, `onmicrosoft`, and the owner's names found 0 hits. The only email string is `jsmith@contoso.com` in the style packet, and that is the guide's existing sample address in context lines. BRACKET holds four needle-scan lines, each `hits=0 hitFiles=0`, and no local paths.

**4. Approved docs.** Guides 07, 08, 02 and runbook 37 each have one new first data row dated 2026-12-03 ending "Not a full re-review". Author cells match the prior first row (em dash for 07, 08 and 37; `--` for 02). Frontmatter is identical to base (head-of-file diff), and the registry diff is empty (RE-038, RE-118, RE-123 and RE-124 still Approved). Line endings are preserved: runbook 37 and guide 02 are CRLF in the working tree, the others LF, and numstat shows small deltas (07: 6/3, 08: 2/0, 37: 7/5, 02: 8/1), so there were no whole-file rewrites. Guide 08 has the v1.15 data row, not an empty table as the plan assumed; the executor correctly took the em dash Author and disclosed it. Recipes 13 and 22 and the pipeline doc have no Version History row or date change, as planned.

**5. `_DISPOSITIONS.tsv`.** The diff is a single added row for id `c02e773e2599`, scoped to the runbook 37 Step B2 placeholder (a quotation finding on the shortened placeholder). It names the file and the 999.51 E4 reason. There are no deletions or edits to other rows. `verify-meaning.py 5a804626` at HEAD ends `PASS: no undispositioned findings.`

## Gates and process (re-run by me at HEAD)

- `261203-h3o-gates.sh` output equals BRACKET `## After` (GATES-EQUAL-AT-HEAD). The After equals Before on all 22 rows, including C17 259/0/0, nav-hub 0, pins 563/0 and prose 0 findings. I did not re-run the apex (about 2 minutes), so its 117/0/0 row rests on BRACKET.
- Style judge: output sha256 `cab28d5b...` matches BRACKET, `TOTALS: hunks=18 preserved=16 not_preserved=2`, and the packet commit (d9dc05f9) precedes the judge output commit (10b916dd). Hunk 3 was a genuine drift and was fixed; hunk 15 was declined with a reason that holds (the link text matches guide 05's scope sentence). The post-fix hunk-3 wording was not re-judged, but it restores the original phrase.
- Scope: only the seven planned docs plus the one TSV differ from base outside `.planning/`.
- The untracked PLAN, SUMMARY and the other listed paths are orchestrator-owned and untouched. Nothing is pushed.

## Anti-patterns

No TBD, FIXME or XXX markers were added. No new `must` appears in the added doc lines (the T3 check in the plan found 0). No placeholder or stub content was added.

## Human verification

None required. The decision "E7 stays open pending a CISO ruling" is recorded as a hand-back (SUMMARY: "keep E7 open"), not a verification gap.

## Gaps Summary

None. The phase goal is achieved: E1 to E6 are fixed with first-party-traceable quotes, E7 is note-only with guidance unchanged, and E5's no-change verdicts for guide 05 and L2 runbook 13 hold on inspection.

---

_Verified: 2026-12-03_
_Verifier: Claude (gsd-verifier)_
