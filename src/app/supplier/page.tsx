import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { LotEntryForm } from "@/features/supplier/lot-entry-form";
import { db } from "@/lib/db";
import { getCurrentSubmissionStatus, getSubmissionTimingStatus } from "@/lib/status";
import { readSession } from "@/lib/session";

function formatStatusLabel(status: ReturnType<typeof getCurrentSubmissionStatus>) {
  switch (status) {
    case "on-time":
      return "On time";
    case "late":
      return "Late";
    case "missing":
      return "Missing";
    default:
      return "Pending";
  }
}

export default async function SupplierPage() {
  const session = await readSession();

  if (session.role !== "supplier") {
    redirect("/login");
  }

  const supplier = await db.supplier.findUnique({
    where: {
      id: session.supplierId,
    },
    select: {
      id: true,
      name: true,
      partKey: true,
      partName: true,
      submissionRule: {
        select: {
          description: true,
        },
      },
      measurementDefinitions: {
        orderBy: {
          sortOrder: "asc",
        },
        select: {
          id: true,
          key: true,
          label: true,
          unit: true,
          required: true,
        },
      },
      lotSubmissions: {
        where: {
          isCurrent: true,
        },
        orderBy: {
          submittedAt: "asc",
        },
        select: {
          id: true,
          lotNumber: true,
          version: true,
          submittedAt: true,
          measurements: {
            orderBy: {
              sortOrder: "asc",
            },
            select: {
              key: true,
              label: true,
              unit: true,
              value: true,
            },
          },
        },
      },
    },
  });

  if (!supplier || supplier.partKey !== session.partKey) {
    redirect("/supplier/invalid-session");
  }

  const latestSubmissionAt =
    supplier.lotSubmissions[supplier.lotSubmissions.length - 1]?.submittedAt ?? null;
  const currentStatus = getCurrentSubmissionStatus({ latestSubmissionAt });
  const initialSubmissions = supplier.lotSubmissions.map((submission) => ({
    id: submission.id,
    lotNumber: submission.lotNumber,
    version: submission.version,
    submittedAt: submission.submittedAt.toISOString(),
    status: getSubmissionTimingStatus(submission.submittedAt),
    measurements: submission.measurements,
  }));

  return (
    <AppShell
      eyebrow="Supplier portal"
      title="Supplier LOT intake"
      description="Submit the current LOT measurements for the active pilot part. This view keeps the supplier session context visible and shows the current-version trend for each LOT already on file."
      meta={[
        {
          label: "Supplier",
          value: `${supplier.name} (${supplier.id})`,
        },
        {
          label: "Part",
          value: `${supplier.partName} (${supplier.partKey})`,
        },
        {
          label: "Today",
          value: `${formatStatusLabel(currentStatus)} against the daily submission rule`,
        },
        {
          label: "Rule",
          value:
            supplier.submissionRule?.description ??
            "Pilot rule is not configured for this supplier.",
        },
      ]}
    >
      <LotEntryForm
        measurements={supplier.measurementDefinitions}
        initialSubmissions={initialSubmissions}
      />
    </AppShell>
  );
}
