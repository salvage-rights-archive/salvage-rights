// The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990): the edition exists and is offered, names its one book and its
// printing, lists exactly the two tables of pp. 115-116 with the bins and the special rounds its rules chapter describes, offers the
// chassis parts its construction chapter prints, carries the Fusion Engines Table's 79 manufacturers, builds 'Mechs of 10 to 100 tons in
// two technology bases, and asks nothing for a level or a year. Plan `compendium-1990-plan.md`, task 1; figures from
// `edition-compendium-1990-audit.md` sections 3, 5, 7 and 9.
import { describe, expect, it } from "vitest";
import { ENGINE_WEIGHTS } from "./chassis";
import { BOOKS, LEGACY_EDITIONS, bookName, newer, offeredEditions } from "./editions";
import type { Edition } from "./editions";
import { APOCRYPHAL_WALK, apocryphalIn, listedLevel, rowOffered, rulesetOf } from "./rulesets";
import { apocryphalWalk } from "./apocryphal";

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
const PRINTING = "FASA 1640, Corrected Second Printing, 1990";
const THIRD = "BattleTech (Third Edition)";

/** The Inner Sphere Weapons and Equipment Table, p. 116 (audit s. 5). */
const IS_116 = [
  "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
  "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is", "vehicle-flamer-is",
  "er-large-laser-is", "er-ppc-is", "large-pulse-laser-is", "medium-pulse-laser-is", "small-pulse-laser-is",
  "ams-is", "gauss-rifle-is", "lb-10-x-ac-is", "ultra-ac-5-is", "narc-missile-beacon-is", "streak-srm-2-is",
  "arrow-iv-is", "tag-is", "long-tom-artillery-is", "sniper-artillery-is", "thumper-artillery-is",
  "artemis-iv-is", "beagle-active-probe-is", "case-is", "c3-computer-master-is", "c3-computer-slave-is",
  "double-heat-sink-is", "guardian-ecm-suite-is", "masc-is",
];
/** The Clan Weapons and Equipment Table, p. 115. */
const CLAN_115 = [
  "er-large-laser-clan", "er-medium-laser-clan", "er-small-laser-clan", "flamer-clan", "er-ppc-clan",
  "large-pulse-laser-clan", "medium-pulse-laser-clan", "small-pulse-laser-clan", "vehicle-flamer-clan",
  "ams-clan", "gauss-rifle-clan", "lb-2-x-ac-clan", "lb-5-x-ac-clan", "lb-10-x-ac-clan", "lb-20-x-ac-clan",
  "machine-gun-clan", "ultra-ac-2-clan", "ultra-ac-5-clan", "ultra-ac-10-clan", "ultra-ac-20-clan",
  "lrm-5-clan", "lrm-10-clan", "lrm-15-clan", "lrm-20-clan", "narc-missile-beacon-clan",
  "srm-2-clan", "srm-4-clan", "srm-6-clan", "streak-srm-2-clan", "streak-srm-4-clan", "streak-srm-6-clan",
  "arrow-iv-clan", "tag-clan", "long-tom-artillery-clan", "sniper-artillery-clan", "thumper-artillery-clan",
  "active-probe-clan", "a-pods-clan", "artemis-iv-clan", "case-clan", "double-heat-sink-clan",
  "ecm-suite-clan", "masc-clan", "targeting-computer-clan",
];
/** The bins those tables give each weapon with an Ammo Per Ton figure, pp. 115-116. */
const AMMO_116 = [
  "ammo-ac-2-is", "ammo-ac-5-is", "ammo-ac-10-is", "ammo-ac-20-is",
  "ammo-machine-gun-is", "ammo-machine-gun-half-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is", "ammo-vehicle-flamer-is",
  "ammo-ams-is", "ammo-gauss-rifle-is", "ammo-lb-10-x-is", "ammo-lb-10-x-cluster-is",
  "ammo-ultra-ac-5-is", "ammo-streak-srm-2-is", "ammo-narc-missile-beacon-is",
  "ammo-arrow-iv-is", "ammo-long-tom-artillery-is", "ammo-sniper-artillery-is", "ammo-thumper-artillery-is",
];
const AMMO_115 = [
  "ammo-ams-clan", "ammo-vehicle-flamer-clan", "ammo-gauss-rifle-clan",
  "ammo-lb-2-x-clan", "ammo-lb-2-x-cluster-clan", "ammo-lb-5-x-clan", "ammo-lb-5-x-cluster-clan",
  "ammo-lb-10-x-clan", "ammo-lb-10-x-cluster-clan", "ammo-lb-20-x-clan", "ammo-lb-20-x-cluster-clan",
  "ammo-machine-gun-clan", "ammo-machine-gun-half-clan",
  "ammo-ultra-ac-2-clan", "ammo-ultra-ac-5-clan", "ammo-ultra-ac-10-clan", "ammo-ultra-ac-20-clan",
  "ammo-lrm-5-clan", "ammo-lrm-10-clan", "ammo-lrm-15-clan", "ammo-lrm-20-clan",
  "ammo-narc-missile-beacon-clan", "ammo-srm-2-clan", "ammo-srm-4-clan", "ammo-srm-6-clan",
  "ammo-streak-srm-2-clan", "ammo-streak-srm-4-clan", "ammo-streak-srm-6-clan",
  "ammo-arrow-iv-clan", "ammo-long-tom-artillery-clan", "ammo-sniper-artillery-clan", "ammo-thumper-artillery-clan",
];
/** The four construction items the book gives outside its tables: one heat sink and jump jet for both bases (p. 112), triple-strength
 * myomer (p. 122) and the hatchet (p. 31). */
