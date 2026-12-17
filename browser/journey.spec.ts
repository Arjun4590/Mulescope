import { test, expect } from "@playwright/test";
for (const [width, choice] of [
  [1366, "Approve"],
  [1920, "Reject"],
] as const)
  test("flagship " + choice, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (
        !r.url().startsWith("http://localhost:5184") &&
        !r.url().startsWith("data:")
      )
        errors.push(r.url());
    });
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 1080 });
    await page.goto("/");
    await page.getByText("Monitor transfers →").click();
    await page.getByPlaceholder("Search transfers").fill("TX12201");
    await page.getByRole("button", { name: "TX12201" }).click();
    await page.getByTitle("Command Center").click();
    await page.getByText("Explore network →").click();
    await page
      .locator("section a")
      .filter({ hasText: "AC1002" })
      .first()
      .click();
    await page.getByText("Trace incident →").first().click();
    await expect(page.getByText(/Observed \+/)).toBeVisible();
    await page.getByText(/Allocate investigation/).click();
    await page.getByLabel("Review minutes").fill("45");
    await expect(page.getByText("Optimized portfolio")).toBeVisible();
    await page.getByText(/Compare interventions/).click();
    await page.getByText("Submit for human review").click();
    await page.getByRole("button", { name: choice, exact: true }).click();
    await expect(
      page.getByText(new RegExp(" · " + choice + " · ")),
    ).toBeVisible();
    await expect(page.getByText("v1-r1-p1-0-162-2")).toBeVisible();
    page.on("dialog", (d) => d.accept());
    await page.getByTitle("Reset demo data").click();
    await expect(
      page.getByText("No analyst actions recorded yet."),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });
