import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import ConvoyPage from "./ConvoyPage";

afterEach(cleanup);

const renderPage = () =>
  render(
    <MemoryRouter>
      <ConvoyPage />
    </MemoryRouter>,
  );

describe("the convoy page", () => {
  it("draws the road, the convoy and the raiders with their altitude bands", async () => {
    renderPage();

    expect(await screen.findByRole("heading", { name: "Convoy: the pass" })).toBeTruthy();
    expect(screen.getByRole("img", { name: /Road: lead at/ })).toBeTruthy();
    expect(screen.getAllByText(/band/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Saker VTOL/).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Fire the autocannon" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Throttle open" })).toBeTruthy();
  });

  it("runs the throttle and shows the speed in km/h", async () => {
    renderPage();

    await screen.findByRole("heading", { name: "Convoy: the pass" });
    const throttle = screen.getByRole("button", { name: "Throttle open" });
    throttle.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));

    expect(await screen.findByText(/26 km\/h/)).toBeTruthy();
    expect(screen.getByText("Raiders").parentElement?.textContent).toContain("of 2");
  });
});
