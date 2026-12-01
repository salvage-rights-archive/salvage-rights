import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import BoardingPage from "./BoardingPage";

afterEach(cleanup);

const renderPage = () =>
  render(
    <MemoryRouter>
      <BoardingPage />
    </MemoryRouter>,
  );

describe("the boarding page", () => {
  it("draws the corridor, the compartments and the counters", async () => {
    renderPage();

    expect(await screen.findByRole("heading", { name: "Boarding: the corridor" })).toBeTruthy();
    expect(screen.getByRole("img", { name: /Corridor: blue 4 troopers/ })).toBeTruthy();
    expect(screen.getAllByText("Airlock").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Bridge").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Fire a burst" })).toBeTruthy();
  });

  it("vents the compartment when a charge goes off, and says so in words", async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByRole("heading", { name: "Boarding: the corridor" });
    await user.click(screen.getByRole("button", { name: "Breach this compartment" }));

    await waitFor(() => {
      expect(screen.getByText(/opens to vacuum/)).toBeTruthy();
    });
    expect(await screen.findByText(/venting/)).toBeTruthy();
  });
});
