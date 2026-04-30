import { createHash, timingSafeEqual } from "node:crypto";

import { db } from "@/lib/db";

export type SupplierAuthRecord = {
  supplierId: string;
  partKey: string;
  onboardingCodeHash: string;
  onboardingCodeUsedAt: Date | null;
};

export type SupplierRecordAuthResult =
  | {
      ok: true;
      supplierId: string;
      partKey: string;
    }
  | {
      ok: false;
      error: "already-used" | "invalid-code" | "supplier-not-found";
    };

export type SupplierLoginResult =
  | {
      ok: true;
      supplierId: string;
      partKey: string;
    }
  | {
      ok: false;
      error:
        | "already-used"
        | "invalid-code"
        | "missing-onboarding-code"
        | "missing-supplier-id"
        | "supplier-not-found";
    };

export type InternalLoginResult =
  | { ok: true }
  | {
      ok: false;
      error: "invalid-access-code" | "missing-access-code" | "not-configured";
    };

function normalizeSecret(value: string) {
  return value.trim();
}

export function hashAccessCode(code: string) {
  return createHash("sha256").update(normalizeSecret(code)).digest("hex");
}

export function verifyAccessCode(code: string, hash: string) {
  const normalizedCode = normalizeSecret(code);
  if (!normalizedCode || !hash) {
    return false;
  }

  const actualHash = Buffer.from(hashAccessCode(normalizedCode), "hex");
  const expectedHash = Buffer.from(hash, "hex");

  if (actualHash.length !== expectedHash.length) {
    return false;
  }

  return timingSafeEqual(actualHash, expectedHash);
}

export function verifyInternalAccessCode(
  code: string,
  configuredCode = process.env.INTERNAL_ACCESS_CODE,
) {
  if (!configuredCode?.trim()) {
    return false;
  }

  return verifyAccessCode(code, hashAccessCode(configuredCode));
}

export function authenticateSupplierRecord(
  supplier: SupplierAuthRecord | null,
  onboardingCode: string,
): SupplierRecordAuthResult {
  if (!supplier) {
    return {
      ok: false,
      error: "supplier-not-found",
    };
  }

  if (supplier.onboardingCodeUsedAt) {
    return {
      ok: false,
      error: "already-used",
    };
  }

  if (!verifyAccessCode(onboardingCode, supplier.onboardingCodeHash)) {
    return {
      ok: false,
      error: "invalid-code",
    };
  }

  return {
    ok: true,
    supplierId: supplier.supplierId,
    partKey: supplier.partKey,
  };
}

export async function authenticateSupplierLogin({
  supplierId,
  onboardingCode,
}: {
  supplierId: string;
  onboardingCode: string;
}): Promise<SupplierLoginResult> {
  const normalizedSupplierId = supplierId.trim();
  const normalizedOnboardingCode = onboardingCode.trim();

  if (!normalizedSupplierId) {
    return {
      ok: false,
      error: "missing-supplier-id",
    };
  }

  if (!normalizedOnboardingCode) {
    return {
      ok: false,
      error: "missing-onboarding-code",
    };
  }

  return db.$transaction(async (tx) => {
    const supplier = await tx.supplier.findUnique({
      where: { id: normalizedSupplierId },
      select: {
        id: true,
        partKey: true,
        onboardingCodeHash: true,
        onboardingCodeUsedAt: true,
      },
    });

    const authentication = authenticateSupplierRecord(
      supplier
        ? {
            supplierId: supplier.id,
            partKey: supplier.partKey,
            onboardingCodeHash: supplier.onboardingCodeHash,
            onboardingCodeUsedAt: supplier.onboardingCodeUsedAt,
          }
        : null,
      normalizedOnboardingCode,
    );

    if (!authentication.ok) {
      return authentication;
    }

    const updateResult = await tx.supplier.updateMany({
      where: {
        id: authentication.supplierId,
        onboardingCodeUsedAt: null,
      },
      data: {
        onboardingCodeUsedAt: new Date(),
      },
    });

    if (updateResult.count !== 1) {
      return {
        ok: false,
        error: "already-used",
      };
    }

    return authentication;
  });
}

export function authenticateInternalLogin(accessCode: string): InternalLoginResult {
  const normalizedAccessCode = accessCode.trim();
  if (!normalizedAccessCode) {
    return {
      ok: false,
      error: "missing-access-code",
    };
  }

  if (!process.env.INTERNAL_ACCESS_CODE?.trim()) {
    return {
      ok: false,
      error: "not-configured",
    };
  }

  if (!verifyInternalAccessCode(normalizedAccessCode)) {
    return {
      ok: false,
      error: "invalid-access-code",
    };
  }

  return { ok: true };
}
