import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Board } from "./Board";
import { hexAt } from "./format";
import { haldenCrossing, ridgeLine } from "./sample-maps";
import type { BoardUnit } from "./units";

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

  it("draws a unit in its side's colour, numbered, with an arrow for its facing", () => {
    const map = haldenCrossing();
    const place = map.deploy[1].hexes[0]!;
    const unit: BoardUnit = { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 1, column: place.column, row: place.row, facing: 2, role: "mech", weight: "heavy", move: 4, spent: 0 };
    const { container } = render(<Board map={map} units={[unit]} onPick={vi.fn()} />);
    const token = container.querySelector(`[data-unit="${String(place.column)},${String(place.row)}"]`);
    expect(token?.getAttribute("data-facing")).toBe("South-east");
    expect(token?.querySelector("text")?.textContent).toBe("1");
    // The hex it stands on says so, so the ground and the unit are read together.
    const hex = screen.getByRole("button", { name: new RegExp(`holds Marauder MAD-3R facing South-east`) });
    expect(hex.getAttribute("data-hex")).toBe(`${String(place.column)},${String(place.row)}`);
  });

  it("draws each kind of unit with its own token, and a 'Mech at its weight class", () => {
    const map = haldenCrossing();
    const places = map.deploy[0].hexes;
    const make = (at: number, patch: Partial<BoardUnit>): BoardUnit => ({
      id: `u${String(at)}`,
      name: `Unit ${String(at)}`,
      tons: 50,
      side: 0,
      column: places[at]!.column,
      row: places[at]!.row,
      facing: 0,
      role: "mech",
      move: 4,
      spent: 0,
      ...patch,
    });
    const units = [
      make(0, { role: "mech", weight: "light", body: "quad" }),
      make(1, { role: "mech", weight: "assault" }),
      make(2, { role: "vehicle", weight: "medium" }),
      make(3, { role: "vtol", weight: "light" }),
      make(4, { role: "infantry" }),
      make(5, { role: "artillery", weight: "heavy" }),
    ];
    const { container } = render(<Board map={map} units={units} />);
    const token = (at: number): Element | null => container.querySelector(`[data-unit="${String(places[at]!.column)},${String(places[at]!.row)}"]`);
    // A 'Mech is a hexagon, and its body is marked; an assault 'Mech carries a second outline.
    expect(token(0)?.getAttribute("data-role")).toBe("mech");
    expect(token(0)?.getAttribute("data-body")).toBe("quad");
    expect(token(0)?.querySelectorAll("polygon")).toHaveLength(2);
    expect(token(1)?.querySelectorAll("polygon")).toHaveLength(3);
    expect(token(1)?.getAttribute("data-weight")).toBe("assault");
    // A vehicle and an artillery piece are hulls, and the artillery has a barrel.
    expect(token(2)?.querySelector("rect")).not.toBeNull();
    expect(token(2)?.querySelector("path")).toBeNull();
    expect(token(5)?.querySelector("path")).not.toBeNull();
    // A VTOL is a rotor disc, and infantry is a small square.
    expect(token(3)?.querySelectorAll("path")).toHaveLength(2);
    expect(token(4)?.getAttribute("data-role")).toBe("infantry");
    expect(token(4)?.querySelector("rect")).not.toBeNull();
  });

  it("lets a click fall through a token to the hex under it", () => {
    const map = haldenCrossing();
    const place = map.deploy[0].hexes[0]!;
    const unit: BoardUnit = { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: place.column, row: place.row, facing: 0, role: "mech", move: 4, spent: 0 };
    const { container } = render(<Board map={map} units={[unit]} onPick={vi.fn()} />);
    const token = container.querySelector(`[data-unit="${String(place.column)},${String(place.row)}"]`);
    expect(token?.getAttribute("style")).toContain("pointer-events: none");
  });

  it("draws no token for a unit that stands off the map", () => {
    const unit: BoardUnit = { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: 99, row: 99, facing: 0, role: "mech", move: 4, spent: 0 };
    const { container } = render(<Board map={haldenCrossing()} units={[unit]} />);
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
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
