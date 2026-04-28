import { expect, test } from "@playwright/test";

test("scaffold landing page renders", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Supplier LOT Measurement Portal" })).toBeVisible();
  await expect(page.getByText("Pilot Scaffold")).toBeVisible();
});
