# SENTINEL Onboarding — Halcyon Capital Partners

Single-page prototype for client onboarding risk assessment at a wealth management firm.

## Features

- Loads onboarding records from `public/client_onboarding.csv`
- **Records view:** list, filters (branch, audit findings), detail panel with computed vs stored risk
- **New assessment:** intake form with live risk tier preview; blocks incomplete submissions
- **Audit flags:** risk classification mismatches and missing required fields on legacy data

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm

## Run locally

```bash
cd sentinel-app
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  lib/riskEngine.ts   # SENTINEL regulatory risk rules
  lib/validation.ts   # Audit / missing-field checks
  lib/csv.ts          # CSV load and parse
  components/         # UI (header, list, detail, form)
  App.tsx             # Main shell and state
public/
  client_onboarding.csv
APPROACH.md           # Assessment approach document
```

## Risk rules (summary)

- **HIGH:** PEP, sanctions match, adverse media, or tax residence in Russia / Belarus / Venezuela
- **MEDIUM:** Entity client, medium-risk country list, or income > £500k with Inheritance/Gift/Other source
- **LOW:** None of the above

Highest applicable tier wins.

## AI usage

See [APPROACH.md](./APPROACH.md) for assumptions, validation approach, and architecture notes.
