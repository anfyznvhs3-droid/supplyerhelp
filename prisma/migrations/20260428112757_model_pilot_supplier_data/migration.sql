-- CreateTable
CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "onboardingCodeHash" TEXT NOT NULL,
    "partFamily" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "MeasurementDefinition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MeasurementDefinition_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SubmissionRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "submissionType" TEXT NOT NULL,
    "cadence" TEXT NOT NULL,
    "cutoffTimeLocal" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "minimumSubmissions" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SubmissionRule_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LotSubmission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT NOT NULL,
    "lotCode" TEXT NOT NULL,
    "partFamily" TEXT NOT NULL,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LotSubmission_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LotMeasurement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lotSubmissionId" TEXT NOT NULL,
    "measurementDefinitionId" TEXT NOT NULL,
    "value" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LotMeasurement_lotSubmissionId_fkey" FOREIGN KEY ("lotSubmissionId") REFERENCES "LotSubmission" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "LotMeasurement_measurementDefinitionId_fkey" FOREIGN KEY ("measurementDefinitionId") REFERENCES "MeasurementDefinition" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "MeasurementDefinition_supplierId_sortOrder_idx" ON "MeasurementDefinition"("supplierId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "MeasurementDefinition_supplierId_key_key" ON "MeasurementDefinition"("supplierId", "key");

-- CreateIndex
CREATE INDEX "SubmissionRule_supplierId_isActive_idx" ON "SubmissionRule"("supplierId", "isActive");

-- CreateIndex
CREATE INDEX "LotSubmission_supplierId_submittedAt_idx" ON "LotSubmission"("supplierId", "submittedAt");

-- CreateIndex
CREATE INDEX "LotSubmission_supplierId_partFamily_submittedAt_idx" ON "LotSubmission"("supplierId", "partFamily", "submittedAt");

-- CreateIndex
CREATE INDEX "LotMeasurement_measurementDefinitionId_idx" ON "LotMeasurement"("measurementDefinitionId");

-- CreateIndex
CREATE UNIQUE INDEX "LotMeasurement_lotSubmissionId_measurementDefinitionId_key" ON "LotMeasurement"("lotSubmissionId", "measurementDefinitionId");