const BESIDE: readonly (readonly [string, number])[] = [
  ["heat-sink-is", 112], ["heat-sink-clan", 112], ["jump-jet-is", 112], ["jump-jet-clan", 112],
  ["tsm-is", 122], ["hatchet-is", 31],
];
/** The special rounds its rules chapter describes: Inferno (p. 60), Swarm and Thunder (p. 121), the Artemis- and Narc-capable rounds
 * (pp. 118, 120), the Arrow IV homing round and the Clan FASCAM round (p. 117). */
const SPECIALS: readonly (readonly [string, number])[] = [
  ["ammo-inferno-is", 60], ["ammo-inferno-clan", 60],
  ["ammo-swarm-is", 121], ["ammo-swarm-clan", 121], ["ammo-thunder-is", 121], ["ammo-thunder-clan", 121],
  ["ammo-artemis-capable-is", 118], ["ammo-artemis-capable-clan", 118],
  ["ammo-narc-capable-is", 120], ["ammo-narc-capable-clan", 120],
  ["ammo-arrow-iv-homing-is", 117], ["ammo-arrow-iv-homing-clan", 117],
  ["ammo-thunder-fascam-artillery-clan", 117],
];
/** Rows of other books this one does not print (audit s. 5): later lasers, the Gauss variants, the Inner Sphere LB-X 2/5/20 and Ultra
 * 2/10/20, the Rotary, the MRMs and rockets, the Streak SRMs 4 and 6, the sword, the improved C3, the Light TAG and probe, the heavy
 * and micro lasers, the machine-gun variants, the ATMs, the improved Narc, and the rounds it never gives. */
const ABSENT = [
  "er-medium-laser-is", "er-small-laser-is", "heavy-gauss-rifle-is", "light-gauss-rifle-is",
  "lb-2-x-ac-is", "lb-5-x-ac-is", "lb-20-x-ac-is", "ultra-ac-2-is", "ultra-ac-10-is", "ultra-ac-20-is",
  "rotary-ac-2-is", "mrm-10-is", "rocket-launcher-10-is", "streak-srm-4-is", "streak-srm-6-is",
  "sword-is", "improved-c3-computer-is", "improved-narc-launcher-is", "a-pods-is",
  "er-micro-laser-clan", "heavy-large-laser-clan", "heavy-medium-laser-clan", "micro-pulse-laser-clan",
  "heavy-machine-gun-clan", "light-machine-gun-clan", "atm-6-clan", "light-tag-clan", "light-active-probe-clan",
  "ammo-armor-piercing-is", "ammo-precision-is", "ammo-flechette-is", "ammo-swarm-i-is", "ammo-narc-explosive-is",
  "ammo-thunder-augmented-is", "srm-4-os-is", "ammo-arrow-iv-fascam-is",
];
/** The twenty chassis parts the construction chapter prints (audit s. 3): the standard and XL engines, gyro, cockpit, standard and endo
 * steel structure, standard and ferro-fibrous armor, single and double heat sinks, standard, MASC and triple-strength myomer, and the
 * biped and four-legged bodies. */
