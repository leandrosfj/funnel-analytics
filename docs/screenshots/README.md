# Screenshot originals and reproduction

17 real Chromium PNG originals from version 0.1.0. Full-page screenshots, device scale factor 2, en-US locale and UTC. Desktop viewport 1600 × 1100 CSS pixels; mobile 390 × 844. PNG heights grow with the actual page. All data is fictional.

Reproduce with the running Compose app: `npx playwright install chromium` then `npm run screenshots`. The main acceptance test captures real provider scenarios; the separate response-fault tests do not produce portfolio images. The period follows the current UTC week, so values/dates can change. Tests restore initial stage positions and then demonstrate actual saved dragging.

| Original                                                                           | PNG pixels  | Scenario                     |
| ---------------------------------------------------------------------------------- | ----------- | ---------------------------- |
| [v0.1.0-edited-canvas-desktop.png](v0.1.0-edited-canvas-desktop.png)               | 3200 × 2688 | edited-canvas-desktop        |
| [v0.1.0-login-desktop.png](v0.1.0-login-desktop.png)                               | 3200 × 2200 | login-desktop                |
| [v0.1.0-login-mobile.png](v0.1.0-login-mobile.png)                                 | 780 × 1688  | login-mobile                 |
| [v0.1.0-no-period-data-desktop.png](v0.1.0-no-period-data-desktop.png)             | 3200 × 2746 | no-period-data-desktop       |
| [v0.1.0-no-period-data-mobile.png](v0.1.0-no-period-data-mobile.png)               | 780 × 4540  | no-period-data-mobile        |
| [v0.1.0-partial-source-desktop.png](v0.1.0-partial-source-desktop.png)             | 3200 × 2746 | partial-source-desktop       |
| [v0.1.0-partial-source-mobile.png](v0.1.0-partial-source-mobile.png)               | 780 × 4540  | partial-source-mobile        |
| [v0.1.0-provider-unavailable-desktop.png](v0.1.0-provider-unavailable-desktop.png) | 3200 × 2746 | provider-unavailable-desktop |
| [v0.1.0-provider-unavailable-mobile.png](v0.1.0-provider-unavailable-mobile.png)   | 780 × 4540  | provider-unavailable-mobile  |
| [v0.1.0-second-workspace-desktop.png](v0.1.0-second-workspace-desktop.png)         | 3200 × 2688 | second-workspace-desktop     |
| [v0.1.0-second-workspace-mobile.png](v0.1.0-second-workspace-mobile.png)           | 780 × 4458  | second-workspace-mobile      |
| [v0.1.0-unbound-source-desktop.png](v0.1.0-unbound-source-desktop.png)             | 3200 × 2796 | unbound-source-desktop       |
| [v0.1.0-unbound-source-mobile.png](v0.1.0-unbound-source-mobile.png)               | 780 × 4602  | unbound-source-mobile        |
| [v0.1.0-workspace-desktop.png](v0.1.0-workspace-desktop.png)                       | 3200 × 2688 | workspace-desktop            |
| [v0.1.0-workspace-mobile.png](v0.1.0-workspace-mobile.png)                         | 780 × 4458  | workspace-mobile             |
| [v0.1.0-zero-activity-desktop.png](v0.1.0-zero-activity-desktop.png)               | 3200 × 2688 | zero-activity-desktop        |
| [v0.1.0-zero-activity-mobile.png](v0.1.0-zero-activity-mobile.png)                 | 780 × 4458  | zero-activity-mobile         |

## Intended reuse

Use workspace desktop as the README hero, mobile workspace for responsive presentation, edited canvas for persistence, second workspace for isolation, and the state screenshots to explain truthful analytics. Login shows only fictional public credentials. Keep the original files when making later crops for social media. No private dashboard, company data or successful state was fabricated.

Visual inspection covered desktop/mobile readability, empty/zero/partial/unavailable/unbound states, chart gaps, inspector, edited canvas and second workspace. Tests also verify no horizontal page overflow and no unhandled page errors. This is not a complete accessibility certification.
