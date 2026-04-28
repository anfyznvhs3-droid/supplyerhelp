import {
  createLotSubmission,
  parseStrictMeasurementValue,
  type SubmissionRecord,
} from "@/lib/submissions";

type SubmissionDatabase = NonNullable<
  Parameters<typeof createLotSubmission>[1]["database"]
>;
type SubmissionTransaction = Parameters<SubmissionDatabase["$transaction"]>[0] extends (
  tx: infer T,
) => Promise<unknown>
  ? T
  : never;
type CreateLotSubmissionArgs = Parameters<
  SubmissionTransaction["lotSubmission"]["create"]
>[0];
type CreatedMeasurement =
  CreateLotSubmissionArgs["data"]["measurements"]["create"][number];

function createSubmissionDatabaseStub({
  latestVersion,
}: {
  latestVersion?: number;
} = {}) {
  const findFirst = vi.fn(async () =>
    typeof latestVersion === "number" ? { version: latestVersion } : null,
  );
  const updateMany = vi.fn(async () => ({ count: latestVersion ? 1 : 0 }));
  const create = vi.fn(
    async ({ data }: CreateLotSubmissionArgs): Promise<SubmissionRecord> => ({
    id: `submission-v${data.version}`,
    supplierId: data.supplierId,
    lotNumber: data.lotNumber,
    version: data.version,
    isCurrent: data.isCurrent,
    submittedAt: data.submittedAt,
    supersededAt: null,
    measurements: data.measurements.create.map((measurement: CreatedMeasurement) => ({
      ...measurement,
    })),
    }),
  );

  const tx = {
    lotSubmission: {
      findFirst,
      updateMany,
      create,
    },
  };

  const database: SubmissionDatabase = {
    $transaction: async (callback) => callback(tx as never),
  };

  return {
    database,
    spies: {
      findFirst,
      updateMany,
      create,
    },
  };
}

describe("parseStrictMeasurementValue", () => {
  it("rejects malformed numeric strings instead of truncating them", () => {
    expect(parseStrictMeasurementValue("12abc")).toBeNull();
    expect(parseStrictMeasurementValue("12mm")).toBeNull();
    expect(parseStrictMeasurementValue("12.34")).toBe(12.34);
    expect(parseStrictMeasurementValue(" 12.34 ")).toBe(12.34);
  });
});

describe("createLotSubmission", () => {
  it("requires a LOT number", async () => {
    const { database, spies } = createSubmissionDatabaseStub();

    const result = await createLotSubmission(
      {
        supplierId: "supplier-acme",
        lotNumber: "   ",
        measurements: [],
      },
      { database },
    );

    expect(result).toEqual({
      ok: false,
      error: "missing-lot-number",
    });
    expect(spies.findFirst).not.toHaveBeenCalled();
    expect(spies.create).not.toHaveBeenCalled();
  });

  it("creates version 1 with copied measurement snapshots for a new LOT", async () => {
    const submittedAt = new Date("2026-04-28T07:30:00.000Z");
    const measurements = [
      {
        key: "length",
        label: "Length",
        unit: "mm",
        value: 12.34,
        sortOrder: 1,
      },
      {
        key: "width",
        label: "Width",
        unit: "mm",
        value: 5.67,
        sortOrder: 2,
      },
    ];
    const { database, spies } = createSubmissionDatabaseStub();

    const result = await createLotSubmission(
      {
        supplierId: "supplier-acme",
        lotNumber: " LOT-1001 ",
        measurements,
        submittedAt,
      },
      { database },
    );

    measurements[0].label = "Mutated label";
    measurements[0].value = 99.99;

    expect(result).toMatchObject({
      ok: true,
      status: "on-time",
      submission: {
        lotNumber: "LOT-1001",
        version: 1,
        isCurrent: true,
        submittedAt,
        measurements: [
          {
            key: "length",
            label: "Length",
            unit: "mm",
            value: 12.34,
            sortOrder: 1,
          },
          {
            key: "width",
            label: "Width",
            unit: "mm",
            value: 5.67,
            sortOrder: 2,
          },
        ],
      },
    });
    expect(spies.updateMany).not.toHaveBeenCalled();
    expect(spies.create).toHaveBeenCalledWith({
      data: {
        supplierId: "supplier-acme",
        lotNumber: "LOT-1001",
        version: 1,
        isCurrent: true,
        submittedAt,
        measurements: {
          create: [
            {
              key: "length",
              label: "Length",
              unit: "mm",
              value: 12.34,
              sortOrder: 1,
            },
            {
              key: "width",
              label: "Width",
              unit: "mm",
              value: 5.67,
              sortOrder: 2,
            },
          ],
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
  });

  it("supersedes the current LOT submission and increments the version on resubmission", async () => {
    const submittedAt = new Date("2026-04-28T08:30:00.000Z");
    const { database, spies } = createSubmissionDatabaseStub({
      latestVersion: 1,
    });

    const result = await createLotSubmission(
      {
        supplierId: "supplier-acme",
        lotNumber: "LOT-1001",
        measurements: [
          {
            key: "height",
            label: "Height",
            unit: "mm",
            value: 8.9,
            sortOrder: 3,
          },
        ],
        submittedAt,
      },
      { database },
    );

    expect(spies.findFirst).toHaveBeenCalledWith({
      where: {
        supplierId: "supplier-acme",
        lotNumber: "LOT-1001",
      },
      orderBy: {
        version: "desc",
      },
      select: {
        version: true,
      },
    });
    expect(spies.updateMany).toHaveBeenCalledWith({
      where: {
        supplierId: "supplier-acme",
        lotNumber: "LOT-1001",
        isCurrent: true,
      },
      data: {
        isCurrent: false,
        supersededAt: submittedAt,
      },
    });
    expect(result).toMatchObject({
      ok: true,
      status: "late",
      submission: {
        lotNumber: "LOT-1001",
        version: 2,
        isCurrent: true,
        submittedAt,
      },
    });
  });
});
