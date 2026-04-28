import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

describe("Home", () => {
  it("renders the pilot scaffold heading", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Supplier LOT Measurement Portal" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Pilot Scaffold")).toBeInTheDocument();
  });
});
