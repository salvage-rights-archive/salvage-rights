// The base unit types of the team's transformable samples must be choosable and startable in the Classic builder under
// every edition whose books print them. See docs/fan-tro-transformables.md section 6.
import "fake-indexeddb/auto";
import { cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { checkVehicle } from "../../rules/vehicle/checks";
import { engineRating, engineWeight, flankMP, itemFacts, liftTons, newVehicleRecord, vehicleTally } from "../../rules/vehicle/vehicle";
import { vehicleCost } from "../../rules/vehicle/cost";
import { vehicleBv } from "../../rules/vehicle/bv";
import { offeredEquipment } from "../vehicle/edit";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import HomePage from "../HomePage";
import { openAeroStorage } from "../aero/storage";
import { openFamilyStorage } from "../storage";
import { openVehicleStorage } from "../vehicle/storage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

const CURRENT = ["total-warfare", "bcr-tm"];

/** Every motive type each edition offers on the vehicle page, in table order. */
// The current editions also list the conventional fighter with the combat vehicles (owner's ruling, 2026-12-20); it is built in the AeroTech editor.
const VEHICLE_EDITIONS: Record<string, string[]> = {
  "total-warfare": ["tracked", "wheeled", "hover", "wige", "vtol", "naval", "hydrofoil", "submarine", "conventional-fighter"],
  "bcr-tm": ["tracked", "wheeled", "hover", "wige", "vtol", "naval", "hydrofoil", "submarine", "conventional-fighter"],
  "master-rules-revised": ["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"],
  "master-rules-1998": ["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"],
  "rules-of-warfare": ["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"],
  "compendium-1990": ["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"],
  "manual-1987": ["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"],
  "second-edition": ["tracked", "wheeled", "hover"],
};

const BOAT_EDITIONS = Object.keys(VEHICLE_EDITIONS).filter((edition) => edition !== "second-edition");

const HULLS = BOAT_EDITIONS.flatMap((edition) =>
  ([
    ["hydrofoil", 8],
    ["submarine", 4],
  ] as const).map(([motive, cruise]) => [edition, motive, cruise] as const),
);

const renderHome = (query = "") => render(<MemoryRouter initialEntries={[`/${query}`]}><HomePage /></MemoryRouter>);

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(cleanup);

describe("Fan TROs samples in the Classic builder", () => {
  it.each(Object.entries(VEHICLE_EDITIONS))("%s offers every vehicle motive the samples need", async (edition, expected) => {
    const user = userEvent.setup();
    renderHome("?type=vehicle");
    await user.selectOptions(await screen.findByLabelText("Edition"), edition);
    const form = await screen.findByRole("form", { name: "Build a new one" });
    const kind = within(form).getByLabelText<HTMLSelectElement>("Kind");
    expect([...kind.options].map((option) => option.value)).toEqual(expected);
  });

  it.each(HULLS)("%s starts the Moat's %s hull at 30 tons", async (edition, motive, cruise) => {
    const user = userEvent.setup();
    renderHome("?type=vehicle");
    await user.selectOptions(await screen.findByLabelText("Edition"), edition);
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.selectOptions(within(form).getByLabelText("Kind"), motive);
    await user.type(within(form).getByLabelText("Name"), "Moat");
    const tons = within(form).getByLabelText("Tonnage");
    await user.clear(tons);
    await user.type(tons, "30");
    const mp = within(form).getByLabelText("Cruising MP");
    await user.clear(mp);
    await user.type(mp, String(cruise));
    if (CURRENT.includes(edition)) await user.type(within(form).getByLabelText("Year"), "3152");
    const start = within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" });
    await waitFor(() => expect(start.disabled).toBe(false));
    await user.click(start);
    await waitFor(async () => {
      const [entry] = await (await openVehicleStorage()).list();
      expect(entry?.record).toMatchObject({
        editionId: edition,
        motive,
        tons: 30,
        cruise,
        name: { chassis: "Moat" },
        engine: { type: "standard" },
      });
    });
  });

  it("matches the Moat base hull figures in the rules in every edition that builds hydrofoils and submarines", async () => {
    const catalog = await loadCatalog();
    for (const editionId of BOAT_EDITIONS) {
      for (const [motive, cruise, flank] of [["hydrofoil", 8, 12], ["submarine", 4, 6]] as const) {
        const base = newVehicleRecord({
          editionId,
          motive,
          tons: 30,
          cruise,
          year: CURRENT.includes(editionId) ? 3152 : null,
          rulesLevel: "fan-made",
        });
        const record: VehicleRecord = {
          ...base,
          engine: { type: "standard" },
          turret: true,
          armor: { type: "standard", tons: 8, points: { f: 36, l: 24, r: 24, b: 20, t: 24 } },
          mounts: [
            { id: "ml-1", equipmentId: "medium-laser-is", name: "Medium Laser", location: "t" },
            { id: "ml-2", equipmentId: "medium-laser-is", name: "Medium Laser", location: "t" },
            { id: "srm-4", equipmentId: "srm-4-is", name: "SRM 4", location: "f" },
            { id: "srm-ammo", equipmentId: "ammo-srm-4-is", name: "SRM 4 Ammo", location: "body", amount: 1 },
            { id: "lrm-5", equipmentId: "lrm-5-is", name: "LRM 5", location: "f" },
            { id: "lrm-ammo", equipmentId: "ammo-lrm-5-is", name: "LRM 5 Ammo", location: "body", amount: 1 },
            { id: "conversion-gear", equipmentId: "conversion-gear-is", name: "Conversion Gear", location: "body", amount: 5 },
          ],
        };
        expect(engineRating(record), `${editionId} ${motive}`).toBe(90);
        expect(engineWeight(record), `${editionId} ${motive}`).toBe(4.5);
        expect(liftTons(record), `${editionId} ${motive}`).toBe(3);
        expect(flankMP(record), `${editionId} ${motive}`).toBe(flank);
        expect(vehicleTally(record, catalog).total, `${editionId} ${motive}`).toBe(30);
        const errors = checkVehicle(record, catalog).filter((finding) => finding.level === "error");
        expect(errors, `${editionId} ${motive}`).toEqual([]);
      }
    }
  });

  it.each(CURRENT)("%s starts an 80-ton tripod 'Mech at Advanced rules", async (edition) => {
    const user = userEvent.setup();
    renderHome("?type=mech");
    await user.selectOptions(await screen.findByLabelText("Edition"), edition);
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.selectOptions(within(form).getByLabelText("Rules level"), "advanced");
    await user.type(within(form).getByLabelText("Year"), "3152");
    const config = within(form).getByLabelText<HTMLSelectElement>("Configuration");
    expect([...config.options].map((option) => option.value)).toContain("tripod");
    await user.selectOptions(config, "tripod");
    await user.type(within(form).getByLabelText("Name"), "Buttress");
    await user.selectOptions(within(form).getByLabelText("Tonnage"), "80");
    const start = within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" });
    await waitFor(() => expect(start.disabled).toBe(false));
    await user.click(start);
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: edition, configuration: "tripod", tons: 80, name: { chassis: "Buttress" } });
    });
  });

  it.each(["master-rules-revised", "master-rules-1998"])("%s does not offer superheavy weights at Experimental rules", async (edition) => {
    const user = userEvent.setup();
    renderHome("?type=mech");
    await user.selectOptions(await screen.findByLabelText("Edition"), edition);
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.selectOptions(within(form).getByLabelText("Rules level"), "experimental");
    const tons = within(form).getByLabelText<HTMLSelectElement>("Tonnage");
    expect([...tons.options].map((option) => option.value)).not.toContain("150");
  });

  it.each(CURRENT)("%s starts a 150-ton superheavy 'Mech at Advanced rules", async (edition) => {
    const user = userEvent.setup();
    renderHome("?type=mech");
    await user.selectOptions(await screen.findByLabelText("Edition"), edition);
    const form = await screen.findByRole("form", { name: "Build a new one" });
    await user.selectOptions(within(form).getByLabelText("Rules level"), "advanced");
    await user.type(within(form).getByLabelText("Year"), "3152");
    const tons = within(form).getByLabelText<HTMLSelectElement>("Tonnage");
    expect([...tons.options].map((option) => option.value)).toContain("150");
    await user.selectOptions(tons, "150");
    await user.type(within(form).getByLabelText("Name"), "Redoubt");
    const start = within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" });
    await waitFor(() => expect(start.disabled).toBe(false));
    await user.click(start);
    await waitFor(async () => {
      const [entry] = await (await openFamilyStorage()).list();
      expect(entry?.record).toMatchObject({ editionId: edition, tons: 150, name: { chassis: "Redoubt" } });
    });
  });

  it.each(BOAT_EDITIONS)("%s offers Conversion Gear at Fan-made level for the Moat's hulls", async (edition) => {
    const catalog = await loadCatalog();
    const base = newVehicleRecord({ editionId: edition, motive: "hydrofoil", tons: 30, cruise: 8, year: CURRENT.includes(edition) ? 3152 : null, rulesLevel: "fan-made" });
    expect(offeredEquipment(base, catalog).map((row) => row.id)).toContain("conversion-gear-is");
    expect(offeredEquipment({ ...base, rulesLevel: "standard" }, catalog).map((row) => row.id)).not.toContain("conversion-gear-is");
  });

  it("weights Conversion Gear at 5, 10 or 15 percent of the hull, rounded up to the half ton", async () => {
    const catalog = await loadCatalog();
    for (const [hullTons, share, gearTons] of [[30, 5, 1.5], [50, 5, 2.5], [80, 10, 8], [150, 15, 22.5]] as const) {
      const record = newVehicleRecord({ editionId: "total-warfare", motive: "tracked", tons: hullTons, cruise: 4, year: 3152, rulesLevel: "fan-made" });
      const mount = { id: "gear", equipmentId: "conversion-gear-is", name: "Conversion Gear", location: "body", amount: share };
      expect([hullTons, share, itemFacts(mount, record, catalog).tons, itemFacts(mount, record, catalog).slots]).toEqual([hullTons, share, gearTons, 1]);
    }
  });

  it("prices Conversion Gear and its Battle Value by the gear's mass share", async () => {
    const catalog = await loadCatalog();
    const hull = newVehicleRecord({ editionId: "total-warfare", motive: "hydrofoil", tons: 30, cruise: 8, year: 3152, rulesLevel: "fan-made" });
    const plain: VehicleRecord = {
      ...hull,
      engine: { type: "standard" }, turret: true,
      armor: { type: "standard", tons: 8, points: { f: 36, l: 24, r: 24, b: 20, t: 24 } },
      mounts: [
        { id: "ml-1", equipmentId: "medium-laser-is", name: "Medium Laser", location: "t" },
        { id: "ml-2", equipmentId: "medium-laser-is", name: "Medium Laser", location: "t" },
        { id: "srm-4", equipmentId: "srm-4-is", name: "SRM 4", location: "f" },
        { id: "srm-ammo", equipmentId: "ammo-srm-4-is", name: "SRM 4 Ammo", location: "body", amount: 1 },
        { id: "lrm-5", equipmentId: "lrm-5-is", name: "LRM 5", location: "f" },
        { id: "lrm-ammo", equipmentId: "ammo-lrm-5-is", name: "LRM 5 Ammo", location: "body", amount: 1 },
      ],
    };
    const geared: VehicleRecord = { ...plain, mounts: [...plain.mounts, { id: "gear", equipmentId: "conversion-gear-is", name: "Conversion Gear", location: "body", amount: 5 }] };
    const plainCost = vehicleCost(plain, catalog);
    const gearCost = vehicleCost(geared, catalog);
    const line = gearCost.lines.find((l) => l.label === "Conversion gear");
    expect(line?.cost).toBeCloseTo(0.25 * (plainCost.total / plainCost.multiplier), 2);
    expect(gearCost.total / plainCost.total).toBeCloseTo(1.25, 2);
    expect(gearCost.unpriced.map((u) => u.name)).toEqual(["SRM 4 Ammo", "LRM 5 Ammo"]);
    const plainBv = vehicleBv(plain, catalog);
    const gearBv = vehicleBv(geared, catalog);
    expect(gearBv.lines.find((l) => l.label === "Conversion gear")).toMatchObject({ value: 1.1 });
    expect(gearBv.total / plainBv.total).toBeCloseTo(1.1, 2);
    expect(gearBv.complete).toBe(true);
  });

  it("starts a 150-ton Small Craft under the current rules", async () => {
    const user = userEvent.setup();
    renderHome("?type=aero");
    const form = await screen.findByRole("form", { name: "Build a new one" });
    const kind = within(form).getByLabelText<HTMLSelectElement>("Kind");
    expect([...kind.options].map((option) => option.value)).toContain("small-craft");
    await user.selectOptions(kind, "small-craft");
    await user.type(within(form).getByLabelText("Name"), "Redoubt");
    const tons = within(form).getByLabelText("Tonnage");
    await user.clear(tons);
    await user.type(tons, "150");
    const thrust = within(form).getByLabelText("Safe Thrust");
    await user.clear(thrust);
    await user.type(thrust, "3");
    await user.type(within(form).getByLabelText("Year"), "3152");
    const start = within(form).getByRole<HTMLButtonElement>("button", { name: "Start building" });
    await waitFor(() => expect(start.disabled).toBe(false));
    await user.click(start);
    await waitFor(async () => {
      const [entry] = await (await openAeroStorage()).list();
      expect(entry?.record).toMatchObject({ unitType: "small-craft", tons: 150, name: { chassis: "Redoubt" } });
    });
  });
});