const PARTS: readonly (readonly [string, number])[] = [
  ["engine:standard", 111], ["engine:xl", 122], ["engine:xl-clan", 122],
  ["gyro:standard", 111], ["cockpit:standard", 111],
  ["structure:standard", 112], ["structure:endo-steel", 112], ["structure:endo-steel-clan", 112],
  ["armor:standard", 119], ["armor:ferro-fibrous", 119], ["armor:ferro-fibrous-clan", 119],
  ["heatSink:single", 112], ["heatSink:double", 119], ["heatSink:double-clan", 119],
  ["myomer:standard", 111], ["myomer:masc", 120], ["myomer:masc-clan", 120], ["myomer:tsm", 122],
  ["configuration:biped", 111], ["configuration:quad", 56],
];
/** Parts later books print and this one does not (audit s. 3). */
const ABSENT_PARTS = ["engine:light", "engine:compact", "armor:stealth", "protomech:standard"];

const edition = (): Edition => {
  const found = LEGACY_EDITIONS.find((row) => row.id === EDITION);
  if (found === undefined) throw new Error("The BattleTech Compendium is not an edition");
  return found;
};
const ruleset = () => rulesetOf(EDITION);
const listed = (key: string) => listedLevel("equipment", key, ruleset());
const part = (key: string) => listedLevel("part", key, ruleset());

