---
quick_id: 261125-djq
type: quick
requirements: []
---

# Quick 261125-djq: recipe 16, name Intune-managed Macs `Mac-<serial>` with a shell script

Owner request 2026-11-25: "create a quick recipe using a shell script deployed by Intune to set the device name to Mac-<serial>".

## Tasks

1. `docs/recipes/16-mac-device-name-from-serial.md` (RE-250, Draft): Summary, Prerequisites, callouts (no macOS ADE device-name template; Intune Rename changes the admin-center name), Steps (save script, add as macOS shell script running as root, frequency, retries, assign), Verification (`scutil --get` x3, script status), Rollback, failure table, See Also. Script `sh -n` checked and run against a stubbed `ioreg`/`scutil` self-test in the scratchpad.
2. Register: RE-index row RE-250 Draft; `scripts/pipeline/filename-map.md` row; `build-filename-map.mjs` canary 243 -> 244 with a comment line.
3. Wire from the macOS admin hub `docs/admin-setup-macos/00-overview.md`, `docs/index.md` recipes table and its change-log row.
4. Gates: build-filename-map self-test, C17 (`check-c17`), nav-hub link checker, check-phase-54, the 161.3 leaf (unchanged), quote check of every Microsoft claim against the three saved sources in this folder.
5. Phase 161.5 renumber note: Defender takes recipe 17 and RE-251+ (grill tree updated).

Sources (saved bytes in this folder): Microsoft shell scripts for macOS (ms.date 2026-11-02), Rename a device (ms.date 2026-07-05), macOS ADE (ms.date 2026-10-28). No pilot claims.
