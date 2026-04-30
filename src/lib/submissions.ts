import { db } from "@/lib/db";
import { getSubmissionTimingStatus } from "@/lib/status";

const STRICT_MEASUREMENT_VALUE_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

export type SubmissionMeasurementInput = {
  key: string;
  label: string;
  unit: string;
  value: number;
  sortOrder: number;
};

export type SubmissionRecord = {
  id: string;
  supplierId: string;
  lotNumber: string;
  version: number;
  isCurrent: boolean;
  submittedAt: Date;
  supersededAt: Date | null;
  measurements: SubmissionMeasurementInput[];
};

export type CreateLotSubmissionInput = {
  supplierId: string;
  lotNumber: string;
  measurements: SubmissionMeasurementInput[];
  submittedAt?: Date;
};

export type CreateLotSubmissionResult =
  | {
      ok: true;
      status: ReturnType<typeof getSubmissionTimingStatus>;
      submission: SubmissionRecord;
    }
  | {
      ok: false;
      error: "missing-lot-number";
    };

type LotSubmissionVersion = {
  version: number;
};

type SubmissionTransactionClient = {
  lotSubmission: {
    findFirst(args: {
      where: {
        supplierId: string;
        lotNumber: string;
      };
      orderBy: {
        version: "desc";
      };
      select: {
        version: true;
      };
    }): Promise<LotSubmissionVersion | null>;
    updateMany(args: {
      where: {
        supplierId: string;
        lotNumber: string;
        isCurrent: true;
      };
      data: {
        isCurrent: false;
        supersededAt: Date;
      };
    }): Promise<unknown>;
    create(args: {
      data: {
        supplierId: string;
        lotNumber: string;
        version: number;
        isCurrent: true;
        submittedAt: Date;
        measurements: {
          create: SubmissionMeasurementInput[];
        };
      };
      include: {
        measurements: {
          orderBy: {
            sortOrder: "asc";
          };
        };
      };
    }): Promise<SubmissionRecord>;
  };
};

export type SubmissionDatabase = {
  $transaction<T>(
    callback: (tx: SubmissionTransactionClient) => Promise<T>,
  ): Promise<T>;
};

export function parseStrictMeasurementValue(input: string) {
  const normalizedInput = input.trim();
  if (!normalizedInput) {
    return null;
  }

  if (!STRICT_MEASUREMENT_VALUE_PATTERN.test(normalizedInput)) {
    return null;
  }

  const value = Number(normalizedInput);
  return Number.isFinite(value) ? value : null;
}

function copyMeasurementSnapshots(measurements: SubmissionMeasurementInput[]) {
  return measurements.map((measurement) => ({
    key: measurement.key,
    label: measurement.label,
    unit: measurement.unit,
    value: measurement.value,
    sortOrder: measurement.sortOrder,
  }));
}

export async function createLotSubmission(
  input: CreateLotSubmissionInput,
  options: {
    database?: SubmissionDatabase;
  } = {},
): Promise<CreateLotSubmissionResult> {
  const supplierId = input.supplierId.trim();
  const lotNumber = input.lotNumber.trim();

  if (!lotNumber) {
    return {
      ok: false,
      error: "missing-lot-number",
    };
  }

  const submittedAt = input.submittedAt ?? new Date();
  const measurementSnapshots = copyMeasurementSnapshots(input.measurements);
  const database = options.database ?? (db as unknown as SubmissionDatabase);

  return database.$transaction(async (tx) => {
    const latestSubmission = await tx.lotSubmission.findFirst({
      where: {
        supplierId,
        lotNumber,
      },
      orderBy: {
        version: "desc",
      },
      select: {
        version: true,
      },
    });

    const version = (latestSubmission?.version ?? 0) + 1;

    if (latestSubmission) {
      await tx.lotSubmission.updateMany({
        where: {
          supplierId,
          lotNumber,
          isCurrent: true,
        },
        data: {
          isCurrent: false,
          supersededAt: submittedAt,
        },
      });
    }

    const submission = await tx.lotSubmission.create({
      data: {
        supplierId,
        lotNumber,
        version,
        isCurrent: true,
        submittedAt,
        measurements: {
          create: measurementSnapshots,
        },
      },
      include: {
        measurements: {
          orderBy: {
            sortOrder: "asc",
          },
        },
      },
    });

    return {
      ok: true,
      status: getSubmissionTimingStatus(submittedAt),
      submission,
    };
  });
}
