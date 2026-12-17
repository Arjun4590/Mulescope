import { test, expect } from "@playwright/test";
test("case assignment, note and restart", async ({ page }) => {
  await page.goto("/cases/IR401-A");
  await page.getByRole("button", { name: "Assign", exact: true }).click();
  await expect(page.getByText(/Assign · Leena/)).toBeVisible();
  await page
    .getByPlaceholder("Investigation note")
    .fill("Investigate transfer");
  await page.getByText("Add note").click();
  await expect(page.getByText(/Note · Investigate/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Note · Investigate/)).toBeVisible();
});
