import { createHash } from "node:crypto";

import { db } from "../src/lib/db";
import {
  PILOT_MEASUREMENT_DEFINITIONS,
  PILOT_PART_FAMILY,
  PILOT_SUBMISSION_RULE,
  PILOT_SUPPLIER_ID,
  PILOT_SUPPLIER_NAME,
  PILOT_TIMEZONE,
} from "../src/lib/pilot-config";

const PILOT_ONBOARDING_CODE = "246810";

function hashOnboardingCode(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

async function main() {
  const onboardingCodeHash = hashOnboardingCode(PILOT_ONBOARDING_CODE);

  await db.$transaction(async (tx) => {
    await tx.supplier.upsert({
      where: { id: PILOT_SUPPLIER_ID },
      update: {
        name: PILOT_SUPPLIER_NAME,
        onboardingCodeHash,
        partFamily: PILOT_PART_FAMILY,
        timezone: PILOT_TIMEZONE,
      },
      create: {
        id: PILOT_SUPPLIER_ID,
        name: PILOT_SUPPLIER_NAME,
        onboardingCodeHash,
        partFamily: PILOT_PART_FAMILY,
        timezone: PILOT_TIMEZONE,
      },
    });

    for (const measurement of PILOT_MEASUREMENT_DEFINITIONS) {
      await tx.measurementDefinition.upsert({
        where: { id: measurement.id },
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

    await tx.submissionRule.upsert({
      where: { id: PILOT_SUBMISSION_RULE.id },
      update: {
        supplierId: PILOT_SUPPLIER_ID,
        submissionType: PILOT_SUBMISSION_RULE.submissionType,
        cadence: PILOT_SUBMISSION_RULE.cadence,
        cutoffTimeLocal: PILOT_SUBMISSION_RULE.cutoffTimeLocal,
        timezone: PILOT_SUBMISSION_RULE.timezone,
        minimumSubmissions: PILOT_SUBMISSION_RULE.minimumSubmissions,
        isActive: PILOT_SUBMISSION_RULE.isActive,
      },
      create: {
        id: PILOT_SUBMISSION_RULE.id,
        supplierId: PILOT_SUPPLIER_ID,
        submissionType: PILOT_SUBMISSION_RULE.submissionType,
        cadence: PILOT_SUBMISSION_RULE.cadence,
        cutoffTimeLocal: PILOT_SUBMISSION_RULE.cutoffTimeLocal,
        timezone: PILOT_SUBMISSION_RULE.timezone,
        minimumSubmissions: PILOT_SUBMISSION_RULE.minimumSubmissions,
        isActive: PILOT_SUBMISSION_RULE.isActive,
      },
    });
  });

  console.log(
    `Seeded ${PILOT_SUPPLIER_ID} with ${PILOT_MEASUREMENT_DEFINITIONS.length} measurements and 1 submission rule.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
