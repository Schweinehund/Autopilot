# Phase 161.12 pilot write-set: CIS Level 1 additions for one pilot Mac

This is a draft, made read-only. No repository file changed. Sources:

- The pilot reading: `261204-p95-PILOT-READING.md`. It ran on macOS 27.2.1 before the build and read 41 pass and 55 fail.
- `161.12-EVIDENCE.md`, the section "Pilot outcome (owner run 2026-12-04)".
- Recipe 21 at HEAD, and its diff against `54c499f5`.
- Recipe 23's ledger.
- The saved mSCP rule files under the phase's `sources/mscp-rules/`, for the domain and key that each check reads.

## 1. The 28 failing rows that this phase's additions would fix

All 28 rows are `documented-route`, and every route is in recipe 21. No row is fixed by recipe 18, 19, 22 or 23, and every key can be written in a custom `.mobileconfig`. I checked the `initWithSuiteName` domain or `profiles -P` grep of every rule against the payload type in recipe 21. Row 86 is the only one that doesn't match on macOS 27 (see section 4).

Recipe 21 object, by step:

- **SC5:** Step 5, the settings catalog profile `macOS Baseline - Gatekeeper, Screen Lock and Login Window`. It existed before this phase.
- **SC6:** Step 6, the settings catalog profile `macOS Baseline - Restrictions`. It existed before this phase.
- **CP8:** Step 8, the new Custom profile `macOS Baseline - CIS Preferences`.

The **Supervision** column quotes recipe 21's Needs supervision cell.

