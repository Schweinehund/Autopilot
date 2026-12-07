---
phase: quick
plan: 261206-tlv
type: quick
quick_id: 261206-tlv
wave: 1
depends_on: []
autonomous: true   # no checkpoint: the owner's request of 2026-12-07 sets the shape and the content; no tenant write
requirements: []   # flip control: a prose rewrite of one recipe section, and no requirement flips at this boundary
files_modified:
  - docs/recipes/23-mac-cis-level-1-compliance.md
  - .planning/quick/261206-tlv-recipe-23-register-plain-wording/261206-tlv-SUMMARY.md   # close-out commit
estimate:
  tokens: 6000
  raw_tokens: 6000
  tasks: 2
  confidence: medium   # one section, no pin moves
must_haves:
  truths:
    - "Recipe 23's `## Exceptions and Deviations` section holds a two-sentence intro and two tables. The first, under **Needs a decision**, lists rows 53, 56, 55, 54, 50 and 76 in that order. The second, under **No decision needed**, lists rows 75, 94, 88, 19 and 97 in that order."
    - "Both tables have seven columns: `#`, `Rule`, `CIS`, `Kind`, `What it means`, `Impact on the Mac`, and `Decision needed` or `Why no decision`. Each Kind cell holds one of the five current backticked kinds, and each row keeps its current kind."
    - "The decision cells keep the in-file links (#password-policy, #screen-unlock-on-platform-sso-macs) and the recipe 21 Step 5, recipe 22 Step 10 and recipe 24 links where they fit."
    - "Row 50 says the ledger disposition stays `check-only`. Row 75 says the ledger row keeps its untailored projection until a reading is written back, and the register never writes the banner text."
    - "The old columns Reason, Decided by and date, Status and How to reverse it are gone. Lines 50 and 399 of recipe 23 and recipe 24's pointer still resolve to `#exceptions-and-deviations` and stay true."
  artifacts:
    - path: docs/recipes/23-mac-cis-level-1-compliance.md
      provides: the plain-worded register
---

# Quick 261206-tlv: recipe 23's register in plain wording

<objective>
Rewrite recipe 23's "## Exceptions and Deviations" register more plainly and concisely, to match the CISO page (owner request, 2026-12-07). For each rule, state the CIS rule, what it means, its impact on the Mac and the decision needed. Format and gate precedent: quick 261206-r4v's PLAN and SUMMARY.
</objective>

<context>
- Pin survey, run before the plan: `scripts/validation/check-phase-161.12.mjs`, `.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs` and `scripts/validation/check-phase-161.13.mjs` hold no string from the register, its column headers or its count sentence. The 161.13 leaf reads only recipe 23's fix-mode callout row and its See Also section. The 161.12 count pins read recipe 21 and the hubs. So no pin moves, and the mutants gate doesn't run.
- The mSCP cis_lvl1 values, verified by the owner from the rule files: lockout 5, length 15, lifetime 365 days, history 24. Recipe 23's password-policy section already states the same four values.
- check-prose-style gates person-first ("we", "our", "us") and anthropomorphism, so the cells avoid both.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Rewrite the register as two plain tables</name>
  <files>docs/recipes/23-mac-cis-level-1-compliance.md</files>
  <action>Replace the section body between `## Exceptions and Deviations` and `## Steps` with a two-sentence intro, the **Needs a decision** table and the **No decision needed** table, per the must_haves. Drop the five-kind bullet list and the count sentence. Each cell is one short sentence, two at most.</action>
  <verify>
    <automated>R=docs/recipes/23-mac-cis-level-1-compliance.md; f=0; S=$(awk '/^## Exceptions and Deviations$/{s=1;next} /^## /{s=0} s' $R); cs(){ n=$(printf '%s\n' "$S" | grep -cF -- "$1"); [ "$n" = "$2" ] || { echo "S WANT $2 GOT $n: $1"; f=1; }; }; h=$(grep '^## ' $R | paste -sd'~' -); case "$h" in *'## Decisions Pending the CISO~## Exceptions and Deviations~## Steps~'*) ;; *) echo 'heading order'; f=1;; esac; cs '| # | Rule | CIS | Kind | What it means | Impact on the Mac | Decision needed |' 1; cs '| # | Rule | CIS | Kind | What it means | Impact on the Mac | Why no decision |' 1; rows=$(printf '%s\n' "$S" | grep -E '^\| [0-9]+ \| ' | cut -d'|' -f2 | tr -d ' ' | paste -sd, -); [ "$rows" = '53,56,55,54,50,76,75,94,88,19,97' ] || { echo "rows: $rows"; f=1; }; k=$(printf '%s\n' "$S" | grep -E '^\| [0-9]+ \| ' | cut -d'|' -f5 | sed 's/^ //;s/ $//' | LC_ALL=C sort | uniq -c | sed 's/^ *//' | paste -sd';' -); [ "$k" = '1 `exception`;3 `not applicable / manual`;5 `pending CISO`;1 `route carve-out`;1 `tailored`' ] || { echo "kinds: $k"; f=1; }; [ "$(printf '%s\n' "$S" | grep -E '^\|' | awk -F'|' 'NF!=9' | wc -l | tr -d ' ')" = 0 ] || { echo 'cell count'; f=1; }; for s in '**Needs a decision**' '**No decision needed**' '(#password-policy)' '(#screen-unlock-on-platform-sso-macs)' '21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window' '22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone' '24-mac-cis-level-1-remediation.md#in-scope-rules' 'stays `check-only`' 'untailored projection until a reading is written back'; do printf '%s' "$S" | grep -qF -- "$s" || { echo "missing: $s"; f=1; }; done; for s in 'Decided by and date' 'How to reverse it' 'The register holds'; do printf '%s' "$S" | grep -qF -- "$s" && { echo "still present: $s"; f=1; }; done; [ "$(printf '%s\n' "$S" | grep -cE '[<][A-Z][A-Z0-9_]*>')" = 0 ] || { echo 'placeholder token'; f=1; }; grep -qF '[Exceptions and Deviations](#exceptions-and-deviations) lists it beside every other rule' $R || { echo 'line 50 pointer'; f=1; }; [ $f = 0 ] && echo T1-OK</automated>
  </verify>
  <done>The section reads as two plain tables in the owner's order, and the verify prints T1-OK.</done>
