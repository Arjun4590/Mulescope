I compared the revised document with our original MuleScope V2 frontend specification. The revised document addresses several important weaknesses, especially regarding financial consistency, the actual functionality of both optimizers, temporal intelligence and future backend integration.

I would retain the original product vision but adopt the revised implementation strategy.

## **1. Final decisions**

| Component               | Final decision                                         |
| ----------------------- | ------------------------------------------------------ |
| Product                 | MuleScope V2                                           |
| Mandatory modules       | 8 functional modules                                   |
| Additional modules      | 5 secondary modules                                    |
| Investigation optimizer | Real, overlap-aware optimization                       |
| Intervention optimizer  | Real, deterministic simulation and optimization        |
| Financial intelligence  | Ledger-based fund attribution with uncertainty         |
| Graph intelligence      | Interactive, temporal and evidence-aware               |
| Backend                 | Not required for the frontend presentation             |
| API architecture        | Mock-first REST API, ready for FastAPI integration     |
| Data                    | One consistent, reproducible synthetic dataset         |
| UI                      | Professional financial crime investigation workstation |
| Priority                | Functional innovations over decorative dashboards      |

The following is the **final master prompt** that you can directly give to your coding agent.

# **MULESCOPE V2 — FINAL FRONTEND DEVELOPMENT INSTRUCTIONS**

## **1. Project objective**

You are a senior frontend engineer, software architect and UI/UX designer.

Build a complete, professional, interactive and backend-ready frontend for **MuleScope V2**, a financial crime intelligence and investigation platform for TechFiesta Problem Statement FT-04: AI-Based Detection of Money-Mule and Layered Transaction Networks.

**Product tagline:** Detect. Trace. Prioritize. Preserve.

The application should demonstrate how a financial institution can:

- Detect suspicious money-mule accounts.
- Identify organized transaction networks.
- Detect circular and layered transactions.
- Trace suspicious financial flows across multiple accounts.
- Understand how networks evolve over time.
- Prioritize investigations under limited analyst capacity.
- Evaluate potential fund-preservation interventions.
- Support explainable, evidence-based human decision-making.

This is not simply a transaction fraud detection dashboard. It is an end-to-end financial crime investigation and decision-support platform.

The frontend must be suitable for a live hackathon presentation and structured so that a real backend can be integrated later without rebuilding its UI.

## **2. Core product architecture**

The application represents five intelligence engines.

## **MuleScope V2**

Financial Crime Intelligence Platform

**Hybrid Financial Crime Detection**

Identify suspicious accounts, transactions and behavioral patterns

**Evidence-Aware Network Intelligence**

Temporal graphs, communities, multi-hop analysis and contextual risk

**Golden-Hour Fund Intelligence**

Trace attributed funds, exposure and financial uncertainty

**Investigation Budget Optimizer**

Maximize unique investigative coverage under analyst capacity

**Intervention Intelligence Optimizer**

Evaluate eligible fund-preservation recommendations

All five engines must be represented through interactive frontend functionality.

Actual trained ML models are not required in this development phase. However, the two optimization engines, ledger simulation and replay functionality must execute real deterministic computations rather than simply display predefined results.

# **3. Technology stack**

| Technology           | Purpose                              |
| -------------------- | ------------------------------------ |
| React                | Frontend framework                   |
| TypeScript           | Type safety                          |
| Vite                 | Build tooling                        |
| Tailwind CSS         | Styling                              |
| shadcn/ui            | Reusable UI components               |
| Lucide React         | Icons                                |
| React Router         | Navigation                           |
| Cytoscape.js         | Interactive transaction graphs       |
| Apache ECharts       | Charts and Sankey diagrams           |
| TanStack Query       | API-derived state and caching        |
| TanStack Table       | Financial and investigation tables   |
| Zustand              | Temporary UI state                   |
| MSW                  | Mock REST API                        |
| Zod                  | Request and response validation      |
| IndexedDB + Dexie.js | Persistent demo data                 |
| Web Workers          | Computationally expensive operations |
| Vitest               | Unit testing                         |
| Playwright           | End-to-end testing                   |
| ESLint + Prettier    | Code quality                         |

Use localStorage only for preferences such as theme, sidebar state and display settings.

Do not introduce additional libraries or frameworks unless genuinely required.

# **4. Application modules and routes**

## **4.1 Mandatory modules — P0**

These eight modules must be completed before working on secondary features.

| Module                           | Route                   |
| -------------------------------- | ----------------------- |
| Intelligence Command Center      | `/`                     |
| Live Transaction Monitor         | `/transactions`         |
| Temporal Network Explorer        | `/network`              |
| Account Intelligence             | `/accounts`             |
| Golden-Hour Fund Tracer          | `/fund-tracer`          |
| Investigation Budget Studio      | `/investigation-studio` |
| Intervention Optimization Studio | `/intervention-studio`  |
| Case Management                  | `/cases`                |

Support individual account and case routes:

- `/accounts/:accountId`
- `/cases/:caseId`

