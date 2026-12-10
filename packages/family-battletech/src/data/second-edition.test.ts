// BattleTech, Second Edition (FASA 1604, 1985), with CityTech (FASA 1608, 1986): the edition exists and is offered, names its 1985 book in both
// roles, lists exactly the pull-out Weapons Table of index 27 with its bins, offers the eight chassis parts its design chapter prints, carries the
// Engine Table's 79 makers, builds 'Mechs of 10 to 100 tons in one technology base, and asks nothing for a level or a year. Plan
// `second-edition-plan.md`, task 1; figures from `edition-2nd-1985-citytech-1986-audit.md` sections 1.1, 1.3, 1.5 and 1.9.
import { describe, expect, it } from "vitest";
import { ENGINE_WEIGHTS } from "./chassis";
import { BOOKS, LEGACY_EDITIONS, bookName, newer, offeredEditions } from "./editions";
import type { Edition } from "./editions";
import { listedLevel, rowOffered, rulesetOf } from "./rulesets";

const EDITION = "second-edition";
const BOOK = "BattleTech (Second Edition)";
const PRINTING = "FASA 1604, 1985";
const MANUAL = "The BattleTech Manual: The Rules of Warfare";
/** The pull-out Weapons Table (audit s. 1.5): an unnumbered sheet, cited by its PDF index like every other sheet. */
const SHEET = 27;

/** The 14 rows of the table. The one autocannon row is the AC/5's figures under the printed name "Auto Cannon". */
const ROWS: readonly (readonly [string, number])[] = [
  ["small-laser-is", SHEET], ["medium-laser-is", SHEET], ["large-laser-is", SHEET], ["ppc-is", SHEET], ["flamer-is", SHEET],
  ["ac-5-is", SHEET], ["machine-gun-is", SHEET],
  ["lrm-5-is", SHEET], ["lrm-10-is", SHEET], ["lrm-15-is", SHEET], ["lrm-20-is", SHEET],
  ["srm-2-is", SHEET], ["srm-4-is", SHEET], ["srm-6-is", SHEET],
];
/** The bins the table gives: 24, 12, 8 and 6 shots a ton, 50, 25 and 15, 20 for the autocannon and 200 for the machine gun. */
const AMMO: readonly (readonly [string, number])[] = [
  ["ammo-ac-5-is", SHEET], ["ammo-machine-gun-is", SHEET],
  ["ammo-lrm-5-is", SHEET], ["ammo-lrm-10-is", SHEET], ["ammo-lrm-15-is", SHEET], ["ammo-lrm-20-is", SHEET],
  ["ammo-srm-2-is", SHEET], ["ammo-srm-4-is", SHEET], ["ammo-srm-6-is", SHEET],
];
/** Rows of later books this one does not print (audit s. 1.5): every advanced item, the Clan table, the special rounds, the artillery, the
 * vehicle flamer and the inferno round (the Manual's own additions, which this book has none of). */
const ABSENT = [
  "er-large-laser-is", "er-ppc-is", "large-pulse-laser-is", "medium-pulse-laser-is", "small-pulse-laser-is",
  "ams-is", "gauss-rifle-is", "lb-10-x-ac-is", "ultra-ac-5-is", "narc-missile-beacon-is", "streak-srm-2-is",
  "arrow-iv-is", "tag-is", "artemis-iv-is", "beagle-active-probe-is", "case-is", "c3-computer-master-is",
  "double-heat-sink-is", "guardian-ecm-suite-is", "masc-is", "tsm-is", "hatchet-is", "sword-is",
  "er-large-laser-clan", "lrm-5-clan", "targeting-computer-clan",
  "long-tom-artillery-is", "sniper-artillery-is", "thumper-artillery-is",
  "vehicle-flamer-is", "ammo-vehicle-flamer-is", "ammo-inferno-is",
  "ammo-swarm-is", "ammo-thunder-is", "ammo-arrow-iv-homing-is",
];
/** The eight chassis parts the design chapter prints (pp. 37-40): the engine (its table, p. 37), the control components (p. 38), structure
 * (p. 38), the heat sink (p. 39), armor (p. 40) and the biped body (p. 37). */
const PARTS: readonly (readonly [string, number])[] = [
  ["engine:standard", 37], ["gyro:standard", 38], ["cockpit:standard", 38],
  ["structure:standard", 38], ["armor:standard", 40], ["heatSink:single", 39],
  ["myomer:standard", 38], ["configuration:biped", 37],
];
/** Parts later books print and this one does not (audit s. 1.3): no second engine, structure, armor, sink, myomer or body. */
const ABSENT_PARTS = ["engine:xl", "engine:light", "structure:endo-steel", "armor:ferro-fibrous", "heatSink:double", "myomer:masc", "myomer:tsm", "configuration:lam"];

