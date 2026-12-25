// The fighters of sites still online: held to the weight and the Battle Value their pages print, with a card each.
import { describe, expect, it } from "vitest";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { DRAGONS_TEETH_FIGHTERS } from "../data/dragons-teeth-fighters";
import { DRAGONS_TEETH_MECHS } from "../data/dragons-teeth-mechs";
import { DRAGONS_TEETH_DIGEST, DRAGONS_TEETH_SHIPS } from "../data/dragons-teeth-ships";
import { LIVE_FIGHTERS } from "../data/live-aero";
import { LIVE_CRAFT, LIVE_SHIPS, LIVE_SHIPS_PAGE } from "../data/live-ships";
import { MEX_FIGHTERS } from "../data/mex-aero";
import { TRO42_BATTLESPACE_SHIPS, TRO42_SHIPS } from "../data/tro42-aero";
import { capitalHeat, capitalTally, craftArmor, craftHeat, craftMaxThrust, craftTally, fighterArmorPoints, fighterTally, jumpSail, kfDrive } from "./aero";
import { aeroBattleValue } from "./aero-bv";
import { checkAero } from "./aero-checks";
import { aeroCopyTargets, copyAeroToEdition } from "./aero-copy";
import { aeroReadyMadeList, aeroReadyMadeOf } from "./aero-ready-made";
import { convertAero } from "./as-convert-aero";
import { loadCatalog } from "./catalog";
import { fanAeroOf, isFanAero } from "./fan-aero";
import { readDigest } from "./testdata/read-digest";

const catalog = await loadCatalog();
const noDigest = () => Promise.reject(new Error("a live fighter needs no digest"));

describe("the fighters of sites still online", () => {
  // The gear for vertical takeoff weighs nothing under the current rules, so the two Spectres have tons left. The last two are over their weight as printed, and stay so at Unlimited.
  const other: Readonly<Record<string, number>> = { "mex-spectre-ii-mk-i": 48.5, "mex-spectre-ii-mk-ii": 47.5, "dragons-teeth-starfire-printed": 42.5, "dragons-teeth-tigershark-printed": 28 };
  it("weigh what they should, pass the checks, have the Battle Value and the armor their pages print, and make a card", async () => {
    expect(LIVE_FIGHTERS).toHaveLength(25);
    for (const { id, tons, bv, page, by, armor, edition } of LIVE_FIGHTERS) {
      expect(isFanAero(id), id).toBe(true);
      const record = await fanAeroOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      expect([id, checkAero(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, []]);
      expect([id, fighterTally(record, catalog).total, aeroBattleValue(record, catalog)?.total]).toEqual([id, other[id] ?? tons, bv]);
      expect([id, Object.values(armor.points).reduce((sum, one) => sum + one, 0)]).toEqual([id, fighterArmorPoints(armor.type, armor.tons, edition)]);
      expect(record.mounts.every((mount) => mount.name !== mount.equipmentId), id).toBe(true);
      expect(record.official, id).toBeUndefined();
      expect(record.notes.notes).toContain(page);
      expect(record.notes.notes).toContain(by ?? "Designer unknown");
      expect(convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog).unit.card.pv, id).toBeGreaterThan(0);
    }
  });
});

const WORKSHOP_SHIPS = LIVE_SHIPS.filter((ship) => ship.from === undefined);
const CARD_FAULTS = ["no-table-row", "no-ammunition-row", "unknown-mount", "pv-needs-card", "damage-blocked"];
const errorsOf = (record: Parameters<typeof checkAero>[0]): string[] => checkAero(record, catalog).filter((f) => f.level === "error").map((f) => f.message);

