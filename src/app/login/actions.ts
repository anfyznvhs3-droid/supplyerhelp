"use server";

import { redirect } from "next/navigation";

import {
  authenticateInternalLogin,
  authenticateSupplierLogin,
  type InternalLoginResult,
  type SupplierLoginResult,
} from "@/lib/auth";
import { createInternalSession, createSupplierSession } from "@/lib/session";

export type LoginActionState = {
  error: string | null;
};

function getFormValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getSupplierErrorMessage(
  error: Exclude<SupplierLoginResult, { ok: true }>["error"],
) {
  switch (error) {
    case "missing-supplier-id":
      return "Enter the supplier ID.";
    case "missing-onboarding-code":
      return "Enter the onboarding code.";
    case "already-used":
      return "This onboarding code has already been used. Request a new code from internal quality.";
    case "supplier-not-found":
    case "invalid-code":
    default:
      return "Supplier ID or onboarding code is invalid.";
  }
}

function getInternalErrorMessage(
  error: Exclude<InternalLoginResult, { ok: true }>["error"],
) {
  switch (error) {
    case "missing-access-code":
      return "Enter the internal access code.";
    case "not-configured":
      return "Internal access is not configured in this environment.";
    case "invalid-access-code":
    default:
      return "Internal access code is invalid.";
  }
}

export async function loginSupplierAction(
  _state: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const result = await authenticateSupplierLogin({
    supplierId: getFormValue(formData, "supplierId"),
    onboardingCode: getFormValue(formData, "onboardingCode"),
  });

  if (!result.ok) {
    return {
      error: getSupplierErrorMessage(result.error),
    };
  }

  await createSupplierSession({
    supplierId: result.supplierId,
    partKey: result.partKey,
  });

  redirect("/supplier");
}

export async function loginInternalAction(
  _state: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const result = authenticateInternalLogin(
    getFormValue(formData, "internalAccessCode"),
  );

  if (!result.ok) {
    return {
      error: getInternalErrorMessage(result.error),
    };
  }

  await createInternalSession();

  redirect("/internal");
}
