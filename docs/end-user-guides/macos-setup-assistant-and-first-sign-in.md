---
doc_id: RE-258
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-02
review_by: 2027-03-02
applies_to: company-owned Macs with Apple silicon on macOS 26 or later, enrolled through Automated Device Enrollment and set up through Setup Assistant
audience: end-user
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-258 · **Status:** Draft

# Set up your new work Mac: Setup Assistant and first sign-in

## Summary

This guide walks you through setting up your new work Mac. It covers turning on the Mac, going through Setup Assistant and signing in with your work account, what installs when you reach the desktop, how your two passwords and software update deadlines work, and what to do if a step fails.

> **For administrators:** To configure the enrollment profile behind this setup, see the [macOS enrollment profile guide](../admin-setup-macos/02-enrollment-profile.md).

## Before you start

Make sure you have these items:

- Your work email address and password
- Your phone, with the sign-in method that you already use for multifactor authentication (MFA). You must have already set up MFA for your work account before you start.
- A Wi-Fi network that you can join.

Don't use a personal Apple Account on this Mac.

## Turn on your Mac and start setup

Your Mac belongs to your organization, so Setup Assistant also connects it to your organization's management service as it starts.

### Start Setup Assistant

Setup Assistant opens the first time that you turn on your Mac.

1. Press the power button.
2. Choose your language.
3. Choose your country or region.
4. Join your Wi-Fi network.

### Skip the transfer screen

A screen might offer to transfer information from another Mac or device. This screen is Migration Assistant. Choose not to transfer anything. If this screen shows a spinner that never finishes, contact the IT service desk.

### Accept management

A screen tells you that your organization can manage this Mac. Select **Continue**.

