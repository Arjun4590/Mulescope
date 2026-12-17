import { test, expect } from "@playwright/test";
test("community comparison and drilldown", async ({ page }) => {
  await page.goto("/communities");
  await page.locator("main select").first().selectOption("G1009");
  await page.getByText("Explore group →").first().click();
  await expect(page.getByText(/G1009 · Directed/)).toBeVisible();
});
test("model claims, report contents, audit and preference", async ({
  page,
}) => {
  await page.goto("/model-lab");
  await expect(page.getByText(/PR-AUC are unavailable/)).toBeVisible();
  await page.getByTitle("Reports").click();
  for (const label of ["Evidence JSON", "Transfer CSV"]) {
    const pending = page.waitForEvent("download");
    await page.getByText(label).click();
    const file = await pending;
    const { readFile } = await import("node:fs/promises");
    expect(await readFile(await file.path(), "utf8")).toContain("TX12201");
  }
  await page.getByTitle("Governance & Audit").click();
  await expect(page.getByText(/No activity as/)).toBeVisible();
  await page.getByTitle("Settings").click();
  await page.getByLabel("Compact tables").check();
  await page.reload();
  await expect(page.getByLabel("Compact tables")).toBeChecked();
});