describe("the WarShips of sites still online", () => {
  it("have the drive, the heat sinks, the weapons and the tons left that their page prints, break no rule and make a card", async () => {
    // [K-F drive integrity, sail integrity, heat sinks, weapons and ammunition, tons left for food, life boats and escape pods]
    const page: Readonly<Record<string, readonly number[]>> = {
      "btbooks-gato": [8, 3, 1600, 20352, 671],
      "btbooks-naga-dystopia": [12, 4, 620, 44363, 1540],
      "btbooks-naga-dystopia-2": [12, 4, 2600, 68903, 1540],
    };
    expect(WORKSHOP_SHIPS).toHaveLength(3);
    for (const { id, bv } of WORKSHOP_SHIPS) {
      expect(isFanAero(id), id).toBe(true);
      const record = await fanAeroOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      const tally = capitalTally(record, catalog);
      const tons = (label: string) => tally.lines.find((line) => line.label === label)?.tons ?? 0;
      expect([id, kfDrive(record)?.integrity, jumpSail(record)?.integrity, capitalHeat(record)?.total, tons("Weapons and equipment") + tons("Ammunition"), tally.remaining]).toEqual([id, ...(page[id] ?? [])]);
      expect([id, aeroBattleValue(record, catalog)?.total, checkAero(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, bv, []]);
      expect(record.official, id).toBeUndefined();
      expect(record.notes.notes).toContain(LIVE_SHIPS_PAGE);
      const { findings, unit } = convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog);
      expect([id, findings.filter((f) => CARD_FAULTS.includes(f.code)).map((f) => f.message)]).toEqual([id, []]);
      expect(unit.card.pv, id).toBeGreaterThan(0);
    }
  });
});

describe("the WarShips of sites still online, copied to the current rules", () => {
  it("lose the one armor point that is rounded down there, off the nose or the aft, and break no rule", async () => {
    // 264 tons at 0.4 points are 105.6 and 354 tons are 141.6: AeroTech 2 rounds up to 106 and 142, Strategic Operations: Advanced Aerospace Rules p. 140 down to 105 and 141.
    const expected: Readonly<Record<string, readonly [place: string, points: number]>> = { "btbooks-gato": ["NO", 22], "btbooks-naga-dystopia": ["AF", 27], "btbooks-naga-dystopia-2": ["AF", 27] };
    for (const { id, armor } of WORKSHOP_SHIPS) {
      const ship = await fanAeroOf(id, noDigest);
      const [place, points] = expected[id] ?? ["", 0];
      if (ship === undefined) throw new Error(id);
      const { record, lacks } = copyAeroToEdition(ship, DEFAULT_AERO_EDITION, catalog);
      expect([id, record.armor.points]).toEqual([id, { ...armor.points, [place]: points }]);
      expect([id, record.armor.tons, record.rulesLevel, lacks.filter((one) => one.what === "One armor point").length]).toEqual([id, armor.tons, "advanced", 1]);
      expect([id, checkAero(record, catalog).filter((f) => f.level !== "note").map((f) => f.message)]).toEqual([id, []]);
      // The unit itself and a copy to a book that rounds the same way keep every point.
      expect(ship.armor.points).toEqual(armor.points);
      expect(copyAeroToEdition(ship, "aerotech2-revised", catalog).record.armor.points).toEqual(armor.points);
    }
  });

  it("leave no AeroTech 2 design of the books one point over by rounding alone", () => {
    const over = (record: Parameters<typeof checkAero>[0]) => checkAero(record, catalog).some((f) => f.level === "error" && / 1 too many\.$/.test(f.message));
    const designs = aeroReadyMadeList("aerotech2").map((row) => aeroReadyMadeOf(row.id, catalog));
    expect(designs.length).toBeGreaterThan(50);
    expect(designs.filter((one) => !over(one) && over(copyAeroToEdition(one, DEFAULT_AERO_EDITION, catalog).record)).map((one) => `${one.name.chassis} ${one.name.model}`)).toEqual([]);
  });
});

