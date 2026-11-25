---
quick_id: 261125-djq
status: complete
---

# Quick 261125-djq summary

- Recipe 16 `docs/recipes/16-mac-device-name-from-serial.md` (RE-250, Draft): a root Intune shell script sets ComputerName, LocalHostName and HostName to `Mac-<serial>` (serial from `ioreg`, validated alphanumeric, idempotent). No pilot claims; script tagged [ASSUMED].
- Registered: RE-index row, filename-map row (`mac-named-from-its-serial-number-intune-shell-script.docx`), build-filename-map canary 243 -> 244. Wired: macOS admin hub 00-overview and docs/index.md recipes table plus Version History row.
- Checks: script identical to the self-tested copy; `sh -n` clean; stub run proved first-run sets 3 names, re-run sets none, empty or spaced serial exits 1. 25/25 Microsoft claims found verbatim in the three saved sources in this folder. C17 0 violations (250 files), nav-hub 0, check-phase-54 32/0/0, 81 9/0, 97 16/0, 103 4/0, 161.3 leaf 8/0, filename-map self-test 8/0.
- Follow-on: Phase 161.5 Defender documents move to recipe 17 / RE-251+.
