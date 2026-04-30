import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { DashboardCards } from "@/features/internal/dashboard-cards";
import { LotTable, type InternalLotTableRow } from "@/features/internal/lot-table";
import { buildKakaoFollowUpMessage } from "@/lib/kakao-share";
import { db } from "@/lib/db";
import { getCurrentSubmissionStatus } from "@/lib/status";
import { readSession } from "@/lib/session";

function formatPortalUrl() {
  const baseUrl = process.env.APP_BASE_URL?.trim();

  if (!baseUrl) {
    return "/login";
  }

  return new URL("/login", baseUrl).toString();
}

function formatDateTime(at: Date | null) {
  if (!at) {
    return "Waiting for the first submission";
  }

  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
  }).format(at);
}

function buildFollowUpMessage(row: InternalLotTableRow) {
  if (row.currentStatus !== "missing" && row.currentStatus !== "late") {
    return null;
  }

  return buildKakaoFollowUpMessage({
    status: row.currentStatus,
    supplierName: row.supplierName,
    partName: row.partName,
    lotNumber: row.currentStatus === "late" ? row.latestLotNumber : null,
    portalUrl: formatPortalUrl(),
  });
}

export default async function InternalPage() {
  const session = await readSession();

  if (session.role !== "internal") {
    redirect("/login");
  }

  const suppliers = await db.supplier.findMany({
    orderBy: {
      name: "asc",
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
      lotSubmissions: {
        where: {
          isCurrent: true,
        },
        orderBy: {
          submittedAt: "desc",
        },
        select: {
          id: true,
          lotNumber: true,
          version: true,
          submittedAt: true,
        },
      },
    },
  });

  const rows: InternalLotTableRow[] = suppliers.map((supplier) => {
    const latestSubmission = supplier.lotSubmissions[0] ?? null;
    const currentStatus = getCurrentSubmissionStatus({
      latestSubmissionAt: latestSubmission?.submittedAt ?? null,
    });

    const row: InternalLotTableRow = {
      supplierId: supplier.id,
      supplierName: supplier.name,
      partKey: supplier.partKey,
      partName: supplier.partName,
      currentStatus,
      latestLotNumber: latestSubmission?.lotNumber ?? null,
      latestVersion: latestSubmission?.version ?? null,
      latestSubmittedAtLabel: formatDateTime(latestSubmission?.submittedAt ?? null),
      currentLotCount: supplier.lotSubmissions.length,
      followUpMessage: null,
    };

    return {
      ...row,
      followUpMessage: buildFollowUpMessage(row),
    };
  });

  const totals = rows.reduce(
    (summary, row) => {
      summary.currentLots += row.currentLotCount;

      switch (row.currentStatus) {
        case "on-time":
          summary.onTime += 1;
          break;
        case "late":
          summary.late += 1;
          break;
        case "missing":
          summary.missing += 1;
          break;
        default:
          summary.pending += 1;
          break;
      }

      return summary;
    },
    {
      currentLots: 0,
      onTime: 0,
      late: 0,
      missing: 0,
      pending: 0,
    },
  );

  const cards = [
    {
      label: "Suppliers tracked",
      value: String(rows.length),
      detail: "Pilot suppliers currently visible in the internal workspace.",
      tone: "slate" as const,
    },
    {
      label: "On time today",
      value: String(totals.onTime),
      detail: "Suppliers that already met today’s Seoul business-day rule.",
      tone: "emerald" as const,
    },
    {
      label: "Late follow-up",
      value: String(totals.late),
      detail: "Suppliers that submitted after the 17:00 cutoff and may need follow-up.",
      tone: "amber" as const,
    },
    {
      label: "Missing follow-up",
      value: String(totals.missing),
      detail: "Suppliers with no current-day submission after the cutoff.",
      tone: "rose" as const,
    },
  ];

  const supplierSummary =
    rows.length === 1 ? rows[0]?.supplierName ?? "No suppliers" : `${rows.length} suppliers`;
  const ruleSummary =
    suppliers[0]?.submissionRule?.description ??
    "At least one LOT submission by 17:00 Asia/Seoul each business day.";

  return (
    <AppShell
      eyebrow="Internal workspace"
      title="Quality dashboard"
      description="Track the current LOT submission posture for pilot suppliers, review the latest current entry, and launch a KakaoTalk follow-up message when a supplier is late or missing for today."
      meta={[
        {
          label: "Pilot",
          value: supplierSummary,
        },
        {
          label: "Current LOTs",
          value: `${totals.currentLots} current version entries on file`,
        },
        {
          label: "Needs follow-up",
          value: `${totals.late + totals.missing} supplier${totals.late + totals.missing === 1 ? "" : "s"} currently require outreach`,
        },
        {
          label: "Rule",
          value: ruleSummary,
        },
      ]}
    >
      <DashboardCards cards={cards} />
      <LotTable rows={rows} />
      {totals.pending > 0 ? (
        <p className="px-1 text-sm leading-6 text-zinc-500">
          Pending means the Seoul business-day cutoff has not passed yet for today.
        </p>
      ) : null}
    </AppShell>
  );
}
