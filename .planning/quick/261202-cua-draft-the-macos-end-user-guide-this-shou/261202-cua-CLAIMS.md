# Quick 261202-cua claim trace

Each row maps one factual sentence or step in docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md to its basis.
Owner facts are cited as `owner fact F-NN` (numbering from the plan's Build facts list). Corpus facts cite a path and heading.

| ID | Guide claim (short) | Basis |
|----|---------------------|-------|
| C-01 | Before you start: work email address and password | owner fact F-03; docs/admin-setup-macos/02-enrollment-profile.md Step 2: Configure User Affinity and Authentication |
| C-02 | Before you start: a phone with the existing MFA method, already registered for MFA | owner fact F-07; docs/recipes/11-mac-platform-sso-secure-enclave-key.md What the User Sees |
| C-03 | Before you start: a Wi-Fi network you can join | owner fact F-01; plan Task 2 Before-you-start list |
| C-04 | Don't use a personal Apple Account on this Mac | owner fact F-06 |
| C-05 | The Mac belongs to the organization and Setup Assistant connects it to the management service | owner fact F-01 |
| C-06 | Start: press the power button, choose language, choose country or region, join Wi-Fi | owner fact F-01; plan Task 2 fixed-start step list |
| C-07 | A screen might offer to transfer information; it is called Migration Assistant | owner fact F-05; docs/admin-setup-macos/02-enrollment-profile.md Step 3: Configure Setup Assistant Screens |
| C-08 | Choose not to transfer anything | owner fact F-05 |
| C-09 | If the transfer screen spinner never finishes, contact the IT service desk | owner fact F-05; owner fact F-22 |
| C-10 | A screen says the organization can manage this Mac; select Continue | owner fact F-01; owner Continue-button fact in plan Supported bold UI strings |
| C-11 | Sign in with the work email and password; the work account is the Microsoft Entra account | owner fact F-03 |
| C-12 | Approve the sign-in on the phone with the MFA method | owner fact F-03; docs/recipes/11-mac-platform-sso-secure-enclave-key.md Path A2: Register during Setup Assistant |
| C-13 | Expect to sign in at least twice | owner fact F-07; docs/recipes/11-mac-platform-sso-secure-enclave-key.md Path A2: Register during Setup Assistant |
| C-14 | Unable to sign-in can appear while Company Portal downloads; select Try again until the download finishes | owner fact F-07; docs/recipes/11-mac-platform-sso-secure-enclave-key.md What the User Sees |
| C-15 | Setup Assistant might fill in name and password from the work sign-in, or ask for a password | owner fact F-08; docs/admin-setup-macos/02-enrollment-profile.md Account Settings: Local Admin and Local User Accounts |
| C-16 | The Mac password logs in and unlocks the disk after a restart, and doesn't change when the work password changes | owner fact F-08; docs/admin-setup-macos/07-platform-sso-setup.md End-User Sign-In Experience (Secure Enclave) |
| C-17 | Other screens can appear in a varying order | owner fact F-05 |
| C-18 | Location Services: turn on and keep on so the Mac sets its time zone | owner fact F-17 |
| C-19 | Apple Account: use the work email address or skip; never a personal account | owner fact F-06 |
| C-20 | Touch ID: set up if the Mac has it; the organization recommends it | owner fact F-08 |
| C-21 | Accessibility: choose any needed options or continue | owner fact F-05 |
| C-22 | Software Update and the update-completed screen: follow prompts; the Mac might restart | owner fact F-05 |
| C-23 | After sign-in the Mac pauses while it finishes setting up | owner fact F-07; owner fact F-03 |
| C-24 | If the configuring screen doesn't advance for more than 30 minutes, contact the IT service desk | owner fact F-20; docs/l1-runbooks/11-macos-setup-assistant-failed.md Await Configuration Stuck |
| C-25 | At the desktop you are signed in to work resources | owner fact F-07; docs/recipes/11-mac-platform-sso-secure-enclave-key.md Path A2: Register during Setup Assistant |
| C-26 | Company Portal is already installed | owner fact F-09 |
| C-27 | Registration required notification: select it and sign in | owner fact F-07; docs/recipes/11-mac-platform-sso-secure-enclave-key.md Path A1: Register after the desktop appears |
| C-28 | If you cancel, sign out and back in to see the notification again | owner fact F-07; docs/recipes/11-mac-platform-sso-secure-enclave-key.md Path A1: Register after the desktop appears |
| C-29 | The organization turns on FileVault and stores the recovery key | owner fact F-10; docs/recipes/19-mac-filevault.md What the User Sees |
| C-30 | The Mac might ask for the Mac password to turn on FileVault at login or logout | owner fact F-10; docs/recipes/19-mac-filevault.md What the User Sees |
| C-31 | On some Macs the FileVault prompt doesn't appear because FileVault turns on during Setup Assistant | owner fact F-10; docs/recipes/19-mac-filevault.md What the User Sees |
| C-32 | Microsoft 365 apps (Word, Excel, PowerPoint, Outlook, Teams, OneDrive) install automatically | owner fact F-12; docs/recipes/20-mac-microsoft-365-apps.md Summary |
| C-33 | The security software installs automatically | owner fact F-18; docs/recipes/14-mac-sentinelone-agent.md Summary; docs/recipes/17-mac-defender-for-endpoint.md Summary |
| C-34 | The security software is pre-approved so no approval prompt should appear; if one does, approve nothing and contact IT | owner fact F-18 |
| C-35 | Where a VPN app is used, it installs already set up; no server address typed, no extension approved; connect as IT instructs | owner fact F-19; docs/recipes/15-mac-palo-alto-globalprotect-vpn.md Summary |
| C-36 | A prompt asks to allow Company Portal to provide passwords and passkeys; allow it | owner fact F-15; docs/recipes/11-mac-platform-sso-secure-enclave-key.md What the User Sees |
| C-37 | If declined: System Settings, Passwords, Password options, Use passwords and passkeys from, turn on Company Portal | owner fact F-15; docs/recipes/11-mac-platform-sso-secure-enclave-key.md What the User Sees |
| C-38 | Teams asks for microphone and camera; allow both; Apple doesn't let the organization approve these | owner fact F-14 |
| C-39 | Screen recording permission when sharing a screen: you can allow it | owner fact F-14 |
| C-40 | OneDrive might move Desktop and Documents silently, offer a wizard, or leave them alone | owner fact F-13; docs/recipes/20-mac-microsoft-365-apps.md Folder Backup Ask-the-admin block |
| C-41 | Two passwords table: Mac password logs in and unlocks the disk; work password signs in with the work account | owner fact F-08; docs/admin-setup-macos/07-platform-sso-setup.md End-User Sign-In Experience (Secure Enclave) |
| C-42 | The two passwords don't sync and differ after a work password change | owner fact F-08; docs/admin-setup-macos/07-platform-sso-setup.md End-User Sign-In Experience (Secure Enclave) |
| C-43 | Apps and websites using the work account sign in automatically | docs/admin-setup-macos/07-platform-sso-setup.md End-User Sign-In Experience (Secure Enclave) table |
| C-44 | The Mac might ask to confirm with Touch ID | docs/admin-setup-macos/07-platform-sso-setup.md End-User Sign-In Experience (Secure Enclave) table |
| C-45 | After a restart enter the Mac password; after that first unlock Touch ID can unlock | owner fact F-08; docs/recipes/11-mac-platform-sso-secure-enclave-key.md What the User Sees |
| C-46 | iCloud Keychain sync is off, so Passwords and Keychain sync is unavailable in the iCloud settings | owner fact F-16; docs/recipes/21-mac-secure-baseline.md Step 6: Build macOS Baseline - Restrictions |
| C-47 | Keep Location Services on so the Mac sets its time zone (Day-to-day) | owner fact F-17 |
| C-48 | Software updates have a deadline and a notification tells the user the deadline | owner fact F-11; docs/recipes/18-mac-ddm-software-updates.md Step 5 |
| C-49 | Install before the deadline at a convenient time; save your work first | owner fact F-11; docs/recipes/18-mac-ddm-software-updates.md Step 5 |
| C-50 | At the deadline macOS closes all open apps even with unsaved documents, and restarts if necessary | owner fact F-11; docs/recipes/18-mac-ddm-software-updates.md Step 5 |
| C-51 | The Mac might ask for the password to authorize the update | owner fact F-11 |
| C-52 | You can't change the automatic update settings | owner fact F-11; docs/recipes/18-mac-ddm-software-updates.md Verification |
| C-53 | Troubleshooting: Unable to sign-in keeps appearing, keep selecting Try again, then contact IT | owner fact F-07; owner fact F-22 |
| C-54 | Troubleshooting: forgot the Mac password, contact IT, who can help get back into the Mac | owner fact F-21; docs/l1-runbooks/37-macos-local-password-reset.md Summary |
| C-55 | Troubleshooting: signing in to apps fails or keeps asking, contact IT | owner fact F-22; plan Task 2 Troubleshooting list |
| C-56 | Get help: contact the IT service desk, generic wording | owner fact F-22 |
| C-57 | What to tell IT: the step, the exact message, a photo of the screen, the serial number | owner fact F-23; plan Task 2 Get-help list |
| C-58 | Serial number is under Apple menu, About This Mac, System Report, or on the device label | owner fact F-23; docs/decision-trees/06-macos-triage.md Summary |
| C-59 | Agent link: Setup Assistant stuck or failed runbook, including the configuring screen | docs/l1-runbooks/11-macos-setup-assistant-failed.md Await Configuration Stuck |
| C-60 | Agent link: Company Portal sign-in failure runbook | docs/l1-runbooks/15-macos-company-portal-sign-in.md Summary |
| C-61 | Agent link: Platform SSO sign-in failure runbook | docs/l1-runbooks/35-macos-sso-sign-in-failure.md Summary |
| C-62 | Agent link: local password recovery runbook | docs/l1-runbooks/37-macos-local-password-reset.md Summary |
| C-63 | Agent link: macOS ADE triage decision tree | docs/decision-trees/06-macos-triage.md Summary |
| C-64 | The guide holds for both security builds (generic "your security software", VPN conditional) | owner fact F-02 |
| C-65 | Administrator pointer to the enrollment profile guide | docs/admin-setup-macos/02-enrollment-profile.md Step 3: Configure Setup Assistant Screens |