Account details may also open in an investigation side panel.

## **4.2 Secondary modules — P1**

Implement these only after the mandatory workflow is fully functional.

| Module                        | Route          |
| ----------------------------- | -------------- |
| Community Explorer            | `/communities` |
| Model Intelligence Laboratory | `/model-lab`   |
| Reports and Evidence          | `/reports`     |
| Governance and Audit          | `/audit`       |
| Settings                      | `/settings`    |

Community detection and visualization must still be available within the P0 Network Explorer.

Basic evidence records and audit-event generation are mandatory even if their dedicated P1 screens have not yet been developed.

# **5. UI/UX design requirements**

Build a sophisticated enterprise FinTech application, not a generic admin template.

The design should feel like a real workstation used by bank fraud analysts and financial crime investigators.

## **Visual design system**

| Element              | Design                |
| -------------------- | --------------------- |
| Main background      | Deep navy — `#0B1120` |
| Secondary background | `#111827`             |
| Panels               | `#151E2E`             |
| Primary accent       | Cyan — `#38BDF8`      |
| Primary text         | `#F1F5F9`             |
| Secondary text       | `#94A3B8`             |
| Critical risk        | Red                   |
| High risk            | Orange                |
| Moderate risk        | Amber                 |
| Low risk             | Green                 |
| Contextual risk      | Purple                |

Use:

- Clean typography.
- Subtle borders and visual hierarchy.
- Compact but readable information layouts.
- Risk indicators with consistent colors and text labels.
- Expandable detail panels.
- Contextual tooltips.
- Smooth, purposeful transitions.
- Interactive visualizations.
- Desktop-first layouts that also support tablets.

Prioritize large-screen presentation at approximately 1920×1080 and laptop resolution.

### **Avoid**

- Excessive cards on every screen.
- Large introductory paragraphs inside the application.
- Unnecessary gradients and animations.
- Decorative illustrations that do not support investigation.
- Repeated headings and explanatory labels.
- Fake numerical metrics.
- Visually copying an existing proprietary financial investigation product.
- Buttons or filters that do not work.

## **Global application layout**

iframe

The global application shell must include:

- Collapsible left navigation sidebar.
- Global search.
- Scenario selector.
- Global observation time.
- Simulation playback controls.
- Notifications.
- Current user or demonstration role.
- API connection state.
- Subtle indication of demonstration mode.
- Reset Demo Data action.

# **6. Detailed module specifications**

## **Module 1 — Intelligence Command Center**

**Purpose:** Provide an overview of the institution's financial crime intelligence.

### **Features**

- Total observed transactions.
- Total transaction value.
- Flagged accounts.
- Suspicious network communities.
- Active investigations.
- Complaint-linked financial exposure.
- Potentially preservable funds, where a corresponding simulation has been run.
- Transaction activity over time.
- Suspicious activity trends.
- Risk distribution.
- Recent alerts.
- Top-priority investigation cases.
- Emerging suspicious communities.
- Recent investigation activity.

### **Interactions**

- Filter by observation period and risk level.
- Select a suspicious account to open Account Intelligence.
- Select a network to open Network Explorer.
- Select a complaint to open Fund Tracer.
- Navigate directly to either optimization studio.

Every displayed metric must be derived from the shared dataset and current analytical state.

## **Module 2 — Live Transaction Monitor**

**Purpose:** Demonstrate streaming transaction activity and suspicious pattern identification.

### **Features**

- Paginated transaction table.
- Transaction event replay.
- Suspicious transaction highlighting.
- Dynamic filtering and sorting.
- Transaction search.
- Transaction detail drawer.
- Source and destination account links.
- Risk contribution and detection reasons.
- Associated investigation cases.

### **Transaction fields**

- Transaction ID.
- Timestamp.
- Sender account.
- Receiver account.
- Amount.
- Transaction channel.
- Observation visibility.
- Transaction status.
- Simulated risk score.
- Detected indicators.
- Associated evidence IDs.

### **Detection indicators**

- Rapid pass-through.
- Unusual transaction velocity.
- Fan-in and fan-out patterns.
- Potential circular transfers.
- Unusual transaction amounts.
- Multi-hop layering.
- High-risk network connections.

### **Controls**

- Start replay.
- Pause replay.
- Advance one event.
- Change playback speed.
- Reset simulation.

The replay must modify the global observation time and update other modules consistently.

## **Module 3 — Temporal Network Explorer**

**Purpose:** Serve as the primary graph-based investigation workspace.

This should be one of the most visually impressive screens.

### **Layout**

| Area        | Content                                         |
| ----------- | ----------------------------------------------- |
| Left panel  | Search, filters, communities, pattern selection |
| Center      | Interactive transaction graph                   |
| Right panel | Account details, risk and evidence              |
| Bottom      | Temporal timeline and replay controls           |

### **Graph functionality**

