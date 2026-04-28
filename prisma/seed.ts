import { createHash } from "node:crypto";

import { db } from "../src/lib/db";
import {
  PILOT_MEASUREMENT_DEFINITIONS,
  PILOT_ONBOARDING_CODE_ISSUED_AT,
  PILOT_PART_KEY,
  PILOT_PART_NAME,
  PILOT_SUBMISSION_RULE,
  PILOT_SUPPLIER_ID,
  PILOT_SUPPLIER_NAME,
} from "../src/lib/pilot-config";

const PILOT_ONBOARDING_CODE = "246810";

function hashOnboardingCode(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

async function main() {
  const onboardingCodeHash = hashOnboardingCode(PILOT_ONBOARDING_CODE);
  const onboardingCodeIssuedAt = new Date(PILOT_ONBOARDING_CODE_ISSUED_AT);

  await db.$transaction(async (tx) => {
    await tx.supplier.upsert({
      where: { id: PILOT_SUPPLIER_ID },
      update: {
        name: PILOT_SUPPLIER_NAME,
        partKey: PILOT_PART_KEY,
        partName: PILOT_PART_NAME,
        onboardingCodeHash,
        onboardingCodeIssuedAt,
        onboardingCodeUsedAt: null,
      },
      create: {
        id: PILOT_SUPPLIER_ID,
        name: PILOT_SUPPLIER_NAME,
        partKey: PILOT_PART_KEY,
        partName: PILOT_PART_NAME,
        onboardingCodeHash,
        onboardingCodeIssuedAt,
        onboardingCodeUsedAt: null,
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
      where: { supplierId: PILOT_SUPPLIER_ID },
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
