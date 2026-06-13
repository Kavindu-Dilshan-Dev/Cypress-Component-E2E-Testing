# Cypress Component + E2E Testing (with PDF reporting)

A demonstration project that exercises **both** Cypress testing modes and produces a
**PDF test report**:

- **Component testing** — a small React app (Vite) whose components are mounted and
  tested in isolation.
- **E2E testing** — a suite that drives a real public website,
  [the-internet.herokuapp.com](https://the-internet.herokuapp.com), end-to-end.
- **Reporting** — every run is collected with `mochawesome` and rendered to an HTML
  dashboard **and** a self-contained **PDF** (`cypress/reports/cypress-report.pdf`).

Latest full run: **65 tests passing** (19 component + 46 E2E), 100% pass rate.

---

## Project structure

```
.
├─ index.html                      # Vite entry
├─ vite.config.js
├─ cypress.config.js               # e2e + component config, mochawesome reporter
├─ package.json
├─ src/
│  ├─ main.jsx, App.jsx, index.css
│  └─ components/                  # components + their *.cy.jsx component tests
│     ├─ Button.jsx       / Button.cy.jsx
│     ├─ Counter.jsx      / Counter.cy.jsx
│     ├─ LoginForm.jsx    / LoginForm.cy.jsx
│     └─ TodoList.jsx     / TodoList.cy.jsx
├─ cypress/
│  ├─ e2e/                         # E2E specs against the-internet.herokuapp.com
│  │  ├─ form_authentication.cy.js   add_remove_elements.cy.js
│  │  ├─ checkboxes.cy.js            dynamic_loading.cy.js
│  │  ├─ dropdown.cy.js              inputs.cy.js
│  │  ├─ javascript_alerts.cy.js     key_presses.cy.js
│  │  └─ status_codes.cy.js
│  ├─ support/                     # commands.js, e2e.js, component.js, component-index.html
│  └─ reports/                     # generated: cypress-report.pdf, html/, merged.json
└─ scripts/
   ├─ cypress.mjs                  # Cypress launcher (see "VS Code note" below)
   ├─ test-and-report.mjs          # run both suites + build HTML & PDF reports
   └─ generate-pdf.mjs             # mochawesome JSON -> PDF (pdfkit)
```

---

## Prerequisites

- Node.js 18+ (developed on Node 24, npm 11)
- Windows / macOS / Linux

## Install

```bash
npm install
```

This installs React, Vite, Cypress, the mochawesome reporter stack, and `pdfkit`.
The first Cypress command downloads the Cypress binary automatically.

---

## Running tests

| Command | What it does |
| --- | --- |
| `npm test` | **Runs everything**: component tests → E2E tests → merges results → writes HTML + PDF reports. |
| `npm run cy:component` | Run only the React component tests (headless). |
| `npm run cy:e2e` | Run only the E2E suite against the public site (headless). |
| `npm run cy:open` | Open the interactive Cypress app (pick Component or E2E). |
| `npm run report:pdf` | Re-generate the PDF from the last `cypress/reports/merged.json`. |
| `npm run dev` | Start the Vite dev server for the demo app. |

> All `cy:*` scripts run through `scripts/cypress.mjs` — a thin launcher. **Run the
> tests through the npm scripts**, not `npx cypress` directly (see the VS Code note).

### Reports

After `npm test`, find:

- **PDF**: `cypress/reports/cypress-report.pdf` — summary (totals, pass rate, duration)
  plus a per-spec breakdown with status, durations, and any failure messages.
- **HTML**: `cypress/reports/html/index.html` — the interactive mochawesome dashboard.
- **JSON**: `cypress/reports/merged.json` — merged raw results.

---

## What's covered

**Component tests** (mounted in isolation via `cy.mount`):
`Button` (label/click/disabled/variant), `Counter` (increment/decrement/reset/negative),
`LoginForm` (validation, submit payload, error clearing), `TodoList`
(add via button/Enter, ignore empty, toggle done, remove, remaining count).

**E2E tests** against `the-internet.herokuapp.com` (`baseUrl` set in `cypress.config.js`):
Form Authentication (valid/invalid login + logout), Checkboxes, Dropdown,
Add/Remove Elements, Dynamic Loading (retry-ability), Inputs, JavaScript
Alerts/Confirm/Prompt, Key Presses, and Status Codes (`cy.request` + UI).

---

## VS Code note (important)

VS Code's extension host exports `ELECTRON_RUN_AS_NODE=1`. If set, Cypress's bundled
Electron binary boots as plain Node and fails its smoke test with:

```
Cypress.exe: bad option: --smoke-test
```

`scripts/cypress.mjs` and `scripts/test-and-report.mjs` strip that variable before
launching Cypress, so the npm scripts always work. If you ever call Cypress directly
from a VS Code terminal, clear it first:

```powershell
$env:ELECTRON_RUN_AS_NODE = ''   # PowerShell
```

---

## How this project was built

The E2E specs were drafted by a multi-agent workflow: one agent per scenario designed
a thorough spec (confirming selectors against the live page), and a second
adversarial-review agent checked each spec against the page's ground-truth DOM before
writing it. That pass caught and fixed real issues (stale-element re-clicks, flaky
loading-spinner assertions, an invalid `not.contain.text` chainer). Two specs that the
live DOM contradicted were then fixed by hand:

- **Dropdown** — the placeholder is `disabled selected`; Chromium won't keep a disabled
  option selected, so the test asserts "no real option selected" rather than `value === ''`.
- **Key Presses** — `#target` is not in a form and the page handler reads `event.which`;
  Enter is dispatched via `.trigger('keydown', { which: 13 })` for determinism.
