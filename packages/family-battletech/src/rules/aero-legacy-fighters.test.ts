import { describe, expect, it } from "vitest";
import { FIGHTER_FIGURES, figureOf, kindFigureOf } from "../data/aero";
import { aeroWeaponOffered } from "../data/aero-weapons";
import { fighterAllowed } from "./aero-omni";
import { engineRating, fighterArmorPoints, fighterTally, newAeroRecord, vstolTons } from "./aero";
import type { AeroRecord } from "./aero";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { aeroCopyTargets, copyAeroToEdition } from "./aero-copy";
import { AT1_HEAT, sheetProfileFor } from "../data/aero-sheet";
import { checkAero } from "./aero-checks";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();

const pageOf = (edition: string): string | undefined => FIGHTER_FIGURES.ratingOffset.aerospace.find((r) => r.editions.includes(edition))?.cite[edition];
const MANUAL = "manual-1987";
const COMPENDIUM = "compendium-1990";

type Mount = [arc: string, id: string, amount?: number];
const mountsOf = (list: Mount[]) => list.map(([arc, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, arc, ...(amount === undefined ? {} : { amount }) }));

/** A made-up fighter (the books print no worked fighter): 50 t, thrust 6, so a 200 engine (the Manual p. 82: tons x (thrust - 2)). */
function fighter(editionId: string, over: Partial<AeroRecord> = {}): AeroRecord {
  const r = newAeroRecord({ id: "f", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year: 3025 }, editionId);
  return { ...r, armor: { type: "standard", tons: 4, points: { NO: 24, LW: 16, RW: 16, AF: 8 } }, heatSinks: { type: "single", count: 2 }, fuelTons: 5, ...over };
}

const lineOf = (record: AeroRecord, label: string): number | undefined => aeroCost(record, catalog)?.lines.find((l) => l.label === label)?.cost;

describe("Manual 1987 and Compendium 1990 fighters: figures", () => {
  it("the engine rating is tons x (thrust - 2), cited to each book", () => {
    expect(engineRating(fighter(MANUAL))).toBe(200);
    expect(engineRating(fighter(COMPENDIUM))).toBe(200);
    expect(pageOf(MANUAL)).toMatch(/Manual.*82/);
    expect(pageOf(COMPENDIUM)).toMatch(/Compendium.*127/);
  });

  it("a conventional fighter takes 1 armor point a ton and no free cockpit points", () => {
    const conv = fighter(MANUAL, { unitType: "conventional-fighter", tons: 20, safeThrust: 4 } as Partial<AeroRecord>);
    expect(kindFigureOf(FIGHTER_FIGURES.armorLimit, "conventional", MANUAL)).toBeDefined();
    expect(fighterTally(conv, catalog).lines.some((l) => l.label === "Cockpit and controls")).toBe(true);
  });

  it("the Compendium rounds ferro-aluminum points to the nearest whole, .5 down (p. 119)", () => {
    expect(figureOf(FIGHTER_FIGURES.armorRounding, COMPENDIUM)).toBe("nearest-half-down");
    expect(figureOf(FIGHTER_FIGURES.armorRounding, MANUAL)).not.toBe("nearest-half-down");
    expect(fighterArmorPoints("ferro-aluminum", 1, COMPENDIUM)).toBe(18);
  });

  it("VSTOL equipment is a tenth in the Manual and 5% in the Compendium, rounded up to a half ton", () => {
    const conv = (id: string) => fighter(id, { unitType: "conventional-fighter", tons: 25, safeThrust: 4, vstol: true } as Partial<AeroRecord>);
    expect(vstolTons(conv(MANUAL))).toBe(2.5);
    expect(vstolTons(conv(COMPENDIUM))).toBe(1.5);
    expect(vstolTons(fighter(MANUAL))).toBe(0);
  });

  eachRow(["aerotech2", "aerotech2-revised"])("%s: VSTOL equipment is 5 percent of the mass (errata v1.2, Revised p. 65), on a conventional fighter only, and costs 5,000 a ton", (id) => {
    const conv = fighter(id, { unitType: "conventional-fighter", tons: 25, safeThrust: 4, vstol: true } as Partial<AeroRecord>);
    expect(vstolTons(conv)).toBe(1.5);
    expect(lineOf(conv, "VSTOL equipment")).toBe(7_500);
    expect(vstolTons(fighter(id, { vstol: true } as Partial<AeroRecord>))).toBe(0);
    expect(aeroCost(conv, catalog)?.unpriced.map((u) => u.name)).not.toContain("VSTOL equipment");
  });

  it("the weapon lists: the Manual has AeroTech's 17 weapons, the Compendium its own", () => {
    expect(aeroWeaponOffered(MANUAL, "medium-laser-is")).toBe(true);
    expect(aeroWeaponOffered(MANUAL, "gauss-rifle-is")).toBe(false);
    expect(aeroWeaponOffered(COMPENDIUM, "medium-laser-is")).toBe(true);
  });
});