</task>

<task type="auto">
  <name>Task 2: Run the gates, scan, and commit</name>
  <files>docs/recipes/23-mac-cis-level-1-compliance.md</files>
  <action>Run each gate alone, in the foreground, with `CHECK_PHASE_NESTED` unset: the 161.12 leaf (11/0/0), the 161.13 leaf (8/0/1), check-phase-54 (32/0/0), `node scripts/validation/c17-eee-contract.mjs` (0 violations), `python scripts/validation/check-prose-style.py` (PASS) and the apex `node scripts/validation/check-phase-159.mjs` (117/0/0). The 161.12 mutants run only if a pin moved (killed=28 or more); none did. Stage the recipe by explicit path, run the count-only needle scan (hits=0), and commit as `docs(quick-261206-tlv): ...`.</action>
  <verify>
    <automated>unset CHECK_PHASE_NESTED; f=0; node scripts/validation/check-phase-161.12.mjs | tail -1 | grep -qxF 'Result: 11 PASS, 0 FAIL, 0 SKIPPED' || { echo 'leaf 161.12'; f=1; }; node scripts/validation/check-phase-161.13.mjs | tail -1 | grep -qxF 'Result: 8 PASS, 0 FAIL, 1 SKIPPED' || { echo 'leaf 161.13'; f=1; }; node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md" | grep -qF 'hits=0' || { echo 'needle scan'; f=1; }; H=$(git show --name-only --format= HEAD | grep -v '^$'); [ "$H" = 'docs/recipes/23-mac-cis-level-1-compliance.md' ] || { echo "commit files: $H"; f=1; }; [ $f = 0 ] && echo T2-OK</automated>
  </verify>
  <done>Every gate reads its expected result, the needle scan reads hits=0, and one commit holds only the recipe.</done>
</task>

</tasks>

<threat_model>
## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-tlv-01 | Information disclosure | the commit (public repository) | high | mitigate | count-only needle scan before the commit (hits=0); explicit-path staging; the banner text is described, never written |
| T-tlv-02 | Information disclosure (misleading compliance) | the shorter register | medium | mitigate | row 75 keeps the untailored-projection clause, row 50 keeps `check-only`, and each row keeps its kind, so no deviation reads as compliance |
| T-tlv-SC | Tampering | npm/pip/cargo installs | high | accept | this task installs no package |
</threat_model>

<verification>
- Task 1 prints T1-OK and Task 2 prints T2-OK.
- check-phase-54 reads 32/0/0, C17 reads 0 violations, check-prose-style reads PASS and the apex reads 117/0/0, each run alone.
- Nothing is pushed, no tenant write is made, and ROADMAP.md is untouched.
</verification>

<output>
Create `.planning/quick/261206-tlv-recipe-23-register-plain-wording/261206-tlv-SUMMARY.md` when done, and commit it with this PLAN and the STATE.md row.
</output>