describe("the ships of the DropShipCommand Tech Readout", () => {
  it("have the drive, the sail, the heat sinks and the armor their pages print, break no rule and make a card", async () => {
    // [K-F drive integrity, sail integrity, heat sinks, armor of all facings, tons left over]; the DropShip has neither drive nor sail.
    const page: Readonly<Record<string, readonly (number | undefined)[]>> = {
      "tro42-aerotech-dread1": [47, 9, 2166, 7320, 2982],
      "tro42-aerotech-eiskatze1": [4, 3, 554, 209, 3309],
      "tro42-aerotech-sabre": [undefined, undefined, 96, 1300, 67.75],
      "tro42-aerotech-sklabos1": [8, 3, 326, 233, 317.6],
      "tro42-aerotech-vincentmk43": [9, 4, 490, 354, 303],
    };
    expect(TRO42_SHIPS.map((ship) => ship.id)).toEqual(Object.keys(page));
    const wrong: unknown[] = [];
    for (const { id, bv, from, unitType } of TRO42_SHIPS) {
      const record = await fanAeroOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      const ship = unitType === undefined;
      const { remaining } = ship ? capitalTally(record, catalog) : craftTally(record, catalog);
      const armor = Object.values(record.armor.points).reduce((sum, one) => sum + one, 0);
      const found = [kfDrive(record)?.integrity, jumpSail(record)?.integrity, (ship ? capitalHeat(record) : craftHeat(record))?.total, armor, remaining];
      const { findings, unit } = convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog);
      const faults = [...errorsOf(record), ...findings.filter((f) => CARD_FAULTS.includes(f.code)).map((f) => f.message)];
      const total = aeroBattleValue(record, catalog)?.total;
      if (JSON.stringify(found) !== JSON.stringify(page[id]) || total !== bv || faults.length > 0 || !((unit.card.pv ?? 0) > 0)) wrong.push([id, found, total, faults, unit.card.pv]);
      expect(record.official, id).toBeUndefined();
      expect(record.notes.notes).toContain(from?.page);
      expect(record.notes.notes).toContain(from?.by ?? "Designer unknown. Found at the site");
    }
    expect(wrong).toEqual([]);
  });

  it("copy to the current rules and break no rule there, but for the many doors of the Sklabos", async () => {
    const found: Record<string, readonly string[]> = {};
    for (const { id } of TRO42_SHIPS) {
      const ship = await fanAeroOf(id, noDigest);
      if (ship === undefined) throw new Error(id);
      const errors = errorsOf(copyAeroToEdition(ship, DEFAULT_AERO_EDITION, catalog).record);
      if (errors.length > 0) found[id] = errors;
    }
    expect(found).toEqual({ "tro42-aerotech-sklabos1": ["16 doors are counted against the most Total Warfare / TechManual / Strategic Operations allows, 12."] });
  });

  it("keep the Seeker Mk II as BattleSpace has it, figure for figure", async () => {
    expect(TRO42_BATTLESPACE_SHIPS.map((one) => one.id)).toEqual(["tro42-dsca-is-seeker2"]);
    const record = await fanAeroOf("tro42-dsca-is-seeker2", noDigest);
    expect(isFanAero("tro42-dsca-is-seeker2")).toBe(true);
    expect([record?.name.chassis, record?.name.model, record?.unitType, record?.shape, record?.tons, record?.bs?.maxThrust, record?.si, record?.bs?.heatSinks, record?.bs?.weapons.length]).toEqual(["Seeker", "Mk II", "dropship", "spheroid", 3980, 8, 10, 63, 9]);
    expect(record?.official).toBeUndefined();
    // The editor and the sheet show this note and no other.
    expect(record?.notes["notes"]).toContain("Designed by Dave");
    expect(record?.notes["notes"]).toContain("Its two bays carry");
    expect(record === undefined ? ["none"] : errorsOf(record)).toEqual([]);
  });
});

