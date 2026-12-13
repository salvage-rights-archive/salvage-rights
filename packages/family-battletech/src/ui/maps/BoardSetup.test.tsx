import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BoardUnit } from "../../maps/units";
import type { ClassicBoard } from "../../table/games/classic";
import BoardSetup from "./BoardSetup";

const marauder: BoardUnit = {
  id: "mech:m1",
  name: "Marauder MAD-3R",
  tons: 75,
  side: 0,
  column: 1,
  row: 1,
  facing: 0,
  role: "mech",
  weight: "heavy",
  move: 4,
  spent: 0,
  weapons: [{ name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 }],
};
const stinger: BoardUnit = { id: "mech:s1", name: "Stinger STG-3R", tons: 20, side: 1, column: 3, row: 3, facing: 0, role: "mech", weight: "light", move: 6, spent: 0 };

const board = (more: Partial<ClassicBoard> = {}): ClassicBoard => ({ map: "Crossing at Halden", units: [marauder, stinger], phase: "setup", accepted: [false, false], log: [], ...more });

const show = (held: ClassicBoard, seat: 0 | 1 = 0, problem: string | null = null) => {
  const onOrder = vi.fn();
  const view = render(<BoardSetup board={held} seat={seat} sideNames={["Red", "Blue"]} problem={problem} onOrder={onOrder} />);
  return { onOrder, view };
};

afterEach(cleanup);

describe("setting up a shared map board", () => {
  it("lists both forces with each unit's tons, weapons and armor", () => {
    show(board());
    const red = screen.getByRole("group", { name: "Red forces" });
    expect(within(red).getByText(/Marauder MAD-3R \(75 tons, heavy 'Mech\)/)).toBeTruthy();
    expect(within(red).getByText(/Weapons: Medium Laser \(3\/6\/9\)\./)).toBeTruthy();
    expect(within(red).getByText(/Armour \d+ of \d+\./)).toBeTruthy();
    const blue = screen.getByRole("group", { name: "Blue forces" });
    expect(within(blue).getByText(/Stinger STG-3R \(20 tons, light 'Mech\)/)).toBeTruthy();
    expect(within(blue).queryByText(/Marauder/)).toBeNull();
  });

  it("says a side has no unit yet", () => {
    show(board({ units: [marauder] }));
    expect(within(screen.getByRole("group", { name: "Blue forces" })).getByText("No unit yet.")).toBeTruthy();
  });

  it("accepts both forces for this seat, and says who has accepted", () => {
    const { onOrder } = show(board({ accepted: [false, true] }));
    expect(screen.getByText("Blue has accepted.")).toBeTruthy();
    expect(screen.getByText("Waiting for Red.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Accept both forces" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "accept", on: true });
  });

  it("lets a seat that has accepted withdraw", () => {
    const { onOrder } = show(board({ accepted: [false, true] }), 1);
    fireEvent.click(screen.getByRole("button", { name: "Withdraw acceptance" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "accept", on: false });
  });

  it("waits for both again once the forces change", () => {
    const { view, onOrder } = show(board({ accepted: [true, false] }));
    view.rerender(<BoardSetup board={board({ accepted: [false, false], log: ["Blue changed the forces; both players must accept again."] })} seat={0} sideNames={["Red", "Blue"]} problem={null} onOrder={onOrder} />);
    expect(screen.getByText("Waiting for Red.")).toBeTruthy();
    expect(screen.getByText("Waiting for Blue.")).toBeTruthy();
    expect(screen.getByText("Blue changed the forces; both players must accept again.")).toBeTruthy();
  });

  it("shows why an acceptance was refused", () => {
    show(board({ units: [marauder] }), 0, "Each side needs at least one unit before the forces can be accepted.");
    expect(screen.getByRole("alert").textContent).toBe("Each side needs at least one unit before the forces can be accepted.");
  });

  it("shows what happened, newest last, once play has started", () => {
    show(board({ phase: "play", accepted: [true, true], log: ["Both players accepted the forces. The game begins.", "Red rolled 4, Blue rolled 9."] }));
    expect(screen.queryByRole("button", { name: "Accept both forces" })).toBeNull();
    const log = screen.getByRole("list", { name: "What happened at the table" });
    expect(log.getAttribute("aria-live")).toBe("polite");
    expect(within(log).getAllByRole("listitem").map((row) => row.textContent)).toEqual(["Both players accepted the forces. The game begins.", "Red rolled 4, Blue rolled 9."]);
  });
});
