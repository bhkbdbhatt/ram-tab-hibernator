# Tab Calm — Trust-First Tab Hibernator & DevOps Console Wedge

Tab Calm is a lightweight, trust-first Manifest V3 extension and web dashboard designed to calm heavy DevOps console tabs (GCP, AWS, Azure, Jira, GitHub, Grafana) by automatically hibernating inactive tabs after a configurable threshold, while strictly protecting active, pinned, audio-playing, and critical workflow domains.

## Features

- **DevOps Console Presets**: Automatically targets heavy management consoles (`console.cloud.google.com`, `console.aws.amazon.com`, `portal.azure.com`, `github.com`, `grafana.com`, etc.).
- **Strict Safety Guarantees**: Never discards active tabs, pinned tabs, tabs playing audio, tabs currently loading, internal browser pages, or user-defined protected domains.
- **Protected Defaults**: Gmail, Google Meet, and Google Docs are protected by default.
- **Zero RAM Fluff**: Focuses on tab discarding and simple hibernated counts without making dubious exact MB memory consumption claims.
- **Comprehensive Unit Tests**: Robust test suite (`npm test`) validating rule logic and domain normalization.

## Project Structure

```
├── manifest.json            # Chrome Extension Manifest V3
├── src/
│   ├── background.js        # MV3 Background service worker & alarm sweep
│   └── rules.js             # Pure, testable rule evaluation logic
├── popup/                   # Extension popup UI & logic
├── options/                 # Extension options & settings UI
├── tests/                   # Node.js test suite for rules
├── scripts/                 # Quality gate & guard scripts
└── src/App.tsx              # Interactive web dashboard & extension simulator
```

## Getting Started

### Development
```bash
npm install
npm run dev
```

### Running Tests
```bash
npm test
```

### Linting & Quality Checks
```bash
npm run check
```
