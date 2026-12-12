// BattleTechnology issues 20 and 21 (slice C): the Clytemnestra, the Puffing Dragon, the Avatar, the Shadow Hawk Spy and the Rattlesnake (both configurations), built from their stat blocks.
import { beforeAll, describe, expect, it } from "vitest";
import { magazineDesignId, magazineEditionsOf, magazineListFor } from "../data/battletechnology-designs";
import type { MagazineMechSpec } from "../data/battletechnology-designs";
import { DESIGNS, ITEMS } from "../data/bt16-21/group-c";
import { isPrintCorrection, isUndetermined } from "../data/print-correction";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { layout, weights } from "./mech";
import type { MechRecord } from "./mech";
import { magazineDesignOf } from "./battletechnology-designs";
import { officialState } from "./official";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const SPECS = DESIGNS as readonly MagazineMechSpec[];
const EDITIONS = ["compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998", "master-rules-revised", "total-warfare", "bcr-tm"];
const armorSum = (spec: MagazineMechSpec): number => Object.values(spec.armor).reduce<number>((sum, plate) => sum + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);
const idOf = (model: string): string => magazineDesignId(SPECS.find((spec) => spec.model === model) as MagazineMechSpec);
const mech = (model: string, edition: string): MechRecord => magazineDesignOf(idOf(model), edition, catalog) as MechRecord;

// [model, total tons the rules give the printed parts, armor points of the locations, heat sinks, armor factor the sheet prints]
const TOTALS: [string, number, number, number, number][] = [
  ["SA-CTP-005", 65, 170, 11, 170],
  ["DRG-2N", 59, 144, 10, 144],
  ["AVT-7A", 80, 182, 10, 144],
  ["SHD-5S", 55, 183, 13, 184],
  ["JR7-31P", 35, 116, 11, 116],
  ["JR7-31P-8ML", 35, 116, 11, 116],
];

