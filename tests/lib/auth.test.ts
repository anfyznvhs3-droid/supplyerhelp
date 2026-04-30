import {
  authenticateSupplierRecord,
  hashAccessCode,
  verifyAccessCode,
  verifyInternalAccessCode,
} from "@/lib/auth";

describe("auth helpers", () => {
  afterEach(() => {
    delete process.env.INTERNAL_ACCESS_CODE;
  });

  it("hashes access codes with sha256", () => {
    expect(hashAccessCode("246810")).toBe(
      "7c2523c985881fb2c2b4cfbe917eb12c4c4b61e898ad4e7160cfca487ca3c4f3",
    );
  });

  it("verifies an access code against a stored hash", () => {
    const hash = hashAccessCode("246810");

    expect(verifyAccessCode("246810", hash)).toBe(true);
    expect(verifyAccessCode(" 246810 ", hash)).toBe(true);
    expect(verifyAccessCode("135790", hash)).toBe(false);
    expect(verifyAccessCode("", hash)).toBe(false);
  });

  it("validates the configured internal access code", () => {
    process.env.INTERNAL_ACCESS_CODE = "pilot-internal-123";

    expect(verifyInternalAccessCode("pilot-internal-123")).toBe(true);
    expect(verifyInternalAccessCode(" pilot-internal-123 ")).toBe(true);
    expect(verifyInternalAccessCode("pilot-internal-999")).toBe(false);
  });

  it("rejects internal access when no code is configured", () => {
    expect(verifyInternalAccessCode("pilot-internal-123")).toBe(false);
  });

  it("accepts an unused supplier onboarding code", () => {
    const result = authenticateSupplierRecord(
      {
        supplierId: "supplier-acme",
        partKey: "acme-widget-001",
        onboardingCodeHash: hashAccessCode("246810"),
        onboardingCodeUsedAt: null,
      },
      "246810",
    );

    expect(result).toEqual({
      ok: true,
      supplierId: "supplier-acme",
      partKey: "acme-widget-001",
    });
  });

  it("rejects a supplier onboarding code after first use", () => {
    const result = authenticateSupplierRecord(
      {
        supplierId: "supplier-acme",
        partKey: "acme-widget-001",
        onboardingCodeHash: hashAccessCode("246810"),
        onboardingCodeUsedAt: new Date("2026-04-28T10:00:00.000Z"),
      },
      "246810",
    );

    expect(result).toEqual({
      ok: false,
      error: "already-used",
    });
  });

  it("rejects an invalid supplier onboarding code", () => {
    const result = authenticateSupplierRecord(
      {
        supplierId: "supplier-acme",
        partKey: "acme-widget-001",
        onboardingCodeHash: hashAccessCode("246810"),
        onboardingCodeUsedAt: null,
      },
      "000000",
    );

    expect(result).toEqual({
      ok: false,
      error: "invalid-code",
    });
  });
});
