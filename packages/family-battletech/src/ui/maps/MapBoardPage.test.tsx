import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MapFile } from "../../maps/format";
import { haldenCrossing } from "../../maps/sample-maps";
import type { BoardUnit } from "../../maps/units";
import MapBoardPage from "./MapBoardPage";

/** The library, the map files and the device store the page reads, held out here so a test can fill them. */
const held = vi.hoisted(() => ({
  entries: [] as unknown[],
  vehicles: [] as unknown[],
  platoons: [] as unknown[],
  boards: new Map<string, BoardUnit[]>(),
  maps: [] as MapFile[],
}));

vi.mock("../storage", () => ({
  openFamilyStorage: () => Promise.resolve({ list: () => Promise.resolve(held.entries) }),
}));

vi.mock("../vehicle/storage", () => ({
  openVehicleStorage: () => Promise.resolve({ list: () => Promise.resolve(held.vehicles) }),
}));

vi.mock("../infantry/storage", () => ({
  openInfantryStorage: () => Promise.resolve({ list: () => Promise.resolve(held.platoons) }),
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
  openMapStorage: () =>
    Promise.resolve({
      persistent: true,
      list: () => Promise.resolve({ maps: held.maps, dropped: 0 }),
      save: (map: MapFile) => {
        held.maps = [...held.maps.filter((one) => one.name !== map.name), map];
        return Promise.resolve();
      },
      remove: (name: string) => {
        held.maps = held.maps.filter((one) => one.name !== name);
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
  record: { id: "m1", name: { chassis: "Marauder", model: "MAD-3R" }, tons: 75, configuration: "biped" },
});

const timberWolf = (): unknown => ({
  id: "c1",
  kind: "omni",
  game: "classic",
  chassis: {
    id: "c1",
    name: { chassis: "Timber Wolf" },
    tons: 75,
    body: "biped",
    configurations: [{ id: "p", code: "Prime", mounts: [] }],
    primaryId: "p",
  },
});

const rommel = (): unknown => ({
  id: "v1",
  record: { id: "v1", name: { chassis: "Rommel", model: "Tank" }, tons: 65, motive: "tracked", mounts: [] },
});

const warrior = (): unknown => ({
  id: "v2",
  record: { id: "v2", name: { chassis: "Warrior", model: "H-7" }, tons: 21, motive: "vtol", mounts: [] },
});

const sniper = (): unknown => ({
  id: "v3",
  record: {
    id: "v3",
    name: { chassis: "Sniper", model: "Battery" },
    tons: 50,
    motive: "tracked",
    mounts: [{ id: "a", equipmentId: "sniper-artillery-is", name: "Sniper", location: "f" }],
  },
});

const platoon = (): unknown => ({
  id: "i1",
  record: { id: "i1", name: { chassis: "Foot", model: "Platoon" }, motive: "foot", primary: "auto-rifle-is" },
});

beforeEach(() => {
  held.entries = [marauder(), timberWolf()];
  held.vehicles = [rommel(), warrior(), sniper()];
  held.platoons = [platoon()];
  held.boards.clear();
  held.maps = [];
});

afterEach(cleanup);

/** Renders the page and waits for the saved units to be read. */
async function open(): Promise<HTMLElement> {
  const { container } = render(<MapBoardPage />);
  await screen.findByRole("option", { name: "Marauder MAD-3R (75 tons, heavy 'Mech)" });
  return container;
}

describe("the Classic map board page", () => {
  it("draws the first map, one hex for each cell, and waits for a pick", async () => {
    const container = await open();
    expect(screen.getByRole("heading", { name: "Classic map board" })).toBeTruthy();
    expect(container.querySelectorAll("[data-hex]")).toHaveLength(12 * 9);
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
    expect(within(container).getByText("No unit is on the board yet.")).toBeTruthy();
    expect(within(container).getByText("No hex picked yet.")).toBeTruthy();
  });

  it("says the map is sound, so a broken sample map cannot ship quietly", async () => {
    const container = await open();
    expect(within(container).getByText(/The map is sound/)).toBeTruthy();
  });

  it("offers every kind of saved unit, with its weight class and kind", async () => {
    const container = await open();
    const options = within(container)
      .getAllByRole("option")
      .map((option) => option.textContent);
    expect(options).toContain("Timber Wolf Prime (75 tons, heavy 'Mech)");
    expect(options).toContain("Rommel Tank (65 tons, heavy vehicle)");
    expect(options).toContain("Warrior H-7 (21 tons, light VTOL)");
    expect(options).toContain("Sniper Battery (50 tons, medium artillery)");
    expect(options).toContain("Foot Platoon (infantry)");
  });

  it("places a 'Mech on a starting hex of its side, draws it with its facing, and keeps it on the device", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    fireEvent.change(within(container).getByLabelText("Facing"), { target: { value: "2" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);

    const token = container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`);
    expect(token?.getAttribute("data-facing")).toBe("South-east");
    expect(token?.getAttribute("data-role")).toBe("mech");
    expect(token?.getAttribute("data-weight")).toBe("heavy");
    expect(
      within(container).getByText(
        `1. Marauder MAD-3R (75 tons, heavy 'Mech), Red, column ${String(red.column)}, row ${String(red.row)}, facing South-east.`,
      ),
    ).toBeTruthy();
    // The write is the page's, and it lands after the render.
    await vi.waitFor(() => {
      expect(held.boards.get(map.name)).toEqual([
        { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2, role: "mech", weight: "heavy" },
      ]);
    });
  });

  it("puts a vehicle, a VTOL, an artillery piece and a platoon on the board as their own tokens", async () => {
    const container = await open();
    const places = map.deploy[0].hexes;
    const place = (at: number, key: string): void => {
      fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: key } });
      fireEvent.click(container.querySelector(`[data-hex="${String(places[at]!.column)},${String(places[at]!.row)}"]`) as Element);
    };
    place(0, "vehicle:v1");
    place(1, "vehicle:v2");
    place(2, "vehicle:v3");
    place(3, "infantry:i1");
    const roles = [0, 1, 2, 3].map((at) =>
      container.querySelector(`[data-unit="${String(places[at]!.column)},${String(places[at]!.row)}"]`)?.getAttribute("data-role"),
    );
    expect(roles).toEqual(["vehicle", "vtol", "artillery", "infantry"]);
    expect(within(container).getByText(/Foot Platoon \(infantry\), Red, /)).toBeTruthy();
  });

  it("refuses a hex that is not a starting hex of the chosen side, and says which hex it is", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(blue.column)},${String(blue.row)}"]`) as Element);

    expect(
      within(container).getByText(`Column ${String(blue.column)}, row ${String(blue.row)} is not a Red starting hex.`),
    ).toBeTruthy();
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
    expect(held.boards.get(map.name)).toBeUndefined();
  });

  it("turns a 'Mech on the board and takes it off again", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)?.getAttribute("data-facing")).toBe("North");

    fireEvent.click(within(container).getByRole("button", { name: "Turn Marauder MAD-3R right" }));
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)?.getAttribute("data-facing")).toBe("North-east");
    expect(within(container).getByText(/, facing North-east\.$/)).toBeTruthy();

    fireEvent.click(within(container).getByRole("button", { name: "Remove Marauder MAD-3R" }));
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
    expect(within(container).getByText("No unit is on the board yet.")).toBeTruthy();
    await vi.waitFor(() => {
      expect(held.boards.get(map.name)).toEqual([]);
    });
  });

  it("offers a saved OmniMech chassis by its primary configuration, and puts it on the board", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "omni:c1" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);
    expect(within(container).getByText(/1\. Timber Wolf Prime \(75 tons, heavy 'Mech\), Red, /)).toBeTruthy();
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)).not.toBeNull();
  });

  it("loads a map file of the player's own, keeps it on the device and draws it", async () => {
    const container = await open();
    const own = {
      name: "Test Sheet",
      columns: 4,
      rows: 3,
      hexes: Array.from({ length: 12 }, () => "clear"),
      deploy: [
        { name: "Red", hexes: [{ column: 1, row: 1 }, { column: 1, row: 2 }] },
        { name: "Blue", hexes: [{ column: 4, row: 3 }] },
      ],
      notes: "A sheet of our own.",
    };
    const file = new File([JSON.stringify(own)], "test-sheet.json", { type: "application/json" });
    fireEvent.change(within(container).getByLabelText("Load a map file"), { target: { files: [file] } });

    expect(await within(container).findByRole("option", { name: "Test Sheet (4 × 3)" })).toBeTruthy();
    expect(await within(container).findByText("Loaded Test Sheet: 4 by 3 hexes.")).toBeTruthy();
    expect(container.querySelectorAll("[data-hex]")).toHaveLength(12);
    expect(held.maps.map((one) => one.name)).toEqual(["Test Sheet"]);
  });

  it("says what is wrong with a map file it cannot read, and keeps the board it had", async () => {
    const container = await open();
    const file = new File([JSON.stringify({ name: "Broken", columns: 2, rows: 2, hexes: [], deploy: [] })], "broken.json", {
      type: "application/json",
    });
    fireEvent.change(within(container).getByLabelText("Load a map file"), { target: { files: [file] } });
    expect(await within(container).findByText(/This map file cannot be read: it holds 0 hexes/)).toBeTruthy();
    expect(container.querySelectorAll("[data-hex]")).toHaveLength(12 * 9);
  });

  it("reads the board this device kept, so a reload does not sweep the table", async () => {
    held.boards.set(map.name, [
      { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2, role: "mech", weight: "heavy" },
    ]);
    const container = await open();
    expect(await within(container).findByText(/, facing South-east\.$/)).toBeTruthy();
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)).not.toBeNull();
  });
});