const edition = (): Edition => {
  const found = LEGACY_EDITIONS.find((row) => row.id === EDITION);
  if (found === undefined) throw new Error("BattleTech, Second Edition is not an edition");
  return found;
};
const ruleset = () => rulesetOf(EDITION);
const listed = (key: string) => listedLevel("equipment", key, ruleset());
const part = (key: string) => listedLevel("part", key, ruleset());

describe("BattleTech, Second Edition (1985)", () => {
  it("lets a torso's rear armor reach twice its structure, as its front can, with no limit on the two together (p. 40)", () => {
    expect(ruleset().rules?.rearArmorOwnMaximum).toEqual({ page: 40 });
  });

  it("is offered, names its one 1985 book in both roles, and answers no Battle Value", () => {
    expect(edition().name).toBe(BOOK);
    expect(edition().books.map((row) => [row.role, row.title, row.printing])).toEqual([
      ["play", BOOK, PRINTING],
      ["construction", BOOK, PRINTING],
      ["companion", "CityTech", "FASA 1608, 1986"],
    ]);
    expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
    expect(edition().ownUnitTypes).toBe(true);
    expect(edition().noBattleValue).toBe(true);
    // The 1985 book builds the 'Mech, and CityTech its vehicles and fifteen platoons (plan tasks 3-4).
    expect(edition().unitTypes.map((row) => [row.id, row.ready])).toEqual([["mech", true], ["vehicle", true], ["infantry", true]]);
  });

  it("dates its book, and the 1987 Manual is the newer of the two", () => {
    expect(BOOKS[BOOK]).toMatchObject({ printing: "FASA 1604", printed: "1985-01", approx: true });
    expect(newer(BOOK, MANUAL)).toBe(MANUAL);
    expect(bookName(BOOK)).toBe(`${BOOK} (FASA)`);
    expect(edition().base).toBe("manual-1987");
  });

  it("has the book's ladder, whose first rung is the app's own name, and asks nothing for a level or a year", () => {
    expect(ruleset().levels).toEqual(["standard", "licensed-noncanon", "fan-made", "unlimited"]);
    expect(ruleset().levelLabels?.standard).toBe("Standard");
    expect(ruleset().rules?.levels).toBe(false);
    expect(ruleset().dated).toBe(false);
  });

  it("lists the Weapons Table's rows and their bins, each at the sheet's own index", () => {
    expect(ROWS).toHaveLength(14);
    for (const [id, page] of [...ROWS, ...AMMO]) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page }]);
  });

  it("offers nothing of the later books' lists: an advanced item, the artillery, the vehicle flamer, a Clan row", () => {
    for (const id of ABSENT) expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, false]);
  });

  it("offers the eight chassis parts its design chapter prints, and nothing later", () => {
    expect(PARTS).toHaveLength(8);
    for (const [key, page] of PARTS) expect([key, part(key)], key).toEqual([key, { level: "standard", book: BOOK, page }]);
    for (const key of ABSENT_PARTS) expect([key, part(key)], key).toEqual([key, undefined]);
    // The four-legged body is printed by neither book. It reaches this edition only as the 1984 kit box back's body, which a later book drops (owner ruling
    // 2026-12-02: what a later edition drops is apocryphal there), so it is Licensed non-canon and cited to the kit back's one side.
    expect(part("configuration:quad")).toEqual({ level: "licensed-noncanon", book: "TCI Battledroids kit backs", page: 1 });
  });

  it("carries the Engine Table's 79 makers, at the standard weights", () => {
    const makers = ruleset().rules?.engineMakers ?? {};
    expect(Object.keys(makers)).toHaveLength(79);
    // Read on p. 37 (audit s. 1.3): "Nisson" at 195 and 200 as printed.
    expect(makers[10]).toBe("Omni");
    expect(makers[200]).toBe("Nisson");
    expect(makers[400]).toBe("LTV");
    expect([ENGINE_WEIGHTS.rows[10], ENGINE_WEIGHTS.rows[280], ENGINE_WEIGHTS.rows[400]]).toEqual([0.5, 16, 52.5]);
  });

  it("builds 'Mechs of 10 to 100 tons in one technology base, with no under-weight rule", () => {
    expect(ruleset().rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 37 });
    expect(ruleset().rules?.underweight).toBeUndefined();
    // A ton of ammunition for each weapon, and a whole ton for a machine gun, whose ton holds 200 shots (p. 39): the book prints no half-ton lot.
    expect(ruleset().rules?.minimumAmmo).toEqual({ tons: 1, machineGunTons: 1, perWeapon: true, page: 39 });
    expect(ruleset().techBases).toEqual(["inner-sphere"]);
    // Neither book prints a Land-Air 'Mech, an OmniMech, battle armor or a Clan row.
    expect(ruleset().rules?.lam).toBeUndefined();
    expect(ruleset().rules?.omni).toBeUndefined();
    expect(ruleset().rules?.units?.suits).toBeUndefined();
  });
});