- Account nodes.
- Directed transaction edges.
- Transaction volume and frequency.
- Node selection.
- Zoom and pan.
- Expand account neighborhood.
- Collapse irrelevant nodes.
- Multiple graph layouts.
- Filter by risk, amount, time and community.
- Highlight selected transaction paths.
- Graph legend.
- Export graph snapshot.
- Open associated case.

### **Analytical capabilities**

- Community detection visualization.
- Suspicious-account identification.
- Circular transaction detection.
- Multi-hop transaction paths.
- Fan-in and fan-out patterns.
- Temporal network evolution.
- Evidence-aware risk propagation.
- Community membership changes.

### **Direct versus contextual risk**

Every account must have two separate risk indicators:

- **Direct risk:** Evidence derived from the account's own observable behavior.
- **Contextual risk:** Evidence derived from its network connections.

Contextual risk must not automatically classify an account as a money mule.

Display:

- Propagation path.
- Original risk source.
- Distance in hops.
- Contribution of each connection.
- Evidence and limitations.

Implement bounded, decaying propagation in the demo. Avoid uncontrolled propagation through the entire graph.

### **Community intelligence**

Display:

- Community ID.
- Member accounts.
- Internal transaction volume.
- Density.
- Suspicious motifs.
- Risk distribution.
- Related cases.
- Changes over time.

## **Module 4 — Account Intelligence**

**Purpose:** Provide a comprehensive investigation profile for an individual account.

### **Features**

- Account identifier and basic profile.
- Account status.
- Opening and observed balance, where available.
- Transaction history.
- Inbound and outbound transaction trends.
- Direct risk score.
- Contextual risk score.
- Risk evolution.
- Detection indicators.
- Connected accounts.
- Community membership.
- Associated cases.
- Complaint-linked attributed exposure, if applicable.
- Supporting evidence.

### **Explainability**

Show the factors contributing to simulated risk, such as:

| Factor                           | Example contribution |
| -------------------------------- | -------------------- |
| Rapid fund movement              | +24                  |
| Abnormal transaction velocity    | +18                  |
| Circular transaction involvement | +16                  |
| Suspicious fan-out behavior      | +12                  |

These contributions must either come from actual deterministic demo rules or clearly labeled illustrative examples. Do not represent them as measured SHAP outputs from an ML model that has not been trained.

### **Actions**

- Investigate network.
- Trace connected financial flows.
- Create investigation case.
- Attach evidence to an existing case.
- Request review of an intervention alternative.

## **Module 5 — Golden-Hour Fund Tracer**

**Purpose:** Trace potentially suspicious funds through layered transaction networks and estimate current complaint-linked exposure.

This is one of the four major product differentiators.

Illustrative money-flow layout — not measured recovery results

Reported amount

# **₹1,00,000**

Attributed observed balance

# **₹35,000**

Known onward flow

## **₹25,000**

Exposure with incomplete visibility

## **₹40,000**

### **Inputs**

- Complaint or incident selection.
- Source account.
- Initial transaction.
- Reported amount.
- Observation time.
- Maximum hop count.
- Attribution methodology.

### **Outputs**

- Total reported amount.
- Observed attributed balance.
- Unresolved exposure.
- Funds transferred outside observable boundaries.
- Potentially preservable amount under a selected intervention scenario.
- Number of affected accounts.
- Financial flow paths.
- Attribution uncertainty.
- Ledger coverage.
- Time since the reported incident.

### **Visualizations**

- Interactive Sankey diagram.
- Multi-hop transaction graph.
- Account-level attribution table.
- Fund movement timeline.
- Ledger reconciliation panel.
- Financial uncertainty breakdown.

### **Financial simulation requirements**

Implement a deterministic synthetic ledger that:

1. Maintains valid opening and closing balances.
2. Processes transactions in timestamp order.
3. Tracks attributed and non-attributed funds separately.
4. Handles partial and mixed-fund transfers.
5. Prevents creation of unexplained money.
6. Prevents duplicate attribution.
7. Identifies incomplete external transaction visibility.
8. Distinguishes recorded financial activity from simulated future outcomes.

Choose and document one transparent attribution assumption, such as proportional allocation, for the MVP.

Attribution estimates must never be presented as established legal ownership of funds.

The Sankey chart must not double-count the same money when it passes through multiple accounts.

Use **potentially preservable funds**, not recovered funds.

For proactive cases without an associated complaint, use the term **suspected exposure** and do not invent a victim or an incident amount.

## **Module 6 — Investigation Budget Studio**

**Purpose:** Determine which cases investigators should review when investigation resources are limited.

This module must implement actual optimization.

The fundamental question is:

> With limited analyst capacity, which combination of investigations provides the highest investigative value?

### **Inputs**

- Number of available investigators.
- Total review-time budget.
- Review duration for each case.
- Case risk.
- Case utility.
- Evidence quality.
- Shared evidence between cases.
- Investigation eligibility and status.

### **Features**

- Interactive investigation capacity controls.
- Candidate case selection.
- Evidence-overlap visualization.
- Investigator workload allocation.
- Conventional risk-based baseline.
- MuleScope optimized selection.
- Selected and excluded cases.
- Remaining analyst capacity.
- Optimization explanations.

