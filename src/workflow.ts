import { stages, type Data, type Event, type Inputs } from "./model";
import { budget, intelligence, intervene, trace, linked } from "./engines";
export function apply(d: Data, e: Event) {
  const { id, kind, value } = e;
  const f = d.cases.find((c) => c.id === id);
  if (kind === "Create") {
    const ts = linked(d.transactions, value);
    if (f || !ts.length || e.version !== 0) throw Error("Invalid case");
    d.cases.push({
      id,
      account: value,
      evidence: ts.map((t) => t.id),
      minutes: 30,
      utility: ts.length,
      risk: intelligence(d).direct[value],
      status: "Detected",
      version: 1,
      history: ["Detected"],
      owner: "",
      known: e.at,
    });
    return;
  }
  if (!f || f.version !== e.version) throw Error("Stale case version");
  if (["Closed", "Dismissed"].includes(f.status)) throw Error("Case closed");
  if (
    f.status === "Recommendation review" &&
    !["Note", "Approve", "Reject"].includes(kind)
  )
    throw Error("Resolve pending review first");
  if (kind === "Attach") {
    if (
      !d.transactions.some((t) => t.id === value) ||
      f.evidence.includes(value)
    )
      throw Error("Invalid or duplicate evidence");
    f.evidence.push(value);
  }
  if (kind === "Merge") {
    const other = d.cases.find((c) => c.id === value);
    if (
      !other ||
      other === f ||
      ["Closed", "Dismissed", "Recommendation review"].includes(other.status)
    )
      throw Error("Invalid merge");
    f.evidence = [...new Set([...f.evidence, ...other.evidence])];
    other.status = "Closed";
    other.version++;
    other.history.push("Merged into " + id);
  }
  if (kind === "Assign") {
    if (!d.analysts.includes(value)) throw Error("Unknown investigator");
    f.owner = value;
    f.status = "Assigned";
  }
  if (kind === "Transition") {
    const next = stages.find((s) => s === value);
    if (!next || next === "Recommendation review" || next === "Assigned")
      throw Error("Invalid transition");
    f.status = next;
  }
  if (kind === "Request") f.status = "Recommendation review";
  if (kind === "Approve" || kind === "Reject") {
    if (f.status !== "Recommendation review") throw Error("No pending review");
    f.status = kind === "Approve" ? "Escalated" : "Under investigation";
  }
  f.version++;
  f.history.push(e.at + " · " + kind + " · " + value);
}
export function analyze(d: Data, p: Inputs) {
  if (!d.incidents.some((i) => i.tx === p.tx))
    throw Error("Incident unavailable");
  const t = trace(d, p.tx, p.hops, p.amount);
  const risk = intelligence(d).direct;
  const evidence = Object.fromEntries(
    t.held.map((h) => [h.id, linked(d.transactions, h.id).length]),
  );
  return {
    inputs: p,
    horizonMinutes: 60,
    trace: t,
    budget: budget(
      d.cases.filter((f) => p.files.includes(f.id)),
      p.minutes,
      p.overlap,
      p.staff,
    ),
    intervention: intervene(
      t.held,
      risk,
      evidence,
      p.capacity,
      p.impact,
      p.allowed,
      p.scope,
    ),
  };
}
