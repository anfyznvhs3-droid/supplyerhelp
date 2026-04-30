import Home from "@/app/page";
import { readSession } from "@/lib/session";
import { redirect } from "next/navigation";

vi.mock("@/lib/session", () => ({
  readSession: vi.fn(),
  getRedirectPathForSession: vi.fn((session) => {
    switch (session.role) {
      case "supplier":
        return "/supplier";
      case "internal":
        return "/internal";
      default:
        return "/login";
    }
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

describe("Home", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects guests to the login page", async () => {
    vi.mocked(readSession).mockResolvedValue({ role: "guest" });

    await Home();

    expect(redirect).toHaveBeenCalledWith("/login");
  });

  it("redirects suppliers to the supplier workspace", async () => {
    vi.mocked(readSession).mockResolvedValue({
      role: "supplier",
      supplierId: "supplier-acme",
      partKey: "acme-widget-001",
    });

    await Home();

    expect(redirect).toHaveBeenCalledWith("/supplier");
  });

  it("redirects internal users to the internal workspace", async () => {
    vi.mocked(readSession).mockResolvedValue({ role: "internal" });

    await Home();

    expect(redirect).toHaveBeenCalledWith("/internal");
  });
});
