import type { Data, Tx, Case } from "./model";
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const linked = (ts: Tx[], id: string) =>
  ts.filter((t) => t.from === id || t.to === id);
const unique = <T>(xs: T[]) => [...new Set(xs)];
export function intelligence(d: Data) {
  const ids = d.accounts.map((a) => a.id);
  const peers: Record<string, string[]> = {},
    direct: Record<string, number> = {},
    factors: Record<string, Record<string, number>> = {},
    community: Record<string, string> = {};
  const outs: Record<string, Tx[]> = {};
  for (const id of ids) {
    const ts = linked(d.transactions, id);
    peers[id] = unique(ts.map((t) => (t.from === id ? t.to : t.from)));
    outs[id] = ts.filter((t) => t.from === id);
  }
  for (const id of ids) {
    const ts = linked(d.transactions, id),
      f: Record<string, number> = {};
    const within = (t: Tx, u: Tx) =>
      u.at > t.at && Date.parse(u.at) - Date.parse(t.at) <= 600000;
    for (const t of ts) {
      const window = ts.filter((u) => within(t, u) || u.at === t.at);
      if (window.length >= 5) f.Velocity = 18;
      if (
        unique(window.filter((u) => u.to === id).map((u) => u.from)).length >= 3
      )
        f["Fan-in"] = 18;
      if (
        unique(window.filter((u) => u.from === id).map((u) => u.to)).length >= 3
      )
        f["Fan-out"] = 12;
      if (t.value >= 2500000) f["Large transfer"] = 16;
      if (
        t.to === id &&
        t.value >= 1000000 &&
        outs[id].some((u) => within(t, u) && u.value >= t.value * 0.4)
      )
        f["Rapid pass-through"] = 24;
      if (
        t.from === id &&
        t.value >= 500000 &&
        outs[t.to].some((u) => within(t, u) && u.value >= 500000)
      ) {
        f.Layering = 14;
        if (
          outs[t.to].some(
            (u) =>
              within(t, u) &&
              (u.to === id ||
                outs[u.to].some((v) => v.to === id && within(u, v))),
          )
        )
          f.Circular = 16;
      }
    }
    factors[id] = f;
    direct[id] = Math.min(100, sum(Object.values(f)));
  }
  const external = new Set(
    d.accounts.filter((a) => a.opening === null).map((a) => a.id),
  );
  for (const id of ids) {
    if (community[id]) continue;
    const queue = [id];
    for (const n of queue) {
      if (community[n]) continue;
      community[n] = "G" + id.slice(2);
      if (!external.has(n))
        queue.push(...peers[n].filter((x) => !external.has(x)));
    }
  }
  const paths: Record<string, { path: string[]; score: number }> = {};
  for (const id of ids) {
    let best = { path: [id], score: 0 };
    for (const a of peers[id]) {
      for (const path of [
        [a, id],
        ...(!external.has(a)
          ? peers[a].filter((b) => b !== id).map((b) => [b, a, id])
          : []),
      ]) {
        const score = Math.round(
          direct[path[0]] * Math.pow(0.5, path.length - 1),
        );
        if (score > best.score) best = { path, score };
      }
    }
    paths[id] = best;
  }
  return { peers, direct, factors, community, paths };
}
export function trace(d: Data, tx: string, hops = 8, amount?: number) {
  const source = d.transactions.find((t) => t.id === tx);
  if (!source) throw Error("Unknown transaction");
  const reported = amount ?? source.value;
  if (
    !Number.isSafeInteger(reported) ||
    reported <= 0 ||
    reported > source.value ||
    hops < 1
  )
    throw Error("Invalid trace parameters");
  const balances: Record<string, number | null> = Object.fromEntries(
    d.accounts.map((a) => [a.id, a.opening]),
  );
  const lots: Record<string, number[]> = {};
  for (const id in balances) lots[id] = Array(hops + 1).fill(0);
  let outside = 0,
    unresolved = 0;
  const flows: (Tx & { attributed: number; depth: number })[] = [];
  for (const t of d.transactions) {
    const b = balances[t.from],
      dest = balances[t.to];
    function move(value: number, depth: number) {
      if (!value) return;
      flows.push({ ...t, attributed: value, depth });
      if (dest === null) outside += value;
      else if (depth > hops) unresolved += value;
      else lots[t.to][depth] += value;
    }
    if (t.id === tx) move(reported, 1);
    else if (b) {
      // Cumulative rounding conserves the attributed fraction across hop buckets.
      let cumulative = 0,
        allocated = 0;
      lots[t.from].forEach((lot, i) => {
        cumulative += lot;
        const target = Number(
          (BigInt(cumulative) * BigInt(t.value)) / BigInt(b),
        );
        const value = target - allocated;
        allocated = target;
        lots[t.from][i] -= value;
        move(value, i + 1);
      });
    }
    if (b !== null) balances[t.from] = b - t.value;
    if (dest !== null) balances[t.to] = dest + t.value;
  }
  const held = Object.entries(lots)
    .map(([id, l]) => ({ id, value: sum(l) }))
    .filter((x) => x.value);
  const observed = sum(held.map((x) => x.value));
  if (observed + outside + unresolved !== reported)
    throw Error("Attribution mismatch");
  return { reported, observed, outside, unresolved, held, flows };
}
export function budget(
  files: Case[],
  minutes: number,
  overlap: boolean,
  staff = 1,
) {
  const eligible = files.filter(
    (f) =>
      !["Closed", "Dismissed", "Escalated", "Recommendation review"].includes(
        f.status,
      ) && f.evidence.length,
  );
  if (eligible.length > 16) throw Error("Choose up to 16 candidates");
  const weights: Record<string, number> = {};
  for (const f of eligible)
    for (const e of f.evidence)
      weights[e] = Math.max(
        weights[e] || 0,
        Math.round(f.utility / f.evidence.length),
      );
  function evaluate(chosen: Case[]) {
    const used = sum(chosen.map((f) => f.minutes));
    const value = overlap
      ? sum(unique(chosen.flatMap((f) => f.evidence)).map((e) => weights[e]))
      : sum(chosen.map((f) => f.utility));
    const loads = Array(staff).fill(0) as number[];
    const assignments = chosen.map((f) => {
      const index = loads.indexOf(Math.min(...loads));
      loads[index] += f.minutes;
      return { id: f.id, index };
    });
    return { used, value, chosen, loads, assignments };
  }
  const greedy: Case[] = [];
  for (const f of [...eligible].sort((a, b) => b.risk - a.risk))
    if (evaluate(greedy).used + f.minutes <= minutes) greedy.push(f);
  let best = evaluate([]);
  function solve(i: number, left: number, picked: Case[]) {
    if (i === eligible.length) {
      const v = evaluate(picked);
      if (
        v.value > best.value ||
        (v.value === best.value && v.used < best.used)
      )
        best = v;
      return;
    }
    const f = eligible[i];
    solve(i + 1, left, picked);
    if (left >= f.minutes) solve(i + 1, left - f.minutes, [...picked, f]);
  }
  solve(0, minutes, []);
  return { best, baseline: evaluate(greedy), weights };
}
export const policy = [
  { name: "Further investigation", cost: 1, impact: 0, min: 1, rate: 10 },
  { name: "Enhanced monitoring", cost: 1, impact: 1, min: 1, rate: 25 },
  { name: "Priority human review", cost: 2, impact: 2, min: 2, rate: 50 },
  {
    name: "Temporary restriction review",
    cost: 3,
    impact: 5,
    min: 3,
    rate: 85,
  },
  { name: "Institution escalation", cost: 2, impact: 3, min: 2, rate: 60 },
];
export function intervene(
  held: { id: string; value: number }[],
  risk: Record<string, number>,
  evidence: Record<string, number>,
  capacity: number,
  impact: number,
  allowed: string[],
  scope = 4,
) {
  const candidates = held.flatMap((h) =>
    policy.map((p) => ({
      ...h,
      ...p,
      risk: risk[h.id],
      strength: evidence[h.id] || 0,
      benefit: Math.floor((h.value * p.rate) / 100),
      reason: !allowed.includes(p.name)
        ? "Not authorized"
        : (evidence[h.id] || 0) < p.min
          ? "Insufficient evidence"
          : p.cost > capacity || p.impact > impact
            ? "Over limit"
            : "",
    })),
  );
  type Pick = typeof candidates;
  const evaluate = (chosen: Pick) => ({
    chosen,
    benefit: sum(chosen.map((p) => p.benefit)),
    cost: sum(chosen.map((p) => p.cost)),
    impact: sum(chosen.map((p) => p.impact)),
  });
  const fits = (ps: Pick) =>
    ps.length <= scope &&
    evaluate(ps).cost <= capacity &&
    evaluate(ps).impact <= impact;
  const ranked = candidates
    .filter((p) => !p.reason)
    .sort((a, b) => b.risk - a.risk || b.rate - a.rate);
  const greedy: Pick = [];
  for (const p of ranked)
    if (!greedy.some((q) => q.id === p.id) && fits([...greedy, p]))
      greedy.push(p);
  let best = evaluate([]);
  function solve(i: number, chosen: Pick) {
    const v = evaluate(chosen);
    if (v.benefit > best.benefit) best = v;
    if (i >= held.length || chosen.length >= scope) return;
    solve(i + 1, chosen);
    for (const p of ranked)
      if (p.id === held[i].id && fits([...chosen, p]))
        solve(i + 1, [...chosen, p]);
  }
  solve(0, []);
  return { best, baseline: evaluate(greedy), candidates };
}
