# Roast: Tab Calm

> For **8–16GB laptop DevOps power users** juggling heavy console tabs (GCP/AWS, Jira, GitHub, dashboards), **a Chrome/Edge MV3 extension that auto-hibernates tabs by per-domain presets and recovers sessions safely**, instead of **Chrome/Edge’s one-size-fits-all Memory Saver or untrusted legacy tab suspenders**.

## Kill Shots
- **Chrome/Edge already do the baseline.** Memory Saver / Sleeping Tabs discard inactive tabs. “More control” is only compelling if a user feels the pain *after* enabling built-ins; otherwise this is an extra extension with no obvious win.
- **The RAM-saved claim is a credibility trap.** Standard MV3 extensions cannot reliably measure per-tab RAM saved (e.g., no general `chrome.processes` access). An exact “MB saved” counter will be wrong, and wrong numbers destroy trust in a post–Great Suspender market.
- **$3.99 one-time is thin and operationally messy.** After store fees, license-key/payment plumbing, refunds, and support, a one-time $3.99 unlock leaves little margin. Without a low-support distribution channel, revenue won’t justify maintenance.
- **Distribution is the real bottleneck, not code.** “Anyone on 8GB Chrome” is a population, not a reachable market. Chrome Web Store discovery is crowded; without a sharp niche hook (e.g., “GCP console eating RAM”) and community channel, installs won’t hit traction targets.

## What Survived
- **The wedge pain is real.** DevOps/console-heavy workflows (GCP/AWS/Jira/Grafana) create many long-lived, heavy tabs on memory-constrained laptops; this is a specific, frequent pain.
- **MV3 can deliver the core mechanic.** `chrome.tabs.discard` + `alarms` + `storage` are sufficient for a safe, minimal hibernation MVP (with guardrails for active/pinned/audio tabs).
- **Presets beat generic rules.** Opinionated per-domain profiles for console apps are a concrete differentiator over one-size-fits-all Memory Saver and over blank-rule extensions.
- **Trust-first positioning is viable.** Minimal permissions, open-source code, no analytics by default, and a visible “what was hibernated” log directly address the trust gap left by legacy suspenders.

## Hand-Waved
- **Evidence of pain beyond built-ins.** No data shown that target users still suffer after enabling Chrome/Edge Memory Saver. (UNANSWERED: interview/usage evidence.)
- **Acquisition channel.** No concrete plan for reaching DevOps users (communities, SEO keywords, launch channels) or CAC. (UNANSWERED.)
- **“RAM saved” measurement method.** The pitch mentions a live RAM-saved counter but no reliable MV3 mechanism. (UNANSWERED / technically shaky.)
- **Monetization plumbing.** How $3.99 unlock is sold, licensed, and supported across Chrome/Edge stores is unspecified. (UNANSWERED.)
- **Safety edge cases.** Unsaved form state, SSO/console session expiry, active meetings, and background-notification tabs need explicit handling rules. (Partially hand-waved.)

## Riskiest Assumption
- **DevOps power users will install and keep a new tab-hibernation extension because presets/controls feel meaningfully better than built-in Memory Saver.**
- **Cheapest test:** Build a no-code landing page + store listing mock with the DevOps-console preset pitch (“Calm GCP/Jira tabs without breaking them”) and drive 200–300 targeted visits (Reddit/DevOps Slack/HN/community). Measure click-to-install intent and run 10 interviews asking users to try Memory Saver first, then the prototype; track “would keep installed after 7 days” and uninstall reasons.

## Verdict
**RESHAPE**

The core pain and MV3 mechanic are real, but the idea only wins if it drops the dubious RAM-saved claim, narrows to a DevOps-console preset wedge with a trust-first story, and validates distribution/retention before monetizing. Ship a free, minimal-permission MVP to prove traction (5k installs, 1k WAU, 30% 7-day retention, 4.3★) before building paywall/licensing.