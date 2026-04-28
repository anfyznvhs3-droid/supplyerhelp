import { expect, test } from "@playwright/test";

import { PILOT_PART_NAME, PILOT_SUPPLIER_ID } from "../../src/lib/pilot-config";
import { db } from "../../src/lib/db";

const SUPPLIER_ONBOARDING_CODE = "246810";
const LOT_NUMBER = "LOT-240428-01";

test.beforeEach(async () => {
  await db.lotSubmission.deleteMany({
    where: {
      supplierId: PILOT_SUPPLIER_ID,
    },
  });

  await db.supplier.update({
    where: {
      id: PILOT_SUPPLIER_ID,
    },
    data: {
      onboardingCodeUsedAt: null,
    },
  });
});

test.afterAll(async () => {
  await db.$disconnect();
});

test("supplier can log in, submit a LOT, and review the current trend", async ({
  page,
}) => {
  await page.goto("/supplier");

  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel("Supplier ID").fill(PILOT_SUPPLIER_ID);
  await page.getByLabel("Onboarding code").fill(SUPPLIER_ONBOARDING_CODE);
  await page.getByRole("button", { name: "Activate supplier session" }).click();

  await expect(page).toHaveURL(/\/supplier$/);
  await expect(
    page.getByRole("heading", { name: "Supplier LOT intake" }),
  ).toBeVisible();
  await expect(page.getByText(PILOT_SUPPLIER_ID)).toBeVisible();
  await expect(page.getByText(PILOT_PART_NAME)).toBeVisible();

  await page.getByLabel("LOT number").fill(LOT_NUMBER);
  await page.getByLabel("Length (mm)").fill("12.34");
  await page.getByLabel("Width (mm)").fill("5.67");
  await page.getByLabel("Height (mm)").fill("8.9");
  await page.getByRole("button", { name: "Submit LOT" }).click();

  await expect(
    page.getByText(`Saved LOT ${LOT_NUMBER} as version 1.`),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Current trend" }),
  ).toBeVisible();
  await expect(page.locator("ol").getByText(LOT_NUMBER)).toBeVisible();
});
