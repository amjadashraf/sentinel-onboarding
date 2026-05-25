# SENTINEL Onboarding — Approach Document

## Understanding

Halcyon Capital Partners needs a **client onboarding risk assessment** tool for relationship managers (RMs) at branch desks. Today, assessments happen on paper and are typed into a spreadsheet later — causing delays, errors, and audit findings when paper and spreadsheet disagree.

The prototype must:

1. Load historical records from `client_onboarding.csv` (messy, real-world data).
2. Let an RM **log a new assessment at point of intake** in under ~90 seconds.
3. **Compute risk tier** (LOW / MEDIUM / HIGH) from regulatory rules — not manual RM judgment.
4. Support an **audit view**: who assessed whom, when, what was recorded, and flag data-quality issues.

## Assumptions

| Topic | Assumption |
|-------|------------|
| Backend | None for prototype; CSV loaded via `fetch`, new records kept in browser memory (session). |
| Auth | Not implemented; RM name is a required form field (attribution). |
| KYC workflow | New HIGH-risk clients auto-set to `ENHANCED_DUE_DILIGENCE`; others default to `PENDING`. Full approval workflow is out of scope. |
| CSV quality | Legacy rows may have wrong `risk_classification` or missing fields — we **flag** these, not auto-correct, to match auditor needs. |
| New records | Must pass validation (complete documentation, RM name, etc.) before save — aligns with “no incomplete records in the system.” |
| ID verification | Required in audit checks only when `kyc_status === APPROVED` on legacy data. |

## Open questions (for debrief)

- Should legacy CSV rows be **read-only** with a separate “corrected” workflow?
- How should ENTITY annual income vs revenue be labeled in the UI?
- Branch-specific RM picklists vs free-text names?
- Integration target: CRM, core banking, or compliance case management?

## Technical choices

| Choice | Rationale |
|--------|-----------|
| **React + TypeScript + Vite** | Fast scaffold, type-safe rules engine, easy local demo. |
| **Rules in `riskEngine.ts`** | Pure functions, easy to test and later externalize to a config-driven rules service. |
| **Client-side CSV parse** | Matches “no backend” brief; sufficient for ~46 rows. |
| **Split modules** | `riskEngine`, `validation`, `csv` — mirrors how a production service would separate concerns. |

## AI tooling (Cursor)

- Used to scaffold the Vite project and implement UI, rules engine, and audit logic from the problem statement.
- **Validation:** Manually verified risk rules against known bad rows (e.g. CLT-017 Russia+PEP → HIGH not LOW; CLT-031 China+adverse media → HIGH).
- **Review:** Ran `npm run build` to ensure TypeScript compiles.

## What was prioritised (~60% done well)

- Core intake form with live risk preview
- Automated risk classification (all HIGH / MEDIUM / LOW rules)
- Records list + detail + audit findings (mismatch + missing fields)
- Dashboard KPIs and “findings only” filter
- Halcyon brand colours, Inter font, tablet-friendly tap targets

## Deferred (architecture discussion)

- Offline-first sync, configurable rules without deploy, FCA-grade audit trail DB, multi-branch auth/RBAC.

## Production architecture (sketch)

```
[Tablet SPA] ←→ [API Gateway] ←→ [Onboarding Service]
                      ↓                    ↓
              [Rules Engine Config]   [Audit/Event Store]
                      ↓                    ↓
              [Sanctions/PEP APIs]     [PostgreSQL + immutable log]
```

- **Rules:** Versioned JSON/YAML in object storage; evaluated by a stateless worker.
- **Offline:** IndexedDB queue + background sync with conflict resolution on `client_id`.
- **Audit:** Append-only events (`ASSESSMENT_CREATED`, field-level snapshots, user ID, server timestamp).
