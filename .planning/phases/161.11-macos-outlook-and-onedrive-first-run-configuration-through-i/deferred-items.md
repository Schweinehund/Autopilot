# Phase 161.11 Deferred Items

Out-of-scope discoveries logged by the executing plans. Nothing here was changed by the plan that found it. ASCII only.

## From 161.11-03

1. **End-user guide Version History, ponytail-pass row (dated 2026-12-02).** The row says the OneDrive section was "rewritten to match the build (auto start, automatic folder move with a notification, work account only)". Plan 161.11-03 made the folder move conditional on the organization's choice (R-N3), so that older row now reads as if the build always moves the folders. It is history, so it was not edited. A later quick task can reword it if the owner wants; it names no tenant value.
2. **STATE.md findings in `verify-meaning.py`.** `.planning/STATE.md` is a changed markdown file against the phase BASE, and the harness rewrites its frontmatter at every plan boundary, so a plan close can produce findings whose ids change with the changed text. They are outside the docs corpus. A later plan that re-runs `verify-meaning.py <BASE> --dispositions` and meets a new STATE.md, ROADMAP.md or REQUIREMENTS.md finding adds a KEEP row for it by file. At the 161.11-03 boundary, the run after the STATE, ROADMAP and REQUIREMENTS updates needed no new row.