describe("the Dragon's Teeth ships and fighters, of a site that is gone", () => {
  it("have the drive, the heat sinks and the armor their pages print, break no rule, now or under AeroTech 2, and make a card", async () => {
    // [K-F drive integrity, heat sinks, armor of all facings, tons left over]; a DropShip has no drive. The Victory's page has drive integrity 19: it rounds up what the book rounds off.
    const page: Readonly<Record<string, readonly (number | undefined)[]>> = {
      "dragons-teeth-istari": [45, 6718, 3648, 11520],
      "dragons-teeth-yamato": [45, 10500, 4716, 7281.2],
      "dragons-teeth-greywolf": [19, 4133, 1195, 3285.7],
      "dragons-teeth-norfolk": [17, 2405, 905, 4249.1],
      "dragons-teeth-hannibal": [15, 3921, 1307, 2529.5],
      "dragons-teeth-odin": [14, 3155, 828, 3972],
      "dragons-teeth-seawolf": [13, 2580, 718, 2782],
      "dragons-teeth-ajax": [13, 1605, 1074, 2332],
      "dragons-teeth-iron-horse": [13, 3766, 870, 1873.2],
      "dragons-teeth-tarawa": [12, 765, 597, 1720.5],
      "dragons-teeth-feral": [9, 2183, 418, 1887],
      "dragons-teeth-aquarius": [8, 1377, 470, 1948],
      "dragons-teeth-baldur": [26, 3533, 1914, 3249],
      "dragons-teeth-faust": [6, 565, 270, 1071],
      "dragons-teeth-cortez": [5, 929, 84, 2874],
      "dragons-teeth-victory": [18, 6500, 930, 1115.1],
      "dragons-teeth-kearsarge": [16, 3700, 1042, 876.15],
      "dragons-teeth-onigumi": [undefined, 332, 1975, 186.2],
      "dragons-teeth-predator": [undefined, 155, 968, 40.8],
      "dragons-teeth-yamamoto": [undefined, 181, 900, 479.8],
    };
    expect(DRAGONS_TEETH_SHIPS.map((ship) => ship.id)).toEqual(Object.keys(page));
    const wrong: unknown[] = [];
    for (const { id, bv, from, unitType } of DRAGONS_TEETH_SHIPS) {
      const record = await fanAeroOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      const ship = unitType === undefined;
      const { remaining } = ship ? capitalTally(record, catalog) : craftTally(record, catalog);
      const armor = Object.values(record.armor.points).reduce((sum, one) => sum + one, 0);
      const found = [ship ? kfDrive(record)?.integrity : undefined, (ship ? capitalHeat(record) : craftHeat(record))?.total, armor, remaining];
      const { findings, unit } = convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog);
      const faults = [...errorsOf(record), ...errorsOf(copyAeroToEdition(record, DEFAULT_AERO_EDITION, catalog).record), ...findings.filter((f) => CARD_FAULTS.includes(f.code)).map((f) => f.message)];
      const total = aeroBattleValue(record, catalog)?.total;
      if (JSON.stringify(found) !== JSON.stringify(page[id]) || total !== bv || faults.length > 0 || !((unit.card.pv ?? 0) > 0)) wrong.push([id, found, total, faults, unit.card.pv]);
      expect(record.official, id).toBeUndefined();
      for (const text of ["Designed by ketsuen_ryu", "The site is gone from the web", from?.page ?? "no page"]) expect(record.notes.notes).toContain(text);
      expect(record.notes.notes).not.toContain("still online");
      expect(record.mounts.some((mount) => mount.arc.includes("*")), id).toBe(false);
    }
    expect(wrong).toEqual([]);
    // The one with wings fires some of its guns aft.
    expect((await fanAeroOf("dragons-teeth-onigumi", noDigest))?.mounts.concat((await fanAeroOf("dragons-teeth-predator", noDigest))?.mounts ?? [], (await fanAeroOf("dragons-teeth-yamamoto", noDigest))?.mounts ?? []).some((mount) => mount.aft === true && mount.arc.endsWith("W"))).toBe(true);
  });

  it("has the two overweight fighters twice: legal with less fuel, and as printed at Unlimited, each with its reason", async () => {
    for (const [id, over] of [["dragons-teeth-starfire", "2.5 over the unit's 40"], ["dragons-teeth-tigershark", "3 over the unit's 25"]] as const) {
      const [legal, printed] = [await fanAeroOf(id, noDigest), await fanAeroOf(`${id}-printed`, noDigest)];
      if (legal === undefined || printed === undefined) throw new Error(id);
      expect(checkAero(legal, catalog).filter((f) => f.level !== "note")).toEqual([]);
      expect([printed.rulesLevel, printed.fuelTons > legal.fuelTons]).toEqual(["unlimited", true]);
      expect(checkAero(printed, catalog).filter((f) => f.level !== "note").map((f) => [f.level, f.message.includes(over)])).toEqual([["warning", true]]);
      expect(legal.notes.notes).toContain("This is the legal version");
      expect(printed.notes.notes).toContain("so it is at Unlimited");
    }
  });

  it("keep the stories of their pages in the Dig Digests, under ids that exist", async () => {
    const { units } = await readDigest<{ units: Record<string, Record<string, string>> }>(DRAGONS_TEETH_DIGEST);
    const ids = new Set([...[...DRAGONS_TEETH_SHIPS, ...DRAGONS_TEETH_FIGHTERS].map((one) => one.id), ...DRAGONS_TEETH_MECHS.map((row) => row[0])]);
    expect(Object.keys(units)).toHaveLength(16);
    for (const [id, story] of Object.entries(units)) {
      expect(ids.has(id), id).toBe(true);
      expect(Object.values(story).every((text) => text.length > 100), id).toBe(true);
    }
  });
});

