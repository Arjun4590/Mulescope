# MuleScope V2
Detect. Trace. Prioritize. Preserve.

See [implementation status](PLAN.md) and [specification](SPEC.md). All people, accounts, incidents and policy outcomes are synthetic. No recommendation effects a financial action.

## Local development
Use Node 24 and npm. In a restricted workspace set npm_config_cache to a writable directory such as /workspace/scratch/npm. Run `npm ci`, `npm test`, `npm run build` and `npm run dev`. Use `npm run e2e` for Chromium integration tests. Serve dist at the origin root over HTTPS or localhost, rewriting application routes to index.html while serving assets and mockServiceWorker.js directly. Local presentation requires the built files and a running local HTTP server.

## Transport
Mock is the default. Set VITE_API_MODE=live and VITE_API_BASE_URL to a FastAPI v1 prefix before building for live use. Do not put secrets in Vite variables. Follow SPEC §12–13 for target routes and envelopes. Amounts are nonnegative safe integer paise. Use UTC ISO timestamps. A change in observation context invalidates prior results.

## Demonstration
Open Command Center with Golden Hour at 11:42 UTC. Inspect TX12201 in the monitor. Return to the incident, explore the network, open AC1002 and follow Trace incident. Switch the investigation objective to Independent with 60 minutes to reproduce the worked example. Compare with Unique evidence. Proceed to intervention options, adjust review capacity and impact, submit for review and decide in the case timeline. Reset removes local mutations. Historical snapshots are read-only when later case actions exist.

## Implemented contracts
The browser starts MSW before React. Live mode skips worker setup entirely. The current API consolidates several proposed resources. See src/model.ts for runtime schemas, src/api.ts for envelopes and src/mock.ts for dispatch. Pass minute (0–180 after 09:00 UTC on 18 March 2026) and scenario (0–4) as query parameters. The response context includes the cutoff and a revision count of visible mutations.

- GET /graph/snapshot returns the observable ledger, balances, files, analysts, incident reports, event log, direct rules, strongest two-hop paths and weak components. External accounts are excluded from internal components.
- GET /accounts/:id/risk-history returns sampled cumulative trends. GET /transactions, /accounts, /cases and /incidents return visible records. GET /simulation/state returns the requested clock.
- POST /fund-traces accepts Inputs and returns a job. Poll GET /fund-traces/:id for a combined trace and two optimization comparisons. Changed context returns 409. Jobs are transient. POST /cases accepts an action, expected version and Idempotency-Key. Audit events and keys persist atomically in IndexedDB. POST /simulation/reset restores seed 402.
- A replacement backend must support these aggregate contracts or provide a compatible client adapter. Proposed split resources and real-time channels in SPEC.md are a migration target.

## Simulation assumptions
Amounts move in timestamp order after availability filtering. At each debit allocate the floor of attributed balance times debit divided by available balance. Cumulative rounding across hop buckets retains residual paise at source. Terminal holdings, unresolved hop cuts and external exits reconcile to the starting claim. No post-exit activity is inferred. Risk factors are deterministic ten-minute behavioral heuristics capped at 100. The maximum neighbor contribution decays by half per hop. No contextual contribution changes direct flags.

Review costs and utility are synthetic analyst estimates. Portfolio selection enumerates feasible subsets for up to 16 candidates. Workloads distribute a pooled budget. Each intervention consumes synthetic review and impact units. Eligibility counts recorded transfers. Rates are illustrative policy assumptions over 60 minutes. Selecting at most one alternative per terminal holding prevents duplicate preservation. The risk baseline takes the highest-rate feasible alternative in descending direct risk order. All decisions are simulations.

## Validation and fresh starts
Use `npm run lint` and `npm test`, then `npm run build` and `PROD=1 npm run e2e -- --workers=2` to exercise the built application. The Playwright server uses port 5184. Set CHROMIUM to your Chromium executable if it differs from /usr/bin/chromium. Start the interactive app with `npm run dev`. Demo state lives in the browser for that origin. Reset before a fresh walkthrough.

The canonical dataset contains 200 internal accounts, two external counterparties, 2,264 transfers, 25 starting cases, five incidents and four analysts. Golden Hour uses the specified five workload estimates. The other groups use seeded estimates. A single step advances to the next unique transfer availability time. Continuous playback advances by minute.

List endpoints accept q, sort, order, page and pageSize. Entity lookups, visible case notes, evidence, audit events, graph neighbors, propagation, community membership, user and system status are implemented in src/mock.ts. See PLAN.md for limitations.
