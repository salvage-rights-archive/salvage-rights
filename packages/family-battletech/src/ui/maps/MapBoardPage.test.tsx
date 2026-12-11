import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MapBoardPage from "./MapBoardPage";

describe("the Classic map board page", () => {
  it("draws the first map, one hex for each cell, and waits for a pick", () => {
    const { container } = render(<MapBoardPage />);
    expect(screen.getByRole("heading", { name: "Classic map board" })).toBeTruthy();
    expect(container.querySelectorAll("[data-hex]")).toHaveLength(12 * 9);
    expect(within(container).getAllByRole("status")[0]?.textContent).toBe("No hex picked yet.");
  });

  it("names the ground of the hex that is picked", () => {
    const { container } = render(<MapBoardPage />);
    const hexes = container.querySelectorAll("[data-hex]");
    expect(hexes).toHaveLength(12 * 9);
    fireEvent.click(hexes[0] as Element);
    expect(within(container).getAllByRole("status")[0]?.textContent).toMatch(/^Column 1, row 1: /);
  });

  it("says the map is sound, so a broken sample map cannot ship quietly", () => {
    const { container } = render(<MapBoardPage />);
    expect(within(container).getAllByRole("status")[1]?.textContent).toContain("The map is sound");
  });
});