describe("Froggie's Intruder-BA", () => {
  it("has the thrust, the heat sinks, the armor, the doors and the weight its page prints, breaks no rule and makes a card", async () => {
    const record = await fanAeroOf("froggie-intruder-ba", noDigest);
    if (record === undefined) throw new Error("no Intruder-BA");
    const heat = craftHeat(record);
    const armor = Object.values(record.armor.points).reduce((sum, one) => sum + one, 0);
    const doors = record.bays?.reduce((sum, bay) => sum + (bay.doors ?? 0), 0);
    expect([craftMaxThrust(record), heat?.total, heat?.capacity, armor, craftArmor(record)?.over, doors, craftTally(record, catalog).remaining]).toEqual([6, 125, 250, 1540, 0, 6, 0]);
    expect([aeroBattleValue(record, catalog)?.total, checkAero(record, catalog).filter((f) => f.level !== "note").map((f) => f.message)]).toEqual([8954, []]);
    expect(record.official).toBeUndefined();
    for (const text of ["Designed by Froggie", "intruder-ba.htm", "with every ton its page prints", "Battle Value of 9,079"]) expect(record.notes.notes).toContain(text);
    const { findings, unit } = convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog);
    expect(findings.filter((f) => CARD_FAULTS.includes(f.code)).map((f) => f.message)).toEqual([]);
    expect(unit.card.pv).toBeGreaterThan(0);
  });

  it("copies to every edition with DropShips and breaks no rule there", async () => {
    const ship = await fanAeroOf("froggie-intruder-ba", noDigest);
    if (ship === undefined) throw new Error("no Intruder-BA");
    const targets = aeroCopyTargets(ship.editionId, ship.unitType).map((one) => one.id);
    expect(targets).toContain(DEFAULT_AERO_EDITION);
    const copies = targets.map((id) => copyAeroToEdition(ship, id, catalog).record);
    expect(copies.map((copy) => [copy.editionId, errorsOf(copy)])).toEqual(targets.map((id) => [id, []]));
    // Sixteen bays for squads of four weigh 32 tons less than sixteen for five.
    const current = copies.find((copy) => copy.editionId === DEFAULT_AERO_EDITION);
    expect(current === undefined ? undefined : craftTally(current, catalog).remaining).toBe(32);
  });
});

