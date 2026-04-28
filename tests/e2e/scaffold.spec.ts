import { expect, test } from "@playwright/test";

test("root redirects guests to login", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: "Supplier LOT Measurement Portal" }),
  ).toBeVisible();
  await expect(page.getByText("Pilot Login")).toBeVisible();
  await expect(page.getByRole("button", { name: "Activate supplier session" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open internal workspace" })).toBeVisible();
});
