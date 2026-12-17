import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { create } from "zustand";
import * as echarts from "echarts";
import { type Inputs, result, scenarios } from "./model";
import { job, request } from "./api";
import { policy } from "./engines";
import {
  useClock,
  useDesk,
  Panel,
  Metrics,
  cash,
  time,
  Account,
  Select,
  Field,
  update,
} from "./ui";
import type { z } from "zod";
type Result = z.infer<typeof result>;
const useSettings = create<Partial<Inputs> & { forTx?: string }>(() => ({}));
const set = useSettings.setState;
export function useAnalysis() {
  const { d, query, snapshot } = useDesk(),
    { scenario } = useClock(),
    settings = useSettings();
  const incident = d.incidents.find((i) => i.title === scenarios[scenario]),
    source = d.transactions.find((t) => t.id === incident?.tx);
  const files = d.cases.filter((f) => f.id.startsWith(incident?.id + "-"));
  const params: Inputs = {
    hops: 8,
    minutes: 60,
    staff: 2,
    overlap: true,
    capacity: 5,
    impact: 6,
    scope: 3,
    allowed: policy.map((p) => p.name),
    ...settings,
    tx: source?.id || "",
    amount:
      settings.forTx === source?.id
        ? (settings.amount ?? source?.value ?? 0)
        : (source?.value ?? 0),
    files:
      settings.forTx === source?.id && settings.files
        ? settings.files
        : files.map((f) => f.id),
  };
  const analysis = useQuery({
    queryKey: ["analysis", snapshot, params],
    enabled: !!source && params.amount > 0,
    staleTime: Infinity,
    retry: false,
    queryFn: async () => {
      const schema = job(result);
      let run = (await request("/fund-traces" + query, schema, params)).data;
      for (
        let i = 0;
        i < 100 && ["queued", "running"].includes(run.status);
        i++
      ) {
        await new Promise((r) => setTimeout(r, 50));
        run = (await request("/fund-traces/" + run.jobId + query, schema)).data;
      }
      if (!run.result || run.context.snapshotId !== snapshot)
        throw Error(run.error?.error.message || "Analysis expired");
      return run.result;
    },
  });
  return { analysis, params, source, incident, files };
}
export function Chart({ option }: { option: echarts.EChartsOption }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chart = echarts.init(ref.current!);
    chart.setOption({
      color: ["#34383f", "#e6a211", "#77808a", "#ae7632", "#505866", "#b9bfc5"],
      ...option,
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [option]);
  return <div style={{ height: 280 }} ref={ref} />;
}
function Tracer({ value }: { value: Result }) {
  const t = value.trace;
  const terminals = [
    ...t.held,
    { id: "External", value: t.outside },
    { id: "Hop limit", value: t.unresolved },
  ].filter((h) => h.value);
  return (
    <>
      <Metrics
        items={{
          Reported: cash(t.reported),
          "Observed attribution": cash(t.observed),
          "Outside visibility": cash(t.outside),
          Unresolved: cash(t.unresolved),
          "Potentially preservable": cash(value.intervention.best.benefit),
        }}
      />
      <div className="grid2">
        <Panel title="Terminal allocation · INR">
          <Chart
            option={{
              tooltip: { trigger: "item" },
              series: [
                {
                  type: "sankey",
                  left: 12,
                  right: 90,
                  label: { color: "#222529" },
                  lineStyle: { color: "gradient", opacity: 0.4 },
                  data: [
                    { name: "Reported" },
                    ...terminals.map((h) => ({ name: h.id })),
                  ],
                  links: terminals.map((h) => ({
                    source: "Reported",
                    target: h.id,
                    value: h.value / 100,
                  })),
                },
              ],
            }}
          />
        </Panel>
        <Panel title={"Ledger reconciliation · " + t.held.length + " holders"}>
          {t.held.map((h) => (
            <p key={h.id}>
              <Account id={h.id} /> · {cash(h.value)}
            </p>
          ))}
          <p>
            Observed + external + unresolved ={" "}
            <b>{cash(t.observed + t.outside + t.unresolved)}</b>
          </p>
          <p>
            Coverage {((100 * t.observed) / t.reported).toFixed(1)}% ·
            Proportional allocation, rounded down to paise. External exits
            cannot be followed. Estimates do not establish ownership.
          </p>
          <Link to="/investigation-studio">
            Allocate investigation budget →
          </Link>
        </Panel>
      </div>
      <Panel title="Movement timeline · intermediate values are not additive">
        <Link to="/network">Open multi-hop network →</Link>
        {t.flows.map((f, i) => (
          <p key={i}>
            {time(f.at)} · Hop {f.depth} ·{" "}
            <Link to={"/transactions?q=" + f.id}>{f.id}</Link> ·{" "}
            <Account id={f.from} /> → <Account id={f.to} /> ·{" "}
            {cash(f.attributed)} of {cash(f.value)}
          </p>
        ))}
      </Panel>
    </>
  );
}
function Investigation({ value }: { value: Result }) {
  const { d } = useDesk(),
    { budget: b, inputs: p } = value;
  return (
    <>
      <div className="grid2">
        {[b.baseline, b.best].map((a, i) => (
          <Panel
            key={i}
            title={i ? "Optimized portfolio" : "Risk-ranked baseline"}
          >
            <Metrics
              items={{
                Utility: a.value,
                "Minutes used": a.used,
                Remaining: p.minutes - a.used,
              }}
            />
            {a.assignments.map((x) => (
              <p key={x.id}>
                <Link to={"/cases/" + x.id}>{x.id}</Link> →{" "}
                {d.analysts[x.index]}
              </p>
            ))}
            <p>
              {a.loads.map((n, i) => d.analysts[i] + " " + n + "m").join(" · ")}
            </p>
          </Panel>
        ))}
      </div>
      <Panel title="Selection rationale">
        <p>
          {p.overlap
            ? "Maximize unique evidence weight. Each transfer receives the highest rounded utility share among eligible candidates."
            : "Exact 0/1 knapsack. Maximize summed utility."}{" "}
          Review minutes are pooled across analysts. Assignments go to the least
          loaded analyst.
        </p>
        <p>
          Utility change ·{" "}
          {b.baseline.value
            ? ((b.best.value / b.baseline.value - 1) * 100).toFixed(1) + "%"
            : "No baseline"}
        </p>
        {Object.entries(b.weights).map(([id, w]) => (
          <p key={id}>
            <Link to={"/transactions?q=" + id}>{id}</Link> · {w} points ·{" "}
            {d.cases
              .filter((f) => p.files.includes(f.id) && f.evidence.includes(id))
              .map((f) => f.id)
              .join(" + ")}
          </p>
        ))}
        <Link to="/intervention-studio">Compare interventions →</Link>
      </Panel>
    </>
  );
}
function Intervention({ value }: { value: Result }) {
  const { d, save, snapshot } = useDesk(),
    nav = useNavigate(),
    { intervention: b, inputs: p } = value;
  const incident = d.incidents.find((i) => i.tx === p.tx)!;
  const cases = d.cases.filter((f) => f.id.startsWith(incident.id + "-"));
  const [file, choose] = useState("");
  const f =
    cases.find((f) => f.id === file) ||
    cases.find((f) => value.budget.best.chosen.some((c) => c.id === f.id)) ||
    cases[0];
  return (
    <>
      <div className="grid2">
        {[b.baseline, b.best].map((a, i) => (
          <Panel
            key={i}
            title={i ? "Optimized recommendations" : "Risk-ranked baseline"}
          >
            <Metrics
              items={{
                "Potentially preservable": cash(a.benefit),
                Reviews: a.cost + " / " + p.capacity,
                Impact: a.impact + " / " + p.impact,
              }}
            />
            {!a.chosen.length && (
              <p>No eligible recommendation · No intervention</p>
            )}
            {a.chosen.map((c) => (
              <p key={c.id}>
                <Account id={c.id} /> · {c.name} · {cash(c.benefit)}
              </p>
            ))}
          </Panel>
        ))}
      </div>
      <Panel title="Human authorization">
        <p>
          60-minute synthetic horizon. Maximize estimated preservation using a
          fixed share of each observed holding. One choice per account. External
          and unresolved funds are excluded. Evidence strength counts visible
          transfers. No banking action is executed.
        </p>
        {f && (
          <>
            <Select
              label="Review case"
              value={f.id}
              options={cases.map((c) => c.id)}
              on={choose}
            />{" "}
            <Link to={"/cases/" + f.id}>
              {f.id} · {f.status}
            </Link>{" "}
            <button
              className="primary"
              disabled={
                !b.best.chosen.length ||
                ["Recommendation review", "Closed", "Dismissed"].includes(
                  f.status,
                )
              }
              onClick={async () => {
                if (
                  !(await save({
                    id: f.id,
                    version: f.version,
                    kind: "Request",
                    value:
                      snapshot +
                      " · " +
                      b.best.chosen
                        .map((c) => c.id + " " + c.name + " " + cash(c.benefit))
                        .join(", "),
                  }))
                )
                  return;
                nav("/cases/" + f.id);
              }}
            >
              Submit for human review
            </button>
          </>
        )}
      </Panel>
      <Panel title="Policy evaluation">
        <table>
          <thead>
            <tr>
              {[
                "Holder",
                "Alternative",
                "Evidence / min",
                "Rate",
                "Cost",
                "Impact",
                "Outcome",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.candidates.map((c) => (
              <tr key={c.id + c.name}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>
                  {c.strength} / {c.min}
                </td>
                <td>{c.rate}%</td>
                <td>{c.cost}</td>
                <td>{c.impact}</td>
                <td>
                  {c.reason ||
                    (b.best.chosen.some(
                      (x) => x.name === c.name && x.id === c.id,
                    )
                      ? "Selected"
                      : "Excluded by portfolio")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
export function Studio({ path }: { path: string }) {
  const { analysis, params: p, source, incident, files } = useAnalysis(),
    { d } = useDesk(),
    { minute } = useClock();
  if (!incident || !source)
    return (
      <Panel title="No incident available">
        Advance observation time to the report.
      </Panel>
    );
  const trace = path === "/fund-tracer",
    budget = path === "/investigation-studio";
  const v = analysis.data;
  return (
    <>
      <div className="tools">
        <Select
          label="Incident"
          value={incident.title}
          options={d.incidents.map((i) => i.title)}
          on={(s) => update({ scenario: scenarios.indexOf(s), focus: "" })}
        />
        <b>{incident.id}</b> · <Account id={source.from} /> · {source.id} ·{" "}
        {Math.floor(
          minute - (Date.parse(source.at) - Date.UTC(2026, 2, 18, 9)) / 60000,
        )}{" "}
        min since transfer
      </div>
      {trace ? (
        <div className="tools">
          <Field
            label="Reported ₹"
            value={p.amount / 100}
            max={source.value / 100}
            on={(amount) =>
              set({ amount: amount * 100, forTx: p.tx, files: p.files })
            }
          />
          <Field
            label="Max hops"
            value={p.hops}
            max={12}
            on={(hops) => set({ hops: Math.max(1, hops) })}
          />
        </div>
      ) : budget ? (
        <Panel title="Investigation capacity">
          <div className="tools">
            <Field
              label="Review minutes"
              value={p.minutes}
              on={(minutes) => set({ minutes })}
            />
            <Field
              label="Analysts"
              value={p.staff}
              max={4}
              on={(staff) => set({ staff: Math.max(1, staff) })}
            />
            <Select
              label="Objective"
              options={["Unique evidence", "Independent"]}
              value={p.overlap ? "Unique evidence" : "Independent"}
              on={(v) => set({ overlap: v !== "Independent" })}
            />
          </div>
          {files.map((f) => (
            <p key={f.id}>
              <label>
                <input
                  type="checkbox"
                  checked={p.files.includes(f.id)}
                  onChange={(e) =>
                    set({
                      files: e.target.checked
                        ? [...p.files, f.id]
                        : p.files.filter((x) => x !== f.id),
                      forTx: p.tx,
                      amount: p.amount,
                    })
                  }
                />
                {f.id} · {f.minutes} min · Risk {f.risk} · Utility {f.utility} ·{" "}
                {f.status}
              </label>{" "}
              {v &&
                (v.budget.best.chosen.some((x) => x.id === f.id) ? (
                  <b>Selected</b>
                ) : (
                  "Excluded"
                ))}
            </p>
          ))}
        </Panel>
      ) : (
        <Panel title="Synthetic policy">
          <div className="tools">
            <Field
              label="Review capacity"
              value={p.capacity}
              on={(capacity) => set({ capacity })}
            />
            <Field
              label="Impact limit"
              value={p.impact}
              on={(impact) => set({ impact })}
            />
            <Field
              label="Max accounts"
              value={p.scope}
              max={5}
              on={(scope) => set({ scope })}
            />
          </div>
          <div className="tools">
            {policy.map((x) => (
              <label key={x.name}>
                <input
                  type="checkbox"
                  checked={p.allowed.includes(x.name)}
                  onChange={(e) =>
                    set({
                      allowed: e.target.checked
                        ? [...p.allowed, x.name]
                        : p.allowed.filter((y) => y !== x.name),
                    })
                  }
                />
                {x.name}
              </label>
            ))}
          </div>
        </Panel>
      )}
      {!p.amount ? (
        <Link to="/fund-tracer">Enter a positive amount</Link>
      ) : analysis.isError ? (
        <button onClick={() => analysis.refetch()}>
          Analysis unavailable · Retry
        </button>
      ) : !v ? (
        "Calculating…"
      ) : trace ? (
        <Tracer value={v} />
      ) : budget ? (
        <Investigation value={v} />
      ) : (
        <Intervention value={v} />
      )}
    </>
  );
}