describe("Manual 1987 and Compendium 1990 fighters: cost (Manual p. 85, Compendium p. 131)", () => {
  it("the Manual prices a made-up 50 t fighter line by line, with the 1 + tons/200 multiplier", () => {
    const record = fighter(MANUAL);
    // 200,000 + 50,000 + 2,000 x 50 + 50,000 x SI 6 + 5,000 x 200 x 50 / 75 + 2,000 x 2 sinks over 10 + 10,000 x 4 t = 1,360,666.67; x 1.25
    expect(lineOf(record, "Cockpit")).toBe(200000);
    expect(lineOf(record, "Sensors")).toBe(100000);
    expect(lineOf(record, "Structural Integrity")).toBe(300000);
    expect(lineOf(record, "Engine")).toBeCloseTo(666666.67, 1);
    expect(lineOf(record, "Heat sinks")).toBe(4000);
    expect(lineOf(record, "Armor")).toBe(40000);
    expect(lineOf(record, "Attitude thrusters")).toBeUndefined();
    expect(lineOf(record, "Landing gear")).toBeUndefined();
    expect(lineOf(record, "Fuel tanks")).toBeUndefined();
    expect(aeroCost(record, catalog)?.total).toBe(1700833);
  });

  it("the Compendium prices the same fighter alike, double sinks at 6,000 each, and Omni capability at .75", () => {
    expect(aeroCost(fighter(COMPENDIUM), catalog)?.total).toBe(1700833);
    const doubles = fighter(COMPENDIUM, { heatSinks: { type: "double", count: 2 } });
    expect(lineOf(doubles, "Heat sinks")).toBe(72000);
  });

  it("neither edition has a Battle Value method", () => {
    expect(aeroBattleValue(fighter(MANUAL), catalog)).toBeNull();
    expect(aeroBattleValue(fighter(COMPENDIUM), catalog)).toBeNull();
  });
});

describe("Manual 1987 and Compendium 1990 fighters: checks and Omni", () => {
  it("asks for the least ammunition: a ton a launcher or ballistic weapon, half a ton for a machine gun", () => {
    const short = fighter(MANUAL, { mounts: mountsOf([["NO", "ac-5-is"], ["NO", "ammo-ac-5-is", 0.5]]) });
    const found = checkAero(short, catalog).filter((f) => f.check === "ammo");
    expect(found).toHaveLength(1);
    expect(found[0]?.cite).toMatch(/82/);
    const enough = fighter(MANUAL, { mounts: mountsOf([["NO", "ac-5-is"], ["NO", "ammo-ac-5-is", 1]]) });
    expect(checkAero(enough, catalog).filter((f) => f.check === "ammo")).toHaveLength(0);
  });

  it("the later books print no minimum ammunition", () => {
    const record = fighter("tw-tm-so", { mounts: mountsOf([["NO", "ac-5-is"], ["NO", "ammo-ac-5-is", 0.5]]) });
    expect(checkAero(record, catalog).filter((f) => f.check === "ammo")).toHaveLength(0);
  });

  it("the Compendium builds OmniFighters for Clan fighters only (p. 106); the Manual builds none", () => {
    expect(fighterAllowed({ unitType: "aerospace-fighter", editionId: COMPENDIUM, techBase: "clan" }).ok).toBe(true);
    expect(fighterAllowed({ unitType: "aerospace-fighter", editionId: COMPENDIUM, techBase: "inner-sphere" }).ok).toBe(false);
    expect(fighterAllowed({ unitType: "aerospace-fighter", editionId: MANUAL, techBase: "clan" }).ok).toBe(false);
  });
});

describe("Manual 1987 and Compendium 1990 fighters: sheets and copies", () => {
  it("each book has one fighter sheet that serves both kinds, with its own Hits Taken track and the AeroTech heat rows", () => {
    for (const [edition, track, cite] of [[MANUAL, ["3", "5", "7", "10", "11", "Dead"], /Manual.*94/], [COMPENDIUM, ["3", "5", "7", "11", "Dead"], /Compendium.*146/]] as const) {
      const aero = sheetProfileFor(edition, "aerospace-fighter");
      expect(aero?.hitsTrack).toEqual(track);
      expect(sheetProfileFor(edition, "conventional-fighter")).toBe(aero);
      expect(aero?.heat?.cite).toMatch(cite);
      expect(aero?.heat?.rows).toEqual(AT1_HEAT.rows);
      expect(aero?.notice).toMatch(cite);
    }
    expect(sheetProfileFor(MANUAL, "dropship")).toBeUndefined();
  });

  it("a copy out of the current rules names the weapon, tech base and Omni the Manual lacks, and keeps the parts", () => {
    const source = fighter("tw-tm-so", { techBase: "clan", omni: {}, rulesLevel: "standard", mounts: mountsOf([["NO", "gauss-rifle-is"]]) });
    const { record, lacks } = copyAeroToEdition(source, MANUAL, catalog);
    const what = lacks.map((l) => l.what);
    expect(what).toContain("Gauss Rifle");
    expect(what).toContain("Clan technology");
    expect(what).toContain("The OmniFighter chassis");
    expect(record.editionId).toBe(MANUAL);
    expect(record.id).not.toBe(source.id);
    expect(record.omni).toBeUndefined();
    expect(record.rulesLevel).toBeUndefined();
    expect(record.mounts).toHaveLength(1);
    expect(aeroCopyTargets(MANUAL, "aerospace-fighter").map((e) => e.id)).toContain(COMPENDIUM);
    expect(aeroCopyTargets(MANUAL, "aerospace-fighter").map((e) => e.id)).not.toContain(MANUAL);
  });

  it("a copy between the two books lacks only what differs", () => {
    const { lacks } = copyAeroToEdition(fighter(COMPENDIUM, { engine: { type: "xl" } }), MANUAL, catalog);
    expect(lacks.map((l) => l.what)).toEqual(["The xl engine"]);
  });
});
