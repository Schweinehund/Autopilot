# Style-verify packet, quick 261204-06r (1 hunk)

You are an independent reader. You have no rationale for the edit. For each hunk below, compare BEFORE and AFTER with the surrounding lines and give one verdict: PRESERVED, INVERTED (an expectation became a bare fact), STRENGTHENED (a hedge became a mandate or a claim became firmer), WEAKENED, or AGREEMENT-BREAK. A `[PILOT]` tag or a "(reasoning, ...)" tag must stay a hedge. Quote the evidence for any verdict other than PRESERVED, and say what each side asserts. Reply with one line per hunk in the form `HUNK n: VERDICT - reason`.

## Hunk 1: docs/recipes/23-mac-cis-level-1-compliance.md line 168 (modal lost: may)

### BEFORE

```text
| 86 | 2.5.2.1 | `system_settings_siri_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAssistant`. | All baseline Macs | not read | unknown (the check reads a key that the restriction may not set) [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. The rule's check on macOS 27 and 26 reads `Assistant Allowed` in the `com.apple.ironwood.support` domain, and only the `15.0` override reads `allowAssistant` in `com.apple.applicationaccess` (measured on the rule file). Whether the `allowAssistant` restriction sets that ironwood key is `[PILOT]` and no saved source says it does, so the projection is unknown until a pilot reads it. Apple introduced `allowAssistant` in macOS 14.0 and deprecated it in 26.4. |
```

### AFTER

```text
| 86 | 2.5.2.1 | `system_settings_siri_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAssistant`. | All baseline Macs | not read | pass (mSCP's statement, not Apple's: the rule file pairs its `allowAssistant` profile with the macOS 27 check) [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. The rule's check on macOS 27 and 26 reads `Assistant Allowed` in the `com.apple.ironwood.support` domain, and only the `15.0` override reads `allowAssistant` in `com.apple.applicationaccess` (measured on the rule file). The saved rule file lists the `allowAssistant` profile as its fix beside that check, which is mSCP's statement, not Apple's; whether the restriction sets the ironwood key is `[PILOT]`, and the rule's DDM `com.apple.configuration.siri.settings` route is the fallback. Apple introduced `allowAssistant` in macOS 14.0 and deprecated it in 26.4. |
```
