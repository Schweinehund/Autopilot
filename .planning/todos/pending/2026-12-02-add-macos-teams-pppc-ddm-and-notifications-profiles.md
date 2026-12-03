---
created: 2026-12-03T08:30:00.000Z
title: Add macOS Teams PPPC, DDM and notifications profiles
area: docs
severity: minor
files:
  - docs/recipes/20-mac-microsoft-365-apps.md (Unsupported and Anti-Feature Callouts: the row for a Teams notification profile and a PPPC profile for msupdate)
---

## Problem

Recipe 20's Unsupported table has a row for "a Teams notification profile and a PPPC profile for msupdate" that says each one is on the backlog, but no tracking item exists for the Teams part. Phase 161.11 kept the Teams Privacy Preferences Policy Control (PPPC) profile, the Teams declarative device management (DDM) profile and a Teams notifications profile out of scope (ruling R-Q17), so a Mac that receives recipe 20's build still has no documented way to give Teams its permissions or its notifications.

## Solution

A later phase documents the Teams PPPC and DDM profiles and a Teams notifications profile, after reading Microsoft's current Teams-on-macOS deployment pages for each. A Teams notifications entry could join the OneDrive notifications profile recipe 20 builds (R-Q6), because that profile's `NotificationSettings` array accepts several bundle identifiers; the phase decides between one shared profile and a separate one, and updates recipe 20's Unsupported row when it lands.
