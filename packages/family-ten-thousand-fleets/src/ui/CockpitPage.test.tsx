import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { playUnitFor } from "../data/counters";
import { sampleUnitById } from "../rules/data";
import CockpitPage from "./CockpitPage";
import { openTkfStorage, type PlayState } from "./storage";

const tyro = sampleUnitById("t3-tyro")!;
const culverin = sampleUnitById("a3-culverin")!;

const battle: PlayState = {
  turn: 2,
  phase: "attack",
  terrainId: "countryside",
  starClass: "m",
  scenarioId: "academy-duel",
  units: {
    "t3-tyro": { ...playUnitFor(tyro), position: { col: 1, row: 3 }, heading: 1 },
    pronghorn: { ...playUnitFor(sampleUnitById("pronghorn")!), position: { col: 0, row: 3 }, heading: 1 },
    "a3-culverin": { ...playUnitFor(culverin), position: { col: 4, row: 1 }, heading: 4 },
  },
  sides: { "t3-tyro": "blue", pronghorn: "blue", "a3-culverin": "red" },
  objectivesDone: {},
  log: [],
  minefields: [],
  activeUnitId: "t3-tyro",
};

beforeEach(async () => {
  globalThis.indexedDB = new IDBFactory();
  const storage = await openTkfStorage();
  await storage.savePlay(battle);
});

afterEach(cleanup);

describe("the cockpit", () => {
  it("reads the seated record: armour, batteries, mounts and the range to the target", async () => {
    render(
      <MemoryRouter>
        <CockpitPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Cockpit: T-3 Tyro" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Armour" })).toBeTruthy();
    expect(screen.getByText(/of 4 charge/)).toBeTruthy();
    expect(screen.getByRole("img", { name: /Armour: Front/ })).toBeTruthy();
    expect(screen.getByText(/Strikes/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Fire / })).toBeTruthy();
  });

  it("twists the torso and says which arc that presents", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CockpitPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Cockpit: T-3 Tyro" });
    await user.click(screen.getByRole("button", { name: "Twist 15 degrees right" }));
    expect(await screen.findByText(/\+15°/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Centre" }));
    expect(await screen.findByText(/0° · presents/)).toBeTruthy();
  });

  it("lists the lance and lets the pilot take another seat in it", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CockpitPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Cockpit: T-3 Tyro" });
    expect(screen.getByRole("heading", { name: "Lance" })).toBeTruthy();
    expect(screen.getByText(/2 in the lance/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Take the seat of Pronghorn APC" }));
    expect(await screen.findByRole("heading", { name: "Cockpit: Pronghorn APC" })).toBeTruthy();
  });

  it("fires the mount and spends its ammunition in the record", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CockpitPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Cockpit: T-3 Tyro" });
    await user.click(screen.getByRole("button", { name: /^Fire / }));

    expect(await screen.findByText(/fires .* at A-3 Culverin/)).toBeTruthy();
    await waitFor(async () => {
      const storage = await openTkfStorage();
      const play = await storage.getPlay();
      expect(play?.units["t3-tyro"]?.counters.ammo["light-autocannon"]).toBeLessThan(1200);
    });
  });
});
