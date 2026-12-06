# Constraints

Last reviewed: 2026-12-06 (draft, pre-code)

## Context (from idea docs)

- **Product:** Tab Calm - MV3 tab hibernator for Chrome + Edge (Chromium).
- **Wedge:** 8-16GB laptop DevOps/console power users (GCP/AWS/Azure, Jira, GitHub, Grafana).
- **Verdict:** RESHAPE. Validate before monetizing. Free core MVP first.
- **Core risk:** "Chrome already does this" - win on presets/control/transparency, not generic sleeping.
- **Sources:** `ideas/tab-calm/idea.md`, `ideas/tab-calm/roast.md`, `docs/ideas/browser-tab-ram-hibernator.md`.

## Floor (always enforced, no setup required)

- No new suppression comments: `@ts-ignore`, `eslint-disable`, `# noqa`, `# type: ignore`, `istanbul ignore`, `nosemgrep`, `gitleaks:allow`.
- No unimplemented stubs: `throw new Error("Not implemented")`, empty `catch {}`, `TODO` standing in for implementation.
- No skipped or deleted tests without a reason in the commit message.
- No secrets in source (API keys, tokens, store signing secrets). Never print matched secret values.
- This file does not get weakened to make a change pass.

### Product/trust guardrails (floor - browser extension)

- **No fake RAM claims:** do not claim exact "RAM saved MB/GB" or live per-tab memory saved. Use honest metrics only (tabs hibernated/sleeping, last action; any estimate must be labeled "estimate").
- **Minimal permissions only:** no `<all_urls>`, no `*://*/*` host permissions unless a reviewed exception exists; no remote code; no default analytics or invasive content scripts.
- **No silent data loss:** no silent auto-close of tabs; duplicate-tab close requires user confirmation. Never discard active, pinned, audio, or meeting/call tabs.
- **Safety/restore:** hibernation must be reversible (easy restore) and actions must be visible in a "what happened" log.
- **Free core first:** core hibernation is not paywalled; $3.99-$9 Pro unlock is only for advanced controls after traction/licensing/support are validated.

Checked by: `node scripts/floor-guard.mjs` (diff-scoped; adapts the reference in `references/floor-guard.md`). Manual review required for product/trust guardrails until code-level checks exist.

## Enforced with numbers (applies when code exists)

| Dimension | Rule | Checked by | Runs at |
|-----------|------|-----------|---------|
| Lint | Zero errors from project config | `npm run lint` (`node --check` on core modules) | every edit / task end |
| Types | Zero type errors (if TypeScript used) | `npx tsc --noEmit` (add when TS is adopted) | every edit / task end |
| Tests | All tests pass; no skipped/deleted tests without reason | `npm test` (node --test) | task end, CI |
| Coverage (changed lines) | >= 80% on changed lines (WARN first 2 weeks / until baseline exists) | `npm run test:coverage` + diff-scoped coverage check (lcov + `git diff`) (add at scaffold) | task end, CI |
| Secrets | No secrets in source | `gitleaks dir . --redact --no-banner` | every edit / task end, CI |
| Deps (vulns) | 0 high/critical dependency vulnerabilities | `osv-scanner scan source -r .` (or `npm audit --audit-level=high` when deps exist) | CI (task end if <90s) |
| Extension manifest/permissions | 0 disallowed permissions (`<all_urls>`, `*://*/*`, remote code); permissions minimal for declared feature | `npm run check:manifest` (`node scripts/check-manifest-permissions.mjs`) + review | task end, CI |
| Bundle/size (MV3 service worker/UI) | Record baseline, must not grow >10% without review (WARN until baseline) | `npm run build` + size report (`size-limit` or script; add at scaffold) | task end, CI |
| Accessibility (popup/options) | 0 critical/serious axe violations (when UI exists) | `node scripts/quality-gate.mjs axe axe-results.json` against local/preview URL | pre-release / CI (when UI exists) |

Notes:
- Rows without an installed command are **not enforced yet**; they become enforced when the tool is added. Do not claim a pass without running the command.
- Current status: floor guard, lint, tests, and manifest-permission check are runnable (`npm run check:task`). Coverage/TS/gitleaks/osv-scanner/size/a11y are not wired or not installed yet; do not claim them as passing.

## Measured, not yet enforced

| Metric | Today | Direction |
|--------|-------|-----------|
| Project test coverage | n/a (no code) | record baseline at first test run; must not fall |
| MV3 service worker bundle size | n/a (no code) | record baseline at first build; must not grow >10% unreviewed |
| Popup/options axe violations | n/a (no UI) | zero critical/serious before release |
| Install-to-enable rate (trust) | n/a | measure; investigate drops |
| Console-workflow breakages (false discard) | n/a | must trend to zero |

## Traction targets (product, not CI gates)

- 3 months: 5,000 installs (Chrome + Edge), 1,000 WAU, 30% 7-day retention, 4.3* rating.
- Qualitative: users report "browser stays responsive during console-heavy sessions."
- These are success metrics to validate (RESHAPE verdict); they do not block code merges.

## Exceptions

| ID | Rule | Path | Reason | Owner | Expires |
|----|------|------|--------|-------|---------|
| (none) |  |  |  |  |  |

## Policy

- **Block** on floor + security/trust checks.
- **Warn** (first 2 weeks / until first tests exist) on new coverage/behavior checks; promote to block once baseline is recorded.
- **Budgets:** fast checks <= 90s at task end; slower/full scans run in CI.
- **Ratchet rule:** when a measured baseline is recorded, it must not regress (tolerance 0.5% for coverage drift).
- **Scope:** check changed lines/files, not the whole repo, unless running full CI.
