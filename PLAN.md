# MuleScope V2 implementation record

[Source requirements](SPEC.md) include the endpoint inventory (§12), demonstration (§15) and release checklist (§17). The checkout began empty. The deliverable is a local synthetic decision-support workstation. No production banking actions, trained model claims or backend are in scope.

## Dependency order and test gates

- [x] 1. Foundation. Vite, React, strict TypeScript, design tokens, route manifest, typed context, response/error/job schemas and build-time transport. Verify type checks, invalid payloads, build and live failure isolation.
- [x] 2. Shared database. Seed one institution, external boundaries, 150–300 accounts, 2–5k transfers, five incidents, 20–30 evidence-linked cases and 3–5 analysts. Test repeatability, references, solvency, delayed availability, replay and reset. Use Dexie for records and MSW for versioned REST.
- [x] 3. Engines before screens. Test temporal motifs, connected communities and bounded contextual propagation independently from behavioral flags. Test proportional attribution in integer paise including split, merge, cycles, hop cuts and exits. Check both exact budget objectives against the five-case example and overlapping evidence. Compare constrained intervention portfolios with the same risk baseline, including zero eligibility. Bind jobs and mutations to snapshots. Verify conflict and retry semantics.
- [x] 4. Shared shell and investigation. Connect playback, search and scenario controls to the monitor, graph and profiles. Exercise table filters, directed paths, community changes, explanations and navigation in Chromium.
- [x] 5. Tracing and studios. Link complaint to financial views and both decision tools. Exercise changing budgets, hop limits, constraints and stale results. Check Sankey terminal totals against ledger.
- [x] 6. Case workflow and command center. Verify creation, evidence, assignment, merge, transitions, notes, simulated review decisions and audit persistence. Derive dashboard trends and priorities from the same snapshot.
- [x] 7. Mandatory integration gate. Run §15 from alert through review without losing context, including the monitor. Check core P0 controls, nested routes, reset, restart, offline assets, laptop and desktop. Require all eight modules and applicable §17 checks before opening P1.
- [x] 8. Only after gate 7, develop and test communities, model lab, reports, audit and settings in turn. Repeat §17 on production build and document deployment and FastAPI migration.

## Decisions and deviations

User sequencing supersedes §16. Engine work moves ahead of screens. Command Center moves ahead of all P1 work. Evidence, audit and communities are P0 dependencies. Charts must use derived values. The 60-minute example is a regression fixture. Illustrative preservation amounts are never targets.

Time is an information cutoff. Filter by availability before replaying in occurrence order. Key analytical caches by scenario, cutoff and versions. External balances are unknown. Treat proportional attribution as an estimate. Distinguish recorded observations from hypothetical policy outcomes. Record unfinished coverage below before handoff.

## Mandatory integration checkpoint
Before starting secondary development, the production build passed nine Chromium checks in browser/ and eight Vitest checks. This includes both decisions in the flagship journey, replay and historical evidence checks, export, persistence, merge and reset. Automated checks sample the controls and scenarios. They do not constitute exhaustive visual verification. See README for combined API contracts.

## Final validation and remaining differences

- [x] Clean install with Node 24, lint, TypeScript and Vite production build. Nine Vitest checks and twelve Chromium tests passed. The production journeys used only local requests at 1366×768 and 1920×1080. The live build showed an explicit error and registered zero service workers when the backend was unavailable.
- [x] Five secondary routes tested after the mandatory checkpoint. Export checks read the actual evidence JSON and CSV. Print layout and tablet rendering still need manual visual review.
- [ ] Complete the full §12 endpoint split and backend subscriptions. The demo uses an aggregate snapshot, client replay controls, a combined worker job and one versioned case action endpoint. Some dashboard, graph, reports, policy and settings operations are local projections of typed responses. No running FastAPI service was provided.
- [ ] Presentation refinements. The current implementation uses custom React controls styled with Tailwind and CSS instead of shadcn/ui, inline transaction details instead of a drawer, global replay above the graph and automatic strongest-path highlighting. There is no arbitrary path picker. Large chart, graph and mock bundles trigger Vite size warnings.
- [ ] Production validation of scoring, evidence weights, attribution and intervention policy. These are synthetic assumptions. Review identity is a demonstration role only. Analyst counts distribute pooled minutes. Review decisions apply to a single selected incident case. The tracer fixes the source and starting transfer to the incident and uses one proportional method. Audit records persist locally. Analysis jobs are transient.

## Presentation revision
- [x] Replaced the original navy and cyan theme at user request. White surfaces and charcoal text use yellow for emphasis. Risk labels keep muted semantic colors.
- [x] Network Explorer starts with incoming and outgoing totals around the selected account. Reciprocal accounts appear on both sides. Repeated transfers are grouped by direction. Expand details for individual transactions, or switch to One hop or Full community for other connections.
- [x] Lint, production build, nine unit checks and thirteen production browser checks passed, including filtered totals and community switching.
