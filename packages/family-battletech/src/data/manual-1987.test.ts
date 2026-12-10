// The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987): the edition exists and is offered, names its one book, lists exactly the
// Weapons Table of p. 87 with its bins and the vehicle flamer of p. 45, offers the nine chassis parts its construction chapter prints,
// carries the Engine Table's 79 manufacturers, builds 'Mechs of 10 to 100 tons in one technology base, and asks nothing for a level or a
// year. Plan `manual-1987-plan.md`, task 1; figures from `edition-manual-1987-audit.md` sections 4, 7, 9 and 11.
import { describe, expect, it } from "vitest";
import { ENGINE_WEIGHTS } from "./chassis";
import { BOOKS, LEGACY_EDITIONS, bookName, newer, offeredEditions } from "./editions";
import type { Edition } from "./editions";
import { apocryphalIn, listedLevel, rowOffered, rulesetOf } from "./rulesets";

const EDITION = "manual-1987";
const BOOK = "The BattleTech Manual: The Rules of Warfare";
const PRINTING = "FASA 1626, 1987";
const COMPENDIUM = "The BattleTech Compendium";

/** The Weapons Table, p. 87 (audit s. 7), and the vehicle flamer of p. 45. */
const ROWS: readonly (readonly [string, number])[] = [
  ["small-laser-is", 87], ["medium-laser-is", 87], ["large-laser-is", 87], ["ppc-is", 87], ["flamer-is", 87],
  ["ac-2-is", 87], ["ac-5-is", 87], ["ac-10-is", 87], ["ac-20-is", 87], ["machine-gun-is", 87],
  ["lrm-5-is", 87], ["lrm-10-is", 87], ["lrm-15-is", 87], ["lrm-20-is", 87],
  ["srm-2-is", 87], ["srm-4-is", 87], ["srm-6-is", 87],
  ["long-tom-artillery-is", 87], ["sniper-artillery-is", 87], ["thumper-artillery-is", 87],
  ["vehicle-flamer-is", 45],
];
/** The bins those rows give, each at its row's page. */
const AMMO: readonly (readonly [string, number])[] = [
  ["ammo-ac-2-is", 87], ["ammo-ac-5-is", 87], ["ammo-ac-10-is", 87], ["ammo-ac-20-is", 87],
  ["ammo-machine-gun-is", 87], ["ammo-machine-gun-half-is", 87],
  ["ammo-lrm-5-is", 87], ["ammo-lrm-10-is", 87], ["ammo-lrm-15-is", 87], ["ammo-lrm-20-is", 87],
  ["ammo-srm-2-is", 87], ["ammo-srm-4-is", 87], ["ammo-srm-6-is", 87],
  ["ammo-long-tom-artillery-is", 87], ["ammo-sniper-artillery-is", 87], ["ammo-thumper-artillery-is", 87],
  ["ammo-vehicle-flamer-is", 45],
];
/** The construction items the book gives outside its table: the single heat sink and the jump jet (p. 79). */
const BESIDE: readonly (readonly [string, number])[] = [["heat-sink-is", 79], ["jump-jet-is", 79]];
/** Rows of later books this one does not print (audit s. 7): every advanced item, the Clan table and the special rounds. */
const ABSENT = [
  "er-large-laser-is", "er-ppc-is", "large-pulse-laser-is", "medium-pulse-laser-is", "small-pulse-laser-is",
  "ams-is", "gauss-rifle-is", "lb-10-x-ac-is", "ultra-ac-5-is", "narc-missile-beacon-is", "streak-srm-2-is",
  "arrow-iv-is", "tag-is", "artemis-iv-is", "beagle-active-probe-is", "case-is", "c3-computer-master-is",
  "double-heat-sink-is", "guardian-ecm-suite-is", "masc-is", "tsm-is", "hatchet-is", "sword-is",
  "er-large-laser-clan", "lrm-5-clan", "targeting-computer-clan",
  // The inferno round is not absent: its rules are p. 45's and its price p. 86's, so the edition lists it (task 6).
  "ammo-swarm-is", "ammo-thunder-is", "ammo-arrow-iv-homing-is",
];
/** The nine chassis parts the construction chapter prints (audit s. 4). */
const PARTS: readonly (readonly [string, number])[] = [
  ["engine:standard", 78], ["gyro:standard", 78], ["cockpit:standard", 78],
  ["structure:standard", 79], ["armor:standard", 79], ["heatSink:single", 79],
  ["myomer:standard", 78], ["configuration:biped", 78], ["configuration:lam", 78],
];
/** Parts later books print and this one does not (audit s. 4). */
const ABSENT_PARTS = ["engine:xl", "engine:light", "structure:endo-steel", "armor:ferro-fibrous", "heatSink:double", "myomer:masc", "myomer:tsm"];

