export const PILOT_SUPPLIER_ID = "supplier-acme";
export const PILOT_SUPPLIER_NAME = "ACME Components";
export const PILOT_PART_FAMILY = "acme-widget-family";
export const PILOT_TIMEZONE = "Asia/Seoul";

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
  submissionType: "LOT";
  cadence: "BUSINESS_DAY";
  cutoffTimeLocal: "17:00";
  timezone: typeof PILOT_TIMEZONE;
  minimumSubmissions: 1;
  isActive: true;
};

export const PILOT_SUBMISSION_RULE: PilotSubmissionRule = {
  id: "submission-rule-lot-business-day-1700",
  submissionType: "LOT",
  cadence: "BUSINESS_DAY",
  cutoffTimeLocal: "17:00",
  timezone: PILOT_TIMEZONE,
  minimumSubmissions: 1,
  isActive: true,
};
