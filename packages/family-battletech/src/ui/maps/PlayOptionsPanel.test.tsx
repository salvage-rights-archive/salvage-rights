// The Optional rules panel of the map board: one checkbox for each option the edition offers, off by default, with the standing and the source named, the figures to set once it is on, and the tables of
// figures under it.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NO_SELECTION, withOption, withScope } from "../../maps/play-options";
import PlayOptionsPanel, { standingLine } from "./PlayOptionsPanel";
import { playOption } from "../../maps/play-options-registry";

afterEach(cleanup);

const EXTENDED = "Extended range: extreme and maximum range";

describe("the optional rules panel", () => {
  it("lists the options of the edition, off, each marked Licensed non-canon where the edition's book came after the rule, and none with an OFFICIAL badge", () => {
    render(<PlayOptionsPanel edition="total-warfare" selection={NO_SELECTION} onChange={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Optional rules" })).toBeTruthy();
    const boxes = screen.getAllByRole("checkbox") as HTMLInputElement[];
    expect(boxes).toHaveLength(11);
    expect(boxes.every((box) => !box.checked)).toBe(true);
    expect(screen.getAllByText(/Licensed non-canon: this edition's book came after the rule\. BattleTechnology Issue 0201, variant 0103-/)).toHaveLength(3);
    // The team house rules (atmosphere, autorotation, reverse OmniMech) are Fan-made and say they are never OFFICIAL; nothing claims to be OFFICIAL.
    expect(screen.getAllByText(/Fan-made house rule of the Salvage Rights Archive Team, never OFFICIAL/)).toHaveLength(3);
    expect(screen.queryByText(/(?<!never )OFFICIAL/)).toBeNull();
    expect(screen.getByLabelText(EXTENDED)).toBeTruthy();
  });

  it("says canon where a FASA-era book printed in or after the rule's year is the edition's book", () => {
    render(<PlayOptionsPanel edition="compendium-1990" selection={NO_SELECTION} onChange={vi.fn()} />);
    expect(screen.getAllByText(/Canon in this edition\. BattleTechnology Issue 0201, variant 0103-/)).toHaveLength(3);
    expect(screen.queryByText(/Licensed non-canon/)).toBeNull();
  });

  it("shows only the options legal in the edition: none in a book older than the rule, and a word while the edition is read", () => {
    const { rerender } = render(<PlayOptionsPanel edition="battledroids" selection={NO_SELECTION} onChange={vi.fn()} />);
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.getByText("This edition has no optional rules on the board yet.")).toBeTruthy();
    rerender(<PlayOptionsPanel edition={null} selection={NO_SELECTION} onChange={vi.fn()} />);
    expect(screen.getByText("Reading the edition this device plays under.")).toBeTruthy();
  });

  it("switches an option on and off through the selection, and shows its figures to set only while it is on", () => {
    const onChange = vi.fn();
    const { rerender } = render(<PlayOptionsPanel edition="total-warfare" selection={NO_SELECTION} onChange={onChange} />);
    expect(screen.queryByLabelText(/Surface gravity/)).toBeNull();
    fireEvent.click(screen.getByLabelText("Low gravity: faster running and jumping, recoil below .4 G"));
    expect(onChange).toHaveBeenLastCalledWith({ enabled: ["low-gravity-0103-b"], settings: {} });

    rerender(<PlayOptionsPanel edition="total-warfare" selection={withOption(NO_SELECTION, "low-gravity-0103-b", true)} onChange={onChange} />);
    const gravity = screen.getByLabelText("Surface gravity (G)") as HTMLInputElement;
    expect(gravity.value).toBe("0.5");
    fireEvent.change(gravity, { target: { value: "0.12" } });
    expect(onChange).toHaveBeenLastCalledWith({ enabled: ["low-gravity-0103-b"], settings: { "low-gravity-0103-b": { gravity: 0.12 } } });
    expect(screen.getByText(/Not played by the board: Weight on the world/)).toBeTruthy();

    rerender(<PlayOptionsPanel edition="total-warfare" selection={withOption(NO_SELECTION, "vacuum-heat-0103-b", true)} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("'Mechs are painted silver and fitted for vacuum"));
    expect(onChange).toHaveBeenLastCalledWith({ enabled: ["vacuum-heat-0103-b"], settings: { "vacuum-heat-0103-b": { prepared: 1 } } });
  });

  it("lets the table choose whom a rule applies to once it is on: the whole game, a side, or chosen units", () => {
    const onChange = vi.fn();
    const mech = { id: "mech:a", name: "Marauder MAD-3R", tons: 75, side: 0 as const, column: 1, row: 1, facing: 0 as const, role: "mech" as const, move: 4, spent: 0 };
    const base = withOption(NO_SELECTION, "extended-range-0103-a", true);
    const { rerender } = render(<PlayOptionsPanel edition="total-warfare" selection={base} onChange={onChange} units={[mech]} sideNames={["Red", "Blue"]} />);
    const scope = screen.getByLabelText("Applies to") as HTMLSelectElement;
    expect(scope.value).toBe("game");
    fireEvent.change(scope, { target: { value: "side-1" } });
    expect(onChange).toHaveBeenLastCalledWith({ enabled: ["extended-range-0103-a"], settings: {}, scopes: { "extended-range-0103-a": { kind: "side", side: 1 } } });
    fireEvent.change(scope, { target: { value: "units" } });
    expect(onChange).toHaveBeenLastCalledWith({ enabled: ["extended-range-0103-a"], settings: {}, scopes: { "extended-range-0103-a": { kind: "units", ids: [] } } });
    rerender(<PlayOptionsPanel edition="total-warfare" selection={withScope(base, "extended-range-0103-a", { kind: "units", ids: [] })} onChange={onChange} units={[mech]} sideNames={["Red", "Blue"]} />);
    fireEvent.click(screen.getByLabelText("Marauder MAD-3R"));
    expect(onChange).toHaveBeenLastCalledWith({ enabled: ["extended-range-0103-a"], settings: {}, scopes: { "extended-range-0103-a": { kind: "units", ids: ["mech:a"] } } });
  });

  it("prints each option's tables of figures with the page, ready to open under it", () => {
    render(<PlayOptionsPanel edition="total-warfare" selection={NO_SELECTION} onChange={vi.fn()} />);
    const table = screen.getByRole("table", { name: "Missile Hit Table: Extreme Range (missiles that land, by rack size) (p. 48)" });
    expect(within(table).getAllByRole("row")).toHaveLength(12);
    expect(within(table).getByRole("rowheader", { name: "12" })).toBeTruthy();
    expect(screen.getByRole("table", { name: "Hit number beyond long range (every other modifier applies as usual) (p. 46)" })).toBeTruthy();
  });

  it("names the source of an option in one line", () => {
    const option = playOption("extended-range-0103-a");
    if (option === undefined) throw new Error("missing option");
    expect(standingLine(option, "canon")).toBe("Canon in this edition. BattleTechnology Issue 0201, variant 0103-A, p. 46, 1988.");
  });
});