describe("The BattleTech Compendium (1990)", () => {
  it("is offered, names its one book in both roles, and answers no Battle Value", () => {
    expect(edition().name).toBe(BOOK);
    expect(edition().books.map((row) => [row.role, row.title, row.printing])).toEqual([
      ["play", BOOK, PRINTING],
      ["construction", BOOK, PRINTING],
    ]);
    expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
    expect(edition().ownUnitTypes).toBe(true);
    expect(edition().noBattleValue).toBe(true);
    // The book builds the BattleMech, the Clan OmniMech and the seven vehicles, and lists infantry and battle armor as fixed entries; the LAM joins
    // with its own task (plan task 5).
    expect(edition().unitTypes.map((row) => [row.id, row.ready])).toEqual([["mech", true], ["omnimech", true], ["vehicle", true], ["infantry", true], ["battlearmor", true]]);
  });

  it("dates its book, and the Third Edition is the newer of the two", () => {
    expect(BOOKS[BOOK]).toMatchObject({ printing: "FASA 1640, Corrected Second Printing", printed: "1990-01", approx: true });
    expect(newer(BOOK, THIRD)).toBe(THIRD);
    expect(bookName(BOOK)).toBe(`${BOOK} (FASA)`);
    expect(edition().base).toBe("third-edition");
  });

  it("has the book's ladder, whose first rung is the app's own name, and asks nothing for a level or a year", () => {
    expect(ruleset().levels).toEqual(["standard", "licensed-noncanon", "fan-made", "unlimited"]);
    expect(ruleset().levelLabels?.standard).toBe("Standard");
    expect(ruleset().rules?.levels).toBe(false);
    // The book separates its items by nothing: no level and no introduction date (audit s. 9).
    expect(ruleset().dated).toBe(false);
  });

  it("lists the two tables' rows, their bins and the special rounds, each at its own page", () => {
    for (const id of IS_116) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page: 116 }]);
    for (const id of CLAN_115) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page: 115 }]);
    for (const id of AMMO_116) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page: 116 }]);
    for (const id of AMMO_115) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page: 115 }]);
    for (const [id, page] of [...BESIDE, ...SPECIALS]) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page }]);
    // Every row of the Third Edition's table is this book's too, so nothing of the base is dropped; the one exception is the second cockpit seat of a 1991 magazine, newer than this 1990 book.
    for (const id of [...(rulesetOf("third-edition").equipment?.keys() ?? [])].filter((one) => one !== "dual-cockpit-seat-is" && one !== "dual-combat-cockpit-is")) expect([id, listed(id) !== undefined], id).toEqual([id, true]);
  });

  it("offers nothing of the newer books' lists: a later laser, an ATM, a sword, the rounds it never gives", () => {
    for (const id of ABSENT) expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, false]);
  });

  it("offers the twenty chassis parts its construction chapter prints, and nothing later", () => {
    expect(PARTS).toHaveLength(20);
    for (const [key, page] of PARTS) expect([key, part(key)], key).toEqual([key, { level: "standard", book: BOOK, page }]);
    for (const key of ABSENT_PARTS) expect([key, part(key)], key).toEqual([key, undefined]);
  });

  it("carries the Fusion Engines Table's 79 manufacturers, at the standard weights", () => {
    const makers = ruleset().rules?.engineMakers ?? {};
    expect(Object.keys(makers)).toHaveLength(79);
    // Read on p. 114 (audit s. 3): the same makers as the Third Edition's table, with its one "Vox" slip.
    expect(makers[10]).toBe("Omni");
    expect(makers[20]).toBe("Pitban");
    expect(makers[30]).toBe("Nissan");
    expect(makers[280]?.toLowerCase()).toBe("vox");
    expect(makers[400]).toBe("LTV");
    expect([ENGINE_WEIGHTS.rows[10], ENGINE_WEIGHTS.rows[280], ENGINE_WEIGHTS.rows[400]]).toEqual([0.5, 16, 52.5]);
  });

  it("builds 'Mechs of 10 to 100 tons in both technology bases, and an under-weight one is a note", () => {
    expect(ruleset().rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 111 });
    expect(ruleset().rules?.underweight).toEqual({ level: "note", page: 111 });
    expect(ruleset().rules?.minimumAmmo).toEqual({ tons: 1, machineGunTons: 0.5, page: 112 });
    expect(ruleset().techBases).toEqual(["inner-sphere", "clan"]);
  });

  it("keeps the book's own pages for the checks it prints", () => {
    const pages = ruleset().rules?.checkPages ?? {};
    expect(pages.weight).toBe(111);
    expect(pages["heat-sinks"]).toBe(112);
    expect(pages.armor).toBe(113);
    expect(pages.split).toBe(113);
    // The book lets an arm mount a rear weapon (p. 23).
    expect(pages["placement-rear"]).toBe(23);
  });

  it("enters the walk as the Third Edition's older neighbour, with this book's page for each key", () => {
    // The 1992 box has no endo steel, no Clan technology and no advanced laser: where the walk is run for it, each is this book's at
    // Licensed non-canon. The older editions keep no apocrypha map of their own (they offer only what their book lists), so this is the
    // walk's data, not a row the Third Edition offers.
    const third = apocryphalWalk(APOCRYPHAL_WALK, "third-edition", (book) => BOOKS[book]?.printed);
    expect(third.get("structure:endo-steel")).toMatchObject({ from: EDITION, listed: { level: "licensed-noncanon", book: BOOK, page: 112 } });
    expect(third.get("er-large-laser-is")).toMatchObject({ from: EDITION, listed: { book: BOOK, page: 116 } });
    expect(third.get("engine:xl")).toMatchObject({ from: EDITION, listed: { book: BOOK, page: 122 } });
    // Nothing of this book is apocryphal under itself: every row and part it prints is its own.
    for (const entry of apocryphalIn(EDITION).values()) expect(entry.from).not.toBe(EDITION);
  });

  it("keeps the heat scale's level 8 at +1 (text p. 35) and says on the sheet that the sheet's own print is -1", () => {
    const heat = rulesetOf(EDITION).rules?.heat;
    expect(heat?.rows.find((row) => row.level === 8)?.effect).toBe("+1 Modifier to Fire");
    expect(heat?.note).toBe("Corrected from the original print: level 8 prints -1 on the sheet; +1 is used (text, p. 35).");
  });
});
