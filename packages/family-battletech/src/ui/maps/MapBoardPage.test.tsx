import { cleanup, configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playBoard } from "../../maps/board-actions";
import { emptyMap, setHex, type MapFile } from "../../maps/format";
import { haldenCrossing } from "../../maps/sample-maps";
import { startTurn } from "../../maps/turn";
import type { BoardUnit } from "../../maps/units";
import { scenarioById } from "../../scenarios/library";
import { scenarioMapOf } from "../../scenarios/loader";
import { startBoardRoom } from "../../table/board-room";
import type { ClassicBoard, ClassicState } from "../../table/games/classic";
import MapBoardPage from "./MapBoardPage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

/** The library, the map files and the device store the page reads, held out here so a test can fill them. */
const held = vi.hoisted(() => ({
  entries: [] as unknown[],
  vehicles: [] as unknown[],
  platoons: [] as unknown[],
  boards: new Map<string, BoardUnit[]>(),
  options: new Map<string, unknown>(),
  maps: [] as MapFile[],
  /** The dice seed of the board this device kept, so a shot rolls the same dice on every run. */
  seed: 1,
  /** True where a test needs the real equipment table (a scenario reads its units from it). */
  realCatalog: false,
}));

vi.mock("../storage", () => ({
  openFamilyStorage: () =>
    Promise.resolve({ list: () => Promise.resolve(held.entries), getEdition: () => Promise.resolve("total-warfare") }),
}));

vi.mock("../vehicle/storage", () => ({
  openVehicleStorage: () => Promise.resolve({ list: () => Promise.resolve(held.vehicles) }),
}));

vi.mock("../infantry/storage", () => ({
  openInfantryStorage: () => Promise.resolve({ list: () => Promise.resolve(held.platoons) }),
}));

/** The shared table the page talks to, held out here so a test can read what the page sent. */
const table = vi.hoisted(() => ({
  created: [] as { game: string; state: unknown; options: unknown }[],
  /** The orders (and, at an old table, the actions) the page sent, taken or not. */
  sent: [] as { code: string; action: { id: string; seat?: number; order?: { kind: string }; target?: string; value?: number }; state: unknown }[],
  saved: [] as string[],
  /** What a read of the table answers: its game, its version, its state and whether it has started. */
  game: "classic-board",
  version: 1,
  state: {} as unknown,
  started: true,
  /** A board a test wants the next new table to hold, in place of the empty one the server makes. */
  opening: null as unknown,
  /** How the server answers the next create or action, when not the usual way. */
  refuseCreate: null as { status: number; error: string } | null,
  refuseNext: null as { status: number; error: string; then?: () => void } | null,
  /** The seat this tab, and this device, last held at the table. */
  stored: null as { seat: number; token: string } | null,
  kept: null as { seat: number; token: string } | null,
  /** How often the page asked for a new seat, and how the server answers it when not the usual way. */
  joins: 0,
  refuseJoin: null as { status: number; error: string } | null,
  /** What the page told the server about its seat. */
  asked: [] as string[],
  /** While set, an order is not answered until it resolves. */
  hold: null as Promise<void> | null,
}));

vi.mock("../../table/api", () => ({
  createRoom: async (game: string, name: string, state: unknown, options: unknown) => {
    table.created.push({ game, state, options });
    if (table.refuseCreate !== null) return { ok: false, ...table.refuseCreate };
    const { startBoardRoom } = await import("../../table/board-room");
    table.game = game;
    table.state = table.opening === null ? startBoardRoom([name, "Player 2"], options) : { board: table.opening };
    return { ok: true, value: { code: "ABCDE", seat: 0, token: "token-a" } };
  },
  joinRoom: () => {
    table.joins += 1;
    if (table.refuseJoin !== null) return Promise.resolve({ ok: false, ...table.refuseJoin });
    return Promise.resolve({ ok: true, value: { code: "ABCDE", seat: 1, token: "token-b", game: table.game, state: table.state, version: table.version } });
  },
  readRoom: () =>
    Promise.resolve({
      ok: true,
      value: {
        code: "ABCDE",
        game: table.game,
        version: table.version,
        state: table.state,
        seats: [{ name: "Kai", joined: true }, { name: "Player 2", joined: table.started }],
        started: table.started,
        joinBy: Date.now() + 5 * 60_000,
        updatedAt: 0,
        seat: 0,
      },
    }),
  sendAction: async (code: string, _token: string, version: number, action: { id: string; seat: 0 | 1; order: Parameters<typeof playBoard>[2] }, state?: unknown) => {
    table.sent.push({ code, action, state });
    if (table.hold !== null) await table.hold;
    const refused = table.refuseNext;
    if (refused !== null) {
      table.refuseNext = null;
      refused.then?.();
      return { ok: false, error: refused.error, status: refused.status };
    }
    if (table.game === "classic") {
      table.state = state;
      table.version = version + 1;
      return { ok: true, value: { version: table.version } };
    }
    const { playBoard } = await import("../../maps/board-actions");
    const held = table.state as { board: Parameters<typeof playBoard>[0] };
    const result = playBoard(held.board, action.seat, action.order, 7);
    if ("error" in result) return { ok: false, error: result.error, status: 403 };
    table.state = { ...held, board: result.board };
    table.version = version + 1;
    return { ok: true, value: { version: table.version, state: table.state } };
  },
  seatRequest: (_code: string, _token: string, what: string) => {
    table.asked.push(what);
    return Promise.resolve({ ok: true, value: { ok: true } });
  },
  tableServerName: () => "",
  seatStore: {
    save: (code: string) => {
      table.saved.push(code);
    },
    load: () => table.stored,
    kept: () => table.kept,
    clear: () => undefined,
  },
}));

