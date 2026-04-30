import { ShareButton } from "@/features/internal/share-button";

export type InternalLotTableRow = {
  supplierId: string;
  supplierName: string;
  partKey: string;
  partName: string;
  currentStatus: "pending" | "missing" | "on-time" | "late";
  latestLotNumber: string | null;
  latestVersion: number | null;
  latestSubmittedAtLabel: string;
  currentLotCount: number;
  followUpMessage: string | null;
};

function getStatusBadgeClasses(status: InternalLotTableRow["currentStatus"]) {
  switch (status) {
    case "on-time":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "late":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "missing":
      return "border-rose-200 bg-rose-50 text-rose-800";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

function formatStatusLabel(status: InternalLotTableRow["currentStatus"]) {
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

export function LotTable({ rows }: { rows: InternalLotTableRow[] }) {
  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/90 shadow-[0_22px_70px_-42px_rgba(15,23,42,0.4)]">
      <div className="border-b border-zinc-200/80 px-6 py-5 sm:px-7">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Current LOT entries
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-600">
          Review the latest current LOT entry for each supplier and send a KakaoTalk
          follow-up when today&apos;s submission is late or missing.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-zinc-200 text-left">
          <thead className="bg-zinc-50/90">
            <tr className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              <th className="px-6 py-4 sm:px-7">Supplier</th>
              <th className="px-6 py-4">Part</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Latest LOT</th>
              <th className="px-6 py-4">Submitted</th>
              <th className="px-6 py-4">Current LOTs</th>
              <th className="px-6 py-4">Follow-up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.map((row) => (
              <tr key={row.supplierId} className="align-top">
                <td className="px-6 py-5 sm:px-7">
                  <p className="text-sm font-semibold text-zinc-950">{row.supplierName}</p>
                  <p className="mt-1 text-xs text-zinc-500">{row.supplierId}</p>
                </td>
                <td className="px-6 py-5">
                  <p className="text-sm font-medium text-zinc-950">{row.partName}</p>
                  <p className="mt-1 text-xs text-zinc-500">{row.partKey}</p>
                </td>
                <td className="px-6 py-5">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${getStatusBadgeClasses(row.currentStatus)}`}
                  >
                    {formatStatusLabel(row.currentStatus)}
                  </span>
                </td>
                <td className="px-6 py-5 text-sm text-zinc-700">
                  {row.latestLotNumber ? (
                    <>
                      <p className="font-medium text-zinc-950">{row.latestLotNumber}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Version {row.latestVersion ?? 1}
                      </p>
                    </>
                  ) : (
                    <span className="text-zinc-400">No LOT submitted yet</span>
                  )}
                </td>
                <td className="px-6 py-5 text-sm text-zinc-700">
                  {row.latestSubmittedAtLabel}
                </td>
                <td className="px-6 py-5 text-sm font-medium text-zinc-950">
                  {row.currentLotCount}
                </td>
                <td className="px-6 py-5">
                  {row.followUpMessage ? (
                    <ShareButton
                      message={row.followUpMessage}
                      supplierName={row.supplierName}
                    />
                  ) : (
                    <p className="text-sm leading-6 text-zinc-500">
                      No follow-up needed.
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