describe("issues 20 and 21: the printed totals", () => {
  it("reproduces each sheet's tonnage, armor and heat sinks, the Clytemnestra, Spy and Rattlesnake making exactly their tonnage and the Avatar carrying its armor slip and the Dragon its reconstructed armor", () => {
    expect(SPECS.map((spec) => spec.model)).toEqual(TOTALS.map(([model]) => model));
    for (const [model, total, armor, sinks, factor] of TOTALS) {
      const spec = SPECS.find((one) => one.model === model) as MagazineMechSpec;
      const unit = mech(model, "master-rules-1998");
      expect([model, weights(unit, catalog.factsOf).total, armorSum(spec), unit.chassis.heatSinks.count, spec.armorFactor]).toEqual([model, total, armor, sinks, factor]);
      expect(layout(unit, catalog.factsOf).unplaced, model).toEqual([]);
      expect(layout(unit, catalog.factsOf).conflicts, model).toEqual([]);
      // Where the locations do not add to the printed factor, the slip says so. The Avatar's is a correction (the page's masses close on the 182 points, 2026-12-12); the others keep the print (undetermined). The Dragon's locations add to its 144.
      if (armor !== factor) {
        const armorSlips = (spec.slips ?? []).filter((slip) => slip.includes("armor factor"));
        expect(armorSlips.length, model).toBeGreaterThan(0);
        expect(armorSlips.every((slip) => (model === "AVT-7A" ? isPrintCorrection(slip) : isUndetermined(slip) && !isPrintCorrection(slip))), model).toBe(true);
      }
    }
  });

  it("weighs the Avatar 80.0 tons under the rules of 1994 (owner rulings 2026-12-12): the 182 points, the rules' 7-ton PPC, the table's 5.0 tons of rounds, a 15-ton Arrow IV and the text's ton of ferro-fibrous armor over the canisters", () => {
    // The page's masses (issue 21, p. 39): structure 8.0, engine 22.5, gyro 4.0, cockpit 3.0, PPC 8.0, three lasers 3.0, rounds 2.5 + 2.5, Arrow IV 15 (rules, the table prints none), armor 182 / 16.
    const armorTons = Math.ceil((182 / 16) * 2) / 2;
    const rest = 8 + 22.5 + 4 + 3 + 3 + 15 + armorTons;
    // The table closes at 80 with its 8.0-ton PPC; the rules' 7 tons leave 79 until the text's ton of ferro-fibrous armor is added; the sheet's nine tons of rounds would make 83 (84 with the ton).
    expect([armorTons, rest + 8 + 5, rest + 7 + 5, rest + 7 + 5 + 1, rest + 7 + 9]).toEqual([11.5, 80, 79, 80, 83]);
    const avatar = mech("AVT-7A", "master-rules-1998");
    expect(avatar.mounts.filter((mount) => mount.equipmentId === "ammo-arrow-iv-is")).toHaveLength(5);
    expect(avatar.mounts.find((mount) => mount.equipmentId === "er-ppc-is")).toBeDefined();
    expect(weights(avatar, catalog.factsOf).total).toBe(80);
    // The ton is a weight-only row of the text (p. 38), carried in an arm, with no slots and no armor points.
    expect(avatar.mounts.filter((mount) => mount.equipmentId === "canister-armor-is").map((mount) => [mount.location, catalog.factsOf(mount, avatar)])).toEqual([["RA", { tons: 1, slots: 0 }]]);
    expect(catalog.byId("canister-armor-is")).toMatchObject({ tons: 1, slots: 0, cite: { book: "BattleTechnology Issue 21", page: 38 }, checked: "page" });
    // The same parts in the book current in 1994 (the Rules of Warfare), which lists the ER PPC, the Arrow IV and the row at the weights above and no PPC capacitor.
    expect(weights(mech("AVT-7A", "rules-of-warfare"), catalog.factsOf).total).toBe(80);
    expect([catalog.rowFor("er-ppc-is", "rules-of-warfare")?.tons, catalog.rowFor("arrow-iv-is", "rules-of-warfare")?.tons, catalog.rowFor("arrow-iv-is", "rules-of-warfare")?.slots, rulesetOf("rules-of-warfare").equipment?.has("ppc-capacitor-is")]).toEqual([7, 15, 15, false]);
    expect(rulesetOf("rules-of-warfare").equipment?.get("canister-armor-is")).toEqual({ level: "standard", book: "BattleTechnology Issue 21", page: 38 });
    // No weight finding is left: the design closes at its tonnage in every edition that offers it.
    expect(runChecks(avatar, catalog).filter((finding) => finding.check === "weight")).toEqual([]);
    // The slips cite the text, say the part is reconstructed and not on the sheet, and no longer wait on the owner for the weight.
    const slips = SPECS.find((spec) => spec.model === "AVT-7A")?.slips ?? [];
    const ton = slips.find((one) => one.startsWith("Reconstructed: the one ton of ferro-fibrous armor"));
    expect([ton?.includes("p. 38"), ton?.includes("no sheet lists it"), ton?.includes("80.0"), ton?.includes("weight-only")]).toEqual([true, true, true, true]);
    expect(slips.some((one) => isUndetermined(one) && one.includes("79.0"))).toBe(false);
  });

  it("gives the Dragon's 144 points of armor a reconstructed distribution within the 60-ton limits, symmetric, and says so in its slips", () => {
    const spec = SPECS.find((one) => one.model === "DRG-2N") as MagazineMechSpec;
    expect(armorSum(spec)).toBe(144);
    expect(armorSum(spec)).toBe(spec.armorFactor);
    const unit = mech("DRG-2N", "master-rules-1998");
    expect(unit.armor.LT).toEqual(unit.armor.RT);
    expect(unit.armor.LA).toEqual(unit.armor.RA);
    expect(unit.armor.LL).toEqual(unit.armor.RL);
    expect([unit.armor.HD?.front, unit.armor.CT, unit.armor.LT, unit.armor.LA?.front, unit.armor.LL?.front]).toEqual([9, { front: 19, rear: 8 }, { front: 13, rear: 5 }, 16, 20]);
    // Never over what a 60-ton design may carry (twice the structure; the head 9).
    expect(runChecks(unit, catalog).filter((finding) => finding.check === "armor" && finding.level !== "note")).toEqual([]);
    expect((spec.slips ?? []).some((slip) => slip.startsWith("Reconstructed: the armor distribution"))).toBe(true);
    expect((spec.slips ?? []).some((slip) => isPrintCorrection(slip) && slip.includes("182") && slip.includes("144"))).toBe(true);
    // By the rules' gyro the parts weigh 59.0, a ton under the sheet's 60; the sheet's gyro of 4.0 would close it, and the slip says so.
    expect((spec.slips ?? []).some((slip) => isUndetermined(slip) && slip.includes("59.0") && slip.includes("60.0"))).toBe(true);
  });

  it("builds the sheets' own parts: ferro-fibrous armor, the claws at the sheet's 4 tons and 4 slots, triple-strength myomer, the Arrow IV over three torsos and the two Rattlesnakes' heads", () => {
    const clytemnestra = mech("SA-CTP-005", "master-rules-1998");
    expect(clytemnestra.chassis.armorType).toBe("ferro-fibrous");
    const claws = clytemnestra.mounts.filter((mount) => mount.equipmentId === "battleclaw-mk4-is");
    expect(claws.map((mount) => [mount.location, mount.amount, catalog.factsOf(mount, clytemnestra)])).toEqual([
      ["LA", 4, { tons: 4, slots: 4 }],
      ["RA", 4, { tons: 4, slots: 4 }],
    ]);
    const avatar = mech("AVT-7A", "master-rules-1998");
    expect([avatar.chassis.myomer, avatar.mounts.filter((mount) => mount.equipmentId === "tsm-is")]).toEqual(["tsm", expect.any(Array)]);
    expect(avatar.mounts.filter((mount) => mount.equipmentId === "tsm-is")).toHaveLength(6);
    expect(avatar.mounts.filter((mount) => mount.equipmentId === "ammo-arrow-iv-is").map((mount) => mount.location).sort()).toEqual(["LT", "LT", "LT", "RT", "RT"]);
    const heads = (model: string) => mech(model, "master-rules-1998").mounts.find((mount) => mount.location === "HD")?.equipmentId;
    expect([heads("JR7-31P"), heads("JR7-31P-8ML")]).toEqual(["c3-computer-slave-is", "medium-laser-is"]);
  });
});

