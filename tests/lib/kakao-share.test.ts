import { buildKakaoFollowUpMessage } from "@/lib/kakao-share";

describe("kakao share helper", () => {
  it("builds a missing follow-up message with the supplier, part, lot, and portal URL", () => {
    expect(
      buildKakaoFollowUpMessage({
        status: "missing",
        supplierName: "ACME Precision",
        partName: "Widget Housing",
        lotNumber: "LOT-240428-01",
        portalUrl: "https://portal.example.com/supplier",
      }),
    ).toBe(
      [
        "[Supplier LOT Follow-up]",
        "Status: Missing",
        "Supplier: ACME Precision",
        "Part: Widget Housing",
        "LOT: LOT-240428-01",
        "Portal: https://portal.example.com/supplier",
      ].join("\n"),
    );
  });

  it("omits the LOT line when preparing a late follow-up without a lot number", () => {
    expect(
      buildKakaoFollowUpMessage({
        status: "late",
        supplierName: "ACME Precision",
        partName: "Widget Housing",
        portalUrl: "https://portal.example.com/supplier",
      }),
    ).toBe(
      [
        "[Supplier LOT Follow-up]",
        "Status: Late",
        "Supplier: ACME Precision",
        "Part: Widget Housing",
        "Portal: https://portal.example.com/supplier",
      ].join("\n"),
    );
  });
});
