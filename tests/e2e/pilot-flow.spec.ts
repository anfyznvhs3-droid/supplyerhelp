import { expect, test } from "@playwright/test";

import { hashAccessCode } from "../../src/lib/auth";
import {
  PILOT_MEASUREMENT_DEFINITIONS,
  PILOT_ONBOARDING_CODE_ISSUED_AT,
  PILOT_PART_KEY,
  PILOT_PART_NAME,
  PILOT_SUBMISSION_RULE,
  PILOT_SUPPLIER_ID,
  PILOT_SUPPLIER_NAME,
} from "../../src/lib/pilot-config";
import { createLotSubmission } from "../../src/lib/submissions";
import { db } from "../../src/lib/db";

const SUPPLIER_ONBOARDING_CODE = "246810";
const INTERNAL_ACCESS_CODE = "replace-with-an-internal-login-code";
const LOT_NUMBER = "LOT-240428-01";

function buildPilotMeasurements() {
  return PILOT_MEASUREMENT_DEFINITIONS.map((measurementDefinition, index) => ({
    key: measurementDefinition.key,
    label: measurementDefinition.label,
    unit: measurementDefinition.unit,
    sortOrder: measurementDefinition.sortOrder,
    value: Number((12.34 + index).toFixed(2)),
  }));
}

async function resetPilotSupplier() {
  const onboardingCodeHash = hashAccessCode(SUPPLIER_ONBOARDING_CODE);

  await db.supplier.upsert({
    where: {
      id: PILOT_SUPPLIER_ID,
    },
    update: {
      name: PILOT_SUPPLIER_NAME,
      partKey: PILOT_PART_KEY,
      partName: PILOT_PART_NAME,
      onboardingCodeHash,
      onboardingCodeIssuedAt: new Date(PILOT_ONBOARDING_CODE_ISSUED_AT),
      onboardingCodeUsedAt: null,
    },
    create: {
      id: PILOT_SUPPLIER_ID,
      name: PILOT_SUPPLIER_NAME,
      partKey: PILOT_PART_KEY,
      partName: PILOT_PART_NAME,
      onboardingCodeHash,
      onboardingCodeIssuedAt: new Date(PILOT_ONBOARDING_CODE_ISSUED_AT),
      onboardingCodeUsedAt: null,
    },
  });

  for (const measurement of PILOT_MEASUREMENT_DEFINITIONS) {
    await db.measurementDefinition.upsert({
      where: {
        id: measurement.id,
      },
      update: {
        supplierId: PILOT_SUPPLIER_ID,
        key: measurement.key,
        label: measurement.label,
        unit: measurement.unit,
        sortOrder: measurement.sortOrder,
        required: measurement.required,
      },
      create: {
        id: measurement.id,
        supplierId: PILOT_SUPPLIER_ID,
        key: measurement.key,
        label: measurement.label,
        unit: measurement.unit,
        sortOrder: measurement.sortOrder,
        required: measurement.required,
      },
    });
  }

  await db.submissionRule.upsert({
    where: {
      supplierId: PILOT_SUPPLIER_ID,
    },
    update: {
      timezone: PILOT_SUBMISSION_RULE.timezone,
      cutoffHour: PILOT_SUBMISSION_RULE.cutoffHour,
      cutoffMinute: PILOT_SUBMISSION_RULE.cutoffMinute,
      description: PILOT_SUBMISSION_RULE.description,
    },
    create: {
      id: PILOT_SUBMISSION_RULE.id,
      supplierId: PILOT_SUPPLIER_ID,
      timezone: PILOT_SUBMISSION_RULE.timezone,
      cutoffHour: PILOT_SUBMISSION_RULE.cutoffHour,
      cutoffMinute: PILOT_SUBMISSION_RULE.cutoffMinute,
      description: PILOT_SUBMISSION_RULE.description,
    },
  });
}

test.beforeEach(async () => {
  await resetPilotSupplier();

  await db.lotSubmission.deleteMany({
    where: {
      supplierId: PILOT_SUPPLIER_ID,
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

test("supplier submission fields stay locked while the LOT save is pending", async ({
  page,
}) => {
  await page.route("**/supplier", async (route) => {
    if (route.request().method() === "POST") {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    await route.continue();
  });

  await page.goto("/login");
  await page.getByLabel("Supplier ID").fill(PILOT_SUPPLIER_ID);
  await page.getByLabel("Onboarding code").fill(SUPPLIER_ONBOARDING_CODE);
  await page.getByRole("button", { name: "Activate supplier session" }).click();

  await expect(page).toHaveURL(/\/supplier$/);

  await page.getByLabel("LOT number").fill(LOT_NUMBER);
  await page.getByLabel("Length (mm)").fill("12.34");
  await page.getByLabel("Width (mm)").fill("5.67");
  await page.getByLabel("Height (mm)").fill("8.9");
  await page.getByRole("button", { name: "Submit LOT" }).click();

  await expect(
    page.getByRole("button", { name: "Submitting..." }),
  ).toBeDisabled();
  await expect(page.getByLabel("LOT number")).toBeDisabled();
  await expect(page.getByLabel("Length (mm)")).toBeDisabled();
  await expect(page.getByLabel("Width (mm)")).toBeDisabled();
  await expect(page.getByLabel("Height (mm)")).toBeDisabled();
  await expect(
    page.getByText(`Saved LOT ${LOT_NUMBER} as version 1.`),
  ).toBeVisible();
});

test("missing supplier sessions are cleared before redirecting back to login", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Supplier ID").fill(PILOT_SUPPLIER_ID);
  await page.getByLabel("Onboarding code").fill(SUPPLIER_ONBOARDING_CODE);
  await page.getByRole("button", { name: "Activate supplier session" }).click();

  await expect(page).toHaveURL(/\/supplier$/);

  await db.supplier.delete({
    where: {
      id: PILOT_SUPPLIER_ID,
    },
  });

  await page.goto("/supplier");

  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: "Supplier LOT Measurement Portal" }),
  ).toBeVisible();

  await page.goto("/login");

  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("button", { name: "Activate supplier session" }),
  ).toBeVisible();
});

test("internal users can open the quality dashboard and review the current LOT entries", async ({
  page,
}) => {
  await createLotSubmission({
    supplierId: PILOT_SUPPLIER_ID,
    lotNumber: LOT_NUMBER,
    measurements: buildPilotMeasurements(),
    submittedAt: new Date("2026-04-28T06:00:00.000Z"),
  });

  await page.goto("/internal");
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel("Internal access code").fill(INTERNAL_ACCESS_CODE);
  await page.getByRole("button", { name: "Open internal workspace" }).click();

  await expect(page).toHaveURL(/\/internal$/);
  await expect(
    page.getByRole("heading", { name: "Quality dashboard" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Current LOT entries" }),
  ).toBeVisible();
  const lotTable = page.getByRole("table");

  await expect(lotTable.getByText(PILOT_SUPPLIER_NAME)).toBeVisible();
  await expect(lotTable.getByText(PILOT_PART_NAME)).toBeVisible();
  await expect(lotTable.getByText(LOT_NUMBER)).toBeVisible();
});
