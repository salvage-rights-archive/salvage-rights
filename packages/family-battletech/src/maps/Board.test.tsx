import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Board } from "./Board";
import { hexAt } from "./format";
import { haldenCrossing, ridgeLine } from "./sample-maps";

afterEach(cleanup);

describe("the board", () => {
  it("draws one hex for every hex of the map", () => {
    const map = haldenCrossing();
    const { container } = render(<Board map={map} />);
    expect(container.querySelectorAll("[data-hex]")).toHaveLength(map.columns * map.rows);
    expect(screen.getByRole("img", { name: /Map of Crossing at Halden: 12 columns by 9 rows/ })).toBeTruthy();
  });

  it("writes the elevation on raised ground, and on nothing else", () => {
    const map = ridgeLine();
    const raised = map.hexes.filter((hex) => hex.elevation > 0).length;
    const { container } = render(<Board map={map} />);
    expect(raised).toBeGreaterThan(0);
    expect(container.querySelectorAll("text")).toHaveLength(raised);
    // The ridge is two levels high, so a ridge hex says 2.
    const ridge = container.querySelector('[data-hex="2,6"]');
    expect(ridge?.querySelector("text")?.textContent).toBe("2");
    expect(hexAt(map, 2, 6)?.elevation).toBe(2);
  });

  it("is a picture, not a control, when nothing can be picked", () => {
    render(<Board map={haldenCrossing()} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByRole("img")).toBeTruthy();
  });

  it("calls onPick with the hex that was clicked, and with the hex chosen by keyboard", () => {
    const onPick = vi.fn();
    render(<Board map={haldenCrossing()} highlight={[{ column: 6, row: 5 }]} onPick={onPick} />);
    const bridge = screen.getByRole("button", { name: /Column 6, row 5: Bridge/ });
    fireEvent.click(bridge);
    expect(onPick).toHaveBeenCalledWith({ column: 6, row: 5, hex: { terrain: "bridge", elevation: 0 } });
    const ford = screen.getByRole("button", { name: /Column 7, row 8: Shallow water/ });
    fireEvent.keyDown(ford, { key: "Enter" });
    expect(onPick).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(ford, { key: "Tab" });
    expect(onPick).toHaveBeenCalledTimes(2);
  });
});