describe("Froggie's Courier", () => {
  it("has the drive, the sail, the heat sinks and the armor its page prints, breaks no rule and makes a card", async () => {
    const record = await fanAeroOf("froggie-courier", noDigest);
    if (record === undefined) throw new Error("no Courier");
    const armor = Object.values(record.armor.points).reduce((sum, one) => sum + one, 0);
    expect([record.unitType, kfDrive(record)?.integrity, jumpSail(record)?.integrity, capitalHeat(record)?.total, armor]).toEqual(["jumpship", 2, 3, 80, 28]);
    const { remaining } = capitalTally(record, catalog);
    expect(remaining).toBeGreaterThanOrEqual(0);
    expect(remaining).toBeLessThan(1);
    expect([aeroBattleValue(record, catalog)?.total, checkAero(record, catalog).filter((f) => f.level !== "note").map((f) => f.message)]).toEqual([1234, []]);
    for (const text of ["Designed by Froggie, from an idea by Mike Miller", "courier.htm", "Built here under AeroTech 2. Its page", "Battle Value of 1,545"]) expect(record.notes.notes).toContain(text);
    const { findings, unit } = convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog);
    expect(findings.filter((f) => CARD_FAULTS.includes(f.code)).map((f) => f.message)).toEqual([]);
    expect(unit.card.pv).toBeGreaterThan(0);
  });

  it("copies to every edition with JumpShips, and only its page's twelve doors are too many for the current rules", async () => {
    const ship = await fanAeroOf("froggie-courier", noDigest);
    if (ship === undefined) throw new Error("no Courier");
    const errors = Object.fromEntries(aeroCopyTargets(ship.editionId, ship.unitType).map(({ id }) => [id, errorsOf(copyAeroToEdition(ship, id, catalog).record)]));
    expect(errors).toEqual({ battlespace: [], "aerotech2-revised": [], [DEFAULT_AERO_EDITION]: ["12 doors are counted against the most Total Warfare / TechManual / Strategic Operations allows, 8."] });
  });
});

describe("the Odysseus of Open-TRO", () => {
  it("has the thrust, the heat sinks, the armor and the weight its page prints, breaks no rule in any edition and makes a card", async () => {
    const record = await fanAeroOf("opentro-odysseus-14", noDigest);
    if (record === undefined) throw new Error("no Odysseus");
    const armor = Object.values(record.armor.points).reduce((sum, one) => sum + one, 0);
    const engine = capitalTally(record, catalog).lines.find((line) => line.label === "Engine")?.tons;
    expect([record.unitType, engine, capitalHeat(record)?.total, armor, capitalTally(record, catalog).remaining, aeroBattleValue(record, catalog)?.total]).toEqual(["warship", 30000, 350, 204, 0, 29338]);
    for (const copy of [record, ...aeroCopyTargets(record.editionId, record.unitType).map(({ id }) => copyAeroToEdition(record, id, catalog).record)]) expect([copy.editionId, errorsOf(copy)]).toEqual([copy.editionId, []]);
    for (const text of ["Designer unknown. Found at", "un_03.html", "add up to 40 tons more"]) expect(record.notes.notes).toContain(text);
    const { findings, unit } = convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog);
    expect(findings.filter((f) => CARD_FAULTS.includes(f.code)).map((f) => f.message)).toEqual([]);
    expect(unit.card.pv).toBeGreaterThan(0);
  });
});

