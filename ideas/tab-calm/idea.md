# Tab Calm — Idea Capture

## One-liner
> For **8–16GB laptop DevOps power users** juggling heavy console tabs (GCP/AWS, Jira, GitHub, dashboards), **a Chrome/Edge MV3 extension that auto-hibernates tabs by per-domain presets and recovers sessions safely**, instead of **Chrome/Edge’s one-size-fits-all Memory Saver or untrusted legacy tab suspenders**.

## Raw Description (verbatim)
Browser Tab "RAM & Battery Hibernator" for Heavy Web Apps

Modern web apps (Figma, Notion, Gmail, Google Cloud Console, Jira) eat massive amounts of memory, slowing down laptops.
• Why the TAM is huge. Anyone running Chrome on an 8GB or 16GB laptop.
• The unbuilt gap. Chrome’s built-in Memory Saver is too basic, and older extensions broke or lost trust during the Manifest V3 transition. A clean, modern Manifest V3 extension that lets users set per-domain rules (e.g., "Hibernate GCP Console tabs after 10 minutes, never hibernate Gmail, auto-close duplicate Jira tabs") with a live RAM-saved counter fills an immediate pain point.
• Monetization ($3.99 one-time). Free basic tab sleeping; $3.99 one-time unlock for custom domain rules, whitelist schedules, and session recovery.

## Date
2026-12-06

## Confirmed Decisions
- **Wedge:** DevOps/console power users (GCP/AWS/Azure Console, Jira, GitHub, Grafana, logs/dashboards)
- **Platform (v1):** Chrome + Edge (Chromium, MV3)
- **3-month traction target:** 5,000 installs (Chrome + Edge combined), 1,000 WAU, 30% 7-day retention, 4.3★ store rating, plus qualitative proof users report “browser stays responsive during console-heavy sessions”
- **Primary risk to address:** “Chrome already does this” (differentiate on workflow-specific presets, control, and trust)