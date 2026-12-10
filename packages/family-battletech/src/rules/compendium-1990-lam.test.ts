// The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990), plan task 5: its Land-Air 'Mech (pp. 104-105, cost p. 128), the one
// addition to the BattleMech construction rules the book prints. Figures from `edition-compendium-1990-audit.md` section 4.1: conversion
// equipment is 10 percent of the tonnage rounded up to the half ton, the design weighs at most 55 tons, it may not be an OmniMech, the book
// prints no jump-jet minimum and no equipment or slot of its own, and the conversion costs 75 percent of the weapons and structure before the
// tonnage multiplier. The current editions keep Interstellar Operations: Alternate Eras' rules (whole tons, three jump jets) and are pinned here.
import { beforeAll, describe, expect, it } from "vitest";
import { apocryphalIn, partOffered, rulesetOf } from "../data/rulesets";
import { configurationChoices } from "./availability";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord, lamRecord } from "./fixtures";
import { conversionTons, layout as buildLayout, weights } from "./mech";
import type { MechRecord } from "./mech";
import { mechOmni } from "./omni";

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A Land-Air 'Mech of the edition, no armor, mounts or heat sinks of its own: each test adds what it needs. */
const shell = (tons: number, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, tons, configuration: "lam" }),
  armor: {},
  ...patch,
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: tons * 4 }, ...patch.chassis },
  mounts: patch.mounts ?? [],
});
const findings = (record: MechRecord) => runChecks(record, catalog);
const lamFindings = (record: MechRecord) => findings(record).filter((f) => f.check === "lam");

describe("a Land-Air 'Mech under The BattleTech Compendium", () => {
  it("prints its own construction and cost pages, 55 tons, 10 percent and a half-ton rounding", () => {
    expect(rulesetOf(EDITION).rules?.lam).toMatchObject({ page: 105, costPage: 128, maxTons: 55, conversionPercent: 10, rounding: "half-ton", costFactor: 0.75, plain: true });
  });

  it("keeps its three modes and their figures as play text, on pp. 104-105", () => {
    // Read on the page images of the Corrected Second Printing: the modes and their figures, in our own words, with the page each is on.
    const modes = rulesetOf(EDITION).rules?.lam?.modes ?? [];
    expect(modes.map((row) => [row.mode, row.page])).toEqual([["BattleMech", 104], ["AirMech", 104], ["Fighter", 105], ["Conversion", 104]]);
    const figures = (mode: string) => new Map(modes.find((row) => row.mode === mode)?.figures ?? []);
    expect(figures("BattleMech").get("movement and combat")).toBe("as an ordinary BattleMech's");
    expect(figures("AirMech").get("walking")).toContain("one-third");
    expect(figures("AirMech").get("jumping")).toContain("three times");
    expect(figures("AirMech").get("launching and landing")).toContain("2 MP");
    expect(figures("AirMech").get("flight")).toContain("6 hexes");
    expect(figures("Fighter").get("fuel")).toBe("30 points at the start");
    expect(figures("Fighter").get("structural integrity")).toContain("minus 1");
    expect(figures("Fighter").get("bombs")).toBe("none");
    expect(figures("Conversion").get("combat")).toContain("+3");
  });

  it("offers the body, and not the bimodal LAM the book does not print", () => {
    const keys = configurationChoices(shell(50), "").map(([key]) => key);
    expect(keys).toContain("lam");
    expect(keys).not.toContain("bimodal-lam");
  });

  it("weighs conversion equipment as 10 percent of the tonnage rounded up to the next half ton (p. 105), where IO:AE rounds to a whole ton", () => {
    expect([10, 15, 50, 55].map((tons) => conversionTons(shell(tons)))).toEqual([1, 1.5, 5, 5.5]);
    const io = (tons: number) => conversionTons({ ...bipedRecord({ editionId: TW, tons }), configuration: "lam" });
    expect([50, 55].map(io)).toEqual([5, 6]);
    expect(weights(shell(55), catalog.factsOf).lines.find((line) => line.label === "Conversion equipment")?.tons).toBe(5.5);
  });

  it("weighs at most 55 tons, cited to its own page (p. 105)", () => {
    expect(lamFindings(shell(55))).toEqual([]);
    expect(lamFindings(shell(60))).toMatchObject([{ level: "error", message: expect.stringContaining("weighs at most 55 tons"), cite: { book: BOOK, page: 105 } }]);
  });

  it("adds nothing to the BattleMech rules: an XL engine, ferro-fibrous armor, no lower arm actuators and no jump jets are all clean", () => {
    const plain = shell(50, {
      chassis: { engine: { type: "xl", rating: 200 }, gyro: "standard", cockpit: "standard", structure: "standard", armorType: "ferro-fibrous", myomer: "standard", heatSinks: { type: "single", count: 10 } },
      arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    });
    expect(lamFindings(plain)).toEqual([]);
    // The current editions' LAM rules still ask for three jump jets and bar the slotted armor, so both are pinned.
    expect(lamFindings({ ...plain, editionId: TW }).map((f) => f.message).some((m) => m.includes("jump jets"))).toBe(true);
    expect(lamFindings({ ...plain, editionId: TW }).map((f) => f.message).some((m) => m.includes("armor takes critical slots"))).toBe(true);
  });

  it("lays out no landing gear or avionics of its own (IO:AE's parts are not in this book)", () => {
    const labels = (record: MechRecord) => Object.values(buildLayout(record, catalog.factsOf).slots).flatMap((cells) => (cells ?? []).map((cell) => cell.label));
    expect(labels(shell(50))).not.toContain("Landing Gear");
    expect(labels(shell(50))).not.toContain("Avionics");
    expect(labels({ ...lamRecord(), editionId: TW })).toEqual(expect.arrayContaining(["Landing Gear", "Avionics"]));
  });

  it("prices conversion at 75 percent of the weapons and structure before the multiplier, on p. 128", () => {
    const record = shell(50);
    const cost = unitCost(record, catalog);
    const line = cost.lines.find((l) => l.label === "Conversion equipment");
    expect(line?.cost).toBeCloseTo(0.75 * (cost.structural + cost.equipment), 3);
    expect(line?.cite).toEqual({ book: BOOK, page: 128 });
    // IO:AE's own page still cites its 75 percent.
    const io = unitCost({ ...record, editionId: TW }, catalog).lines.find((l) => l.label === "Conversion equipment");
    expect(io?.cite).toEqual({ book: "Interstellar Operations: Alternate Eras", page: 181 });
  });

  it("is offered by the book, and handed to a later book with no LAM rules as apocryphal, with this book's rules (owner ruling 2026-12-10)", () => {
    expect(partOffered("configuration", "lam", EDITION, "standard")).toBe(true);
    expect(["master-rules-revised", "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition"].map((id) => apocryphalIn(id).has("configuration:lam"))).toEqual([true, true, true, true, true]);
  });

  it("cannot be an OmniMech (p. 105)", () => {
    // A Clan record reaches the body rule; an Inner Sphere one is refused earlier, because the book builds Omnis for the Clans alone (p. 111).
    expect(mechOmni.allowed({ ...shell(50, { techBase: "clan" }), unitType: "omnimech" })).toMatchObject({ ok: false, cite: { book: BOOK, page: 105 } });
    expect(mechOmni.allowed({ ...shell(50), unitType: "omnimech" })).toMatchObject({ ok: false, cite: { book: BOOK, page: 111 } });
  });
});
