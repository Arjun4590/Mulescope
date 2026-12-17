import { test, expect, vi } from "vitest";
import { request, money, envelope } from "./api";
test("safe amounts and required provenance", () => {
  for (const x of [-1, 1.1, 2 ** 53])
    expect(money.safeParse(x).success).toBe(false);
  expect(
    envelope(money).safeParse({ data: 1, meta: { requestId: "a" } }).success,
  ).toBe(false);
});
test("transport propagates outage", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(Error("offline")));
  await expect(request("/system/status", money)).rejects.toThrow("offline");
  vi.unstubAllGlobals();
});
