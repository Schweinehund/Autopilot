---
created: 2026-11-25T18:00:00.000Z
title: Add macOS secure baseline recipe (firewall, Gatekeeper, screen lock, restrictions)
area: docs
severity: minor
resolves_phase: 161.9
files:
  - docs/recipes/
  - docs/admin-setup-macos/03-configuration-profiles.md
  - docs/reference/macos-capability-matrix.md
---

## Problem

The corpus has no hardening baseline for Intune-managed Macs: application firewall and stealth mode, Gatekeeper, screen lock and login window, and restrictions such as USB, AirDrop and iCloud. Firewall and Gatekeeper are mentioned in passing only. Check for overlap with the 161.5 Defender network protection and the recipe 14/15 filter decisions.

## Solution

TBD -- scope at /gsd-discuss-phase. Owner asked on 2026-11-25 (after the macOS gap review) for this as a queued follow-up behind Phase 161.5. Usual process: grill tree, adversarial review, sources saved as bytes (Microsoft Learn markdown, Apple device-management YAML), Draft until an owner pilot.
