---
created: 2026-12-02T22:10:00.000Z
title: Record the Office sign-in pilot reading (OfficeAutoSignIn and Platform SSO first launch) in recipe 20 and the end-user guide
area: docs
severity: minor
files:
  - docs/recipes/20-mac-microsoft-365-apps.md (Step on the Office Suite profile, the `OfficeAutoSignIn` [ASSUMED] line, Verification step 5)
  - docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md (Office first sign-in; edit only after Phase 161.10 plan 03 lands, which also edits this file)
---

## Problem

Owner pilot on 2026-12-02, on a freshly wiped ADE Mac (macOS 26.7.3) with recipe 11 Platform SSO (Secure Enclave key) and recipe 20's Office Suite profile:

- The managed preferences for `com.microsoft.office` held `OfficeAutoSignIn = 1`, delivered by the Intune custom profile (read with `defaults read "/Library/Managed Preferences/com.microsoft.office"` and `profiles show -type configuration`).
- `app-sso platform -s` showed device registration complete; the Platform SSO keys were set at 21:04 UTC that day.
- Word and Excel, opened earlier, showed a blank Microsoft "Sign in" box ("Email or phone, including Gmail and iCloud") even though Teams and OneDrive signed in without prompting.
- After the owner opened Outlook (which signed in) and relaunched Word, Word opened fully and selecting **Sign in** signed in with the work account automatically.

So `OfficeAutoSignIn` alone did not sign Word or Excel in on their first launch on this Mac. A relaunch after Platform SSO registration (and after Outlook signed in) did. Which of the two (the relaunch after registration, or Outlook's sign-in) was the trigger was not isolated.

## Solution

1. Recipe 20: replace the `OfficeAutoSignIn` silent-sign-in `[ASSUMED]` with a bold `**[PILOT]**` reading of the above, scoped to one Mac, and say what was not isolated.
2. End-user guide (RE-258, Draft): one sentence telling the user that if Word or Excel shows a blank sign-in box, they quit the app (Command-Q) and open it again, or open Outlook first; then select **Sign in**.
3. Optional pilot to isolate the trigger: on the next wiped Mac, finish Platform SSO registration, then open Word first (before Outlook) and record whether it signs in.

Run the usual gates (content pins, C17, prose style, the leaves that read these files) before and after; no tenant identifier, device name or user name in the docs.
