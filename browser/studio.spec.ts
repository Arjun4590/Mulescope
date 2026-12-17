import { test, expect } from "@playwright/test";
test("reconciliation, knapsack, eligibility", async ({ page }) => {
  await page.goto("/fund-tracer");
  await expect(page.getByText(/Observed \+/)).toContainText("1,00,000");
  await page.getByText(/Allocate investigation/).click();
  await page.getByLabel("Objective").selectOption("Independent");
  await expect(page.getByText("163", { exact: true })).toBeVisible();
  await expect(page.getByText("127", { exact: true })).toBeVisible();
  await page.getByText(/Compare interventions/).click();
  await expect(page.getByText("Submit for human review")).toBeEnabled();
  await page.getByLabel("Review capacity").fill("0");
  await expect(page.getByText(/No eligible recommendation/)).toHaveCount(2);
});
