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
test("account flow separates directions and preserves the wider community", async ({
  page,
}) => {
  await page.goto("/network");
  const headings = page.locator(".flow-headings");
  await expect(headings).toContainText("₹1,10,000");
  await expect(headings).toContainText("₹94,000");
  await page.getByText("View details", { exact: false }).click();
  const rows = page.locator(".connection-list tbody tr");
  await expect(rows).toHaveCount(7);
  await page.getByLabel("Min ₹").fill("20000");
  await expect(rows).toHaveCount(3);
  await expect(headings).toContainText("₹90,000");
  await page.getByLabel("Min ₹").fill("0");
  await page.getByRole("button", { name: "Full community" }).click();
  await expect(rows).toHaveCount(9);
  await expect(headings).toHaveCount(0);
  await page.getByRole("button", { name: "Account flow" }).click();
  await expect(rows).toHaveCount(7);
});
