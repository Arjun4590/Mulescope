import { createContext, useContext, type ReactNode } from "react";
import { create } from "zustand";
import { Link } from "react-router-dom";
import { scenarios, type Graph, type Clock, type action } from "./model";
import type { z } from "zod";
export const useClock = create<
  Clock & { playing: boolean; speed: number; focus: string }
>(() => ({ scenario: 0, minute: 162, playing: false, speed: 1, focus: "" }));
export const update = useClock.setState;
export const Workspace = createContext<{
  d: Graph;
  query: string;
  snapshot: string;
  focus: string;
  save: (a: z.infer<typeof action>) => Promise<boolean>;
}>(null!);
export const useDesk = () => useContext(Workspace);
export const cash = (n: number | null) =>
  n === null
    ? "Outside visibility"
    : (n / 100).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: n % 100 ? 2 : 0,
        maximumFractionDigits: 2,
      });
export const time = (s: string) => s.slice(11, 16);
export function Account({ id }: { id: string }) {
  return <Link to={"/accounts/" + id}>{id}</Link>;
}
export function Risk({ n }: { n: number }) {
  const label =
    n >= 80 ? "Critical" : n >= 50 ? "High" : n >= 25 ? "Moderate" : "Low";
  return (
    <span className={"risk " + label}>
      {label} · {n}
    </span>
  );
}
export function Panel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
export function Metrics({ items }: { items: Record<string, ReactNode> }) {
  return (
    <div className="metrics">
      {Object.entries(items).map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
export function Select({
  label,
  value,
  options,
  on,
}: {
  label: string;
  value: string;
  options: string[];
  on: (v: string) => void;
}) {
  return (
    <label>
      {label}{" "}
      <select value={value} onChange={(e) => on(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Field({
  label,
  value,
  on,
  max = 999999999,
}: {
  label: string;
  value: number;
  on: (v: number) => void;
  max?: number;
}) {
  return (
    <label>
      {label}{" "}
      <input
        type="number"
        min={0}
        max={max}
        value={value}
        onChange={(e) =>
          on(Math.max(0, Math.min(max, Math.floor(+e.target.value))))
        }
      />
    </label>
  );
}
export function Profile({ id }: { id: string }) {
  const { d } = useDesk(),
    r = d.intel,
    p = r.paths[id];
  if (!p) return <p>Account unavailable</p>;
  return (
    <>
      <h3>
        <Account id={id} /> · {d.accounts.find((a) => a.id === id)?.name}
      </h3>
      <p>
        Direct <Risk n={r.direct[id]} />
      </p>
      {Object.entries(r.factors[id]).map(([k, v]) => (
        <p key={k}>
          {k} <b>+{v}</b>
        </p>
      ))}
      <p className="purple">Contextual · {p.score}</p>
      {p.score > 0 && (
        <p>
          {p.path.join(" → ")} · {p.path.length - 1} hops · 50% per hop
        </p>
      )}
      <small>
        Strongest connection only. Association is not direct evidence.
      </small>
      <p>Community {r.community[id]}</p>
      {d.cases
        .filter((f) => f.account === id)
        .map((f) => (
          <p key={f.id}>
            <Link to={"/cases/" + f.id}>Case {f.id}</Link>
          </p>
        ))}
      {d.incidents
        .filter((i) => {
          const t = d.transactions.find((t) => t.id === i.tx);
          return t && r.community[t.to] === r.community[id];
        })
        .map((i) => (
          <Link
            key={i.id}
            to="/fund-tracer"
            onClick={() =>
              update({ scenario: scenarios.indexOf(i.title), focus: id })
            }
          >
            Trace incident →
          </Link>
        ))}
    </>
  );
}
