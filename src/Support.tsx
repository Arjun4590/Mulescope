import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Panel,
  Select,
  useDesk,
  Risk,
  Account,
  cash,
  update,
  useClock,
} from "./ui";
import { History } from "./Explore";
import { sum } from "./engines";
export function Communities() {
  const { d, focus } = useDesk(),
    r = d.intel;
  const groups = [...new Set(Object.values(r.community))];
  const [selection, set] = useState([
    r.community[focus],
    groups.find((g) => g !== r.community[focus])!,
  ]);
  return (
    <div className="grid2">
      {selection.map((g, index) => {
        const group = groups.includes(g) ? g : groups[index];
        const members = Object.keys(r.community).filter(
          (id) => r.community[id] === group,
        );
        const ts = d.transactions.filter(
          (t) => members.includes(t.from) && members.includes(t.to),
        );
        const density =
          new Set(ts.map((t) => t.from + t.to)).size /
          Math.max(1, members.length * (members.length - 1));
        return (
          <Panel key={index} title={"Group " + (index + 1)}>
            <Select
              label="Community"
              value={group}
              options={groups}
              on={(v) => set(selection.map((x, i) => (i === index ? v : x)))}
            />
            <p>
              {members.length} accounts · Density {density.toFixed(3)} ·{" "}
              {cash(sum(ts.map((t) => t.value)))}
            </p>
            <Link to="/network" onClick={() => update({ focus: members[0] })}>
              Explore group →
            </Link>
            {members.map((id) => (
              <p key={id}>
                <Account id={id} /> · <Risk n={r.direct[id]} /> ·{" "}
                {Object.keys(r.factors[id]).join(", ")}
              </p>
            ))}
            <History id={members[0]} compact />
            <h3>Associated cases</h3>
            {d.cases
              .filter((f) => members.includes(f.account))
              .map((f) => (
                <p key={f.id}>
                  <Link to={"/cases/" + f.id}>{f.id}</Link> · {f.status}
                </p>
              ))}
          </Panel>
        );
      })}
    </div>
  );
}
import { live, base } from "./api";
import { Profile } from "./ui";
export function Laboratory() {
  const { d, focus } = useDesk();
  const [id, set] = useState(focus);
  return (
    <>
      <Panel title="Planned hybrid pipeline · illustrative architecture">
        <p>
          Behavioral features → anomaly and supervised models → graph analysis →
          evidence-weighted review
        </p>
        <p>
          Evaluated model · unavailable. Precision, recall, F1-score and PR-AUC
          are unavailable until training and independent evaluation.
        </p>
      </Panel>
      <Panel title="Computed simulation · rules-1">
        <Select
          label="Explain account"
          options={d.accounts.map((a) => a.id)}
          value={id}
          on={set}
        />
        <Profile id={id} />
        <p>
          Contributions are rule weights before the 100-point cap. They do not
          measure trained model importance.
        </p>
      </Panel>
    </>
  );
}
function download(filename: string, contents: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Reports() {
  const { d, snapshot } = useDesk();
  const [id, set] = useState("");
  const f = d.cases.find((c) => c.id === id) || d.cases[0];
  if (!f) return <p>No cases available</p>;
  const transfers = d.transactions.filter((t) => f.evidence.includes(t.id));
  return (
    <Panel title="Investigation summary · synthetic records">
      <div className="tools">
        <Select
          label="Case"
          options={d.cases.map((c) => c.id)}
          value={f.id}
          on={set}
        />
        <button
          onClick={() =>
            download(
              f.id + ".json",
              JSON.stringify({ snapshot, file: f, transfers }, null, 2),
              "application/json",
            )
          }
        >
          Evidence JSON
        </button>
        <button
          onClick={() =>
            download(
              f.id + ".csv",
              [
                "id,from,to,paise,at,known,channel",
                ...transfers.map((t) =>
                  [t.id, t.from, t.to, t.value, t.at, t.known, t.channel].join(
                    ",",
                  ),
                ),
              ].join("\n"),
              "text/csv",
            )
          }
        >
          Transfer CSV
        </button>
        <button onClick={() => window.print()}>Print report</button>
      </div>
      <h3>
        {f.id} · {f.account} · {f.status} · {f.owner || "Unassigned"}
      </h3>
      <Risk n={f.risk} />
      {f.history.map((e, i) => (
        <p key={i}>{e}</p>
      ))}
      <h3>Evidence · {snapshot}</h3>
      {transfers.map((t) => (
        <p key={t.id}>
          {t.id} · {t.at} · {t.from} → {t.to} · {cash(t.value)}
        </p>
      ))}
    </Panel>
  );
}
export function Audit() {
  const { d, snapshot } = useDesk();
  const [filter, set] = useState("");
  return (
    <Panel title="Analyst activity">
      <p>{snapshot} · Policy p1 · Dataset v1 · rules-1</p>
      <input
        placeholder="Filter audit trail"
        value={filter}
        onChange={(e) => set(e.target.value)}
      />
      {[...d.events]
        .reverse()
        .filter((e) =>
          [e.id, e.kind, e.value]
            .join(" ")
            .toLowerCase()
            .includes(filter.toLowerCase()),
        )
        .map((e) => (
          <p key={e.seq}>
            #{e.seq} · {e.at} · <Link to={"/cases/" + e.id}>{e.id}</Link> v
            {e.version} · <b>{e.kind}</b> · {e.value}
          </p>
        ))}
      {!d.events.length && <p>No activity as of this observation.</p>}
    </Panel>
  );
}
export function Settings() {
  const { speed } = useClock();
  const [dense, set] = useState(document.body.classList.contains("dense"));
  return (
    <Panel title="Workstation preferences">
      <p>
        {live ? "Live" : "Mock"} · {base} · Connected
      </p>
      <div className="tools">
        <label>
          <input
            type="checkbox"
            checked={dense}
            onChange={(e) => {
              set(e.target.checked);
              document.body.classList.toggle("dense", e.target.checked);
              localStorage.setItem(
                "density",
                e.target.checked ? "dense" : "regular",
              );
            }}
          />
          Compact tables
        </label>
        <Select
          label="Replay speed"
          value={speed + "×"}
          options={["1×", "2×", "4×"]}
          on={(x) => update({ speed: parseInt(x) })}
        />
        <button
          onClick={() =>
            document
              .querySelector<HTMLButtonElement>(
                'header [title="Reset demo data"]',
              )
              ?.click()
          }
        >
          Reset demo data
        </button>
      </div>
    </Panel>
  );
}
