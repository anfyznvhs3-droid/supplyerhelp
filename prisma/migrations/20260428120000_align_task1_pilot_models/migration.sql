PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_Supplier" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "partKey" TEXT NOT NULL,
    "partName" TEXT NOT NULL,
    "onboardingCodeHash" TEXT NOT NULL,
    "onboardingCodeIssuedAt" DATETIME NOT NULL,
    "onboardingCodeUsedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

INSERT INTO "new_Supplier" (
    "id",
    "name",
    "partKey",
    "partName",
    "onboardingCodeHash",
    "onboardingCodeIssuedAt",
    "onboardingCodeUsedAt",
    "createdAt",
    "updatedAt"
)
SELECT
    "id",
    "name",
    "partFamily",
    "partFamily",
    "onboardingCodeHash",
    '2026-01-02T00:00:00.000Z',
    NULL,
    "createdAt",
    "updatedAt"
FROM "Supplier";

DROP TABLE "Supplier";
ALTER TABLE "new_Supplier" RENAME TO "Supplier";

CREATE TABLE "new_SubmissionRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "cutoffHour" INTEGER NOT NULL,
    "cutoffMinute" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SubmissionRule_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "new_SubmissionRule" (
    "id",
    "supplierId",
    "timezone",
    "cutoffHour",
    "cutoffMinute",
    "description",
    "createdAt",
    "updatedAt"
)
SELECT
    "id",
    "supplierId",
    "timezone",
    CAST(SUBSTR("cutoffTimeLocal", 1, 2) AS INTEGER),
    CAST(SUBSTR("cutoffTimeLocal", 4, 2) AS INTEGER),
    'At least one LOT submission by 17:00 Asia/Seoul each business day.',
    "createdAt",
    "updatedAt"
FROM "SubmissionRule";

DROP TABLE "SubmissionRule";
ALTER TABLE "new_SubmissionRule" RENAME TO "SubmissionRule";

CREATE UNIQUE INDEX "SubmissionRule_supplierId_key" ON "SubmissionRule"("supplierId");

CREATE TABLE "new_LotSubmission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "lotNumber" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "isCurrent" BOOLEAN NOT NULL DEFAULT true,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "supersededAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LotSubmission_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "new_LotSubmission" (
    "id",
    "supplierId",
    "lotNumber",
    "version",
    "isCurrent",
    "submittedAt",
    "supersededAt",
    "createdAt",
    "updatedAt"
)
SELECT
    "id",
    "supplierId",
    "lotCode",
    1,
    true,
    "submittedAt",
    NULL,
    "createdAt",
    "updatedAt"
FROM "LotSubmission";

DROP TABLE "LotSubmission";
ALTER TABLE "new_LotSubmission" RENAME TO "LotSubmission";

CREATE UNIQUE INDEX "LotSubmission_supplierId_lotNumber_version_key" ON "LotSubmission"("supplierId", "lotNumber", "version");
CREATE INDEX "LotSubmission_supplierId_lotNumber_submittedAt_idx" ON "LotSubmission"("supplierId", "lotNumber", "submittedAt");
CREATE INDEX "LotSubmission_supplierId_isCurrent_submittedAt_idx" ON "LotSubmission"("supplierId", "isCurrent", "submittedAt");

CREATE TABLE "new_LotMeasurement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lotSubmissionId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "value" REAL NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LotMeasurement_lotSubmissionId_fkey" FOREIGN KEY ("lotSubmissionId") REFERENCES "LotSubmission" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "new_LotMeasurement" (
    "id",
    "lotSubmissionId",
    "key",
    "label",
    "unit",
    "value",
    "sortOrder",
    "createdAt",
    "updatedAt"
)
SELECT
    "LotMeasurement"."id",
    "LotMeasurement"."lotSubmissionId",
    "MeasurementDefinition"."key",
    "MeasurementDefinition"."label",
    "MeasurementDefinition"."unit",
    "LotMeasurement"."value",
    "MeasurementDefinition"."sortOrder",
    "LotMeasurement"."createdAt",
    "LotMeasurement"."updatedAt"
FROM "LotMeasurement"
INNER JOIN "MeasurementDefinition"
    ON "MeasurementDefinition"."id" = "LotMeasurement"."measurementDefinitionId";

DROP TABLE "LotMeasurement";
ALTER TABLE "new_LotMeasurement" RENAME TO "LotMeasurement";

CREATE UNIQUE INDEX "LotMeasurement_lotSubmissionId_key_key" ON "LotMeasurement"("lotSubmissionId", "key");
CREATE INDEX "LotMeasurement_lotSubmissionId_sortOrder_idx" ON "LotMeasurement"("lotSubmissionId", "sortOrder");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
