---
doc_id: RE-247
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-22
review_by: 2027-02-20
applies_to: Intune-managed Macs on macOS 15 or later that receive the SentinelOne agent through an unmanaged macOS PKG app
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-247 · **Status:** Draft

# Mac with SentinelOne Agent: Silent Intune Deployment

## Summary

Following this recipe yields an Intune-managed Mac on macOS 15 or later that runs the SentinelOne agent, registered to your SentinelOne site from a site token, with its system extensions, content filter, Full Disk Access, notifications and login items approved by MDM profiles that you assign ahead of the agent, so the user sees no approval prompt. The agent installs as an unmanaged macOS PKG app, and the token reaches the Mac without being packaged into the PKG.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** SentinelOne console policy design, the agent for any platform other than macOS, or a Mobile Threat Defense integration. It deploys the agent and the profiles that let it run without prompts; what the agent then enforces is a console decision.
- **A SentinelOne site token, not an account or global token.** Treat it as a secret. This recipe chooses a site token because its scope is narrower than an account or global token, which is this recipe's reasoning, not a Microsoft statement or a pilot observation, and whether a site token installs the agent is a reading the pilot hasn't taken yet. The recipe writes the token as `<SITE_TOKEN>`, and you never paste a real one into a document, ticket or chat.
- **The macOS installer package from your SentinelOne console, uploaded unmodified.** This recipe never repackages the token into the package. `[ASSUMED]` The package you download is universal, so one upload serves both Apple silicon and Intel Macs; confirm that on the package before you assign it to a mixed fleet. Microsoft's [Add an unmanaged macOS PKG app](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (ms.date 2026-04-14) states that the PKG file is smaller than 8 GB in size and that it successfully runs using the installer command in Terminal, so check both before you upload.
- **An Intune role that can create apps, configuration profiles and enrollment policies.** For the path that builds the group on the automated device enrollment (ADE) policy, Microsoft's [macOS ADE enrollment page](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) (ms.date 2026-10-28) states that setting the Device group tab needs the enrollment time device membership assignment permission, under Enrollment programs, in a custom role-based access control (RBAC) role.
- **Intune management agent for macOS 2309.007 or later, and scripts that fit.** The Add an unmanaged macOS PKG app page states that version 2309.007 or greater is required to configure pre-install and post-install scripts for macOS PKG apps, and that each script must be less than 15360 characters long.
- **User-approved MDM.** Apple's [system extension policy payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that the payload must be user-approved only. Stated as reasoning, not as a Microsoft statement or a pilot observation: an ADE-enrolled Mac meets this, and you check a Mac that enrolled another way before you build for it.
- **macOS 15 or later.** The same Apple payload lists `NonRemovableFromUISystemExtensions` as introduced in macOS 15.0, which makes macOS 15 the floor for this recipe. This recipe doesn't cover macOS 14, and it doesn't cover macOS 27.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **Listing a SentinelOne extension under both `RemovableSystemExtensions` and `NonRemovableFromUISystemExtensions`** | Apple states that the set of system extensions between the two can't overlap. This recipe withdraws the removable entry for every SentinelOne extension. Apple describes `RemovableSystemExtensions` as the list an application can deactivate without an administrator authorizing the operation, so, as reasoning and not an Apple statement, an extension left off that list isn't exempt from that authorization. | List each SentinelOne extension only in `NonRemovableFromUISystemExtensions`. Whether the SentinelOne uninstall then finishes without an administrator prompt is a reading the pilot hasn't taken yet. |
| **`NonRemovableSystemExtensions` for the agent** | Apple states that these extensions can't be disabled or uninstalled when System Integrity Protection (SIP) is enabled. As reasoning, not an Apple statement, that also stops the agent's own uninstaller from removing them. | Use `NonRemovableFromUISystemExtensions`, which Apple states can't be disabled or uninstalled from System Settings or Finder. |
| **`AllowUserOverrides` set to false** | Apple states that false restricts users from approving additional system extensions that configuration profiles don't explicitly allow, so it also blocks a user approving another vendor's extension. | Don't set it to false in the system extension profile this recipe builds. Allow each extension that a Mac needs by name, and treat false as a separate, deliberate decision. |
| **An Uninstall assignment for the unmanaged PKG** | Microsoft states that the Uninstall assignment type isn't available and that only Required and Available assignments are supported. | Remove the agent from your SentinelOne console, or locally on the Mac with the per-agent passphrase that you type by hand. |
| **Delivering the token from the post-install script or a set-token command** | Microsoft states that post-install script failure isn't reported and that an installed app reports its installation status as success whatever the post-install script did, so a failed token step looks like a good install, which is a silent token failure. No first-party page confirms a set-token command on the current agent. | Write the token file from the pre-install script, which Microsoft states blocks the install and reports it as failed when it returns a nonzero code. Then confirm in your SentinelOne console that the Mac is online in the right site. As reasoning, not a Microsoft statement or a pilot observation, a script that writes the token to a wrong path still exits 0, so Intune can't show every token failure. |
| **Repackaging the token into the PKG** | This recipe rules it out. It uploads the package unmodified, so the token never sits inside a package file. | Upload the unmodified package and deliver the token through the pre-install script. |
| **Putting the uninstall passphrase in an Intune script** | Microsoft states that you can view the contents of macOS shell scripts after you upload them to Intune, so a passphrase in a script stops being a secret that only the Mac holds. | Type the passphrase by hand on the Mac, and keep it out of every Intune script. |
| **Macs on macOS 14** | Apple introduces `NonRemovableFromUISystemExtensions` in macOS 15.0, so a Mac on macOS 14 can't take the key this recipe relies on. | Upgrade the Mac to macOS 15 or later before you assign this build, or leave it out of the group. See [macOS app deployment](../admin-setup-macos/04-app-deployment.md) and [macOS configuration profiles](../admin-setup-macos/03-configuration-profiles.md) for the surfaces involved. |
