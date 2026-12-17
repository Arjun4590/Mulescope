import { test, expect } from "vitest";
import { observe, seed } from "./data";
import { budget, trace, intelligence, intervene, policy } from "./engines";
const { data: d } = observe(seed(), { minute: 162, scenario: 0 });
const tx = d.incidents[0].tx;
test("motifs and bounded paths", () => {
  const r = intelligence(d);
  expect(r.factors.AC1002).toMatchObject({
    Circular: 16,
    "Fan-in": 18,
    "Fan-out": 12,
  });
  expect(
    Object.values(r.paths).every((p) => p.path.length <= 3 && p.score <= 50),
  ).toBe(true);
});
test("mixed and capped attribution", () => {
  for (let i = 1; i < 10; i++) {
    const t = trace(d, tx, i, 7777777);
    expect(t.outside + t.unresolved + t.observed).toBe(7777777);
    expect(t.held.every((h) => h.value <= d.balances[h.id]!)).toBe(true);
  }
  expect(trace(d, tx).outside).toBe(2500000);
  expect(trace(d, tx, 1).unresolved).toBeGreaterThan(0);
});
test("exact knapsack and evidence union", () => {
  const files = d.cases.slice(0, 5);
  const { best, baseline } = budget(files, 60, false);
  expect([best.value, baseline.value]).toEqual([163, 127]);
  expect(budget([files[0], files[0]], 60, true).best.chosen.length).toBe(1);
});
test("policy exclusion and exclusive benefit", () => {
  const run = (n: number) =>
    intervene(
      [
        { id: "a", value: 100 },
        { id: "b", value: 1000 },
      ],
      { a: 90, b: 40 },
      { a: 3, b: 3 },
      n,
      6,
      policy.map((p) => p.name),
    );
  expect(run(0).best.benefit).toBe(0);
  expect(run(3).best.benefit).toBeGreaterThan(run(3).baseline.benefit);
  expect(run(10).best.benefit).toBeLessThan(1100);
});
