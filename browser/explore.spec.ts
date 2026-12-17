import { test, expect } from "@playwright/test";
test("transfer to profile to network", async ({ page }) => {
  await page.goto("/transactions");
  await page.getByPlaceholder("Search transfers").fill("TX12201");
  await page.getByRole("button", { name: "TX12201" }).click();
  await page.getByText("AC1002", { exact: true }).first().click();
  await page.getByText("Investigate network").click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.getByText("One hop").click();
  await page.getByTitle("Step").click();
  await expect(page.locator(".strip b")).toContainText("11:42:01");
});
