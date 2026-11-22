---
created: 2026-11-20T04:49:56.223Z
title: Add macOS SentinelOne recipe and admin documentation
area: docs
severity: minor
files:
  - docs/recipes/
  - docs/admin-setup-macos/
  - docs/_registry/RE-index.md
resolves_phase: 161.2
---

## Problem

The corpus has no guidance for deploying the SentinelOne agent to Macs through Intune. The owner asked
(2026-11-19) for a recipe plus supporting admin documentation covering install and configuration on macOS.
**Priority: do next, immediately after phase 161.1 completes** (owner instruction; severity confirmed minor).

## Solution

TBD -- scope at /gsd-discuss-phase. Likely pieces, to be sourced from SentinelOne and Microsoft
first-party docs fetched as bytes (not WebFetch):
- Agent PKG delivery through Intune (LOB or macOS app (PKG)), with the site token / registration.
- The macOS privacy and system-extension payloads the agent needs: system extension and network
  extension allow-listing, Full Disk Access (PPPC/TCC), notifications, and managed login items /
  background task management, all delivered before the agent installs.
- Ordering against Platform SSO and FileVault on ADE Macs (recipes 11/12) and the Umbrella TLS
  interception exemption pattern seen in the 161.1 pilot.
- Verification (sentinelctl status) and an uninstall/rollback path (passphrase-protected uninstall).
- A new RE row in the registry, Draft until an owner pilot.
