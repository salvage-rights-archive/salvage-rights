import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MapFile } from "../../maps/format";
import { haldenCrossing } from "../../maps/sample-maps";
import type { BoardUnit } from "../../maps/units";
import MapBoardPage from "./MapBoardPage";

/** The library and the device store the page reads, held out here so a test can fill them. */
const held = vi.hoisted(() => ({ entries: [] as unknown[], boards: new Map<string, BoardUnit[]>() }));

vi.mock("../storage", () => ({
  openFamilyStorage: () => Promise.resolve({ list: () => Promise.resolve(held.entries) }),
}));

vi.mock("./boardStorage", () => ({
  openBoardStorage: () =>
    Promise.resolve({
      persistent: true,
      load: (map: MapFile) => Promise.resolve({ units: held.boards.get(map.name) ?? [] }),
      save: (map: MapFile, units: BoardUnit[]) => {
        held.boards.set(
          map.name,
          units.map((unit) => ({ ...unit })),
        );
        return Promise.resolve();
      },
      clear: (map: MapFile) => {
        held.boards.delete(map.name);
        return Promise.resolve();
      },
    }),
}));

const map = haldenCrossing();
const red = map.deploy[0].hexes[0]!;
const blue = map.deploy[1].hexes[0]!;

const marauder = (): unknown => ({
  id: "m1",
  kind: "mech",
  game: "classic",
  record: { id: "m1", name: { chassis: "Marauder", model: "MAD-3R" }, tons: 75 },
});

beforeEach(() => {
  held.entries = [marauder()];
  held.boards.clear();
});

afterEach(cleanup);

/** Renders the page and waits for the saved 'Mechs to be read. */
async function open(): Promise<HTMLElement> {
  const { container } = render(<MapBoardPage />);
  await screen.findByRole("option", { name: "Marauder MAD-3R (75 tons)" });
  return container;
}

describe("the Classic map board page", () => {
  it("draws the first map, one hex for each cell, and waits for a pick", async () => {
    const container = await open();
    expect(screen.getByRole("heading", { name: "Classic map board" })).toBeTruthy();
    expect(container.querySelectorAll("[data-hex]")).toHaveLength(12 * 9);
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
    expect(within(container).getByText("No 'Mech is on the board yet.")).toBeTruthy();
    expect(within(container).getAllByRole("status")[0]?.textContent).toBe("No hex picked yet.");
  });

  it("says the map is sound, so a broken sample map cannot ship quietly", async () => {
    const container = await open();
    expect(within(container).getByText(/The map is sound/)).toBeTruthy();
  });

  it("places a 'Mech on a starting hex of its side, draws it with its facing, and keeps it on the device", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("'Mech"), { target: { value: "m1" } });
    fireEvent.change(within(container).getByLabelText("Facing"), { target: { value: "2" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);

    const token = container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`);
    expect(token?.getAttribute("data-facing")).toBe("South-east");
    expect(
      within(container).getByText(
        `1. Marauder MAD-3R (75 tons), Red, column ${String(red.column)}, row ${String(red.row)}, facing South-east.`,
      ),
    ).toBeTruthy();
    // The write is the page's, and it lands after the render.
    await vi.waitFor(() => {
      expect(held.boards.get(map.name)).toEqual([
        { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2 },
      ]);
    });
  });

  it("refuses a hex that is not a starting hex of the chosen side, and says which hex it is", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("'Mech"), { target: { value: "m1" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(blue.column)},${String(blue.row)}"]`) as Element);

    expect(
      within(container).getByText(`Column ${String(blue.column)}, row ${String(blue.row)} is not a Red starting hex.`),
    ).toBeTruthy();
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
    expect(held.boards.get(map.name)).toBeUndefined();
  });

  it("turns a 'Mech on the board and takes it off again", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("'Mech"), { target: { value: "m1" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)?.getAttribute("data-facing")).toBe("North");

    fireEvent.click(within(container).getByRole("button", { name: "Turn Marauder MAD-3R right" }));
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)?.getAttribute("data-facing")).toBe("North-east");
    expect(within(container).getByText(/, facing North-east\.$/)).toBeTruthy();

    fireEvent.click(within(container).getByRole("button", { name: "Remove Marauder MAD-3R" }));
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
    expect(within(container).getByText("No 'Mech is on the board yet.")).toBeTruthy();
    await vi.waitFor(() => {
      expect(held.boards.get(map.name)).toEqual([]);
    });
  });

  it("offers a saved OmniMech chassis by its primary configuration, and puts it on the board", async () => {
    held.entries = [
      {
        id: "c1",
        kind: "omni",
        game: "classic",
        chassis: {
          id: "c1",
          name: { chassis: "Timber Wolf" },
          tons: 75,
          configurations: [{ id: "p", code: "Prime", mounts: [] }],
          primaryId: "p",
        },
      },
    ];
    const { container } = render(<MapBoardPage />);
    await screen.findByRole("option", { name: "Timber Wolf Prime (75 tons, OmniMech)" });
    fireEvent.change(within(container).getByLabelText("'Mech"), { target: { value: "c1" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);
    expect(within(container).getByText(/1\. Timber Wolf Prime \(75 tons\), Red, /)).toBeTruthy();
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)).not.toBeNull();
  });

  it("reads the board this device kept, so a reload does not sweep the table", async () => {
    held.boards.set(map.name, [
      { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2 },
    ]);
    const container = await open();
    expect(await within(container).findByText(/, facing South-east\.$/)).toBeTruthy();
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)).not.toBeNull();
  });
});
