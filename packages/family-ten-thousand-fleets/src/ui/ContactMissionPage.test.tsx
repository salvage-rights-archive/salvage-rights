import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import ContactMissionPage from "./ContactMissionPage";

afterEach(cleanup);

const at = () =>
  render(
    <MemoryRouter initialEntries={["/ten-thousand-fleets/tacticalis/contact"]}>
      <ContactMissionPage />
    </MemoryRouter>,
  );

describe("the contact yard", () => {
  it("opens with two fireteams, the clock and the marker", () => {
    at();
    expect(screen.getByRole("heading", { name: "Contact: the yard" })).toBeTruthy();
    // Both stands start full, so the line appears once per side.
    expect(screen.getAllByText("4 troopers").length).toBe(2);
    expect(screen.getByText("240 s")).toBeTruthy();
    expect(screen.getByText("contested")).toBeTruthy();
  });

  it("gives every control an accessible name, and none of them is a bare glyph", () => {
    const { container } = at();
    const buttons = [...container.querySelectorAll("button")];
    expect(buttons.length).toBeGreaterThanOrEqual(6);
    for (const button of buttons) {
      const label = button.getAttribute("aria-label") ?? button.textContent ?? "";
      expect(label.trim(), button.outerHTML.slice(0, 80)).not.toBe("");
    }
  });

  it("does not depend on colour alone: both stands are labelled in text", () => {
    const { container } = at();
    const labels = [...container.querySelectorAll("svg text")].map((node) => node.textContent ?? "");
    expect(labels.some((text) => text.includes("Blue"))).toBe(true);
    expect(labels.some((text) => text.includes("Red"))).toBe(true);
    expect(labels.some((text) => text.includes("marker"))).toBe(true);
  });

  it("takes input from the buttons without throwing", () => {
    at();
    fireEvent.pointerDown(screen.getByRole("button", { name: "Move east" }));
    fireEvent.pointerUp(screen.getByRole("button", { name: "Move east" }));
    fireEvent.pointerDown(screen.getByRole("button", { name: "Fire a burst" }));
    fireEvent.pointerUp(screen.getByRole("button", { name: "Fire a burst" }));
    expect(screen.getByRole("button", { name: "New contact" })).toBeTruthy();
  });
});
