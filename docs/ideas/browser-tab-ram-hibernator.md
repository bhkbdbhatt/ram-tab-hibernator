# Tab Calm (working name) — Browser RAM & Battery Hibernator

## Problem Statement
How might we help 8–16GB laptop DevOps power users keep Chrome/Edge responsive during console-heavy sessions (GCP/AWS/Azure consoles, Jira, GitHub, Grafana/dashboards) by automatically pausing low-value tabs—without breaking their work or their trust?

## Recommended Direction
Build a **trust-first, preset-driven MV3 tab hibernator for Chrome + Edge**, aimed at a narrow wedge: DevOps/console power users whose laptops slow down when cloud consoles and dashboards pile up. The product wins not by claiming magic RAM numbers, but by giving **control Chrome/Edge Memory Saver doesn’t make obvious**: per-domain presets for common console domains, clear exemptions (pinned, active audio/Meet, active tabs), one-click “Calm my browser now,” and safe restore. This directly addresses the “Chrome already does this” risk by competing on *workflow-specific control and transparency*, not generic sleeping.

Technically, v1 should use only reliable MV3 primitives (`chrome.tabs.discard`, `alarms`, `storage`, `sessions`/tabs APIs). Avoid overstating measurement: show **tabs hibernated, currently sleeping, and last hibernated** (optionally a clearly labeled rough estimate), not exact “MB saved.” Distribution should be niche-first (“GCP tabs eating RAM”, “Jira/console Chrome slow”) with an open-source, minimal-permission trust story to overcome post–Great Suspender distrust.

Monetization should be de-risked: launch free to earn traction/trust; gate only genuinely advanced controls (custom rule packs, schedules, workspace auto-restore) behind a **$3.99–$9 one-time Pro** unlock once licensing/support is validated. Do not let payments/licensing block the traction goal.

**3-month traction target (confirmed):** 5,000 installs (Chrome + Edge combined), 1,000 WAU, 30% 7-day retention, 4.3★ store rating, and qualitative proof users report “browser stays responsive during console-heavy sessions.”

## Key Assumptions to Validate
- [ ] DevOps users feel pain *beyond* what Chrome/Edge Memory Saver fixes. *Test:* 10 interviews with console-heavy users + landing page/install-intent CTA.
- [ ] Preset-based onboarding gets to value in <30s. *Test:* clickable prototype / MVP usability test (install → pick profile → calm browser).
- [ ] `tabs.discard` is safe enough with guardrails for console workflows. *Test:* 1-week dogfood on GCP/Jira/GitHub/Grafana; log breakages and false suspends.
- [ ] Trust can be won quickly post–Great Suspender. *Test:* open-source/minimal-permission build; measure install-to-enable and uninstall reasons.
- [ ] Niche store/SEO/community channel can drive installs. *Test:* Chrome+Edge listings with console-RAM messaging; track impressions → installs.

## MVP Scope
**In (v1):**
- Chrome + Edge MV3 extension, minimal permissions.
- One-click “Hibernate inactive tabs now” + auto-hibernate after N minutes (global).
- Per-domain presets/rules for console-heavy sites (GCP/AWS/Azure/Jira/GitHub/Grafana) + whitelist (Gmail/Meet/Docs).
- Safety guardrails: never discard active/pinned/audio tabs; easy restore; visible “what happened” log.
- Simple impact UI: tabs hibernated today / currently sleeping / last action (no exact RAM claim).
- Optional (only if low-friction): duplicate-tab detector with user-confirmed close.

**Out (v1):**
- Exact “RAM saved MB” counter (unreliable in MV3; credibility risk).
- Complex schedules, accounts/sync, team/MDM policies.
- Aggressive auto-close without confirmation.
- Cross-browser beyond Chromium (Firefox/Safari).
- Heavy analytics or invasive permissions/content scripts.

## Not Doing (and Why)
- **Not claiming exact RAM saved** — per-tab memory isn’t reliably/measurably available to standard MV3 extensions; false precision kills trust.
- **Not building a full rules engine first** — config fatigue; console presets deliver the 10-second win for the DevOps wedge.
- **Not targeting IT fleets in v1** — different buyer/sales motion; conflicts with the 3-month traction goal.
- **Not paywalling core hibernation** — need traction and trust before monetization; paywall only advanced controls later.
- **Not auto-closing tabs silently** — data-loss fear drives uninstalls; suggest/confirm instead.

## Open Questions
- Which console cluster is the sharpest launch wedge: cloud consoles (GCP/AWS/Azure) or Jira/GitHub/dashboard-heavy workflows?
- What honest “impact” metric can we show without `chrome.processes` that users still trust?
- What is the minimum-permission set that passes Chrome/Edge review and supports per-domain rules?
- How will a $3.99–$9 Pro unlock be delivered (licensing) without adding support burden or hurting trust?
- What store messaging best beats “Chrome already does this” in one sentence?