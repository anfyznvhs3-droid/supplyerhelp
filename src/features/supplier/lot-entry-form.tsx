"use client";

import type { ReactNode } from "react";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import {
  submitLotAction,
  type SubmitLotActionState,
} from "@/app/supplier/actions";
import {
  TrendChart,
  type TrendChartSubmission,
} from "@/features/supplier/trend-chart";

type MeasurementDefinition = {
  id: string;
  key: string;
  label: string;
  unit: string;
  required: boolean;
};

type SubmittedMeasurementSnapshot = {
  key: string;
  value: number;
};

type PendingSubmissionSnapshot = {
  lotNumber: string;
  measurements: SubmittedMeasurementSnapshot[];
};

const EMPTY_ACTION_STATE: SubmitLotActionState = {
  error: null,
  submittedLotNumber: null,
  version: null,
  status: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
      disabled={pending}
    >
      {pending ? "Submitting..." : "Submit LOT"}
    </button>
  );
}

function getStatusLabel(status: SubmitLotActionState["status"]) {
  if (status === "on-time") {
    return "On time";
  }

  if (status === "late") {
    return "Late";
  }

  return null;
}

function PendingFieldset({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <fieldset disabled={pending} className="grid gap-4 border-0 p-0">
      {children}
    </fieldset>
  );
}

export function LotEntryForm({
  measurements,
  initialSubmissions,
}: {
  measurements: MeasurementDefinition[];
  initialSubmissions: TrendChartSubmission[];
}) {
  const [actionState, formAction] = useActionState(
    submitLotAction,
    EMPTY_ACTION_STATE,
  );
  const [lotNumber, setLotNumber] = useState("");
  const [measurementValues, setMeasurementValues] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(measurements.map((measurement) => [measurement.key, ""])),
  );
  const [submissions, setSubmissions] =
    useState<TrendChartSubmission[]>(initialSubmissions);
  const appliedSubmissionKeyRef = useRef<string | null>(null);
  const pendingSubmissionSnapshotRef = useRef<PendingSubmissionSnapshot | null>(
    null,
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);

    pendingSubmissionSnapshotRef.current = {
      lotNumber:
        typeof formData.get("lotNumber") === "string"
          ? formData.get("lotNumber")!.toString().trim()
          : "",
      measurements: measurements.map((measurement) => ({
        key: measurement.key,
        value: Number(
          typeof formData.get(measurement.key) === "string"
            ? formData.get(measurement.key)!.toString().trim()
            : "",
        ),
      })),
    };
  }

  useEffect(() => {
    if (!actionState.submittedLotNumber || !actionState.version || !actionState.status) {
      return;
    }

    const appliedKey = `${actionState.submittedLotNumber}:${actionState.version}`;
    if (appliedSubmissionKeyRef.current === appliedKey) {
      return;
    }

    appliedSubmissionKeyRef.current = appliedKey;

    const submittedSnapshot = pendingSubmissionSnapshotRef.current;

    const nextSubmission: TrendChartSubmission = {
      id: appliedKey,
      lotNumber: actionState.submittedLotNumber,
      version: actionState.version,
      submittedAt: new Date().toISOString(),
      status: actionState.status,
      measurements: measurements.map((measurement) => ({
        key: measurement.key,
        label: measurement.label,
        unit: measurement.unit,
        value:
          submittedSnapshot?.measurements.find(
            (submittedMeasurement) => submittedMeasurement.key === measurement.key,
          )?.value ?? Number.NaN,
      })),
    };

    setSubmissions((currentSubmissions) =>
      currentSubmissions
        .filter(
          (submission) => submission.lotNumber !== nextSubmission.lotNumber,
        )
        .concat(nextSubmission)
        .sort(
          (left, right) =>
            new Date(left.submittedAt).getTime() -
            new Date(right.submittedAt).getTime(),
        ),
    );
    pendingSubmissionSnapshotRef.current = null;
    setLotNumber("");
  }, [actionState, measurements]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <section className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm sm:p-7">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
          LOT submission
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          Submit a current LOT
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Enter the LOT number and the fixed pilot measurements exactly as issued for
          this part.
        </p>

        <form action={formAction} onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <PendingFieldset>
            <label className="grid gap-2 text-sm font-medium text-zinc-900">
              LOT number
              <input
                name="lotNumber"
                type="text"
                value={lotNumber}
                onChange={(event) => setLotNumber(event.target.value)}
                className="min-h-11 rounded-2xl border border-zinc-300 bg-white px-4 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-100"
                placeholder="LOT-240428-01"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-3">
              {measurements.map((measurement) => (
                <label
                  key={measurement.id}
                  className="grid gap-2 text-sm font-medium text-zinc-900"
                >
                  {measurement.label} ({measurement.unit})
                  <input
                    name={measurement.key}
                    type="text"
                    inputMode="decimal"
                    required={measurement.required}
                    value={measurementValues[measurement.key] ?? ""}
                    onChange={(event) =>
                      setMeasurementValues((currentValues) => ({
                        ...currentValues,
                        [measurement.key]: event.target.value,
                      }))
                    }
                    className="min-h-11 rounded-2xl border border-zinc-300 bg-white px-4 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-100"
                    placeholder={`Enter ${measurement.label.toLowerCase()}`}
                  />
                </label>
              ))}
            </div>

            {actionState.error ? (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {actionState.error}
              </p>
            ) : null}

            {!actionState.error && actionState.submittedLotNumber && actionState.version ? (
              <div className="rounded-[1.35rem] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
                <p className="font-semibold">
                  {`Saved LOT ${actionState.submittedLotNumber} as version ${actionState.version}.`}
                </p>
                {getStatusLabel(actionState.status) ? (
                  <p className="mt-1 text-emerald-800">
                    Submission status: {getStatusLabel(actionState.status)}.
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                Fixed measurement set
              </p>
              <SubmitButton />
            </div>
          </PendingFieldset>
        </form>
      </section>

      <TrendChart submissions={submissions} />
    </div>
  );
}