| Row | Rule ID | Payload domain | Key | Value (type) | Supervision | Recipe 21 object | Custom `.mobileconfig`? |
|---|---|---|---|---|---|---|---|
| 26 | `os_mail_smart_reply_disable` | `com.apple.applicationaccess` | `allowMailSmartReplies` | `false` (bool) | Yes (Apple's Mac table) | SC6 | Yes |
| 27 | `os_mail_summary_disable` | `com.apple.applicationaccess` | `allowMailSummary` | `false` (bool) | Yes | SC6 | Yes |
| 30 | `os_notes_transcription_disable` | `com.apple.applicationaccess` | `allowNotesTranscription` | `false` (bool) | Yes | SC6 | Yes |
| 31 | `os_notes_transcription_summary_disable` | `com.apple.applicationaccess` | `allowNotesTranscriptionSummary` | `false` (bool) | Yes | SC6 | Yes |
| 32 | `os_on_device_dictation_enforce` | `com.apple.applicationaccess` | `forceOnDeviceOnlyDictation` | `true` (bool) | No | SC6 | Yes |
| 35 | `os_safari_advertising_privacy_protection_enable` | `com.apple.Safari` | `WebKitPreferences.privateClickMeasurementEnabled` | `true` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 36 | `os_safari_open_safe_downloads_disable` | `com.apple.Safari` | `AutoOpenSafeDownloads` | `false` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 37 | `os_safari_prevent_cross-site_tracking_enable` | `com.apple.Safari` | `WebKitPreferences.storageBlockingPolicy`, `WebKitStorageBlockingPolicy`, `BlockStoragePolicy` | `1`, `1`, `2` (int) | Not stated `[PILOT]` | CP8 | Yes |
| 38 | `os_safari_reader_summary_disable` | `com.apple.applicationaccess` | `allowSafariSummary` | `false` (bool) | Yes | SC6 | Yes |
| 39 | `os_safari_show_full_website_address_enable` | `com.apple.Safari` | `ShowFullURLInSmartSearchField` | `true` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 40 | `os_safari_show_status_bar_enabled` | `com.apple.Safari` | `ShowOverlayStatusBar` | `true` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 41 | `os_safari_warn_fraudulent_website_enable` | `com.apple.Safari` | `WarnAboutFraudulentWebsites` | `true` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 48 | `os_terminal_secure_keyboard_enable` | `com.apple.Terminal` | `SecureKeyboardEntry` | `true` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 52 | `os_writing_tools_disable` | `com.apple.applicationaccess` | `allowWritingTools` | `false` (bool) | Yes | SC6 | Yes |
| 57 | `system_settings_airplay_receiver_disable` | `com.apple.applicationaccess` | `allowAirPlayIncomingRequests` | `false` (bool) | No | SC6 | Yes |
| 58 | `system_settings_automatic_login_disable` | `com.apple.loginwindow` | `com.apple.login.mcx.DisableAutoLoginClient` (flat key) | `true` (bool) | Not stated in a saved Apple source `[PILOT]`. Apple's page scopes auto-login configuration to supervised Macs on macOS 14 and later. | SC5 (new key in an existing object) | Yes |
| 61 | `system_settings_diagnostics_reports_disable` | `com.apple.applicationaccess` and `com.apple.SubmitDiagInfo` | `allowDiagnosticSubmission` and `AutoSubmit`. The check needs both, both forced. | `false`, `false` (bool) | No, and not stated `[PILOT]` | SC6 and CP8 | Yes |
| 62 | `system_settings_external_intelligence_disable` | `com.apple.applicationaccess` | `allowExternalIntelligenceIntegrations` | `false` (bool) | Yes | SC6 | Yes |
| 63 | `system_settings_external_intelligence_sign_in_disable` | `com.apple.applicationaccess` | `allowExternalIntelligenceIntegrationsSignIn` | `false` (bool) | Yes on 15.2 to 15.3, No on 15.4. Nothing is stated for 27. | SC6 | Yes |
| 68 | `system_settings_guest_account_disable` | `com.apple.MCX` | `DisableGuestAccount`, `EnableGuestAccount` | `true`, `false` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 70 | `system_settings_improve_assistive_voice_disable` | `com.apple.Accessibility` | `AXSAudioDonationSiriImprovementEnabled` | `false` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 71 | `system_settings_improve_search_disable` | `com.apple.assistant.support` | `Search Queries Data Sharing Status` | `2` (int) | Not stated `[PILOT]` | CP8 | Yes |
| 72 | `system_settings_improve_siri_dictation_disable` | `com.apple.assistant.support` | `Siri Data Sharing Opt-In Status` | `2` (int) | Not stated `[PILOT]` | CP8 | Yes |
| 74 | `system_settings_internet_sharing_disable` | `com.apple.MCX` | `forceInternetSharingOff` | `true` (bool) | Not stated `[PILOT]` | CP8 | Yes |
| 77 | `system_settings_password_hints_disable` | `com.apple.loginwindow` | `RetriesUntilHint` | `0` (int) | Not stated `[PILOT]` | SC5 (new key in an existing object) | Yes |
| 78 | `system_settings_personalized_advertising_disable` | `com.apple.applicationaccess` | `allowApplePersonalizedAdvertising` | `false` (bool) | No | SC6 | Yes |
| 86 | `system_settings_siri_disable` | `com.apple.applicationaccess` | `allowAssistant` | `false` (bool) | No | SC6 | Yes, but the macOS 27 check reads another domain. See section 4. |
| 95 | `system_settings_time_server_enforce` | `com.apple.ManagedClient.preferences`, domain `com.apple.timed`, `Forced` entry, `mcx_preference_settings` | `TMAutomaticTimeOnlyEnabled` | `true` (bool) | No (`supervised: false`) | CP8 | Yes |

The 28 rows split by object: SC6 13 (row 61 counted there), SC5 2 and CP8 13. This matches EVIDENCE line 728: "28 route only through keys absent ... at the 161.12 BASE".

None of the 28 is a DDM-only setting or depends on Platform SSO. The DDM and Platform SSO cases fall in the not-fixed list in section 3.

### Row 76: a flipped default, outside the 28

| Row | Rule ID | Payload domain | Key | Value (type) | Supervision | Recipe 21 object | Custom `.mobileconfig`? |
|---|---|---|---|---|---|---|---|
| 76 | `system_settings_loginwindow_prompt_username_password_enforce` | `com.apple.loginwindow` | `SHOWFULLNAME` | `true` (bool) | Not stated `[PILOT]` | SC5 (a flipped default in an existing object) | Yes |

EVIDENCE counts row 76 as an "older key" row because `SHOWFULLNAME` existed at BASE. This phase changed only its recommended default, from Not configured to `true`. If the pilot Mac's Step 5 object was built to the old default, it carries no `SHOWFULLNAME`, so this flip plausibly explains the fail. **I included it in the `.mobileconfig`.** Recipe 21 marks its effect on the Platform SSO sign-in and the FileVault unlock screen as `[PILOT]`. Delete the key from the loginwindow payload if you don't want that risk on the pilot Mac.

## 2. Additions that land in an object recipe 21 already had

The pilot profile places each of the following beside an existing object instead of inside it. That breaks recipe 21's one-domain-one-object rule, which is acceptable for a pilot but not for the build.

| Addition | Kind | Existing recipe 21 object that holds it | Coexistence note |
|---|---|---|---|
| `SHOWFULLNAME` `true` | Flipped default. At BASE the default was Not configured. | Step 5, `macOS Baseline - Gatekeeper, Screen Lock and Login Window`, Login Window payload | Apple's page says "more than one Login Window payload can be delivered to a device." The rule's check reads the merged value. If the existing object sets `false` explicitly, the result is a conflict, and how it resolves is `[PILOT]`. |
| `com.apple.login.mcx.DisableAutoLoginClient` `true` | Flipped default. At BASE, automatic login was "left out" in the callouts. | Step 5, same object | Same as the row above. Recipe 21 says to leave the key out if the catalog doesn't list it, and then row 58 keeps failing. A custom payload avoids that limit. |
| `RetriesUntilHint` `0` | New key in an existing object | Step 5, same object | Same as the row above |
| 13 `com.apple.applicationaccess` keys: rows 26, 27, 30, 31, 32, 38, 52, 57, 61 (part), 62, 63, 78, 86 | New keys in an existing object | Step 6, `macOS Baseline - Restrictions` | Row 15 (`allowAirDrop`) reads pass, so a Restrictions payload probably already reaches the Mac. Apple lists Restrictions as "multiple: true", and recipe 21 states that no source says how two payloads combine `[PILOT]`. |
| Guest account `DisableGuestAccount` `true` and `EnableGuestAccount` `false` | Flipped default. At BASE the recipe set "none". | None in recipe 21, because the keys belong to the new Step 8 object. | Recipe 19's settings catalog `dontAllowFDEDisable` is in `com.apple.MCX` too, and recipe 22's Time Server payload is as well. Apple lists `multiple: false` for MCX FileVault and Time Server and `multiple: true` for Accounts. The combination is `[PILOT]`, and this is **the highest-consequence overlap**. If macOS refuses one payload, the whole profile may fail to install, so the failure mode could be that no row moves `[PILOT]`. `sudo profiles show` before the re-run detects this. |

**Watch for regressions in the re-run.** These rows pass now and share a domain or object with the pilot payloads:

- Row 15 `os_airdrop_disable` (applicationaccess)
- Row 20 `os_gatekeeper_enable` (Step 5 object)
- Rows 83 and 85, screensaver delay and timeout (Step 5 object)
- Row 64 `system_settings_filevault_enforce` (`com.apple.MCX`, `dontAllowFDEDisable`). Row 25 `os_internal_apfs_volumes_encrypted` comes from the same recipe 19 policy, so watch it too.

## 3. The 26 failing rows that nothing in this phase fixes

| Group | Rows | Why they stay failing |
|---|---|---|
| `check-only` (19) | 3, 5, 7, 9, 14, 19, 22, 24, 29, 33, 44, 45, 50, 59, 80, 87, 88, 92, 96 | No route in recipe 21 or 23. mSCP's fix is a script or a manual step. Row 88's payload was removed in macOS 27.0. Row 33 (`os_password_hint_remove`) is not row 77, because it reads user records. |
| `decision-pending-CISO` (4) | 53, 54, 55, 56 | Recipe 23 routes these to a settings catalog **DDM** Passcode declaration. That is not expressible as this custom profile, and it is pending the CISO. The checks read `pwpolicy -getaccountpolicies`, so even the declaration might not move them `[PILOT]`. |
| Row 50, counted in the 19 above | 50 | Pending the CISO, and it **depends on Platform SSO**. mSCP's profile key is `screenUnlockMode` (loginwindow), but the check reads `security authorizationdb read system.login.screensaver`, which mSCP's fix script writes. Recipe 23 recommends not applying it to Platform SSO Macs. It is excluded from the profile. |
| Older `documented-route` (3) | 75, 84, 94 | **Row 75** (`LoginwindowText`) fails unless the baseline ODV is tailored to your banner text. **Row 84** (`askForPassword`) is undetermined: either the Step 5 Screensaver payload is missing or the object isn't assigned, and the owner's Device Management check is owed. **Row 94** (`timeServer`, recipe 22 Step 10) is an ODV or route question. None of the three changed in this phase. |

Cross-foot: 28 + 1 (row 76) + 19 + 4 + 3 = 55 failing rows.

## 4. Expected pass count after deployment

| Scenario | Pass of 96 |
|---|---|
| Today, before the build | 41 |
| Every one of the 28 takes effect, row 76 excluded | 69 |
| The above plus row 76 (`SHOWFULLNAME`, which is in the file) | **70, the ceiling** |
| Row 86 doesn't land (unread, see the next paragraph) | 69 with row 76, 68 without |

**Row 86 is unread either way.** Recipe 23 projects it as pass `[PILOT]`, because mSCP's rule file pairs the `allowAssistant` profile with the macOS 27 check. But on macOS 26 and 27, `system_settings_siri_disable` checks `Assistant Allowed` in `com.apple.ironwood.support`. Only the `15.0` override reads `allowAssistant`. Recipe 23 already marks the row `[PILOT]`. Recipe 21 sets only `allowAssistant`, so this profile adds no ironwood payload. If the row still fails, the fix is either the supervised-only 26.4 DDM `com.apple.configuration.siri.settings` (`Enabled` `false`), which can't be written in a custom profile, or an `Assistant Allowed` key that no recipe documents.

Other things can still pull the number down. All of them are `[PILOT]`:

- **Supervision.** Seven of the 13 restriction keys need supervision under Apple's Mac table. Whether an unsupervised Mac still writes them as forced managed preferences, which is what the checks read, is unread, and so is the pilot Mac's supervision state.
- **Deprecation.** The 10 Apple Intelligence and Siri keys are deprecated in 26.4. Whether they still land on 27.2.1 is unread.
- **Timing.** The re-run must come after the profile installs. Confirm with `sudo profiles show` first.

## 5. Ambiguities and decisions

1. **Recommended defaults are assumed.** Recipe 21 offers each of these as an Ask-the-admin choice with a Not configured opt-out: guest, automatic login, `RetriesUntilHint`, `SHOWFULLNAME`, the ten AI and Siri keys, and the three privacy keys. The profile takes every recommended default. Remove any key the owner declines.
2. **`AutoSubmit` is conditional.** Recipe 21 says to leave it out if Step 6's diagnostics choice is Not configured. It's included because the default is to set it.
3. **Recipe 21 keys that are Not configured by default were left out:** `allowCamera`, `allowScreenShot`, `allowContentCaching`, `allowEraseContentAndSettings`, `allowCloudPhotoLibrary`, `EnableXProtectMalwareUpload`, `NetworkStorage` and Block all incoming connections. None of them maps to a failing row.
4. **Some keys are flat keys that contain dots or spaces, not nested dictionaries:** `WebKitPreferences.privateClickMeasurementEnabled`, `WebKitPreferences.storageBlockingPolicy`, `com.apple.login.mcx.DisableAutoLoginClient`, `Search Queries Data Sharing Status` and `Siri Data Sharing Opt-In Status`. mSCP lists them this way. No saved Apple source documents five of the domains: SubmitDiagInfo, assistant.support, Accessibility, Terminal and Safari.
5. **The Safari rows prove only that the profile arrived.** Their checks grep `profiles -P -o stdout`, so they pass once the profile is installed, whatever Safari does.
6. **`TMAutomaticTimeOnlyEnabled` and recipe 22.** Recipe 22's script route writes `TMAutomaticTimeZoneEnabled` in the same `com.apple.timed` domain. Whether a forced `TMAutomaticTimeOnlyEnabled` affects that write is `[PILOT]`.
7. **A recipe-faithful alternative.** Instead of this one profile, add the Step 5 keys to the existing Step 5 catalog object and the Step 6 keys to the existing Step 6 object, and upload a Step 8-only Custom profile. That follows the one-domain-one-object rule, but it changes objects that may reach more Macs than the pilot.
