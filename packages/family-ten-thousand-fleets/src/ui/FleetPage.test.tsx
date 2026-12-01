import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import FleetPage from "./FleetPage";

afterEach(cleanup);

const renderPage = () =>
  render(
    <MemoryRouter>
      <FleetPage />
    </MemoryRouter>,
  );

describe("the fleet page", () => {
  it("draws every hull's sections, breaches and armour", async () => {
    renderPage();

    expect(await screen.findByRole("heading", { name: "Fleet action: the Home Fleet" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Galba sections" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Torean ark sections" })).toBeTruthy();
    expect(screen.getByLabelText("fore 14 armour, 0 of 3 breaches")).toBeTruthy();
    expect(screen.getAllByText(/point defence/).length).toBeGreaterThan(0);
  });

  it("runs the thrust tank down and says how much is left", async () => {
    renderPage();

    await screen.findByRole("heading", { name: "Fleet action: the Home Fleet" });
    screen.getByRole("button", { name: "Burn four thrust points on Galba" }).click();

    expect(await screen.findByText(/156 points left/)).toBeTruthy();
  });

  it("logs a lock attempt and refuses to fire without one", async () => {
    renderPage();

    await screen.findByRole("heading", { name: "Fleet action: the Home Fleet" });
    screen.getByRole("button", { name: "Fire the naval laser at Torean ark from Verina" }).click();

    expect(await screen.findByText("Verina has no lock to shoot on.")).toBeTruthy();
  });
});
