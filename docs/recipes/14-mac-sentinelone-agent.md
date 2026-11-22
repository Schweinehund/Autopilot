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
