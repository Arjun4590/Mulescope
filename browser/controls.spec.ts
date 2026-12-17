import { test, expect } from "@playwright/test";
test("navigate every P0 module, scenario switching and filters", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Scenario").selectOption("Layering");
  await expect(
    page.getByText("Layering ·", { exact: false }).first(),
  ).toBeVisible();
  await page.getByLabel("Period").selectOption("10 min");
  await page.getByLabel("Endpoint risk").selectOption("High");
  await page.getByTitle("Toggle sidebar").click();
  for (const s of [
    "Transaction Monitor",
    "Network Explorer",
    "Account Intelligence",
    "Golden-Hour Tracer",
    "Investigation Budget",
    "Intervention Studio",
    "Case Management",
    "Command Center",
  ]) {
    await page.getByTitle(s, { exact: true }).click();
    await expect(page.locator("main h1").first()).toHaveText(s);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByTitle("Network Explorer").click();
  await page.getByLabel("Layout").selectOption("circle");
  await page.getByLabel("Min risk").fill("20");
  const download = page.waitForEvent("download");
  await page.getByText("Export PNG").click();
  expect((await download).suggestedFilename()).toMatch(/png$/);
  await page.getByTitle("Replay").click();
  await expect(page.locator(".strip b")).not.toContainText("10:42");
  await page.getByTitle("Replay").click();
});
test("create and merge case", async ({ page }) => {
  await page.goto("/accounts/AC1002");
  await page.getByText("Create case").click();
  await expect(page.getByText("Transfer evidence")).toBeVisible();
  await page.getByLabel("Absorb").selectOption("IR401-A");
  page.on("dialog", (d) => d.accept());
  await page.getByText("Merge case").click();
  await expect(page.getByText(/Merge · IR401-A/)).toBeVisible();
  await page.getByLabel("Next status").selectOption("Closed");
  await page.getByText("Update status").click();
  await expect(page.getByText("Closed", { exact: true })).toBeVisible();
});
