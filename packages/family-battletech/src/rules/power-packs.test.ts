// The reverse OmniMech (docs/house-rule-reverse-omnimech.md): a 'Mech whose engine pack swaps, Fan-made and never OFFICIAL.
import { beforeAll, describe, expect, it } from "vitest";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../data/pleiades-designs";
import { battleValue } from "./bv";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { copyToEdition } from "./copy-edition";
import { unitCost } from "./cost";
import { lowestLevelFor } from "./levels";
import type { MechRecord } from "./mech";
import { toMtf } from "./megamek/mtf-write";
import { mechAllowed } from "./omni";
import { pleiadesDesignOf } from "./pleiades-designs";
import { hasPowerPacks, installPack, installedPack, isDriveId, isPackMount, isSinkId, packCost, packRecords, powerPackBar, rearHatchLimits, removePack, startPowerPacks, withSparePack, withoutPowerPacks } from "./power-packs";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const design = (id: string, edition = "total-warfare") => pleiadesDesignOf(id, edition, catalog) as MechRecord;
const errors = (record: MechRecord) => runChecks(record, catalog).filter((finding) => finding.level !== "note").map((finding) => finding.message);

describe("what goes with a pack", () => {
  it("names every jump jet, UMU, supercharger and heat sink a 'Mech may mount, and nothing else", () => {
    const rows = catalog.all().filter((row) => row.units?.includes("mech") !== false);
    const drive = rows.filter((row) => isDriveId(row.id));
    const sinks = rows.filter((row) => isSinkId(row.id));
    expect(drive.filter((row) => row.kind !== "jump-jet").map((row) => row.id).sort()).toEqual(["supercharger-clan", "supercharger-is", "umu-clan", "umu-is"]);
    expect(rows.filter((row) => row.kind === "jump-jet" && !drive.includes(row)).map((row) => row.id)).toEqual([]);
    expect(sinks.filter((row) => row.kind !== "heat-sink").map((row) => row.id)).toEqual([]);
    expect(rows.filter((row) => row.kind === "heat-sink" && !sinks.includes(row)).map((row) => row.id)).toEqual([]);
  });

  it("leaves a heat sink in a limb with the frame", () => {
    const mount = { id: "a", equipmentId: "heat-sink-is", name: "Heat Sink", techBase: "inner-sphere" as const, slot: 0 };
    expect([isPackMount({ ...mount, location: "LT" }), isPackMount({ ...mount, location: "LL" }), isPackMount({ ...mount, location: null })]).toEqual([true, false, true]);
  });
});

describe("the Sparrow", () => {
  it("is one 'Mech with two packs: either sheet turns into the other, at its printed Battle Value and price", () => {
    for (const edition of ["total-warfare", "bcr-tm"]) {
      const ground = design("pleiades-sparrow-spa-1g", edition);
      const jump = design("pleiades-sparrow-spa-1j", edition);
      expect([ground, jump].map((record) => [installedPack(record)?.id, record.powerPacks?.map((pack) => pack.id)])).toEqual([["spa-1g", ["spa-1g", "spa-1j"]], ["spa-1j", ["spa-1g", "spa-1j"]]]);
      const swapped = installPack(ground, "spa-1j");
      expect([swapped.name.model, swapped.chassis, swapped.source, swapped.armor]).toEqual(["SPA-1J", jump.chassis, jump.source, jump.armor]);
      const places = (record: MechRecord) => record.mounts.map((mount) => `${String(mount.equipmentId)} ${String(mount.location)} ${String(mount.slot)}`).sort();
      expect(places(swapped)).toEqual(places(jump));
      expect([battleValue(swapped, catalog).baseBv, Math.round(unitCost(swapped, catalog).total)]).toEqual([496, 2_233_140]);
      expect(errors(swapped)).toEqual([]);
      // And back again, nothing lost.
      const back = installPack(swapped, "spa-1g");
      expect([back.name.model, places(back), battleValue(back, catalog).baseBv, back.source]).toEqual(["SPA-1G", places(ground), 514, ground.source]);
      expect(back.powerPacks).toEqual(ground.powerPacks);
    }
  });

  it("prices the packs as the post does: 546,000, and about 750,000 for the jump pack, over 3 million together", () => {
    const ground = design("pleiades-sparrow-spa-1g");
    expect([packCost(ground, "spa-1g", catalog), packCost(ground, "spa-1j", catalog)]).toEqual([546_000, 748_800]);
    expect(unitCost(ground, catalog).total + packCost(ground, "spa-1j", catalog)).toBe(3_169_140);
  });

  it("fits the hatch with nothing to spare", () => {
    const ground = design("pleiades-sparrow-spa-1g");
    expect(rearHatchLimits(ground).map(({ location, limit }) => [location, limit, ground.armor[location]?.rear])).toEqual([["CT", 3, 3], ["LT", 2, 2], ["RT", 2, 2]]);
    const thick = structuredClone(ground);
    thick.armor.CT = { front: 9, rear: 4 };
    expect(errors(thick)).toEqual(["The Center Torso has 4 points of rear armor; behind a power pack's hatch it may have 3 (a third of its internal structure)."]);
  });
});

