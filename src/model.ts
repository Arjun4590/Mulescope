import { z } from "zod";
import { money } from "./api";
const id = z.string().min(1),
  time = z.iso.datetime();
export const account = z.object({ id, name: id, opening: money.nullable() });
export const transfer = z.object({
  id,
  from: id,
  to: id,
  value: money,
  at: time,
  known: time,
  channel: id,
});
export const incident = z.object({ id, title: id, tx: id, known: time });
export const stages = [
  "Detected",
  "Under triage",
  "Assigned",
  "Under investigation",
  "Recommendation review",
  "Escalated",
  "Closed",
  "Dismissed",
] as const;
export const file = z.object({
  id,
  account: id,
  evidence: z.array(id),
  minutes: z.int().positive(),
  utility: money,
  risk: money,
  status: z.enum(stages),
  owner: z.string(),
  version: z.int(),
  history: z.array(id),
  known: time,
});
export const dataset = z.object({
  accounts: z.array(account),
  transactions: z.array(transfer),
  cases: z.array(file),
  incidents: z.array(incident),
  analysts: z.array(id),
});
export type Data = z.infer<typeof dataset>;
export type Case = z.infer<typeof file>;
export type Tx = z.infer<typeof transfer>;
export const scenarios = [
  "Golden Hour",
  "Circular transfers",
  "Rapid mule",
  "Layering",
  "Emerging community",
];
export const stamp = (minute: number) =>
  new Date(Date.UTC(2026, 2, 18, 9) + Math.round(minute * 60000)).toISOString();
export const clock = z.object({
  scenario: z.int().min(0).max(4),
  minute: z.number().min(0).max(180),
});
export type Clock = z.infer<typeof clock>;
export const snapshot = dataset.extend({
  balances: z.record(z.string(), money.nullable()),
});
export const action = z.object({
  id,
  version: z.int(),
  kind: z.enum([
    "Create",
    "Attach",
    "Assign",
    "Note",
    "Transition",
    "Merge",
    "Request",
    "Approve",
    "Reject",
  ]),
  value: id.max(2000),
});
export const event = action.extend({ at: time, seq: z.int() });
export type Event = z.infer<typeof event>;
export const graph = snapshot.extend({
  events: z.array(event),
  intel: z.object({
    direct: z.record(id, money),
    factors: z.record(id, z.record(id, money)),
    community: z.record(id, id),
    peers: z.record(id, z.array(id)),
    paths: z.record(id, z.object({ score: money, path: z.array(id) })),
  }),
});
export type Graph = z.infer<typeof graph>;
export const inputs = z.object({
  tx: id,
  amount: money.positive(),
  hops: z.int().min(1).max(12),
  files: z.array(id).max(16),
  minutes: money,
  staff: z.int().min(1).max(4),
  overlap: z.boolean(),
  capacity: money,
  impact: money,
  scope: z.int().max(5).nonnegative(),
  allowed: z.array(id),
});
export type Inputs = z.infer<typeof inputs>;
const pick = z.object({
  id,
  name: id,
  value: money,
  strength: money,
  benefit: money,
  cost: money,
  impact: money,
  rate: money,
  risk: money,
  min: money,
  reason: z.string(),
});
const portfolio = z.object({
  chosen: z.array(pick),
  cost: money,
  impact: money,
  benefit: money,
});
const allocation = z.object({
  chosen: z.array(file),
  used: money,
  value: money,
  loads: z.array(money),
  assignments: z.array(z.object({ id, index: money })),
});
export const result = z.object({
  inputs,
  horizonMinutes: money,
  trace: z.object({
    reported: money,
    observed: money,
    outside: money,
    unresolved: money,
    held: z.array(z.object({ id, value: money })),
    flows: z.array(transfer.extend({ attributed: money, depth: money })),
  }),
  budget: z.object({
    best: allocation,
    baseline: allocation,
    weights: z.record(id, money),
  }),
  intervention: z.object({
    best: portfolio,
    baseline: portfolio,
    candidates: z.array(pick),
  }),
});