### **Implement two modes**

**Mode 1: Independent-case optimization**

Use a working 0/1 Knapsack solver.

Maximize total case utility subject to the available review-time budget.

**Mode 2: Overlap-aware optimization**

Represent each case by a set of evidence identifiers and associated evidence weights.

Maximize the value of unique evidence covered by the selected cases, subject to review-time constraints.

Do not count shared evidence twice.

Use exact enumeration, branch-and-bound or another suitable exact algorithm for small demonstration candidate sets.

For larger datasets, use a clearly identified approximate method or defer optimization to the future backend.

### **Required demonstration example**

| Case | Review time | Utility | Risk |
| ---- | ----------- | ------- | ---- |
| A    | 30 min      | 72      | 91   |
| B    | 20 min      | 58      | 87   |
| C    | 45 min      | 83      | 94   |
| D    | 15 min      | 44      | 79   |
| E    | 10 min      | 33      | 72   |

### **Investigation optimizer — working example**

Available investigation time

**60 minutes**

Risk-ranked baseline

# **127**

Total utility

Cases: C, D

60 / 60 min

MuleScope optimized

# **163**

Total utility

Cases: A, B, E

60 / 60 min

# **+28.3%**

**Utility improvement**

Computed from this illustrative independent-case dataset.

The actual application must also have the overlap-aware mode, which is a more important differentiator than ordinary knapsack optimization.

The baseline and optimized solution must use the same eligible candidates, review budget and objective definitions.

## **Module 7 — Intervention Optimization Studio**

**Purpose:** Evaluate which combination of authorized intervention recommendations could offer the best estimated financial preservation outcome.

This is the second stage of the dual-stage optimization architecture and arguably the most important innovation.

### **Inputs**

- Selected complaint or investigation case.
- Attributed financial exposure.
- Current observation time.
- Evidence strength.
- Attribution uncertainty.
- Intervention review capacity.
- Customer-impact limits.
- Authorized recommendation types.
- Applicable synthetic policy constraints.

### **Supported recommendation alternatives**

- Further investigation.
- Enhanced monitoring.
- Priority human review.
- Simulated temporary restriction review.
- Simulated escalation to an authorized institution or team.
- No intervention.

These are recommendation simulations only. Do not implement real financial restrictions, transfers, account freezes or actions against banking customers.

### **Simulation engine**

The frontend must:

1. Identify eligible intervention alternatives.
2. Simulate financial outcomes under explicit assumptions.
3. Estimate potentially preserved funds.
4. Estimate synthetic customer impact.
5. Eliminate ineligible recommendations.
6. Evaluate candidate combinations.
7. Prevent duplicate counting of preservation benefits.
8. Select the combination maximizing the defined preservation objective within policy and operational constraints.

Use exact subset enumeration for small demonstration scenarios, where practical.

Define the assumptions and objective explicitly. Record the observation snapshot, scenario, candidate set, constraints and simulation horizon with every optimization result.

### **Constraints**

- Minimum evidence eligibility.
- Human authorization requirements.
- Maximum customer impact.
- Review capacity.
- Available attributed exposure.
- Incomplete financial visibility.
- Maximum permissible synthetic intervention scope.
- Mutually exclusive or overlapping recommendations.

### **Comparison workspace**

### **Conventional approach**

Risk-ranked recommendations

Estimated preservation

# **₹42,000**

Customer impact index

**32**

Recommended alternatives

**3**

Constraints satisfied

### **MuleScope optimized**

Constraint-aware recommendations

Estimated preservation

# **₹61,000**

Customer impact index

**24**

Recommended alternatives

**3**

Constraints satisfied

Illustrative comparison layout only. Actual application values must be computed by the simulation engine.

### **Required output**

- Selected recommendations.
- Excluded recommendations.
- Reasons for selection and exclusion.
- Estimated financial preservation.
- Customer-impact estimate.
- Constraint utilization.
- Evidence strength.
- Attribution uncertainty.
- Comparison against the risk-ranked baseline.
- Human review status.

Both methods must use identical authorization requirements, simulation assumptions and financial constraints.

When no candidate combination satisfies the constraints, display a valid **no eligible recommendation** result instead of generating arbitrary recommendations.

## **Module 8 — Case Management**

**Purpose:** Convert detection and intelligence into actual investigation workflows.

### **Features**

- Searchable case list.
- Risk-based prioritization.
- Case creation.
- Account and transaction linking.
- Evidence attachment.
- Investigator assignment.
- Investigation notes.
- Related-case detection.
- Shared evidence identification.
- Case merge workflow.
- Case status transitions.
- Investigation timeline.
- Intervention recommendation requests.
- Simulated approval and rejection.
- Audit-event generation.

### **Case lifecycle**

Detected

Under triage

Assigned

Under investigation

Recommendation review

Escalated

Closed

Dismissed

A simulated approval must change the investigation workflow and create an audit event. It must not be represented as an executed financial intervention.

# **7. Secondary modules**