describe("a player's own reverse OmniMech", () => {
  /** A plain 'Mech of no packs: the Bishop, with thin rear armor. */
  const plain = (): MechRecord => ({ ...design("pleiades-sparrow-spa-1g"), id: "mine", powerPacks: undefined });

  it("starts with its own engine as the one pack, takes more, and goes back to a plain 'Mech", () => {
    const record = plain();
    delete record.powerPacks;
    const one = startPowerPacks(record);
    const two = withSparePack(one, "City pack");
    expect([hasPowerPacks(record), installedPack(two)?.name, two.powerPacks?.map((pack) => [pack.id, pack.name, pack.stored === undefined])]).toEqual([false, "Pack 1", [["pack-1", "Pack 1", true], ["pack-2", "City pack", false]]]);
    expect(errors(two)).toEqual([]);
    expect(packRecords(two).map(({ record: built }) => installedPack(built)?.id)).toEqual(["pack-1", "pack-2"]);
    expect(packRecords(record)).toEqual([{ pack: undefined, record }]);
    // The installed pack stays on the list; the spare can go.
    expect(removePack(two, "pack-1").powerPacks).toHaveLength(2);
    expect(removePack(two, "pack-2").powerPacks).toHaveLength(1);
    expect(withoutPowerPacks(two)).toEqual(record);
  });

  it("checks every pack, and names the one that does not fit", () => {
    const two = withSparePack(startPowerPacks(plain()), "Big pack");
    const spare = two.powerPacks?.[1]?.stored;
    if (spare === undefined) throw new Error("no spare");
    spare.engine.rating = 270;
    const found = errors(two);
    expect(found.length).toBeGreaterThan(0);
    for (const message of found) expect(message).toMatch(/^With power pack "Big pack": /);
    spare.engine = { type: "xl", rating: 210 };
    expect(errors(two)).toContain('Power pack "Big pack" has another type of engine than the one installed; every pack of a \'Mech has the same type.');
  });

  it("keeps the numbers of its items apart when the frame has changed since the pack was shelved", () => {
    const two = withSparePack(startPowerPacks(plain()), "Other");
    const taken = two.powerPacks?.[1]?.stored?.mounts[0]?.id ?? "";
    two.mounts = [...two.mounts.filter((mount) => !isPackMount(mount)), { id: taken, equipmentId: "small-laser-is", name: "Small Laser", techBase: "inner-sphere", location: "RA", slot: 4 }];
    const swapped = installPack(two, "pack-2");
    expect(new Set(swapped.mounts.map((mount) => mount.id)).size).toBe(swapped.mounts.length);
  });

  it("is for BattleMechs of the current editions, at Fan-made level, and cannot be an OmniMech too", () => {
    const record = startPowerPacks(plain());
    expect(powerPackBar(record)).toBeNull();
    expect(powerPackBar({ ...record, unitType: "industrialmech" })).toMatch(/Only a BattleMech/);
    expect(powerPackBar({ ...record, unitType: "omnimech" })).toMatch(/OmniMech/);
    expect(powerPackBar({ ...record, editionId: "master-rules-revised" })).toMatch(/current editions/);
    expect(lowestLevelFor(record, catalog)).toBe("fan-made");
    expect(mechAllowed(record).ok).toBe(false);
    const jetInLeg = structuredClone(installPack(design("pleiades-sparrow-spa-1j"), "spa-1j"));
    const jet = jetInLeg.mounts.find((mount) => mount.equipmentId === "jump-jet-is");
    if (jet) Object.assign(jet, { location: "LL", slot: 4 });
    expect(errors(jetInLeg)).toContain("Jump Jet is part of the power pack, so it must sit in a torso.");
  });

  it("keeps its packs in a copy to the other current edition, and the installed one in any other copy or a MegaMek file", () => {
    const sparrow = design("pleiades-sparrow-spa-1g");
    expect(copyToEdition(sparrow, "bcr-tm", catalog).record.powerPacks).toHaveLength(2);
    const old = copyToEdition(sparrow, "master-rules-revised", catalog);
    expect([old.record.powerPacks, old.lacks.some((lack) => lack.what === "Swappable power packs")]).toEqual([undefined, true]);
    expect(toMtf(sparrow, catalog).warnings.filter((line) => line.startsWith("Power pack not written"))).toHaveLength(1);
  });

  it("leaves every other Pleiades 'Mech without packs", () => {
    const packed = PLEIADES_DESIGNS.filter((spec) => spec.family === "mech" && hasPowerPacks(design(pleiadesDesignId(spec)))).map((spec) => spec.name);
    expect(packed).toEqual(["Sparrow SPA-1G", "Sparrow SPA-1J"]);
  });
});