describe("the small craft of sites still online", () => {
  it("have the thrust, the heat sinks, the armor and the weapons their page prints, break no rule and make a card", async () => {
    // [Max Thrust, heat sinks, what they lose, armor points left over, weapons in tons, tons left over]
    // Left over: the 2 tons its page gives the crew, less one for the heat sink it counts as free, and what it rounds up in engine, controls and pumps, for which AeroTech 2 prints no rounding.
    const page: Readonly<Record<string, readonly number[]>> = { "froggie-kc-25": [5, 4, 8, 0, 2.5, 1.845] };
    expect(LIVE_CRAFT).toHaveLength(1);
    for (const { id, bv, page: origin, by } of LIVE_CRAFT) {
      expect(isFanAero(id), id).toBe(true);
      const record = await fanAeroOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      const tally = craftTally(record, catalog);
      const heat = craftHeat(record);
      expect([id, craftMaxThrust(record), heat?.total, heat?.capacity, craftArmor(record)?.over, tally.lines.find((line) => line.label === "Weapons and equipment")?.tons, tally.remaining]).toEqual([id, ...(page[id] ?? [])]);
      expect([id, aeroBattleValue(record, catalog)?.total, checkAero(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, bv, []]);
      expect(record.official, id).toBeUndefined();
      expect(record.notes.notes).toContain(origin);
      expect(record.notes.notes).toContain(by);
      expect(convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog).unit.card.pv, id).toBeGreaterThan(0);
    }
  });

  it("copy to every edition with small craft, older and newer, and break no rule there", async () => {
    const tanker = await fanAeroOf("froggie-kc-25", noDigest);
    if (tanker === undefined) throw new Error("no KC-25");
    const targets = aeroCopyTargets(tanker.editionId, tanker.unitType).map((one) => one.id);
    expect(targets).toEqual(["battlespace", "aerotech2-revised", DEFAULT_AERO_EDITION]);
    const copies = targets.map((id) => copyAeroToEdition(tanker, id, catalog).record);
    expect(copies.map((copy) => checkAero(copy, catalog).filter((f) => f.level === "error").map((f) => f.message))).toEqual([[], [], []]);
    expect(copies.slice(1).map((copy) => craftTally(copy, catalog).remaining)).toEqual([1.845, 0.75]);
    // BattleSpace pp. 78-79: the Overthrust is its Maximum Thrust, 196 armor points over 4 and 10 are its Armor Value, and the sinks and the fuel stay.
    const bs = copies[0]?.bs;
    expect([bs?.kind, bs?.maxThrust, bs?.armorValue, bs?.heatSinks, bs?.fuelPoints]).toEqual(["small-craft", 5, 5, 4, 7120]);
    expect(bs?.weapons.map((line) => [line.arc, line.weaponClass, line.mounts])).toEqual([["LW", "Laser", 1], ["RW", "Laser", 1], ["Aft", "Point", 1]]);
  });
});

describe("the fighters of meX's design library", () => {
  it("say where they are from, by initials only, and what was changed", async () => {
    expect(MEX_FIGHTERS.map((one) => one.id)).toEqual(["mex-a-10i", "mex-bk-f1r", "mex-std-002", "mex-spectre-ii-mk-i", "mex-spectre-ii-mk-ii", "mex-eaglet"]);
    for (const { id, by, unitType } of MEX_FIGHTERS) {
      if (by !== undefined) expect(by, id).toMatch(/^[A-Z]\.[A-Z]\.$/);
      const notes = (await fanAeroOf(id, noDigest))?.notes.notes;
      expect(notes, id).toContain("Its cockpit and fuselage armor is on the nose");
      // A conventional fighter's cockpit never gave points for free.
      expect(notes?.includes("the ten points"), id).toBe(unitType === undefined);
      expect(notes, id).not.toContain("its story is there");
    }
    expect((await fanAeroOf("mex-eaglet", noDigest))?.notes.notes).toContain("Designer unknown. Found in");
  });

  it("break no rule under AeroTech 2, but for the Spectre whose takeoff gear weighs too much there", async () => {
    const found: Record<string, readonly string[]> = {};
    for (const { id } of MEX_FIGHTERS) {
      const fighter = await fanAeroOf(id, noDigest);
      if (fighter === undefined) throw new Error(id);
      for (const edition of ["aerotech2", "aerotech2-revised"]) {
        const errors = errorsOf(copyAeroToEdition(fighter, edition, catalog).record);
        if (errors.length > 0) found[`${id} ${edition}`] = errors;
      }
    }
    const over = ["The parts weigh 51 tons, 1 over the unit's 50."];
    expect(found).toEqual({ "mex-spectre-ii-mk-i aerotech2": over, "mex-spectre-ii-mk-i aerotech2-revised": over });
    expect((await fanAeroOf("mex-spectre-ii-mk-i", noDigest))?.notes.notes).toContain("a ton too heavy");
  });
});