const edition = (): Edition => {
  const found = LEGACY_EDITIONS.find((row) => row.id === EDITION);
  if (found === undefined) throw new Error("The BattleTech Manual is not an edition");
  return found;
};
const ruleset = () => rulesetOf(EDITION);
const listed = (key: string) => listedLevel("equipment", key, ruleset());
const part = (key: string) => listedLevel("part", key, ruleset());

describe("The BattleTech Manual (1987)", () => {
  it("is offered, names its one book in both roles, and answers no Battle Value", () => {
    expect(edition().name).toBe(BOOK);
    expect(edition().books.map((row) => [row.role, row.title, row.printing])).toEqual([
      ["play", BOOK, PRINTING],
      ["construction", BOOK, PRINTING],
    ]);
    expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
    expect(edition().ownUnitTypes).toBe(true);
    expect(edition().noBattleValue).toBe(true);
    // The book builds the BattleMech, the LAM and the seven vehicles, and lists its fifteen infantry platoons (plan tasks 4-5).
    expect(edition().unitTypes.map((row) => [row.id, row.ready])).toEqual([["mech", true], ["vehicle", true], ["infantry", true]]);
  });

  it("dates its book, and the Compendium is the newer of the two", () => {
    expect(BOOKS[BOOK]).toMatchObject({ printing: "FASA 1626", printed: "1987-01", approx: true });
    expect(newer(BOOK, COMPENDIUM)).toBe(COMPENDIUM);
    expect(bookName(BOOK)).toBe(`${BOOK} (FASA)`);
    expect(edition().base).toBe("compendium-1990");
  });

  it("has the book's ladder, whose first rung is the app's own name, and asks nothing for a level or a year", () => {
    expect(ruleset().levels).toEqual(["standard", "licensed-noncanon", "fan-made", "unlimited"]);
    expect(ruleset().levelLabels?.standard).toBe("Standard");
    expect(ruleset().rules?.levels).toBe(false);
    expect(ruleset().dated).toBe(false);
  });

  it("lists the Weapons Table's rows, their bins and the two construction items, each at its own page", () => {
    for (const [id, page] of [...ROWS, ...AMMO, ...BESIDE]) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page }]);
  });

  it("offers nothing of the later books' lists: an advanced item, a Clan row, a special round", () => {
    for (const id of ABSENT) expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, false]);
  });

  it("offers the nine chassis parts its construction chapter prints, and nothing later", () => {
    expect(PARTS).toHaveLength(9);
    for (const [key, page] of PARTS) expect([key, part(key)], key).toEqual([key, { level: "standard", book: BOOK, page }]);
    for (const key of ABSENT_PARTS) expect([key, part(key)], key).toEqual([key, undefined]);
    // The four-legged body is printed by neither book. It reaches this edition only as the 1984 kit box back's body, which a later book drops (owner ruling
    // 2026-12-02: what a later edition drops is apocryphal there), so it is Licensed non-canon and cited to the kit back's one side.
    expect(part("configuration:quad")).toEqual({ level: "licensed-noncanon", book: "TCI Battledroids kit backs", page: 1 });
  });

  it("carries the Engine Table's 79 manufacturers, at the standard weights", () => {
    const makers = ruleset().rules?.engineMakers ?? {};
    expect(Object.keys(makers)).toHaveLength(79);
    // Read on p. 88 (audit s. 4): the same makers as the later books' tables.
    expect(makers[10]).toBe("Omni");
    expect(makers[20]).toBe("Pitban");
    expect(makers[400]).toBe("LTV");
    expect([ENGINE_WEIGHTS.rows[10], ENGINE_WEIGHTS.rows[280], ENGINE_WEIGHTS.rows[400]]).toEqual([0.5, 16, 52.5]);
  });

  it("builds 'Mechs of 10 to 100 tons in one technology base, with no under-weight rule", () => {
    expect(ruleset().rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 78 });
    // The book prints no under-weight rule at all (audit s. 4): an under-weight 'Mech is legal, not a note.
    expect(ruleset().rules?.underweight).toBeUndefined();
    expect(ruleset().rules?.minimumAmmo).toEqual({ tons: 1, machineGunTons: 0.5, page: 79 });
    expect(ruleset().techBases).toEqual(["inner-sphere"]);
  });

  it("keeps the book's own pages for the checks it prints", () => {
    const pages = ruleset().rules?.checkPages ?? {};
    expect(pages.weight).toBe(78);
    expect(pages["heat-sinks"]).toBe(79);
    expect(pages.armor).toBe(79);
    expect(pages.slots).toBe(79);
  });

  it("enters the walk as the Compendium's older neighbour, and nothing of its own is apocryphal under itself", () => {
    // Every row and part this book prints is in the Compendium too, so the walk gains nothing from it.
    for (const entry of apocryphalIn(EDITION).values()) expect(entry.from).not.toBe(EDITION);
  });
});
