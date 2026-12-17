import { test, expect } from "@playwright/test";
test("persistent replay and reset", async ({ page }) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready=yes]", {
    state: "attached",
    timeout: 10000,
  });
  const get = (m: number) =>
    page.evaluate(
      async (m) =>
        (await (await fetch("/api/v1/graph/snapshot?minute=" + m)).json()).data
          .incidents.length,
      m,
    );
  expect(await get(152)).toBe(4);
  expect(await get(153)).toBe(5);
  await page.evaluate(() =>
    fetch("/api/v1/simulation/reset", { method: "POST" }),
  );
  expect(await get(152)).toBe(4);
});
test("case concurrency, historical isolation and job invalidation", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready=yes]", { state: "attached" });
  expect(
    await page.evaluate(async () => {
      const call = (path: string, body?: unknown, key = "k") =>
        fetch(
          "/api/v1/" + path,
          body
            ? {
                method: "POST",
                body: JSON.stringify(body),
                headers: { "Idempotency-Key": key },
              }
            : {},
        );
      const input = {
        tx: "TX12201",
        amount: 10000000,
        hops: 6,
        files: [],
        minutes: 60,
        staff: 1,
        overlap: true,
        capacity: 3,
        impact: 3,
        scope: 3,
        allowed: [],
      };
      const run = (await (await call("fund-traces", input)).json()).data;
      const note = { id: "IR401-A", kind: "Note", value: "check", version: 1 };
      const a = await call("cases", note),
        b = await call("cases", note),
        c = await call("cases", note, "j");
      return [
        a.status,
        b.status,
        c.status,
        (await call("fund-traces/" + run.jobId)).status,
        (await (await call("graph/snapshot?minute=161")).json()).data.events
          .length,
      ];
    }),
  ).toEqual([200, 200, 409, 409, 0]);
});
test("resource pagination, evidence and visibility", async ({ page }) => {
  await page.goto("/");
  await page.waitForSelector("html[data-ready=yes]", { state: "attached" });
  const values = await page.evaluate(async () => {
    const get = (url: string) => fetch("/api/v1/" + url);
    const list = await (
      await get("transactions?sort=value&order=desc&pageSize=2")
    ).json();
    return [
      list.data.length,
      list.data[0].value,
      (await get("incidents/IR401?minute=152")).status,
      (await get("cases/IR401-A/evidence")).status,
      (await get("transactions?page=0")).status,
    ];
  });
  expect(values).toEqual([2, 10000000, 404, 200, 400]);
});
