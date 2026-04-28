"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type TrendChartMeasurement = {
  key: string;
  label: string;
  unit: string;
  value: number;
};

export type TrendChartSubmission = {
  id: string;
  lotNumber: string;
  version: number;
  submittedAt: string;
  status: "on-time" | "late";
  measurements: TrendChartMeasurement[];
};

const SERIES_COLORS = ["#0f766e", "#f97316", "#7c3aed", "#dc2626", "#2563eb"];

function formatSubmittedAt(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
  }).format(new Date(value));
}

function getStatusLabel(status: TrendChartSubmission["status"]) {
  return status === "on-time" ? "On time" : "Late";
}

export function TrendChart({
  submissions,
}: {
  submissions: TrendChartSubmission[];
}) {
  const measurementSeries = submissions[0]?.measurements ?? [];
  const chartData = submissions.map((submission) => {
    const measurementEntries = Object.fromEntries(
      submission.measurements.map((measurement) => [
        measurement.key,
        measurement.value,
      ]),
    );

    return {
      lotNumber: submission.lotNumber,
      version: submission.version,
      submittedAt: formatSubmittedAt(submission.submittedAt),
      ...measurementEntries,
    };
  });

  return (
    <section className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Current submissions
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            Current trend
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Every point reflects the current version for a LOT. Resubmitted LOTs
            replace older versions in this view.
          </p>
        </div>
        <p className="text-sm text-zinc-500">
          {submissions.length} current LOT{submissions.length === 1 ? "" : "s"}
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="mt-6 rounded-[1.5rem] border border-dashed border-zinc-300 bg-zinc-50 px-5 py-10 text-center text-sm leading-6 text-zinc-500">
          Trend data will appear after the first current LOT submission.
        </div>
      ) : (
        <>
          <div className="mt-6 h-80 rounded-[1.5rem] border border-zinc-200 bg-zinc-50/80 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 16, right: 20, bottom: 8, left: 4 }}
              >
                <CartesianGrid stroke="#e4e4e7" strokeDasharray="4 4" />
                <XAxis
                  dataKey="lotNumber"
                  stroke="#71717a"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717a"
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    borderColor: "#d4d4d8",
                  }}
                />
                <Legend />
                {measurementSeries.map((measurement, index) => (
                  <Line
                    key={measurement.key}
                    type="monotone"
                    dataKey={measurement.key}
                    name={`${measurement.label} (${measurement.unit})`}
                    stroke={SERIES_COLORS[index % SERIES_COLORS.length]}
                    strokeWidth={2.5}
                    dot={{ r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <ol className="mt-6 grid gap-3">
            {submissions
              .slice()
              .sort(
                (left, right) =>
                  new Date(right.submittedAt).getTime() -
                  new Date(left.submittedAt).getTime(),
              )
              .map((submission) => (
                <li
                  key={submission.id}
                  className="grid gap-3 rounded-[1.35rem] border border-zinc-200 bg-zinc-50 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <div>
                    <p className="text-base font-semibold text-zinc-950">
                      {submission.lotNumber}
                    </p>
                    <p className="mt-1 text-sm text-zinc-600">
                      Version {submission.version} submitted{" "}
                      {formatSubmittedAt(submission.submittedAt)}
                    </p>
                    <p className="mt-2 text-sm text-zinc-500">
                      {submission.measurements
                        .map(
                          (measurement) =>
                            `${measurement.label} ${measurement.value}${measurement.unit}`,
                        )
                        .join(" | ")}
                    </p>
                  </div>
                  <div className="flex items-start sm:justify-end">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
                        submission.status === "on-time"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {getStatusLabel(submission.status)}
                    </span>
                  </div>
                </li>
              ))}
          </ol>
        </>
      )}
    </section>
  );
}
