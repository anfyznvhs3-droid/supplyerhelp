"use server";

import {
  createLotSubmission,
  parseStrictMeasurementValue,
  type SubmissionMeasurementInput,
} from "@/lib/submissions";
import { PILOT_MEASUREMENT_DEFINITIONS } from "@/lib/pilot-config";
import { readSession } from "@/lib/session";

export type SubmitLotActionState = {
  error: string | null;
  submittedLotNumber: string | null;
  version: number | null;
  status: "on-time" | "late" | null;
};

function getFormValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parseMeasurements(
  formData: FormData,
):
  | {
      ok: true;
      measurements: SubmissionMeasurementInput[];
    }
  | {
      ok: false;
      error: string;
    } {
  const measurements: SubmissionMeasurementInput[] = [];

  for (const definition of PILOT_MEASUREMENT_DEFINITIONS) {
    const rawValue = getFormValue(formData, definition.key);
    const value = parseStrictMeasurementValue(rawValue);

    if (value === null) {
      return {
        ok: false,
        error: `Enter a valid ${definition.label.toLowerCase()} value.`,
      };
    }

    measurements.push({
      key: definition.key,
      label: definition.label,
      unit: definition.unit,
      value,
      sortOrder: definition.sortOrder,
    });
  }

  return {
    ok: true,
    measurements,
  };
}

export async function submitLotAction(
  _state: SubmitLotActionState,
  formData: FormData,
): Promise<SubmitLotActionState> {
  const session = await readSession();

  if (session.role !== "supplier") {
    return {
      error: "Sign in as a supplier to submit a LOT.",
      submittedLotNumber: null,
      version: null,
      status: null,
    };
  }

  const measurements = parseMeasurements(formData);
  if (!measurements.ok) {
    return {
      error: measurements.error,
      submittedLotNumber: null,
      version: null,
      status: null,
    };
  }

  const result = await createLotSubmission({
    supplierId: session.supplierId,
    lotNumber: getFormValue(formData, "lotNumber"),
    measurements: measurements.measurements,
  });

  if (!result.ok) {
    return {
      error: "Enter the LOT number.",
      submittedLotNumber: null,
      version: null,
      status: null,
    };
  }

  return {
    error: null,
    submittedLotNumber: result.submission.lotNumber,
    version: result.submission.version,
    status: result.status,
  };
}