| Module               | Required capabilities                                                                                       |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| Community Explorer   | Community comparison, membership, density, network evolution and associated cases                           |
| Model Laboratory     | Intended hybrid ML pipeline, model versions, feature importance, explainability and evaluation availability |
| Reports              | Investigation summaries, evidence export, CSV export and printable reports                                  |
| Governance and Audit | Activity history, policy versions, recommendation decisions and analytical provenance                       |
| Settings             | Display preferences, simulation settings, demo reset and API connection information                         |

The Model Laboratory must distinguish three types of outputs:

- **Illustrative:** Fictional examples representing the planned interface.
- **Computed simulation:** Results actually generated using the frontend dataset.
- **Evaluated model:** Metrics from a genuinely trained and evaluated ML model.

Until real models exist, precision, recall, F1-score and PR-AUC must be shown as unavailable rather than fabricated.

# **8. Synthetic dataset and demonstration scenarios**

Create one canonical synthetic dataset shared across the entire application.

| Entity                        | Target quantity |
| ----------------------------- | --------------- |
| Accounts                      | 150–300         |
| Transactions                  | 2,000–5,000     |
| Investigation cases           | 20–30           |
| Reported incidents            | 5               |
| Primary financial institution | 1               |
| External counterparties       | As required     |
| Investigators                 | 3–5             |

Use fictional account IDs and names. Do not use real banking customer information.

All data should be generated reproducibly using seeded random generation.

## **Required scenarios**

| Scenario                        | Demonstration                                                       |
| ------------------------------- | ------------------------------------------------------------------- |
| Circular transaction network    | Detection of cyclical money movement                                |
| Rapid mule network              | Fan-in, fan-out and rapid pass-through                              |
| Multi-hop layering              | Tracing attributed funds through several accounts                   |
| Emerging suspicious community   | Temporal graph evolution and bounded risk propagation               |
| Reported incident — Golden Hour | Fund tracing, investigation selection and intervention optimization |

Include legitimate accounts and legitimate financial behavior to demonstrate why contextual risk is not equivalent to direct evidence.

The primary institution should have complete visibility only into its own accessible transaction records. Internal movements at external institutions must not appear unless explicitly available in the synthetic visibility model.

### **Data consistency rules**

- Every transaction must reference valid accounts.
- Every case must reference valid evidence.
- Every account metric must reconcile with observable ledger data.
- No dashboard metric may be arbitrarily hardcoded.
- The same case must display consistent information across pages.
- Identical seeds and observation times must reproduce identical analytical results.

# **9. Global temporal observation system**

This is a mandatory architectural requirement.

The entire application must share a common observation time representing exactly which information is currently available to the investigator.

Changing the observation time must update:

- Transactions.
- Graph nodes and edges.
- Account balances.
- Risk scores.
- Community memberships.
- Available complaints.
- Fund attribution.
- Investigation candidates.
- Case evidence.

Every analytical result must include:

```
interface AnalysisContext {
  scenarioId: string;
  snapshotId: string;
  observedAt: string;
  datasetVersion: string;
  modelVersion: string;
  policyVersion: string;
}
```

Maintain a clear distinction between event occurrence time and information availability time.

Previously calculated optimization and tracing results must become stale when the relevant scenario, observation time, dataset or policy changes.

No future information should leak into historical snapshots.

# **10. Frontend system architecture**

**React Presentation Layer**

Pages · Components · Graphs · Investigation workspaces

**TanStack Query + Typed API Services**

Requests · Validation · Caching · Error handling

**API configuration**

Current phase

**Mock REST API**

MSW handlers

**Simulation engines**

Ledger, graph analysis and both optimizers

**IndexedDB**

Canonical synthetic dataset

Future phase

**FastAPI backend**

REST API and WebSocket

**Python intelligence engines**

ML, graph analysis and optimization

**Production storage**

PostgreSQL and optional graph database

### **Architecture rules**

1. UI components must never directly import synthetic database fixtures.
2. UI components must consume data through typed API service functions.
3. MSW handlers must implement the same contracts intended for the future backend.
4. TanStack Query owns API-derived state.
5. Zustand owns only client-side UI state.
6. IndexedDB holds persistent synthetic records and demo mutations.
7. All financial and optimization computations must be separated from presentation components.
8. Expensive computational operations should execute through Web Workers where necessary.
9. Shared data must not be duplicated across multiple independent state stores.

# **11. Recommended project directory structure**

