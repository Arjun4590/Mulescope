import { test, expect } from "vitest";
import { seed, observe } from "./data";
import { dataset } from "./model";
const db = seed();
test("repeatable dataset and references", () => {
  expect(dataset.parse(db)).toEqual(seed());
  const ids = new Set(db.accounts.map((a) => a.id));
  expect(
    db.transactions.every(
      (t) => ids.has(t.from) && ids.has(t.to) && t.from !== t.to,
    ),
  ).toBe(true);
  expect(db.cases.length).toBe(25);
});
test("every cutoff reconciles internal balances and excludes future evidence", () => {
  for (let minute = 0; minute <= 180; minute++) {
    const { data, context } = observe(db, { minute, scenario: 0 });
    const ids = new Set(data.transactions.map((t) => t.id));
    expect(
      data.cases.every(
        (f) => f.evidence.length && f.evidence.every((e) => ids.has(e)),
      ),
    ).toBe(true);
    expect(data.incidents.every((i) => i.known <= context.observedAt)).toBe(
      true,
    );
    expect(
      Object.values(data.balances).reduce<number>((s, v) => s + (v ?? 0), 0),
    ).toBe(
      175 * 50000000 -
        data.transactions
          .filter((t) => data.balances[t.to] === null)
          .reduce((s, t) => s + t.value, 0),
    );
  }
  expect(
    observe(db, { minute: 160, scenario: 0 }).data.transactions.some(
      (t) => t.id === "TX12210",
    ),
  ).toBe(false);
});
test("event availability has a unique ordering for single-step replay", () => {
  expect(new Set(db.transactions.map((t) => t.known)).size).toEqual(
    db.transactions.length,
  );
  const now = observe(db, { minute: 162, scenario: 0 });
  const next = observe(db, { minute: 162 + 1 / 60, scenario: 0 });
  expect(next.data.transactions.length - now.data.transactions.length).toBe(1);
});
