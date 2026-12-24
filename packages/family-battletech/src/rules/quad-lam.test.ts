// The fan-made quad Land-Air 'Mech (data/quad-lam.ts): built, weighed, checked, priced, offered in every edition, and drawn with its own arcs and boxes.
import { describe, expect, it } from "vitest";
import { ALL_EDITIONS } from "../data/editions";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { fighterArc } from "../data/lam-tables";
import { QUAD_LAM, QUAD_LAM_GEAR_COST, quadLamTables } from "../data/quad-lam";
import { rulesetOf } from "../data/rulesets";
import { LAM } from "../data/chassis";
import { convertClassicMech } from "./as-convert-all";
import { configurationAvailable } from "./availability";
import { createCatalog, expand, locationsFor } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { mount, quadRecord } from "./fixtures";
import { lamModes } from "./lam-modes";
import { conversionTons, layout, type MechRecord } from "./mech";
import { mtfBlocked } from "./megamek/mtf-write";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER]));
const JETS = [mount("jj-1", "jump-jet-is", "CT", 10), mount("jj-2", "jump-jet-is", "CT", 11)];
const quadLam = (patch: Partial<MechRecord> = {}): MechRecord => quadRecord({ configuration: QUAD_LAM, rulesLevel: "fan-made", year: 3050, tons: 35, chassis: { ...quadRecord().chassis, engine: { ...quadRecord().chassis.engine, type: "standard", rating: 70 } }, mounts: JETS, ...patch });
const lamErrors = (record: MechRecord): string[] => runChecks(record, catalog).filter((f) => f.check === "lam" && f.level === "error").map((f) => f.message);

describe("the quad Land-Air 'Mech", () => {
  it("has gear of a tenth of its weight, to the half ton, in one slot of the head", () => {
    expect(conversionTons(quadLam())).toBe(3.5);
    expect(conversionTons(quadLam({ editionId: "master-rules-revised" }))).toBe(3.5);
    expect(conversionTons(quadLam({ tons: 55 }))).toBe(5.5);
    const { slots } = layout(quadLam(), catalog.factsOf);
    expect(slots.HD?.map((cell) => cell.label)).toEqual(["Life Support", "Sensors", "Cockpit", "Conversion Gear", "Sensors", "Life Support"]);
    expect(Object.values(slots).flat().filter((cell) => /landing gear|avionics/i.test(cell?.label ?? ""))).toEqual([]);
  });

  it("needs two jump jets in every edition, and weighs 55 tons at most", () => {
    expect(lamErrors(quadLam())).toEqual([]);
    for (const editionId of [undefined, "master-rules-revised"]) expect(lamErrors(quadLam({ mounts: JETS.slice(1), ...(editionId === undefined ? {} : { editionId }) })).join(" ")).toContain("at least 2 jump jets");
    expect(lamErrors(quadLam({ tons: 60 })).join(" ")).toContain("at most 55 tons");
  });

  it("mounts leg equipment as a quad does", () => {
    const jet = catalog.byId("jump-jet-is");
    expect(jet && locationsFor(jet, QUAD_LAM)).toEqual(jet && locationsFor(jet, "quad"));
  });

  it("adds the Brigade's price for the gear", () => {
    expect(unitCost(quadLam(), catalog).conversion).toBe(QUAD_LAM_GEAR_COST);
    expect(unitCost(quadLam({ editionId: "master-rules-revised" }), catalog).conversion).toBe(QUAD_LAM_GEAR_COST);
  });

  it("has three modes, with its own rules first and front legs for arms in the tables", () => {
    const modes = lamModes(quadLam(), catalog);
    expect(modes?.blocks.map((block) => block.mode)).toEqual(["BattleMech", "AirMech", "Fighter"]);
    expect(modes?.airMech?.cruise).toBe(6);
    expect(modes?.houseRules.map((rule) => rule.title)).toEqual(["Flying as an AirMech", "Reaching fighter mode", "Weapons in fighter mode", "Critical hits"]);
    const text = JSON.stringify(quadLamTables(LAM.tables).filter((table) => /location|arcs|critical hit table/i.test(table.title) && !/bomb/i.test(table.title)));
    expect(text).toContain("Left Front Leg");
    expect(text).toContain("Right Rear Leg");
    expect(text).not.toMatch(/\b[Aa]rms?\b|Shoulder|Avionics|Landing Gear/);
    expect(["FLL", "FRL", "RLL", "RRL"].map(fighterArc)).toEqual(["Left Wing", "Right Wing", "Aft", "Aft"]);
  });

  it("has a card with the LAM special in old editions too, and does not go to MegaMek", () => {
    for (const record of [quadLam(), quadLam({ editionId: "master-rules-revised" })]) expect(convertClassicMech(record, catalog).unit.card.specials?.map((one) => one.code)).toContain("LAM");
    expect(mtfBlocked(quadLam())).toContain("four-legged Land-Air");
  });
});

describe("the quad Land-Air 'Mech is offered in every edition as Custom (Fan-made)", () => {
  const classic = ALL_EDITIONS.filter((edition) => edition.game === "classic" && rulesetOf(edition.id).levels.includes("fan-made"));
  it.each(classic.map((edition) => [edition.id]))("%s offers it at Fan-made and not at Standard", (editionId) => {
    const subject = { techBase: "inner-sphere", year: null, era: undefined, unitType: "mech", editionId } as const;
    expect(configurationAvailable(QUAD_LAM, { ...subject, rulesLevel: "fan-made" })).toBe(true);
    expect(configurationAvailable(QUAD_LAM, { ...subject, rulesLevel: "standard" })).toBe(false);
  });
});