describe("issues 20 and 21: where they are offered", () => {
  it("is canon in the FASA-era books printed in or after 1993 (issue 20) or 1994 (issue 21) that have the parts, and Licensed non-canon with the masthead's year in the later ones", () => {
    expect(magazineEditionsOf(1993).canon).not.toContain("compendium-1990");
    for (const model of ["SA-CTP-005", "AVT-7A"]) expect(magazineListFor("compendium-1990").map((design) => design.id)).not.toContain(idOf(model));
    const canon = mech("SA-CTP-005", "master-rules-1998");
    expect(officialState(canon)).toMatchObject({ official: true, book: "BattleTechnology Issue 20", page: 53 });
    const later = mech("SA-CTP-005", "total-warfare");
    expect([officialState(later).official, later.rulesLevel, later.year]).toEqual([false, "licensed-noncanon", 3053]);
    expect(mech("AVT-7A", "master-rules-revised").rulesLevel).toBe("licensed-noncanon");
  });

  it("lists the BattleClaw row at issue 20 p. 53 in the books of 1993 and after, not before", () => {
    expect(ITEMS).toEqual([["battleclaw-mk4-is", 53, "20", 1993], ["canister-armor-is", 38, "21", 1994], ["arrow-iv-miser-is", 47, "21", 1994], ["ammo-arrow-iv-miser-is", 47, "21", 1994]]);
    expect(rulesetOf("master-rules-1998").equipment?.get("battleclaw-mk4-is")).toEqual({ level: "standard", book: "BattleTechnology Issue 20", page: 53 });
    expect(rulesetOf("compendium-1990").equipment?.has("battleclaw-mk4-is")).toBe(false);
    // The catalog's own claw row is untouched (a ton and a slot per 15 tons, rounded up).
    expect(catalog.byId("claws-is")?.tons).toBe("ceil-tons-15");
  });

  it("builds every design in every edition that offers it and flags only what its slips explain", () => {
    const allowed: Record<string, string[]> = { "DRG-2N": ["weight"], "AVT-7A": ["weight", "split", "level"], "SHD-5S": ["unit-type"] };
    let built = 0;
    for (const edition of EDITIONS) {
      for (const design of magazineListFor(edition).filter((one) => SPECS.some((spec) => magazineDesignId(spec) === one.id))) {
        built += 1;
        const unit = magazineDesignOf(design.id, edition, catalog) as MechRecord;
        const found = runChecks(unit, catalog).filter((finding) => finding.level !== "note").map((finding) => finding.check);
        const model = SPECS.find((spec) => magazineDesignId(spec) === design.id)?.model ?? "";
        for (const check of found) expect(allowed[model] ?? [], `${edition} ${design.name}`).toContain(check);
        if (found.length > 0) expect(design.slips?.length ?? 0, `${edition} ${design.name}`).toBeGreaterThan(0);
      }
    }
    expect(built).toBeGreaterThan(20);
  });
});
