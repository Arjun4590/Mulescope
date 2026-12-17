import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Account,
  Metrics,
  Panel,
  Select,
  Risk,
  useDesk,
  useClock,
  update,
  cash,
  time,
} from "./ui";
import { Chart, useAnalysis } from "./Studio";
import { stages, scenarios, stamp } from "./model";
import { sum } from "./engines";
export function Cases({ id }: { id?: string }) {
  const { d, save } = useDesk(),
    [q, set] = useState(""),
    [note, write] = useState(""),
    [ev, attach] = useState(""),
    [owner, assign] = useState(d.analysts[0]),
    [stage, transition] = useState("Under triage"),
    [other, merge] = useState("");
  const files = [...d.cases].sort((a, b) => b.risk - a.risk);
  if (!id)
    return (
      <Panel title="Prioritized investigations">
        <div className="tools">
          <input
            placeholder="Search cases"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <Link to="/accounts">Create from account →</Link>
        </div>
        <table>
          <thead>
            <tr>
              {["Case", "Account", "Risk", "Status", "Owner", "Evidence"].map(
                (k) => (
                  <th key={k}>{k}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {files
              .filter((f) =>
                [f.id, f.owner, f.account, f.status]
                  .join(" ")
                  .toLowerCase()
                  .includes(q.toLowerCase()),
              )
              .map((f) => (
                <tr key={f.id}>
                  <td>
                    <Link to={"/cases/" + f.id}>{f.id}</Link>
                  </td>
                  <td>
                    <Account id={f.account} />
                  </td>
                  <td>
                    <Risk n={f.risk} />
                  </td>
                  <td>{f.status}</td>
                  <td>{f.owner || "Unassigned"}</td>
                  <td>{f.evidence.length}</td>
                </tr>
              ))}
          </tbody>
        </table>
        {!files.length && "No cases observed yet"}
      </Panel>
    );
  const f = files.find((f) => f.id === id);
  if (!f) return <p>Case not visible at this observation.</p>;
  const related = files.filter(
    (g) => g !== f && g.evidence.some((e) => f.evidence.includes(e)),
  );
  const act = (kind: Parameters<typeof save>[0]["kind"], value: string) =>
    save({ kind, value, id, version: f.version });
  const review = f.status === "Recommendation review",
    closed = ["Closed", "Dismissed"].includes(f.status);
  return (
    <>
      <Metrics
        items={{
          Case: id,
          Status: f.status,
          Owner: f.owner || "Unassigned",
          Subject: <Account id={f.account} />,
          Version: f.version,
        }}
      />
      {review && (
        <Panel title="Simulated recommendation review">
          <p>
            {[...f.history]
              .reverse()
              .find((s: string) => s.includes(" · Request · "))}
          </p>
          <p>
            Approval escalates the case only. No restriction or transfer takes
            place.
          </p>
          <button
            className="primary"
            onClick={() => act("Approve", "Escalated for authorized review")}
          >
            Approve
          </button>{" "}
          <button onClick={() => act("Reject", "Returned to investigator")}>
            Reject
          </button>
        </Panel>
      )}
      <div className="grid2">
        <Panel title="Investigation record">
          {!closed && !review && (
            <>
              <div className="tools">
                <Select
                  label="Investigator"
                  value={owner}
                  options={d.analysts}
                  on={assign}
                />
                <button onClick={() => act("Assign", owner)}>Assign</button>
              </div>
              <div className="tools">
                <Select
                  label="Next status"
                  value={stage}
                  options={stages.filter(
                    (s) =>
                      ![
                        "Assigned",
                        "Recommendation review",
                        "Detected",
                      ].includes(s),
                  )}
                  on={transition}
                />
                <button onClick={() => act("Transition", stage)}>
                  Update status
                </button>
              </div>
              <div className="tools">
                <input
                  placeholder="Transfer ID"
                  value={ev}
                  onChange={(e) => attach(e.target.value)}
                />
                <button
                  disabled={!ev.trim()}
                  onClick={() => act("Attach", ev.trim())}
                >
                  Attach evidence
                </button>
              </div>
              {f.id.startsWith("IR") && (
                <Link
                  to="/intervention-studio"
                  onClick={() =>
                    update({
                      scenario: d.incidents.find((i) => id.startsWith(i.id))
                        ? scenarios.indexOf(
                            d.incidents.find((i) => id.startsWith(i.id))!.title,
                          )
                        : useClock.getState().scenario,
                    })
                  }
                >
                  Review incident options →
                </Link>
              )}
            </>
          )}
          {!closed && (
            <div className="tools">
              <input
                placeholder="Investigation note"
                value={note}
                onChange={(e) => write(e.target.value)}
              />
              <button
                disabled={!note.trim()}
                onClick={() => {
                  act("Note", note);
                  write("");
                }}
              >
                Add note
              </button>
            </div>
          )}
          <h3>Transfer evidence</h3>
          {f.evidence.map((e) => (
            <p key={e}>
              <Link to={"/transactions?q=" + e}>{e}</Link>
            </p>
          ))}
          <h3>Related cases</h3>
          {related.map((g) => (
            <p key={g.id}>
              <Link to={"/cases/" + g.id}>{g.id}</Link> ·{" "}
              {g.evidence.filter((e) => f.evidence.includes(e)).join(", ")}
            </p>
          ))}
          {!closed && !review && related.length > 0 && (
            <div className="tools">
              <Select
                label="Absorb"
                value={other}
                options={["", ...related.map((g) => g.id)]}
                on={merge}
              />
              <button
                disabled={!other}
                onClick={() => {
                  if (confirm("Close " + other + " and merge its evidence?"))
                    act("Merge", other);
                }}
              >
                Merge case
              </button>
            </div>
          )}
        </Panel>
        <Panel title="Timeline & audit">
          {[...f.history].reverse().map((s, i) => (
            <p key={i}>{s}</p>
          ))}
          <small>
            Local demonstration · {d.events.filter((e) => e.id === id).length}{" "}
            recorded events
          </small>
        </Panel>
      </div>
    </>
  );
}
export function Command() {
  const { d } = useDesk(),
    { minute } = useClock(),
    { analysis, incident, source } = useAnalysis(),
    nav = useNavigate();
  const [period, set] = useState("All"),
    [level, risk] = useState("All");
  const r = d.intel,
    min = level === "High" ? 50 : level === "Critical" ? 80 : 0;
  const ts = d.transactions.filter(
    (t) =>
      (period === "All" || t.at >= stamp(minute - parseInt(period))) &&
      Math.max(r.direct[t.from], r.direct[t.to]) >= min,
  );
  const ids = [...new Set(ts.flatMap((t) => [t.from, t.to]))].sort(
    (a, b) => r.direct[b] - r.direct[a],
  );
  const flagged = ids.filter((id) => r.direct[id] >= 50),
    groups = [...new Set(flagged.map((id) => r.community[id]))];
  const active = d.cases
    .filter(
      (f) =>
        !["Closed", "Dismissed"].includes(f.status) && ids.includes(f.account),
    )
    .sort((a, b) => b.risk - a.risk);
  const buckets = Array.from({ length: Math.floor(minute / 10) + 1 }, (_, i) =>
    stamp(i * 10).slice(11, 15),
  );
  const counts = buckets.map((k) => ts.filter((t) => t.at.slice(11, 15) === k));
  const v = analysis.data;
  return (
    <>
      <div className="row">
        <div className="tools">
          <Select
            label="Period"
            options={["All", "60 min", "30 min", "10 min"]}
            value={period}
            on={set}
          />
          <Select
            label="Endpoint risk"
            options={["All", "High", "Critical"]}
            value={level}
            on={risk}
          />
        </div>
        <Link to="/transactions">Monitor transfers →</Link>
      </div>
      <Metrics
        items={{
          "Observed transfers": ts.length.toLocaleString(),
          "Transfer value": cash(sum(ts.map((t) => t.value))),
          "Flagged accounts": flagged.length,
          "Flagged groups": groups.length,
          "Active cases": active.length,
        }}
      />
      {incident && source ? (
        <section className="incident">
          <div className="row">
            <div>
              <small>
                REPORTED INCIDENT · {incident.id} · {time(incident.known)} UTC
              </small>
              <h1>
                {incident.title} · <Account id={source.to} />
              </h1>
            </div>
            <button
              className="primary"
              onClick={() => {
                update({ focus: source.to });
                nav("/network");
              }}
            >
              Explore network →
            </button>
          </div>
          <div className="tools">
            <Link to="/fund-tracer">
              Observed exposure · {v ? cash(v.trace.observed) : "Calculating…"}
            </Link>
            <Link to="/investigation-studio">Investigation budget →</Link>
            <Link to="/intervention-studio">
              Potentially preservable ·{" "}
              {v ? cash(v.intervention.best.benefit) : "Calculating…"}
            </Link>
          </div>
        </section>
      ) : (
        <p>No incident reported for this scenario yet.</p>
      )}
      <div className="graph">
        <Panel title="Transfer activity · 10 min intervals">
          <Chart
            option={{
              tooltip: { trigger: "axis" },
              legend: { top: 0, right: 0, textStyle: { color: "#41464c" } },
              grid: { left: 40, right: 15, bottom: 35 },
              xAxis: { type: "category", data: buckets.map((k) => k + "0") },
              yAxis: {
                type: "value",
                splitLine: { lineStyle: { color: "#e8e9eb" } },
              },
              series: [
                {
                  name: "Observed",
                  type: "bar",
                  itemStyle: { color: "#363b42", borderRadius: [4, 4, 0, 0] },
                  data: counts.map((c) => c.length),
                },
                {
                  name: "High risk endpoints",
                  type: "line",
                  itemStyle: { color: "#d58b00" },
                  data: counts.map(
                    (c) =>
                      c.filter(
                        (t) =>
                          flagged.includes(t.from) || flagged.includes(t.to),
                      ).length,
                  ),
                },
              ],
            }}
          />
        </Panel>
        <Panel title="Direct risk distribution">
          {[
            [80, 101],
            [50, 80],
            [25, 50],
            [0, 25],
          ].map(([lo, hi]) => (
            <p key={lo}>
              <Risk n={lo} /> ·{" "}
              {
                ids.filter((id) => r.direct[id] >= lo && r.direct[id] < hi)
                  .length
              }{" "}
              accounts
            </p>
          ))}
          <h3>Suspicious groups</h3>
          {groups.map((g) => (
            <p key={g}>
              <Link
                to="/network"
                onClick={() =>
                  update({ focus: flagged.find((id) => r.community[id] === g) })
                }
              >
                {g} · {flagged.filter((id) => r.community[id] === g).length}{" "}
                flagged →
              </Link>
            </p>
          ))}
        </Panel>
      </div>
      <div className="grid2">
        <Panel title="Recent alerts">
          {ts
            .filter((t) => flagged.includes(t.from) || flagged.includes(t.to))
            .slice(-6)
            .reverse()
            .map((t) => (
              <p key={t.id}>
                {time(t.at)} · <Account id={t.from} /> → <Account id={t.to} /> ·{" "}
                <Link to={"/transactions?q=" + t.id}>{cash(t.value)}</Link>
              </p>
            ))}
        </Panel>
        <Panel title="Priority investigations">
          {active.slice(0, 6).map((f) => (
            <p key={f.id}>
              <Link to={"/cases/" + f.id}>{f.id}</Link> · <Risk n={f.risk} /> ·{" "}
              {f.status}
            </p>
          ))}
        </Panel>
      </div>
      <Panel title="Recent investigation activity">
        {d.events
          .slice(-5)
          .reverse()
          .map((e) => (
            <p key={e.seq}>
              {time(e.at)} · <Link to={"/cases/" + e.id}>{e.id}</Link> ·{" "}
              {e.kind}
            </p>
          ))}
        {!d.events.length && "No analyst actions recorded yet."}
      </Panel>
    </>
  );
}