```
mulescope-frontend/
├── public/
│   └── mockServiceWorker.js
├── src/
│   ├── app/
│   │   ├── router.tsx
│   │   ├── providers.tsx
│   │   └── config.ts
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── charts/
│   │   ├── graph/
│   │   └── shared/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── transactions/
│   │   ├── network/
│   │   ├── accounts/
│   │   ├── fund-tracer/
│   │   ├── investigation/
│   │   ├── intervention/
│   │   ├── cases/
│   │   ├── communities/
│   │   ├── models/
│   │   ├── reports/
│   │   └── audit/
│   ├── api/
│   │   ├── client.ts
│   │   ├── endpoints.ts
│   │   ├── services/
│   │   └── schemas/
│   ├── mocks/
│   │   ├── browser.ts
│   │   ├── handlers/
│   │   ├── database/
│   │   └── seeds/
│   ├── simulation/
│   │   ├── replay-engine.ts
│   │   ├── event-bus.ts
│   │   ├── ledger-engine.ts
│   │   ├── fund-attribution.ts
│   │   ├── graph-analysis.ts
│   │   ├── risk-propagation.ts
│   │   ├── investigation-optimizer.ts
│   │   ├── intervention-optimizer.ts
│   │   ├── scenario-evaluator.ts
│   │   └── invariants.ts
│   ├── workers/
│   ├── stores/
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   └── tests/
├── e2e/
├── .env.example
├── vercel.json
├── package.json
└── README.md
```

Organize the code by features rather than placing every application component into a single directory.

# **12. REST API endpoint specification**

Use `/api/v1` as the base API prefix.

These endpoints are proposed contracts. During frontend development, implement them with MSW. The future backend should implement compatible endpoints.

## **12.1 Dashboard and system**

| Method | Endpoint                |
| ------ | ----------------------- |
| GET    | `/dashboard/summary`    |
| GET    | `/dashboard/trends`     |
| GET    | `/dashboard/alerts`     |
| GET    | `/dashboard/priorities` |
| GET    | `/system/status`        |
| GET    | `/users/me`             |

## **12.2 Transactions and replay**

| Method | Endpoint                           |
| ------ | ---------------------------------- |
| GET    | `/transactions`                    |
| GET    | `/transactions/:id`                |
| GET    | `/transactions/:id/evidence`       |
| GET    | `/simulation/scenarios`            |
| GET    | `/simulation/state`                |
| POST   | `/simulation/scenarios/:id/select` |
| POST   | `/simulation/start`                |
| POST   | `/simulation/pause`                |
| POST   | `/simulation/step`                 |
| POST   | `/simulation/reset`                |
| PATCH  | `/simulation/settings`             |
| POST   | `/simulation/seek`                 |

## **12.3 Network intelligence**

| Method | Endpoint                         |
| ------ | -------------------------------- |
| GET    | `/graph/snapshot`                |
| GET    | `/graph/neighborhood/:accountId` |
| POST   | `/graph/analysis-runs`           |
| GET    | `/graph/analysis-runs/:runId`    |
| GET    | `/graph/patterns`                |
| GET    | `/graph/paths`                   |
| GET    | `/graph/timeline`                |
| GET    | `/graph/communities`             |
| GET    | `/graph/propagation/:accountId`  |

## **12.4 Account intelligence**

| Method | Endpoint                     |
| ------ | ---------------------------- |
| GET    | `/accounts`                  |
| GET    | `/accounts/:id`              |
| GET    | `/accounts/:id/transactions` |
| GET    | `/accounts/:id/behavior`     |
| GET    | `/accounts/:id/risk`         |
| GET    | `/accounts/:id/risk-history` |
| GET    | `/accounts/:id/explanations` |
| GET    | `/accounts/:id/cases`        |

## **12.5 Community intelligence**

| Method | Endpoint                     |
| ------ | ---------------------------- |
| GET    | `/communities`               |
| GET    | `/communities/:id`           |
| GET    | `/communities/:id/members`   |
| GET    | `/communities/:id/evolution` |
| GET    | `/communities/:id/evidence`  |

## **12.6 Golden-Hour Fund Tracer**

| Method | Endpoint                       |
| ------ | ------------------------------ |
| GET    | `/incidents`                   |
| GET    | `/incidents/:id`               |
| POST   | `/fund-traces`                 |
| GET    | `/fund-traces/:id`             |
| GET    | `/fund-traces/:id/graph`       |
| GET    | `/fund-traces/:id/attribution` |
| GET    | `/fund-traces/:id/uncertainty` |
| GET    | `/fund-traces/:id/evidence`    |

## **12.7 Investigation optimizer**

| Method | Endpoint                                           |
| ------ | -------------------------------------------------- |
| GET    | `/investigation/candidates`                        |
| GET    | `/investigation/case-overlap`                      |
| GET    | `/investigators`                                   |
| POST   | `/investigation/optimization-runs`                 |
| GET    | `/investigation/optimization-runs/:id`             |
| POST   | `/investigation/optimization-runs/:id/assignments` |

## **12.8 Intervention optimizer**

| Method | Endpoint                                     |
| ------ | -------------------------------------------- |
| GET    | `/intervention/candidates`                   |
| POST   | `/intervention/simulations`                  |
| GET    | `/intervention/simulations/:id`              |
| POST   | `/intervention/optimization-runs`            |
| GET    | `/intervention/optimization-runs/:id`        |
| POST   | `/intervention/review-requests`              |
| GET    | `/intervention/review-requests/:id`          |
| POST   | `/intervention/review-requests/:id/decision` |

## **12.9 Case management**

