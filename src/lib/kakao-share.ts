import type { SubmissionStatus } from "@/lib/status";

type FollowUpStatus = Extract<SubmissionStatus, "missing" | "late">;

export type KakaoFollowUpMessageInput = {
  status: FollowUpStatus;
  supplierName: string;
  partName: string;
  lotNumber?: string | null;
  portalUrl: string;
};

function formatStatusLabel(status: FollowUpStatus) {
  return status === "late" ? "Late" : "Missing";
}

export function buildKakaoFollowUpMessage({
  status,
  supplierName,
  partName,
  lotNumber,
  portalUrl,
}: KakaoFollowUpMessageInput) {
  const lines = [
    "[Supplier LOT Follow-up]",
    `Status: ${formatStatusLabel(status)}`,
    `Supplier: ${supplierName.trim()}`,
    `Part: ${partName.trim()}`,
  ];

  if (lotNumber?.trim()) {
    lines.push(`LOT: ${lotNumber.trim()}`);
  }

  lines.push(`Portal: ${portalUrl.trim()}`);

  return lines.join("\n");
}
