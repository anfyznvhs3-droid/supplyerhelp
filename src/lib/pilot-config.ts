export const PILOT_SUPPLIER_ID = "supplier-acme";
export const PILOT_SUPPLIER_NAME = "ACME Components";
export const PILOT_PART_KEY = "acme-widget-001";
export const PILOT_PART_NAME = "ACME Widget 001";
export const PILOT_TIMEZONE = "Asia/Seoul";
export const PILOT_ONBOARDING_CODE_ISSUED_AT = "2026-01-02T00:00:00.000Z";

export type PilotMeasurementKey = "length" | "width" | "height";

export type PilotMeasurementDefinition = {
  id: string;
  key: PilotMeasurementKey;
  label: string;
  unit: string;
  sortOrder: number;
  required: true;
};

export const PILOT_MEASUREMENT_DEFINITIONS: PilotMeasurementDefinition[] = [
  {
    id: "measurement-length",
    key: "length",
    label: "Length",
    unit: "mm",
    sortOrder: 1,
    required: true,
  },
  {
    id: "measurement-width",
    key: "width",
    label: "Width",
    unit: "mm",
    sortOrder: 2,
    required: true,
  },
  {
    id: "measurement-height",
    key: "height",
    label: "Height",
    unit: "mm",
    sortOrder: 3,
    required: true,
  },
];

export type PilotSubmissionRule = {
  id: string;
  timezone: typeof PILOT_TIMEZONE;
  cutoffHour: 17;
  cutoffMinute: 0;
  description: "At least one LOT submission by 17:00 Asia/Seoul each business day.";
};

export const PILOT_SUBMISSION_RULE: PilotSubmissionRule = {
  id: "submission-rule-lot-business-day-1700",
  timezone: PILOT_TIMEZONE,
  cutoffHour: 17,
  cutoffMinute: 0,
  description: "At least one LOT submission by 17:00 Asia/Seoul each business day.",
};
