// Copying a combat vehicle, or an OmniVehicle chassis, to another edition: a new unit under the target with nothing taken out, and a list of everything the target does not have, from
// the same answers the vehicle checks use. Built on the shared functions (`copyTargets`, `fitToEdition`, the chassis copy of rules/omni-core.ts).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { copyTargets } from "../copy-edition";
import { copyVehicleChassisToEdition, copyVehicleToEdition } from "./copy";
import { newVehicleChassis, vehicleOmni } from "./omni";
import { newVehicleRecord } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const mount = (id: string, equipmentId: string, location: string, amount?: number): VehicleMount => ({ id, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) });
const record = (editionId: string, patch: Partial<VehicleRecord> = {}): VehicleRecord => ({
  ...newVehicleRecord({ id: "v", chassis: "Anvil", model: "A1", editionId, year: editionId === MR ? null : 3060, rulesLevel: "standard", motive: "tracked", tons: 50, cruise: 3 }),
  ...patch,
});
const whats = (lacks: { what: string }[]) => lacks.map((l) => l.what);

describe("where a vehicle may be copied", () => {
  it("is every other offered edition that builds vehicles, both ways", () => {
    expect(copyTargets(TW, "vehicle").map((e) => e.id)).toEqual(["bcr-tm", MR, "master-rules-1998", "rules-of-warfare", "compendium-1990", "manual-1987", "second-edition"]);
    expect(copyTargets(MR, "vehicle").map((e) => e.id)).toEqual(["bcr-tm", TW, "master-rules-1998", "rules-of-warfare", "compendium-1990", "manual-1987", "second-edition"]);
  });
});

describe("what a vehicle lacks under another edition", () => {
  it("what a vehicle lacks under another edition", () => {
    // names a motive type, an engine, an armor type, items and a tech base the target does not have
    {
      const wide = record(TW, { motive: "wige", techBase: "mixed", engine: { type: "compact" }, armor: { type: "hardened", tons: 5, points: {} }, mounts: [mount("w", "light-ppc-is", "f"), mount("m", "masc-is", "body")], cruise: 5, tons: 40 });
      expect(whats(copyVehicleToEdition(wide, MR, catalog).lacks)).toEqual(["Wing-in-Ground Effect (WiGE) type", "Mixed technology", "Year", "Compact Fusion engine", "Hardened armor", "Light PPC", "MASC"]);
    }
    // is the same list from the Omni family's own lacksOf, each as a Lack with the same names
    {
      const wide = record(TW, { engine: { type: "compact" }, mounts: [mount("w", "light-ppc-is", "f")] });
      expect(whats(vehicleOmni.lacksOf(wide, MR, catalog))).toEqual(["Year", "Compact Fusion engine", "Light PPC"]);
    }
    // names what only the edition prints when it goes the other way, and no Inner Sphere item for a Clan vehicle that no longer borrows it
    {
      const longTom = record(MR, { techBase: "clan", mounts: [mount("w", "ammo-swarm-i-clan", "f")] });
      const found = copyVehicleToEdition(longTom, TW, catalog).lacks;
      expect(found.filter((l) => l.what !== "A year")).toEqual([{ what: "Swarm-I LRM Ammo", why: "Only Master Rules, Revised prints it." }]);
      const clan = record(TW, { techBase: "clan", mounts: [mount("w", "medium-laser-is", "f")], year: 3060 });
      expect(copyVehicleToEdition(clan, MR, catalog).lacks.filter((l) => l.what === "Medium Laser")).toEqual([{ what: "Medium Laser", why: "No Inner Sphere equipment for a Clan vehicle." }]);
    }
    // says nothing of a vehicle the target has everything of
    {
      expect(copyVehicleToEdition(record(MR, { mounts: [mount("w", "medium-laser-is", "f")] }), "bcr-tm", catalog).lacks.map((l) => l.what)).toEqual(["A year"]);
    }
  });
});

describe("the copy of a vehicle", () => {
  it("the copy of a vehicle", () => {
    // is a new unit under the target with a new id and (copy) after the model, nothing removed, the OFFICIAL mark dropped, and the source untouched
    {
      const source = record(TW, { official: { status: "official", book: "TechManual", design: "x" }, engine: { type: "compact" }, mounts: [mount("w", "light-ppc-is", "f")], era: "clan-invasion", rulesLevel: "advanced" });
      const before = structuredClone(source);
      const { record: copy } = copyVehicleToEdition(source, MR, catalog);
      expect(source).toEqual(before);
      expect(copy.id).not.toBe(source.id);
      // The Light PPC and the compact engine are on no list of the edition, so the copy is at the level its lists open at.
      expect(copy).toMatchObject({ editionId: MR, year: null, rulesLevel: "unlimited", name: { chassis: "Anvil", model: "A1 (copy)" }, engine: { type: "compact" } });
      expect(copy.era).toBeUndefined();
      expect(copy.official).toBeUndefined();
      expect(copy.mounts.map((m) => m.equipmentId)).toEqual(["light-ppc-is"]);
    }
    // takes, into an edition that asks levels, the lowest level that accepts what the vehicle carries
    {
      expect(copyVehicleToEdition(record(MR), TW, catalog).record.rulesLevel).toBe("standard");
      expect(copyVehicleToEdition(record(MR, { mounts: [mount("w", "arrow-iv-is", "f")] }), TW, catalog).record.rulesLevel).toBe("advanced");
    }
    // keeps the source's own level between editions that both ask for one
    {
      expect(copyVehicleToEdition(record(TW, { rulesLevel: "experimental" }), "bcr-tm", catalog).record.rulesLevel).toBe("experimental");
    }
  });
});

describe("the copy of an OmniVehicle chassis", () => {
  const chassis = (editionId: string, motive: "hover" | "wige" = "hover", item = "light-ppc-is") => {
    const made = newVehicleChassis({ id: "o", chassis: "Pod", motive, tons: 30, cruise: 5, techBase: "inner-sphere", year: editionId === MR ? null : 3060, rulesLevel: "standard" }, editionId, "o", () => "p");
    return { ...made, configurations: [{ ...made.configurations[0]!, mounts: [mount("l", item, "f")] }, { id: "q", code: "A", mounts: [] }] };
  };
  it("the copy of an OmniVehicle chassis", () => {
    // keeps every configuration and its ids, gives a new id and the (copy) name, and lists what the base or any configuration lacks once
    {
      const { chassis: copy, lacks } = copyVehicleChassisToEdition(chassis(TW), MR, catalog);
      expect(copy).toMatchObject({ editionId: MR, rulesLevel: "unlimited", year: null, name: { chassis: "Pod (copy)" }, primaryId: "p" });
      expect(copy.id).not.toBe("o");
      expect(copy.configurations.map((c) => [c.id, c.code])).toEqual([["p", "Prime"], ["q", "A"]]);
      expect(whats(lacks)).toEqual(["Year", "Light PPC"]);
    }
    // says where the target builds no OmniVehicle of the type
    {
      expect(whats(copyVehicleChassisToEdition(chassis(TW, "wige"), MR, catalog).lacks)).toEqual(["Wing-in-Ground Effect (WiGE) type", "OmniVehicle", "Year", "Light PPC"]);
    }
    // goes back to the current rules at the lowest level its parts need, with a year to choose
    {
      const back = copyVehicleChassisToEdition(chassis(MR, "hover", "arrow-iv-is"), TW, catalog);
      expect(back.chassis).toMatchObject({ editionId: TW, rulesLevel: "advanced" });
      expect(whats(back.lacks)).toContain("A year");
    }
  });
});