| Method | Endpoint                |
| ------ | ----------------------- |
| GET    | `/cases`                |
| POST   | `/cases`                |
| GET    | `/cases/:id`            |
| PATCH  | `/cases/:id`            |
| GET    | `/cases/:id/graph`      |
| GET    | `/cases/:id/timeline`   |
| GET    | `/cases/:id/evidence`   |
| POST   | `/cases/:id/evidence`   |
| GET    | `/cases/:id/related`    |
| GET    | `/cases/:id/notes`      |
| POST   | `/cases/:id/notes`      |
| POST   | `/cases/:id/assign`     |
| POST   | `/cases/:id/transition` |
| POST   | `/cases/merge`          |
| POST   | `/cases/:id/feedback`   |

## **12.10 Supporting modules**

| Method | Endpoint                   |
| ------ | -------------------------- |
| GET    | `/models`                  |
| GET    | `/models/:id/metrics`      |
| GET    | `/models/:id/explanations` |
| GET    | `/experiments/results`     |
| GET    | `/monitoring/drift`        |
| GET    | `/monitoring/performance`  |
| GET    | `/evidence`                |
| GET    | `/evidence/:id`            |
| GET    | `/reports`                 |
| POST   | `/reports`                 |
| GET    | `/reports/:id`             |
| GET    | `/reports/:id/download`    |
| GET    | `/audit/events`            |
| GET    | `/audit/events/:id`        |
| GET    | `/settings`                |
| PATCH  | `/settings`                |

## **12.11 Future real-time communication**

Reserve the following endpoint for backend integration:

```
WS /api/v1/ws/events
```

Expected event types:

- `transaction.created`
- `alert.created`
- `snapshot.updated`
- `risk.updated`
- `community.updated`
- `case.updated`
- `analysis.progress`
- `optimization.completed`
- `review.decision`

In mock mode, use a local event bus with equivalent event contracts.

# **13. API contract requirements**

### **Standard response**

```
interface ApiResponse<T> {
  data: T;
  meta: {
    requestId: string;
    analysisContext?: AnalysisContext;
    total?: number;
    page?: number;
    pageSize?: number;
  };
}
```

### **Standard error**

```
interface ApiError {
  error: {
    code: string;
    message: string;
    requestId: string;
    details?: unknown;
  };
}
```

### **Asynchronous analysis jobs**

Financial tracing, graph analysis and optimization must support asynchronous job contracts.

```
interface AnalysisJob<T> {
  jobId: string;
  status:
    | "queued"
    | "running"
    | "completed"
    | "failed"
    | "cancelled";
  progress: number;
  context: AnalysisContext;
  result?: T;
  error?: ApiError;
}
```

### **Additional requirements**

- Validate API responses with Zod.
- Use stable identifiers.
- Use ISO 8601 timestamps.
- Store money in integer minor units, such as paise.
- Validate financial values against safe integer ranges.
- Support filtering, sorting and pagination.
- Handle invalid identifiers with appropriate not-found responses.
- Use idempotency keys for important mutations.
- Implement case version checks for concurrent modifications.
- Display loading, empty, stale and error states.
- Allow retrying failed requests where appropriate.

# **14. Future backend integration**

The frontend must be built so future backend integration primarily involves replacing the mock API implementation.

## **Proposed backend stack**

| Component             | Future technology                      |
| --------------------- | -------------------------------------- |
| API                   | FastAPI                                |
| Validation            | Pydantic                               |
| Primary database      | PostgreSQL                             |
| Analytical processing | DuckDB / Pandas                        |
| Graph processing      | NetworkX, optional Neo4j               |
| Supervised learning   | XGBoost                                |
| Anomaly detection     | Isolation Forest                       |
| Explainable AI        | SHAP                                   |
| Optimization          | OR-Tools / mathematical optimization   |
| Background jobs       | Redis and a task worker                |
| Real-time updates     | WebSocket                              |
| Deployment            | AWS or comparable cloud infrastructure |

## **Environment configuration**

```
VITE_API_MODE=mock
VITE_API_BASE_URL=/api/v1
```

Future backend configuration:

```
VITE_API_MODE=live
VITE_API_BASE_URL=https://backend.example.com/api/v1
```

These are build-time configuration variables. Do not claim that modifying an environment file after building automatically changes the running application.

### **Mock mode**

- Start MSW before rendering the application.
- Load the synthetic database.
- Execute frontend simulation engines.
- Persist demonstration mutations locally.
- Support the full presentation workflow without internet.

### **Live mode**

- Disable mock request interception.
- Connect to the FastAPI backend.
- Consume real API responses.
- Subscribe to real-time events.
- Use backend-provided analytical results.
- Display an explicit connection error when the backend is unavailable.

Never silently fall back to synthetic data when configured in live mode.

Do not place production credentials, banking secrets or confidential data in the frontend.

# **15. Flagship hackathon presentation workflow**

The frontend must be optimized around one uninterrupted live investigation demonstration.

