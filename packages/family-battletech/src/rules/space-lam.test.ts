// The fan-made Space Land-Air 'Mech (data/space-lam.ts): built, weighed, checked, priced and offered in every edition, with two forms and a jump that needs no jets.
import { describe, expect, it } from "vitest";
import { ALL_EDITIONS } from "../data/editions";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { rulesetOf } from "../data/rulesets";
import { SOLARIS7_MECH_GEAR } from "../data/solaris7-mech-gear";
import { SPACE_LAM } from "../data/space-lam";
import { convertClassicMech } from "./as-convert-all";
import { configurationAvailable } from "./availability";
import { battleValue } from "./bv";
import { createCatalog, expand } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { lamModes } from "./lam-modes";
import { conversionTons, type MechRecord } from "./mech";
import { mtfBlocked } from "./megamek/mtf-write";
import { equipmentItems, jumpMP } from "./walk";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER, ...SOLARIS7_MECH_GEAR]));
const GEAR = [mount("fuel-1", "space-lam-fuel-is", "LT", 3), mount("fuel-2", "space-lam-fuel-is", "LT", 4), mount("tc", "targeting-computer-is", "RT", 3)];
/** 50 tons with a 300 engine: the article's own example walks 6, jumps 6 and flies at 7 and 11. */
const slam = (patch: Partial<MechRecord> = {}): MechRecord => {
  const base = bipedRecord();
  return bipedRecord({ configuration: SPACE_LAM, rulesLevel: "fan-made", year: 3069, tons: 50, chassis: { ...base.chassis, engine: { ...base.chassis.engine, rating: 300 } }, mounts: GEAR, ...patch });
};
const findings = (record: MechRecord, level: string): string => runChecks(record, catalog).filter((f) => f.check === "lam" && f.level === level).map((f) => f.message).join(" ");

describe("the Space Land-Air 'Mech", () => {
  it("jumps its Walking MP without jump jets, and no other body does", () => {
    const jump = (record: MechRecord) => jumpMP(equipmentItems(record, catalog).items, record);
    expect(jump(slam())).toBe(6);
    expect(jump(slam({ configuration: "biped" }))).toBe(0);
  });

  it("has two forms, with the thrust of the article's example and the fuel of its cells", () => {
    for (const editionId of [undefined, "master-rules-revised"]) {
      const modes = lamModes(slam(editionId === undefined ? {} : { editionId }), catalog);
      expect(modes?.blocks.map((block) => block.mode)).toEqual(["BattleMech", "Fighter"]);
      expect(modes?.airMech).toBeUndefined();
      expect(modes).toMatchObject({ walk: 6, run: 9, jump: 6, fighter: { safeThrust: 7, maxThrust: 11, fuel: 160 } });
      expect(modes?.tables[0]?.rows).toHaveLength(11);
    }
  });

  it("has gear of a tenth of its weight, to the half ton", () => {
    expect(conversionTons(slam())).toBe(5);
    expect(conversionTons(slam({ tons: 55 }))).toBe(5.5);
  });

  it("needs a targeting system, may not carry bomb bays, and is told what flying costs it over 55 tons", () => {
    expect(findings(slam(), "error")).toBe("");
    expect(findings(slam({ mounts: GEAR.slice(0, 2) }), "error")).toContain("targeting system");
    expect(findings(slam({ mounts: [...GEAR, mount("bay", "lam-bomb-bay-is", "LT", 6)] }), "error")).toContain("bomb bay");
    expect(findings(slam({ mounts: GEAR.slice(2) }), "warning")).toContain("no fuel");
    expect(findings(slam(), "warning")).toBe("");
    // 100 tons on a 300 engine: thrust 4 where the air asks for 10.
    expect(findings(slam({ tons: 100 }), "warning")).toMatch(/cannot fly in an atmosphere/);
    // Engine and structure of any kind, where a book's Land-Air 'Mech has few.
    const base = slam();
    expect(findings({ ...base, chassis: { ...base.chassis, structure: "endo-steel", engine: { ...base.chassis.engine, type: "xl" } } }, "error")).toBe("");
  });

  it("counts as a bimodal Land-Air 'Mech in cost and Battle Value, with its jump", () => {
    for (const editionId of [undefined, "master-rules-revised"]) expect(unitCost(slam(editionId === undefined ? {} : { editionId }), catalog).conversion ?? 0).toBeGreaterThan(0);
    // With nothing mounted the jump alone tells them apart; each fuel cell then counts as a slot that can explode.
    const bare = battleValue(slam({ mounts: [] }), catalog).total;
    expect(bare).toBeGreaterThan(battleValue(slam({ configuration: "biped", mounts: [] }), catalog).total);
    expect(battleValue(slam({ mounts: GEAR.slice(0, 2) }), catalog).total).toBeLessThan(bare);
  });

  it("has a card with BIM and a jump in old editions too, and does not go to MegaMek", () => {
    for (const record of [slam(), slam({ editionId: "master-rules-revised" })]) {
      const { card } = convertClassicMech(record, catalog).unit;
      expect(card.specials?.map((one) => one.code)).toContain("BIM");
      expect(card.move?.some((one) => one.mode === "j")).toBe(true);
    }
    expect(mtfBlocked(slam())).toContain("Space Land-Air");
  });
});

describe("the Space Land-Air 'Mech is offered in every edition as Custom (Fan-made)", () => {
  const classic = ALL_EDITIONS.filter((edition) => edition.game === "classic" && rulesetOf(edition.id).levels.includes("fan-made"));
  it.each(classic.map((edition) => [edition.id]))("%s offers it at Fan-made and not at Standard", (editionId) => {
    const subject = { techBase: "inner-sphere", year: null, era: undefined, unitType: "mech", editionId } as const;
    expect(configurationAvailable(SPACE_LAM, { ...subject, rulesLevel: "fan-made" })).toBe(true);
    expect(configurationAvailable(SPACE_LAM, { ...subject, rulesLevel: "standard" })).toBe(false);
  });
});