vi.mock("../../rules/catalog", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../rules/catalog")>();
  return { ...actual, loadCatalog: () => (held.realCatalog ? actual.loadCatalog() : Promise.resolve(null)) };
});

vi.mock("./boardStorage", () => ({
  openBoardStorage: () =>
    Promise.resolve({
      persistent: true,
      load: (map: MapFile) => Promise.resolve({ units: held.boards.get(map.name) ?? [], turn: startTurn(held.seed), options: held.options.get(map.name) ?? { enabled: [], settings: {} } }),
      save: (map: MapFile, board: { units: BoardUnit[]; options?: unknown }) => {
        held.options.set(map.name, board.options);
        held.boards.set(
          map.name,
          board.units.map((unit) => ({ ...unit })),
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

/** The weapons a seeded unit carries: a medium laser, and a small laser for a shot out of reach. */
const laser = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 };
const smallLaser = { name: "Small Laser", short: 1, medium: 2, long: 3, damage: 3 };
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
  record: { id: "i1", name: { chassis: "Foot", model: "Platoon" }, motive: "foot", primary: "inf-auto-rifle-is", secondary: { weapon: null, perSquad: 0 }, squads: 4, perSquad: 7, specializations: [], armor: null, beast: null, xct: null, fieldGun: { weapon: null, count: 0 }, fieldArtillery: null, paramedics: 0, tagTroops: 0 },
});

beforeEach(() => {
  held.entries = [marauder(), timberWolf()];
  held.vehicles = [rommel(), warrior(), sniper()];
  held.platoons = [platoon()];
  held.boards.clear();
  held.options.clear();
  held.maps = [];
  held.realCatalog = false;
  table.created = [];
  table.sent = [];
  table.saved = [];
  table.game = "classic-board";
  table.version = 1;
  table.state = {};
  table.started = true;
  table.opening = null;
  table.refuseCreate = null;
  table.refuseNext = null;
  table.stored = null;
  table.kept = null;
  table.joins = 0;
  table.asked = [];
  table.hold = null;
  table.refuseJoin = null;
  held.seed = 1;
});

afterEach(cleanup);

/** Renders the page and waits for the saved units to be read. */
async function open(): Promise<HTMLElement> {
  const { container } = render(<MapBoardPage />, { wrapper: MemoryRouter });
  await screen.findByRole("option", { name: "Marauder MAD-3R (75 tons, heavy 'Mech)" });
  // The board itself is drawn after this map's saved units are read; a click before then finds no unit.
  await waitFor(() => expect(container.querySelector('[data-board-ready="yes"]')).not.toBeNull());
  return container;
}

/** Opens a shared table from a rendered page. */
async function share(container: HTMLElement): Promise<void> {
  fireEvent.change(within(container).getByLabelText("Your name"), { target: { value: "Kai" } });
  fireEvent.click(within(container).getByRole("button", { name: "Start a shared table" }));
  expect(await within(container).findByText("Table ABCDE, seat 1.")).toBeTruthy();
}

/** A board a table holds once play has started. */
const inPlay = (units: BoardUnit[], more: Partial<ClassicBoard> = {}): ClassicBoard => ({
  map: map.name,
  units,
  turn: startTurn(1),
  phase: "play",
  accepted: [true, true],
  log: [],
  ...more,
});

const redMech: BoardUnit = { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 3, role: "mech", weight: "heavy", move: 4, spent: 0 };
const blueMech: BoardUnit = { id: "mech:s1", name: "Stinger STG-3R", tons: 20, side: 1, column: blue.column, row: blue.row, facing: 0, role: "mech", weight: "light", move: 6, spent: 0 };

const hexOf = (container: HTMLElement, at: { column: number; row: number }): Element => container.querySelector(`[data-hex="${String(at.column)},${String(at.row)}"]`) as Element;
const unitOn = (container: HTMLElement, at: { column: number; row: number }): Element | null => container.querySelector(`[data-unit="${String(at.column)},${String(at.row)}"]`);

describe("the Classic map board page", () => {
  it("sets up a scenario: its map is added and chosen, its units placed, the held ones offered, and its card says how the edition treats it", async () => {
    held.realCatalog = true;
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Scenario"), { target: { value: "bt-0102-hide-and-seek" } });
    expect(within(container).getByRole("heading", { name: "Hide and Seek" })).toBeTruthy();
    expect(within(container).getByText(/Apocryphal \(Licensed non-canon\) in .*never marked OFFICIAL/)).toBeTruthy();
    const setUp = within(container).getByRole("button", { name: "Set up this scenario" });
    // The equipment table loads on its own clock, so the button is pressed until the page says it is set up.
    await waitFor(() => {
      fireEvent.click(setUp);
      expect(within(container).getByText(/Set up Hide and Seek: 1 units on the board, 4 held/)).toBeTruthy();
    });
    expect((within(container).getByLabelText("Map") as HTMLSelectElement).value).toBe("Hide and Seek: Droman Avenue, Penobscot");
    await waitFor(() => {
      expect(container.querySelectorAll("[data-unit]")).toHaveLength(1);
    });
    expect(within(container).getByText(/Atlas AS7-D \(Col\. Marcus Galliani\) \(100 tons, assault 'Mech\), Marik raider, column 1, row 4/)).toBeTruthy();
    const options = within(container)
      .getAllByRole("option")
      .map((option) => option.textContent);
    expect(options.some((text) => text?.startsWith("Panther") === true && text.includes("Steiner mercenary"))).toBe(true);
  });

  it("draws the first map, one hex for each cell, and waits for a pick", async () => {
    const container = await open();
    expect(screen.getByRole("heading", { name: "Classic map board" })).toBeTruthy();
    expect(container.querySelectorAll("[data-hex]")).toHaveLength(12 * 9);
    expect(container.querySelectorAll("[data-unit]")).toHaveLength(0);
    expect(within(container).getByText("No unit is on the board yet.")).toBeTruthy();
    expect(within(container).getByText("No hex picked yet.")).toBeTruthy();
  });

  it("tells a player who starts or joins a shared table that the free server is extremely limited", async () => {
    const container = await open();
    const share = within(container).getByRole("region", { name: "Share this table" });
    const note = within(share).getByRole("note", { name: "About the free table server" });
    expect(note.textContent).toContain("extremely limited");
    expect(within(note).getByRole("link", { name: "How to host your own table" }).getAttribute("href")).toBe("/about/host-a-table");
    expect(within(note).getByRole("link", { name: /contact the team/ }).getAttribute("href")).toContain("/discussions/new");
  });

  it("offers the Table server box next to the notice, and copies a join link that names the server", async () => {
    const container = await open();
    const share = within(container).getByRole("region", { name: "Share this table" });
    expect(within(share).getByRole("group", { name: "Table server" })).toBeTruthy();
    localStorage.setItem("sr-table-server-of-my-own", "https://map-group.example.org");
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    fireEvent.change(within(container).getByLabelText("Your name"), { target: { value: "Kai" } });
    fireEvent.click(within(container).getByRole("button", { name: "Start a shared table" }));
    expect(await within(container).findByText("Table ABCDE, seat 1.")).toBeTruthy();
    // The box is for choosing a table, so it goes while one is open.
    expect(within(share).queryByRole("group", { name: "Table server" })).toBeNull();
    fireEvent.click(within(container).getByRole("button", { name: "Copy the join link" }));
    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    const link = new URL((writeText.mock.calls as unknown as string[][])[0]?.[0] ?? "");
    expect(link.searchParams.get("code")).toBe("ABCDE");
    expect(link.searchParams.get("server")).toBe("https://map-group.example.org");
    localStorage.removeItem("sr-table-server-of-my-own");
  });

  it("says none in the join link when the table is on our free server", async () => {
    const container = await open();
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    fireEvent.click(within(container).getByRole("button", { name: "Start a shared table" }));
    expect(await within(container).findByText("Table ABCDE, seat 1.")).toBeTruthy();
    fireEvent.click(within(container).getByRole("button", { name: "Copy the join link" }));
    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(new URL((writeText.mock.calls as unknown as string[][])[0]?.[0] ?? "").searchParams.get("server")).toBe("none");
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
        `1. Marauder MAD-3R (75 tons, heavy 'Mech), Red, column ${String(red.column)}, row ${String(red.row)}, facing South-east, movement 6 left (walk 4, run 6; has not moved this turn), heat 0.`,
      ),
    ).toBeTruthy();
    // The write is the page's, and it lands after the render.
    await vi.waitFor(() => {
      expect(held.boards.get(map.name)).toEqual([
        { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2, role: "mech", weight: "heavy", move: 4, spent: 0, armour: 45, damage: 0 },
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

  it("brings a platoon to the board with its weapons, and keeps them", async () => {
    held.realCatalog = true;
    await (await import("../../rules/catalog")).loadCatalog();
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "infantry:i1" } });
    fireEvent.click(hexOf(container, red));
    await waitFor(() => {
      expect(held.boards.get(map.name)).toMatchObject([{ role: "infantry", weapons: [{ name: "Auto-Rifle", short: 1, medium: 2, long: 3 }] }]);
    });
    expect(within(container).queryByText(/cannot read a weapon/)).toBeNull();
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

    fireEvent.click(within(container).getByRole("button", { name: "Turn right: Marauder MAD-3R" }));
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)?.getAttribute("data-facing")).toBe("North-east");
    // A turn in the hex costs 1 MP a hexside (p. 50).
    expect(within(container).getByText(/, facing North-east, movement 5 left \(walk 4, run 6; walked 1 MP this turn\), heat 0\.$/)).toBeTruthy();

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

  it("moves a unit one hex, spends the ground's cost and keeps the move on the device", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    // Facing south, so the step south costs the ground's own point and no turn.
    fireEvent.change(within(container).getByLabelText("Facing"), { target: { value: "3" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);
    fireEvent.click(within(container).getByRole("button", { name: "Move Marauder MAD-3R" }));

    const south = { column: red.column, row: red.row + 1 };
    fireEvent.click(container.querySelector(`[data-hex="${String(south.column)},${String(south.row)}"]`) as Element);

    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)).toBeNull();
    const token = container.querySelector(`[data-unit="${String(south.column)},${String(south.row)}"]`);
    expect(token?.getAttribute("data-facing")).toBe("South");
    expect(
      within(container).getByText(
        `1. Marauder MAD-3R (75 tons, heavy 'Mech), Red, column ${String(south.column)}, row ${String(south.row)}, facing South, movement 5 left (walk 4, run 6; walked 1 MP this turn), heat 0.`,
      ),
    ).toBeTruthy();
    await vi.waitFor(() => {
      expect(held.boards.get(map.name)?.[0]).toMatchObject({ column: south.column, row: south.row, facing: 3, spent: 1 });
    });

    // The move stands through Blue's turn, so Blue's shots read it (p. 107); Red's next turn gives the points back.
    fireEvent.click(within(container).getByRole("button", { name: "End turn: pass it to the other side" }));
    expect(within(container).getByText(/, movement 5 left \(walk 4, run 6; walked 1 MP this turn\), heat 0\.$/)).toBeTruthy();
    fireEvent.click(within(container).getByRole("button", { name: "End turn: pass it to the other side" }));
    expect(within(container).getByText(/, movement 6 left \(walk 4, run 6; has not moved this turn\), heat 0\.$/)).toBeTruthy();
  });

  it("jumps a 'Mech with Jumping MP 1 MP a hex, with no piloting skill roll, and offers no jump to one without", async () => {
    held.boards.set(map.name, [
      { id: "mech:p1", name: "Phoenix Hawk PXH-1", tons: 45, side: 0, column: red.column, row: red.row, facing: 3, role: "mech", weight: "medium", move: 6, jump: 6, spent: 0 },
    ]);
    const container = await open();
    fireEvent.click(await within(container).findByRole("button", { name: "Move Phoenix Hawk PXH-1" }));
    fireEvent.click(within(container).getByRole("button", { name: "Jump this move: Phoenix Hawk PXH-1" }));
    const south = { column: red.column, row: red.row + 1 };
    fireEvent.click(container.querySelector(`[data-hex="${String(south.column)},${String(south.row)}"]`) as Element);

    await vi.waitFor(() => {
      expect(held.boards.get(map.name)?.[0]).toMatchObject({ column: south.column, row: south.row, jumped: true, spent: 1, hexes: 1 });
    });
    // Walking, running and jumping need no roll on their own (p. 53).
    expect(within(container).queryByText(/makes a piloting skill roll/)).toBeNull();
    expect(within(container).getByText(/movement 5 left \(walk 6, run 9, jump 6; jumped 1 MP this turn\)/)).toBeTruthy();

    held.boards.set(map.name, [{ id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 3, role: "mech", weight: "heavy", move: 4, spent: 0 }]);
    cleanup();
    const again = await open();
    fireEvent.click(await within(again).findByRole("button", { name: "Move Marauder MAD-3R" }));
    expect(within(again).queryByRole("button", { name: "Jump this move: Marauder MAD-3R" })).toBeNull();
  });

  it("rolls a piloting skill roll for a 'Mech that walks into water, from the turn's dice (p. 60)", async () => {
    const pond = setHex(setHex(emptyMap("Pond", 3, 3), 1, 2, { terrain: "depth-1" }), 1, 1, { terrain: "clear" });
    held.maps = [pond];
    held.boards.set("Pond", [{ id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: 1, row: 1, facing: 3, role: "mech", weight: "heavy", move: 4, spent: 0 }]);
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Map"), { target: { value: "Pond" } });
    expect(await within(container).findByText(/1\. Marauder MAD-3R/)).toBeTruthy();
    fireEvent.click(within(container).getByRole("button", { name: "Move Marauder MAD-3R" }));
    fireEvent.click(container.querySelector('[data-hex="1,2"]') as Element);

    expect(
      await within(container).findByText(/Marauder MAD-3R makes a piloting skill roll for entering Depth 1 water \(p\. 60\): Piloting 5 - 1 = 4; rolled \d+, (and keeps its feet|and falls)/),
    ).toBeTruthy();
    // 1 MP to enter, +1 for Depth 1 water and +1 for the level down (pp. 48, 52).
    await vi.waitFor(() => {
      expect(held.boards.get("Pond")?.[0]).toMatchObject({ column: 1, row: 2, spent: 3 });
    });
  });

  it("refuses a step that is not beside the unit, and says why", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);
    fireEvent.click(within(container).getByRole("button", { name: "Move Marauder MAD-3R" }));
    fireEvent.click(container.querySelector(`[data-hex="3,3"]`) as Element);

    expect(within(container).getByText("A unit moves one hex at a time, to a hex that shares an edge.")).toBeTruthy();
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)).not.toBeNull();
  });

  it("opens a shared table with its map and rules, not a board of its own", async () => {
    const container = await open();
    await share(container);
    expect(table.created).toEqual([{ game: "classic-board", state: undefined, options: { map: map.name, edition: "total-warfare", options: { enabled: [], settings: {} }, wait: 5 } }]);
    expect(table.saved).toEqual(["ABCDE"]);
    expect(within(container).getByText(/The table's board starts empty/)).toBeTruthy();
  });

  it("sends a move as an order and draws the board the server answers with", async () => {
    table.opening = inPlay([redMech, blueMech]);
    const container = await open();
    await share(container);
    await vi.waitFor(() => {
      expect(unitOn(container, red)).not.toBeNull();
    });

    fireEvent.click(within(container).getByRole("button", { name: "Move Marauder MAD-3R" }));
    fireEvent.click(hexOf(container, { column: red.column, row: red.row + 1 }));
    await vi.waitFor(() => {
      expect(unitOn(container, { column: red.column, row: red.row + 1 })).not.toBeNull();
    });
    expect(table.sent).toEqual([
      { code: "ABCDE", action: { seat: 0, id: "board", order: { kind: "move", from: { column: red.column, row: red.row }, to: { column: red.column, row: red.row + 1 }, jump: false } }, state: undefined },
    ]);
    expect(unitOn(container, red)).toBeNull();
  });

  it("shows the server's sentence for a refused order and keeps the board the server holds", async () => {
    table.opening = { ...inPlay([redMech]), phase: "setup", accepted: [false, false] };
    const container = await open();
    await share(container);
    await vi.waitFor(() => {
      expect(unitOn(container, red)).not.toBeNull();
    });

    fireEvent.click(within(container).getByRole("button", { name: "Move Marauder MAD-3R" }));
    fireEvent.click(hexOf(container, { column: red.column, row: red.row + 1 }));
    expect(await within(container).findByText("The game has not started: both players must accept the forces.")).toBeTruthy();
    expect(unitOn(container, red)).not.toBeNull();
    expect(unitOn(container, { column: red.column, row: red.row + 1 })).toBeNull();
  });

  it("shows the table's board when the other player wrote first, and does not send the order again", async () => {
    table.opening = { ...inPlay([]), phase: "setup", accepted: [false, false] };
    const container = await open();
    await share(container);
    table.refuseNext = {
      status: 409,
      error: "Another player moved first. The table has been brought up to date.",
      then: () => {
        table.version = 2;
        table.state = { board: { ...(table.opening as ClassicBoard), units: [blueMech] } };
      },
    };
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    fireEvent.click(hexOf(container, red));

    expect(await within(container).findByText("Another player moved first. The table has been brought up to date.")).toBeTruthy();
    await vi.waitFor(() => {
      expect(unitOn(container, blue)).not.toBeNull();
    });
    expect(unitOn(container, red)).toBeNull();
    // Longer than one read of the table, which is when a kept change used to be sent again.
    await new Promise((done) => setTimeout(done, 3000));
    expect(table.sent).toHaveLength(1);
  }, 20000);

  it("says an older table server cannot keep the map board, and opens no table", async () => {
    table.refuseCreate = { status: 400, error: "That game is not one the table knows." };
    const container = await open();
    fireEvent.click(within(container).getByRole("button", { name: "Start a shared table" }));
    expect(await within(container).findByText("The shared map board needs the newer table server. You can keep playing on this device.")).toBeTruthy();
    expect(within(container).queryByText("Table ABCDE, seat 1.")).toBeNull();
    expect(table.saved).toEqual([]);
  });

  it("asks how long to wait for the other player", async () => {
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Wait for the other player"), { target: { value: "30" } });
    await share(container);
    expect(table.created[0]?.options).toMatchObject({ wait: 30 });
  });

  /** Types the code and presses Join, as a player coming back after a reload does. */
  const joinByCode = (container: HTMLElement): void => {
    fireEvent.change(within(container).getByLabelText("Room code"), { target: { value: "ABCDE" } });
    fireEvent.click(within(container).getByRole("button", { name: "Join a table" }));
  };

  it("takes its old seat again after a reload, without asking for a new one", async () => {
    table.stored = { seat: 0, token: "token-a" };
    table.state = { board: inPlay([redMech]) };
    const container = await open();
    joinByCode(container);
    expect(await within(container).findByText("Back at table ABCDE, seat 1.")).toBeTruthy();
    expect(within(container).getByText("Table ABCDE, seat 1.")).toBeTruthy();
    expect(unitOn(container, red)).not.toBeNull();
    expect(table.joins).toBe(0);
  });

  it("finds its seat again after the tab was closed, when the table takes nobody new", async () => {
    table.kept = { seat: 1, token: "token-b" };
    table.refuseJoin = { status: 409, error: "All seats at this table are taken." };
    table.state = { board: inPlay([redMech]) };
    const container = await open();
    joinByCode(container);
    expect(await within(container).findByText("Back at table ABCDE, seat 2.")).toBeTruthy();
    expect(unitOn(container, red)).not.toBeNull();
  });

  it("shows the waiting room until the other player is there", async () => {
    table.started = false;
    const container = await open();
    await share(container);
    expect(await within(container).findByRole("region", { name: "Waiting for players" })).toBeTruthy();
    expect(within(container).getByText(/1 of 2 players are here\./)).toBeTruthy();
  });

  it("lets the player who joins place for their own side while the forces are set up", async () => {
    table.state = startBoardRoom(["Kai", "Player 2"], { map: map.name });
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Room code"), { target: { value: "ABCDE" } });
    fireEvent.click(within(container).getByRole("button", { name: "Join a table" }));
    expect(await within(container).findByText("Table ABCDE, seat 2.")).toBeTruthy();

    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    fireEvent.click(hexOf(container, blue));
    await vi.waitFor(() => {
      expect(unitOn(container, blue)).not.toBeNull();
    });
    expect((table.state as ClassicState).board?.units[0]).toMatchObject({ side: 1, name: "Marauder MAD-3R" });
    expect((within(container).getByRole("button", { name: "Roll initiative" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("lets a seat move only its own side on a shared table", async () => {
    table.opening = inPlay([{ ...redMech, side: 1, column: blue.column, row: blue.row }]);
    const container = await open();
    await share(container);
    await vi.waitFor(() => {
      expect(unitOn(container, blue)).not.toBeNull();
    });

    // The seat is Red, so the Blue unit is not this player's to move.
    fireEvent.click(hexOf(container, blue));
    expect(within(container).getByText("Marauder MAD-3R belongs to Blue. Your seat moves Red.")).toBeTruthy();
    expect(within(container).getByText(/The other side's unit: your seat moves Red\./)).toBeTruthy();
    expect(within(container).queryByRole("button", { name: "Move Marauder MAD-3R" })).toBeNull();
    expect(table.sent).toHaveLength(0);
  });

  it("keeps a side to its own turn, and passes the turn on with End turn", async () => {
    held.boards.set(map.name, [
      { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 0, role: "mech", weight: "heavy", move: 4, spent: 0, weapons: [laser] },
    ]);
    const container = await open();
    expect(within(container).getByText("Red's turn, turn 1.")).toBeTruthy();
    expect(within(container).getByText("Initiative has not been rolled this turn.")).toBeTruthy();

    // The turn moves to Blue, so the Red unit waits.
    fireEvent.click(within(container).getByRole("button", { name: "End turn: pass it to the other side" }));
    expect(within(container).getByText("Blue's turn, turn 2.")).toBeTruthy();
    fireEvent.click(container.querySelector(`[data-hex="${String(red.column)},${String(red.row)}"]`) as Element);
    expect(within(container).getByText("It is Blue's turn.")).toBeTruthy();
    expect(within(container).queryByRole("button", { name: "Move Marauder MAD-3R" })).toBeTruthy();
  });

  it("sends every board change to the shared table as an order: place, turn, remove and clear", async () => {
    const container = await open();
    await share(container);

    const place = async (): Promise<void> => {
      fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
      fireEvent.click(hexOf(container, red));
      await vi.waitFor(() => {
        expect(unitOn(container, red)).not.toBeNull();
      });
    };
    await place();
    fireEvent.click(within(container).getByRole("button", { name: "Remove Marauder MAD-3R" }));
    await vi.waitFor(() => {
      expect(unitOn(container, red)).toBeNull();
    });
    await place();
    fireEvent.click(within(container).getByRole("button", { name: "Clear this map" }));
    await vi.waitFor(() => {
      expect(unitOn(container, red)).toBeNull();
    });
    expect(table.sent.map((one) => one.action.order?.kind)).toEqual(["place", "remove", "place", "clear"]);
    expect(table.sent.every((one) => one.state === undefined)).toBe(true);
  });

  it("sends the map chosen at a table as an order", async () => {
    held.maps = [emptyMap("Open ground", 6, 20)];
    const container = await open();
    await within(container).findByRole("option", { name: /^Open ground/ });
    await share(container);
    fireEvent.change(within(container).getByLabelText("Map"), { target: { value: "Open ground" } });
    await vi.waitFor(() => {
      expect((within(container).getByLabelText("Map") as HTMLSelectElement).value).toBe("Open ground");
    });
    expect(table.sent[0]?.action.order).toMatchObject({ kind: "map", name: "Open ground", file: { name: "Open ground", rows: 20 } });
  });

  it("fires at an enemy in range and shows the shot the server rolled", async () => {
    table.opening = inPlay([
      { ...redMech, column: 1, row: 1, facing: 0, weapons: [laser] },
      { ...blueMech, column: 3, row: 1 },
    ]);
    const container = await open();
    await share(container);
    await vi.waitFor(() => {
      expect(unitOn(container, { column: 1, row: 1 })).not.toBeNull();
    });

    fireEvent.click(within(container).getByRole("button", { name: "Fire Marauder MAD-3R" }));
    expect(within(container).getByText(/Marauder MAD-3R fires\. Pick an outlined enemy unit/)).toBeTruthy();
    fireEvent.click(container.querySelector('[data-hex="3,1"]') as Element);
    // By the fire button, and again in the table's log.
    expect(await within(container).findAllByText(/Marauder MAD-3R fires its Medium Laser at Stinger STG-3R \(short range, 2 hexes/)).toHaveLength(2);
    expect(table.sent[0]?.action.order).toEqual({ kind: "fire", from: { column: 1, row: 1 }, to: { column: 3, row: 1 } });
    expect(await within(container).findByText(/Has fired this turn\./)).toBeTruthy();
  });

  it("refuses a shot at an enemy beyond six hexes, and says how far it is", async () => {
    const blue = map.deploy[1].hexes[0]!;
    held.boards.set(map.name, [
      { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 0, role: "mech", weight: "heavy", move: 4, spent: 0, weapons: [smallLaser] },
      { id: "mech:s1", name: "Stinger STG-3R", tons: 20, side: 1, column: blue.column, row: blue.row, facing: 0, role: "mech", weight: "light", move: 4, spent: 0 },
    ]);
    const container = await open();
    fireEvent.click(within(container).getByRole("button", { name: "Fire Marauder MAD-3R" }));
    fireEvent.click(container.querySelector(`[data-hex="${String(blue.column)},${String(blue.row)}"]`) as Element);

    expect(
      within(container).getByText(/Stinger STG-3R is \d+ hexes away\. The longest weapon on Marauder MAD-3R reaches 3 hexes\./),
    ).toBeTruthy();
    expect(within(container).getByText("Armour 12 of 12.")).toBeTruthy();
    expect(table.sent).toHaveLength(0);
  });

  it("takes the turn from the shared table, and only the seat whose side has it may end it", async () => {
    table.opening = inPlay([redMech], { turn: { turn: 2, active: 1, seed: 3, initiative: { red: 4, blue: 9 } } });
    const container = await open();
    await share(container);
    expect(await within(container).findByText("Blue's turn, turn 2.")).toBeTruthy();
    expect(within(container).getByText("Red rolled 4, Blue rolled 9. Blue won the initiative.")).toBeTruthy();
    // This seat moves Red, so on Blue's turn both buttons wait.
    expect((within(container).getByRole("button", { name: "Roll initiative" }) as HTMLButtonElement).disabled).toBe(true);
    expect((within(container).getByRole("button", { name: "End turn: pass it to the other side" }) as HTMLButtonElement).disabled).toBe(true);
    expect(within(container).getByText("Your seat moves Red. Wait for Blue to end the turn.")).toBeTruthy();
  });

  it("rolls initiative once a turn on a board kept on the device", async () => {
    held.boards.set(map.name, [
      { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 0, role: "mech", weight: "heavy", move: 4, spent: 0 },
    ]);
    const container = await open();
    const roll = within(container).getByRole("button", { name: "Roll initiative" }) as HTMLButtonElement;
    expect(roll.disabled).toBe(false);
    fireEvent.click(roll);
    expect(roll.disabled).toBe(true);
    expect(within(container).queryByText("Initiative has not been rolled this turn.")).toBeNull();
  });

  it("leaves this device's own board alone at a table, and brings it back on leaving", async () => {
    held.boards.set(map.name, [{ ...redMech, facing: 2 }]);
    const container = await open();
    await vi.waitFor(() => {
      expect(unitOn(container, red)).not.toBeNull();
    });
    await share(container);
    await vi.waitFor(() => {
      expect(unitOn(container, red)).toBeNull();
    });
    expect(held.boards.get(map.name)).toHaveLength(1);
    fireEvent.click(within(container).getByRole("button", { name: "Leave this table" }));
    await vi.waitFor(() => {
      expect(unitOn(container, red)).not.toBeNull();
    });
  });

  it("tells the server when the player leaves", async () => {
    const container = await open();
    await share(container);
    fireEvent.click(within(container).getByRole("button", { name: "Leave this table" }));
    expect(table.asked).toEqual(["leave"]);
  });

  it("does not send an order still waiting its turn once the player has left", async () => {
    let release = (): void => undefined;
    table.hold = new Promise<void>((done) => {
      release = done;
    });
    const container = await open();
    await share(container);
    fireEvent.change(within(container).getByLabelText("Unit"), { target: { value: "mech:m1" } });
    fireEvent.click(hexOf(container, red));
    fireEvent.click(hexOf(container, map.deploy[0].hexes[1]!));
    await vi.waitFor(() => {
      expect(table.sent).toHaveLength(1);
    });
    fireEvent.click(within(container).getByRole("button", { name: "Leave this table" }));
    release();
    await new Promise((done) => setTimeout(done, 100));
    expect(table.sent).toHaveLength(1);
  });

  it("shows no torso twist for a vehicle", async () => {
    table.opening = inPlay([{ ...redMech, name: "Rommel Tank", role: "vehicle" }]);
    const container = await open();
    await share(container);
    expect(await within(container).findByRole("button", { name: "Move Rommel Tank" })).toBeTruthy();
    expect(within(container).queryByRole("button", { name: "Twist left: Rommel Tank" })).toBeNull();
    expect(within(container).queryByRole("button", { name: "Torso forward: Rommel Tank" })).toBeNull();
  });

  it("plays a table an older page opened the old way, sending the board", async () => {
    table.game = "classic";
    table.state = { board: { map: map.name, units: [redMech], turn: { turn: 1, active: 1, seed: 1, initiative: null } } };
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Room code"), { target: { value: "ABCDE" } });
    fireEvent.click(within(container).getByRole("button", { name: "Join a table" }));
    expect(await within(container).findByText("Table ABCDE, seat 2.")).toBeTruthy();
    await vi.waitFor(() => {
      expect(unitOn(container, red)).not.toBeNull();
    });
    fireEvent.click(within(container).getByRole("button", { name: "End turn: pass it to the other side" }));
    await vi.waitFor(() => {
      expect(table.sent).toHaveLength(1);
    });
    expect(table.sent[0]?.action).toEqual({ seat: 1, id: "endTurn" });
    expect((table.sent[0]?.state as ClassicState).board).toMatchObject({ map: map.name, turn: { turn: 2, active: 0 }, units: [{ name: "Marauder MAD-3R" }] });
  });

  it("offers each seat its own side of a table's scenario, the ready units included", async () => {
    held.realCatalog = true;
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Scenario"), { target: { value: "bt-0102-hide-and-seek" } });
    const setUp = within(container).getByRole("button", { name: "Set up this scenario" });
    await waitFor(() => {
      fireEvent.click(setUp);
      expect(within(container).getByText(/Set up Hide and Seek/)).toBeTruthy();
    });
    await waitFor(() => {
      expect(container.querySelectorAll("[data-unit]")).toHaveLength(1);
    });
    await share(container);
    expect(table.created[0]?.options).toMatchObject({ scenario: "bt-0102-hide-and-seek", mapFile: { name: "Hide and Seek: Droman Avenue, Penobscot" } });
    // The Atlas is on the board when the scenario is set up on this device; the table starts empty, so it is offered.
    expect(await within(container).findByRole("option", { name: /Atlas AS7-D/ })).toBeTruthy();
    expect(within(container).queryByRole("option", { name: /\(Steiner mercenary/ })).toBeNull();
    expect((setUp as HTMLButtonElement).disabled).toBe(true);
  }, 30000);

  it("gives the player who joins a scenario table their own side's units", async () => {
    held.realCatalog = true;
    const scenario = scenarioById("bt-0102-hide-and-seek")!;
    table.state = startBoardRoom(["Kai", "Player 2"], { map: scenarioMapOf(scenario).name, mapFile: scenarioMapOf(scenario), scenario: scenario.id });
    const container = await open();
    fireEvent.change(within(container).getByLabelText("Room code"), { target: { value: "ABCDE" } });
    fireEvent.click(within(container).getByRole("button", { name: "Join a table" }));
    expect(await within(container).findByText("Table ABCDE, seat 2.")).toBeTruthy();
    expect((await within(container).findAllByRole("option", { name: /\(Steiner mercenary/ }, { timeout: 15000 })).length).toBeGreaterThan(0);
    expect(within(container).queryByRole("option", { name: /Atlas AS7-D/ })).toBeNull();
  }, 30000);

  it("shows both forces at a table in setup, and accepting them is an order", async () => {
    table.opening = { ...inPlay([redMech, blueMech]), phase: "setup", accepted: [false, true] };
    const container = await open();
    await share(container);
    expect(await within(container).findByText("Blue has accepted.")).toBeTruthy();
    fireEvent.click(within(container).getByRole("button", { name: "Accept both forces" }));
    expect(await within(container).findByRole("list", { name: "What happened at the table" })).toBeTruthy();
    expect(within(container).getByText("Both players accepted the forces. The game begins.")).toBeTruthy();
    expect(table.sent[0]?.action.order).toEqual({ kind: "accept", on: true });
  });

  it("reads the board this device kept, so a reload does not sweep the table", async () => {
    held.boards.set(map.name, [
      { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2, role: "mech", weight: "heavy", move: 4, spent: 0 },
    ]);
    const container = await open();
    expect(await within(container).findByText(/, facing South-east, movement 6 left \(walk 4, run 6; has not moved this turn\), heat 0\.$/)).toBeTruthy();
    expect(container.querySelector(`[data-unit="${String(red.column)},${String(red.row)}"]`)).not.toBeNull();
  });

  describe("with an optional rule switched on", () => {
    /** A long flat map, a Marauder with a medium laser and a Stinger fourteen hexes straight ahead: past the laser's nine hexes, in its front arc. */
    const openGround = (): void => {
      held.maps = [emptyMap("Open ground", 6, 20)];
      held.boards.set("Open ground", [
        { id: "mech:m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: 2, row: 18, facing: 0, role: "mech", weight: "heavy", move: 4, spent: 0, weapons: [laser] },
        { id: "mech:s1", name: "Stinger STG-3R", tons: 20, side: 1, column: 2, row: 4, facing: 3, role: "mech", weight: "light", move: 4, spent: 0 },
      ]);
    };

    it("lets the shot reach past long range once the rule is on", async () => {
      openGround();
      const container = await open();
      fireEvent.change(within(container).getByLabelText("Map"), { target: { value: "Open ground" } });
      expect(await within(container).findByText(/Marauder MAD-3R \(.*\), Red, column 2, row 18/)).toBeTruthy();

      fireEvent.click(within(container).getByRole("button", { name: "Fire Marauder MAD-3R" }));
      fireEvent.click(container.querySelector('[data-hex="2,4"]') as Element);
      expect(within(container).getByText(/Stinger STG-3R is 14 hexes away\. The longest weapon on Marauder MAD-3R reaches 9 hexes\./)).toBeTruthy();

      fireEvent.click(within(container).getByLabelText("Extended range: extreme and maximum range"));
      await vi.waitFor(() => {
        expect(held.options.get("Open ground")).toEqual({ enabled: ["extended-range-0103-a"], settings: {} });
      });
      fireEvent.click(container.querySelector('[data-hex="2,4"]') as Element);
      expect(
        within(container).getByText(/Marauder MAD-3R fires its Medium Laser at Stinger STG-3R \(extreme range, 14 hexes, [^)]*\): Gunnery 4 \+ extreme range 8 \(p\. 46\) = 12; rolled \d+/),
      ).toBeTruthy();
    });

    it("sends the choice of an optional rule to a shared table and ticks it from the reply", async () => {
      const container = await open();
      await share(container);
      fireEvent.click(within(container).getByLabelText("Extended range: extreme and maximum range"));
      await vi.waitFor(() => {
        expect((within(container).getByLabelText("Extended range: extreme and maximum range") as HTMLInputElement).checked).toBe(true);
      });
      expect(table.sent[0]?.action.order).toEqual({ kind: "options", selection: { enabled: ["extended-range-0103-a"], settings: {} } });
    });

    it("takes the choice the other device sent, so both seats play by the same rules", async () => {
      openGround();
      held.options.set("Open ground", { enabled: ["low-gravity-0103-b"], settings: { "low-gravity-0103-b": { gravity: 0.12 } } });
      const container = await open();
      fireEvent.change(within(container).getByLabelText("Map"), { target: { value: "Open ground" } });
      expect(((await within(container).findByLabelText("Low gravity: faster running and jumping, recoil below .4 G")) as HTMLInputElement).checked).toBe(true);
      expect((within(container).getByLabelText("Surface gravity (G)") as HTMLInputElement).value).toBe("0.12");
      // The Running MP grows by the full .2 G steps under 1 G: walk 4, run 6 + 4.
      expect(await within(container).findByText(/Marauder MAD-3R .*movement 10 left \(walk 4, run 10; has not moved this turn\)/)).toBeTruthy();
    });
  });
});