1. **Start at the Command Center**

   Show emerging suspicious transaction activity and a newly available reported incident.
2. **Open the Network Explorer**

   Reveal connected suspicious accounts, layered transactions, community structure and circular patterns.
3. **Investigate an account**

   Explain its own behavioral evidence and distinguish that from contextual network risk.
4. **Open the Golden-Hour Fund Tracer**

   Demonstrate where attributed funds have moved, how much remains observable and where visibility is incomplete.
5. **Open Investigation Budget Studio**

   Change available investigator time and show the optimizer selecting a higher-value, nonredundant case portfolio.
6. **Open Intervention Optimization Studio**

   Compare conventional risk-ranked recommendations against optimized recommendations using identical constraints.
7. **Complete human review**

   Submit a simulated recommendation for review, record an approval or rejection and display the resulting case and audit history.

All seven steps must share the same incident, accounts, financial ledger, evidence and observation snapshot.

The presenter should not need to manually search for unrelated cases or configure the entire application during the demonstration.

Provide a preconfigured flagship scenario that is immediately accessible.

# **16. Implementation roadmap**

Follow this order strictly.

| Phase | Tasks                                                                       |
| ----- | --------------------------------------------------------------------------- |
| 1     | Project setup, routing, application shell, design system and type contracts |
| 2     | Synthetic database, ledger, observation snapshots, replay and mock APIs     |
| 3     | Transaction Monitor, Network Explorer and Account Intelligence              |
| 4     | Fund attribution, ledger reconciliation and financial visualization         |
| 5     | Investigation and intervention optimization engines                         |
| 6     | Case management, human review and integrated flagship scenario              |
| 7     | Command Center metrics and secondary modules                                |
| 8     | Functional validation, automated testing, UI polish and deployment          |

Do not spend the first development phase building an elaborate static dashboard. Complete the shared data layer and functional intelligence engines first.

If time is limited, reduce P1 scope rather than compromising the correctness of P0 features.

# **17. Testing and acceptance criteria**

The frontend is complete only when the following conditions are satisfied.

### **Final acceptance checklist**

0/27

**Core functionality**

All eight mandatory modules are functional.

Every major button, filter and interactive control works.

Graph nodes, accounts, transactions and cases link correctly.

All seven core FT-04 capabilities are represented.

The flagship workflow works from detection to human review.

**Financial and analytical correctness**

All financial metrics derive from the shared dataset.

Ledger conservation checks pass.

Fund attribution never double-counts money.

Historical snapshots contain no future information.

Direct risk and contextual risk remain separate.

All analytical results reference a valid observation snapshot.

Both optimization studios calculate results dynamically.

Overlapping investigation evidence is not counted twice.

Overlapping financial preservation benefits are not counted twice.

Ineligible recommendations and infeasible scenarios are handled correctly.

**Architecture**

UI components access data through API services.

All mock data follows documented API contracts.

Scenario changes invalidate stale analytical results.

Replay produces identical results for the same seed.

Case mutations create corresponding audit events.

Mock and live API modes behave correctly.

No fabricated ML evaluation metrics appear.

**Presentation readiness**

Responsive desktop and laptop layouts work.

No broken links, runtime errors or missing assets.

The application can reset to the original demonstration state.

A complete local presentation works without internet.

Production build and nested application routes work correctly.

# **18. Final instructions to the development agent**

- Build a working product demonstration, not a static wireframe.
- Do not require a backend, external API or actual ML model to run the presentation.
- Implement real deterministic computations wherever the application claims to calculate a result.
- Prioritize the Temporal Network Explorer, Golden-Hour Fund Tracer and both optimization studios.
- Make the investigation workflow consistent across every module.
- Maintain transparent distinctions between synthetic simulation, intended production intelligence and actual evaluated model performance.
- Do not introduce unnecessary features outside the defined scope.
- Document implementation assumptions, API contracts and any unfinished modules.
- Include a README with installation, execution, testing, deployment and future backend integration instructions.
- Do not consider the project complete until the entire flagship demonstration runs successfully.

## **My final recommendation**

For your presentation, the most important thing is not how many screens MuleScope contains. It is demonstrating the complete journey from **detection to financially informed decision-making**.

Your strongest four features will be:

| Feature                          | What makes it distinctive                                                                 |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| Temporal Network Explorer        | Explains how suspicious networks form and evolve                                          |
| Golden-Hour Fund Tracer          | Estimates attributed exposure with financial consistency and uncertainty                  |
| Investigation Budget Optimizer   | Maximizes unique investigation coverage with limited resources                            |
| Intervention Optimization Studio | Evaluates potential financial preservation under evidence and customer-impact constraints |

**The dual-stage optimization should remain your primary USP.** Most of your presentation time should be spent showing these four features in action.

I have deliberately reduced the mandatory scope, chosen a mock-first architecture and recommended small deterministic optimization problems for the presentation. The actual ML accuracy, real-world financial attribution validity and effectiveness of intervention recommendations will still need to be established through backend implementation and evaluation. The frontend must not claim those results prematurely.