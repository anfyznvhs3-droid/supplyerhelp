"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  loginInternalAction,
  loginSupplierAction,
  type LoginActionState,
} from "@/app/login/actions";

const EMPTY_LOGIN_STATE: LoginActionState = {
  error: null,
};

function SubmitButton({
  idleLabel,
  pendingLabel,
}: {
  idleLabel: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
      disabled={pending}
    >
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}

function ErrorMessage({ error }: { error: string | null }) {
  if (!error) {
    return null;
  }

  return (
    <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {error}
    </p>
  );
}

export function LoginForm() {
  const [supplierState, supplierAction] = useActionState(
    loginSupplierAction,
    EMPTY_LOGIN_STATE,
  );
  const [internalState, internalAction] = useActionState(
    loginInternalAction,
    EMPTY_LOGIN_STATE,
  );

  return (
    <div className="grid gap-5">
      <form
        action={supplierAction}
        className="rounded-[1.75rem] border border-zinc-200 bg-zinc-50 p-6"
      >
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
          Supplier
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          First device onboarding
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Use the supplier ID and one-time onboarding code issued by the internal
          quality team.
        </p>
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-zinc-900">
            Supplier ID
            <input
              name="supplierId"
              type="text"
              autoComplete="username"
              className="min-h-11 rounded-2xl border border-zinc-300 bg-white px-4 text-sm text-zinc-950 outline-none ring-0 transition placeholder:text-zinc-400 focus:border-zinc-950"
              placeholder="supplier-acme"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-zinc-900">
            Onboarding code
            <input
              name="onboardingCode"
              type="password"
              autoComplete="current-password"
              className="min-h-11 rounded-2xl border border-zinc-300 bg-white px-4 text-sm text-zinc-950 outline-none ring-0 transition placeholder:text-zinc-400 focus:border-zinc-950"
              placeholder="Enter issued code"
            />
          </label>
          <ErrorMessage error={supplierState.error} />
          <SubmitButton
            idleLabel="Activate supplier session"
            pendingLabel="Activating..."
          />
        </div>
      </form>

      <form
        action={internalAction}
        className="rounded-[1.75rem] border border-zinc-200 bg-white p-6"
      >
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
          Internal
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
          Quality dashboard access
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Enter the environment access code to open the internal workspace.
        </p>
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-zinc-900">
            Internal access code
            <input
              name="internalAccessCode"
              type="password"
              autoComplete="current-password"
              className="min-h-11 rounded-2xl border border-zinc-300 bg-zinc-50 px-4 text-sm text-zinc-950 outline-none ring-0 transition placeholder:text-zinc-400 focus:border-zinc-950"
              placeholder="Enter access code"
            />
          </label>
          <ErrorMessage error={internalState.error} />
          <SubmitButton
            idleLabel="Open internal workspace"
            pendingLabel="Opening..."
          />
        </div>
      </form>
    </div>
  );
}