![The Remote Management screen in Setup Assistant, with the Continue button highlighted. Your organization's name appears where the example shows Microsoft Corporation.](media/macos-setup/remote-management.png)

### Sign in with your work account

Your work account is your Microsoft Entra account. Expect to sign in at least twice.

1. Enter your work email address and password.
2. Approve the sign-in on your phone with your MFA method.
3. If an **Unable to sign-in** message appears while Company Portal downloads, select **Try again**. Repeat until the download finishes. If the message doesn't stop, contact the IT service desk.

### Create your Mac account

The **Create a Computer Account** screen appears with **Full name** and **Account name** already filled in from your work account, and you can't change them. **Full name** shows your work sign-in name, usually your work email address. **Account name** shows the part before the @.

1. In **Password**, enter a password, and then enter it again in the second password field to verify it.
2. Optional: In **Hint**, enter a hint that doesn't include your password.
3. Select **Continue**.

This password is your Mac password. It's separate from your work password.

![The Create a Computer Account screen, with Full name, Account name, and Password fields and the Continue button. The example shows empty fields; on your Mac, Full name and Account name are already filled in.](media/macos-setup/create-computer-account.png)

### Other screens you might see

You might also see these screens, and the order can vary.

- Location Services: Turn it on and keep it on, so that the Mac sets its time zone. If Location Services is turned off, a Mac that your organization has set up for it may turn it back on, and apps that had access before may get it back.
- Apple Account: Sign in with your work email address, or skip the screen.
- Touch ID: Set it up if your Mac has Touch ID. Your organization recommends setting it up.
- Accessibility: Choose any options that you need, or continue.
- Software Update and the update-completed screen: Follow the prompts. The Mac might restart.

### Wait for final configuration

After you sign in, the Mac pauses while it finishes setting up. Wait for it to finish. If the screen that says your Mac is being configured doesn't advance for more than 30 minutes, contact the IT service desk.

## At the desktop

When setup finishes, you arrive at the desktop already signed in to your work resources. Company Portal is already installed.

### Register your Mac if asked

If a **Registration required** notification appears, select it and sign in with your work account. If you cancel the sign-in, sign out of your Mac and sign back in to see the notification again.

A window then asks to register your macOS account with Microsoft Entra. Use Touch ID or enter your Mac password to allow it.

![The Microsoft Entra registration window, which asks for Touch ID or your password to register your macOS account.](media/macos-setup/entra-registration-prompt.png)

### Turn on FileVault if asked

Your organization turns on FileVault, which protects the data on your Mac's disk, and stores the recovery key. When you log in or log out, your Mac might ask for your Mac password to turn on FileVault. On some Macs the prompt doesn't appear, because FileVault turns on during Setup Assistant.

### Let your apps arrive

Apps install on their own over time. The Microsoft 365 apps, including Word, Excel, PowerPoint, Outlook, Teams, and OneDrive, install automatically. Your security software installs automatically too.

If Word or Excel shows a blank sign-in box, press Command+Q to quit the app, open it again, either right away or after you open Outlook, and then select **Sign in**.

Your organization pre-approves your security software, so you shouldn't see an approval prompt for it. If one appears, approve nothing and contact the IT service desk.

If your organization uses a VPN app, it installs already set up with your organization's address. You don't enter a server address and you don't approve an extension. Connect the way your IT team instructs.

### Allow passwords and passkeys

The first time you sign in to a Microsoft 365 app, a prompt asks to allow **Company Portal** to provide passwords and passkeys. Allow it.

If you decline, you can turn it on later:

1. Open **System Settings**.
2. Go to **General** > **AutoFill & Passwords**.
3. Under **AutoFill from**, select the **Company Portal** switch to turn it on.

![The AutoFill & Passwords settings, with Company Portal turned on under AutoFill from.](media/macos-setup/autofill-company-portal.png)

### Allow Teams to use your microphone and camera

The first time Teams asks to use your microphone and your camera, allow both. Apple doesn't let your organization approve these two for you. If Teams asks for screen recording permission when you share your screen, you can allow it.

### Sign in to OneDrive

OneDrive starts on its own after your Mac finishes installing it, which can be some time after you first log in. If it doesn't, open **OneDrive** from **Applications**. If it asks you to sign in, sign in with your work email address. You can sign in to OneDrive only with your work account.

If your organization moves your Desktop and Documents folders into OneDrive, OneDrive does it after you sign in, and a notification tells you when it's done.

If a prompt asks to allow OneDrive to share that you have notifications silenced when using Focus, select either **Allow** or **Don't Allow**. Either choice works.

## Day-to-day

### Your two passwords

| Password | What it does |
|----------|--------------|
| Mac password | Logs you in to your Mac and unlocks the disk after a restart. |
| Work password | Signs you in with your work account. |

The two passwords don't sync. After you change your work password, they differ.

### Sign in to apps and unlock your Mac

Apps and websites that use your work account sign you in automatically. Your Mac might ask you to confirm with Touch ID.

After a restart, enter your Mac password. After that first unlock, you can use Touch ID to unlock your Mac.

### iCloud Keychain

Your organization turns off iCloud Keychain sync, so Passwords and Keychain sync isn't available in your iCloud settings.

### Install software updates before the deadline

Your organization sets a deadline for each software update. A notification tells you the deadline.

1. Read the deadline in the notification.
2. Save your work.
3. Install the update at a convenient time before the deadline.

At the deadline, macOS closes all open apps, even if you haven't saved a document, and restarts if necessary. Your Mac might ask for your password to authorize the update. You can't change the automatic update settings.

## Troubleshooting

| Problem | What to do |
|---------|------------|
| You forgot your Mac password. | Contact the IT service desk. They can help you get back into your Mac. |
| Signing in to apps fails or keeps asking. | Contact the IT service desk. |

## Get help

Contact your IT service desk. Tell them:

- Which step you were on.
- The exact message that you see.
- A photo of the screen, if you can take one.
- The serial number of your Mac. Find it by selecting **Apple menu** > **About This Mac** > **System Report**, or on the label on the device.

### For IT help desk agents

- [macOS Setup Assistant Stuck or Failed](../l1-runbooks/11-macos-setup-assistant-failed.md): the runbook for a user stuck in Setup Assistant, including the configuring screen.
- [macOS Company Portal Sign-In Failure](../l1-runbooks/15-macos-company-portal-sign-in.md): the runbook for a Company Portal sign-in problem.
- [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md): the runbook for a work sign-in that fails or keeps asking.
- [macOS Local Password Recovery: Secure Enclave PSSO Devices](../l1-runbooks/37-macos-local-password-reset.md): the runbook for a user who forgot the Mac password.
- [macOS ADE Triage](../decision-trees/06-macos-triage.md): the decision tree for routing a Mac enrollment problem.

## Image credits

The screenshots come from Microsoft's [macOS Platform Single Sign-on setup article](https://learn.microsoft.com/en-us/entra/identity/devices/device-join-macos-platform-single-sign-on), which Microsoft licenses under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). They show an earlier macOS version, so your screens can look different.

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Phase 161.11: Sign in to OneDrive says that OneDrive starts after your Mac finishes installing it and that the folder move depends on your organization | -- |
| 2026-12-02 | Quick 261202-reb: Let your apps arrive says what to do if Word or Excel shows a blank sign-in box | -- |
| 2026-12-02 | Quick 261202-pyh: the Location Services bullet says that a Mac your organization has set up for it may turn it back on | -- |
| 2026-12-02 | Phase 161.10: the Location Services bullet says the Mac is set up to turn it back on | -- |
| 2026-12-02 | Ponytail pass: removed duplicate troubleshooting rows and repeated statements; OneDrive section rewritten to match the build (auto start, automatic folder move with a notification, work account only) | -- |
| 2026-12-02 | Google style pass: list punctuation, optional-step format, procedure intros, active voice, UI element bolding, task-based heading for software updates | -- |
| 2026-12-02 | Create your Mac account: Full name and Account name arrive filled in and locked; the user sets only the password and an optional hint | -- |
| 2026-12-02 | Added four screenshots from Microsoft Learn and corrected the passkey setting path to General > AutoFill & Passwords | -- |
| 2026-12-02 | Quick 261202-cua: initial Draft of the macOS end-user setup guide | -- |
