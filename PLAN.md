# Tab Calm Migration & Development Plan

## Objective
Migrate and adapt the Tab Calm Chrome Extension (Manifest V3) into AI Studio while preserving 100% of its original rule logic, background service worker, popup/options interfaces, and unit test suite, alongside an interactive Vite + React web dashboard simulator.

## Key Implementation Phases

1. **Project Triage & Normalization (Web / Node.js)**
   - Classified repository under Category C (Web / Node.js Compatible).
   - Normalized dependencies and configured script runner for AI Studio preview environment (port 3000, host `0.0.0.0`).

2. **Core Rule Logic & Unit Testing**
   - Maintained `src/rules.js` and `tests/rules.test.js` intact.
   - Verified all 13 unit tests pass successfully via Node.js test runner (`npm test`).

3. **Web Dashboard & Extension Simulator**
   - Built a comprehensive React + Tailwind SPA (`src/App.tsx`) showcasing:
     - Interactive simulated browser tabs (GCP, AWS, GitHub, Gmail, YouTube, Meet).
     - Live "Calm Now" hibernation sweep execution using `shouldDiscardTab`.
     - Extension Popup and Options settings page simulators.
     - Chronological activity log and daily stats tracking.

4. **Quality & Build Verification**
   - Executed compilation and lint checks (`compile_applet`, `lint_applet`, `npm test`).
