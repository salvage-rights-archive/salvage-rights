import { beforeAll, describe, expect, it } from "vitest";
import { magazineListFor } from "../data/battletechnology-designs";
import { LEGACY_EDITIONS } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog, type Catalog } from "../rules/catalog";
import type { MechRecord } from "../rules/mech";
import { magazineBuilder, readyMadeBuilder, type ReadyMadeUnit } from "../rules/ready-made";
import { SCENARIOS } from "../scenarios/library";
import { catalogFigures, loadScenario } from "../scenarios/loader";
import { weaponTable } from "../table/weapon-table";
import { infantryChoices, mechChoices, unitFromChoice, vehicleChoices, type UnitChoice } from "../ui/maps/unitChoices";
import { checkUnit } from "./board-check";
import { testMech, withHits } from "./test-mech";
import { emptyMap } from "./format";
import { readBoard } from "./units";
import type { BoardUnit } from "./units";

let catalog: Catalog;
const weapons = weaponTable();

/** A saved unit's record, as the page reads it, made into the unit the page would put on the board. */
const placed = (choice: UnitChoice | undefined): BoardUnit => {
  if (choice === undefined) throw new Error("no choice");
  return unitFromChoice(choice, 0, { column: 1, row: 1 }, 0);
};

const choicesOf = (id: string, made: ReadyMadeUnit): UnitChoice[] => {
  if ("configurations" in made) return mechChoices([{ id, kind: "omni", game: "classic", chassis: made } as never], catalog);
  if ("motive" in made) return vehicleChoices([{ id, record: made } as never], catalog);
  return mechChoices([{ id, kind: "mech", game: "classic", record: made } as never], catalog);
};

let mech: BoardUnit;
let tank: BoardUnit;
let foot: BoardUnit;

beforeAll(async () => {
  catalog = await loadCatalog();
  const build = readyMadeBuilder("third-edition");
  const designs = rulesetOf("third-edition").rules?.readyMade ?? [];
  const first = designs[0];
  if (build === undefined || first === undefined) throw new Error("no designs");
  mech = placed(choicesOf(first.id, build(first.id, catalog))[0]);
  const rommel = { id: "v", name: { chassis: "Rommel", model: "Tank" }, tons: 65, motive: "tracked", cruise: 4, engine: { type: "fusion" }, armor: { points: { f: 30, l: 20, r: 20, b: 16 } }, mounts: [{ id: "a", equipmentId: "medium-laser-is", name: "Medium Laser", location: "f" }] };
  tank = placed(vehicleChoices([{ id: "v", record: rommel } as never], catalog)[0]);
  const platoon = { id: "i", name: { chassis: "Foot", model: "Platoon" }, motive: "foot", primary: "inf-auto-rifle-is", secondary: { weapon: null, perSquad: 0 }, squads: 4, perSquad: 7, specializations: [], armor: null, beast: null, xct: null, fieldGun: { weapon: null }, fieldArtillery: null, paramedics: 0, tagTroops: 0 };
  foot = placed(infantryChoices([{ id: "i", record: platoon } as never], catalog)[0]);
});

/** The fault the check finds in a unit changed by hand. */
const fault = (unit: BoardUnit, patch: Partial<BoardUnit>): string => checkUnit({ ...unit, ...patch }, weapons) ?? "sound";

describe("a unit as the page builds it", () => {
  it("passes: a 'Mech, a vehicle and a platoon", () => {
    expect(mech.locations).toBeDefined();
    expect(mech.weapons?.length).toBeGreaterThan(0);
    expect(checkUnit(mech, weapons)).toBeNull();
    expect(tank.locations).toBeDefined();
    expect(checkUnit(tank, weapons)).toBeNull();
    expect(foot.troopers).toBeDefined();
    expect(foot.weapons).toHaveLength(1);
    expect(checkUnit(foot, weapons)).toBeNull();
  });

  it("carries an XXL engine and improved jump jets from the record, for their heat, and a saved board keeps them", () => {
    const build = readyMadeBuilder("third-edition");
    const id = (rulesetOf("third-edition").rules?.readyMade ?? [])[0]?.id ?? "";
    const plain = build?.(id, catalog) as MechRecord;
    const hot: MechRecord = {
      ...plain,
      chassis: { ...plain.chassis, engine: { ...plain.chassis.engine, type: "xxl" } },
      mounts: [...plain.mounts, { id: "jet", equipmentId: "improved-jump-jet-is", name: "Improved Jump Jet", techBase: "inner-sphere", location: "LT", slot: 11 }],
    };
    expect([mech.hotEngine, mech.improvedJets]).toEqual([undefined, undefined]);
    const unit = placed(choicesOf(id, hot)[0]);
    expect(unit).toMatchObject({ hotEngine: true, improvedJets: true });
    expect(readBoard(emptyMap("Test ground", 4, 4), { units: [unit] }).units[0]).toMatchObject({ hotEngine: true, improvedJets: true });
  });

  it("passes for every ready-made design of every edition", () => {
    const refused: string[] = [];
    let seen = 0;
    for (const edition of LEGACY_EDITIONS) {
      const own = readyMadeBuilder(edition.id);
      const magazine = magazineBuilder(edition.id);
      const lists = [
        { build: own, designs: own === undefined ? [] : [...(rulesetOf(edition.id).rules?.readyMade ?? []), ...(rulesetOf(edition.id).rules?.otherDesigns ?? [])] },
        { build: magazine, designs: magazineListFor(edition.id) },
      ];
      for (const { build, designs } of lists) {
        for (const design of designs) {
          if (build === undefined) continue;
          for (const choice of choicesOf(design.id, build(design.id, catalog))) {
            seen += 1;
            const why = checkUnit(placed(choice), weapons);
            if (why !== null) refused.push(`${edition.id} ${design.id}: ${why}`);
          }
        }
      }
    }
    // Two designs of White Wolf Magazine 9 jump farther than any rule allows, and a shared map refuses them.
    const tooFar = /magazine-ww9-(mtr-5h|spt-2r): .* it jumps farther than it can\.$/;
    expect(refused.filter((why) => !tooFar.test(why))).toEqual([]);
    expect(seen).toBeGreaterThan(100);
  });

  it("passes for every unit of every scenario, with the damage the scenario gives it", () => {
    for (const scenario of SCENARIOS) {
      const loaded = loadScenario(scenario, { edition: null, figures: catalogFigures(catalog) });
      const all = [...loaded.units, ...loaded.held.map((one) => ({ ...one.unit, column: 1, row: 1 }))];
      expect(all.length).toBeGreaterThan(0);
      expect(all.map((unit) => checkUnit(unit, weapons, scenario)).filter((why) => why !== null)).toEqual([]);
    }
  });

  it("carries a scenario's damage and pilot only with that scenario", () => {
    const hurt = SCENARIOS.flatMap((scenario) => {
      const loaded = loadScenario(scenario, { edition: null, figures: catalogFigures(catalog) });
      return [...loaded.units, ...loaded.held.map((one) => ({ ...one.unit, column: 1, row: 1 }))].map((unit) => ({ scenario, unit }));
    });
    const damaged = hurt.find((one) => (one.unit.damage ?? 0) > 0);
    const piloted = hurt.find((one) => one.unit.pilot !== undefined);
    if (piloted === undefined) throw new Error("no scenario pilot to test with");
    expect(checkUnit(piloted.unit, weapons)).toContain("pilot");
    expect(checkUnit({ ...piloted.unit, pilot: { ...piloted.unit.pilot, gunnery: 0 } }, weapons, piloted.scenario)).toContain("pilot");
    if (damaged !== undefined) {
      expect(checkUnit(damaged.unit, weapons)).toContain("not fresh");
      expect(checkUnit({ ...damaged.unit, damage: (damaged.unit.damage ?? 0) + 1 }, weapons, damaged.scenario)).toContain("not fresh");
    }
  });
});

describe("a unit changed by hand", () => {
  const stale = "it is not fresh: it carries damage, heat or part of a turn already played.";

  it("is refused when it is not fresh", () => {
    const patches: Partial<BoardUnit>[] = [
      { damage: 3 },
      { spent: 1 },
      { heat: 2 },
      { pending: [{ label: "x", modifier: 0 }] },
      { fired: true },
      { jumped: true },
      { prone: true },
      { pilotHits: 1 },
      { shutdown: true },
    ];
    for (const patch of patches) expect([patch, fault(mech, patch)]).toEqual([patch, `${mech.name}: ${stale}`]);
    expect(fault(withHits(testMech({ name: "Test", weapons: [] }), "CT", 0), {})).toBe(`Test: ${stale}`);
    expect(fault(tank, { vehicle: { ...tank.vehicle!, crits: ["Turret Jam"] } })).toBe(`${tank.name}: ${stale}`);
    expect(fault(foot, { troopers: { ...foot.troopers!, left: 1 } })).toBe(`${foot.name}: ${stale}`);
  });

  it("is refused for armor over its maximum, or structure that is not the standard figure", () => {
    const locations = mech.locations!;
    expect(fault(mech, { locations: { ...locations, HD: { armor: 12, structure: 3 } } })).toBe(`${mech.name}: the HD carries more armor than it can hold.`);
    expect(fault(mech, { locations: { ...locations, CT: { ...locations.CT!, armor: 200 } } })).toBe(`${mech.name}: the CT carries more armor than it can hold.`);
    expect(fault(mech, { locations: { ...locations, CT: { ...locations.CT!, structure: 99 } } })).toBe(`${mech.name}: the CT does not have the internal structure of its tonnage.`);
    expect(fault(tank, { locations: { ...tank.locations, f: { armor: 900, structure: 7 } } })).toBe(`${tank.name}: it carries more armor than its tonnage allows.`);
    expect(fault(foot, { armour: 500 })).toBe(`${foot.name}: it carries more armor than its tonnage allows.`);
  });

  it("passes a little over the book's armor maximum, as some designs are printed", () => {
    expect(fault(mech, { locations: { ...mech.locations!, HD: { armor: 10, structure: 3 } } })).toBe("sound");
  });

  it("is refused for movement its tonnage cannot give", () => {
    expect(fault(mech, { move: 99 })).toBe(`${mech.name}: it moves faster than a unit of its kind and tonnage can.`);
    expect(fault(tank, { move: 40 })).toBe(`${tank.name}: it moves faster than a unit of its kind and tonnage can.`);
    expect(fault(foot, { move: 9 })).toBe(`${foot.name}: it moves faster than a unit of its kind and tonnage can.`);
    expect(fault(mech, { jump: mech.move + 9 })).toBe(`${mech.name}: it jumps farther than it can.`);
  });

  it("is refused for a weapon that is not the equipment table's", () => {
    const first = mech.weapons![0]!;
    const rest = mech.weapons!.slice(1);
    expect(fault(mech, { weapons: [{ ...first, long: first.long + 1 }, ...rest] })).toBe(`${mech.name}: its ${first.name} does not match the equipment table.`);
    expect(fault(mech, { weapons: [{ ...first, name: "Doom Ray" }, ...rest] })).toBe(`${mech.name}: its Doom Ray does not match the equipment table.`);
  });

  it("is refused for a kind or tonnage the board does not know", () => {
    expect(fault(mech, { role: "airship" as never })).toBe(`${mech.name}: the board does not know this kind of unit.`);
    expect(fault(mech, { tons: 4000 })).toBe(`${mech.name}: its tonnage is outside what the board takes.`);
  });
});

describe("the parts of a placed unit the server reads in play", () => {
  const sinks = "it has more heat sinks than its tonnage can carry.";
  const table = "its critical hit table is not one its record could have.";

  it("is refused for heat sinks its tonnage could not carry, or a vehicle with any", () => {
    expect(fault(mech, { sinks: 9999 })).toBe(`${mech.name}: ${sinks}`);
    expect(fault(mech, { sinks: -1 })).toBe(`${mech.name}: ${sinks}`);
    expect(fault(mech, { sinks: 2.5 })).toBe(`${mech.name}: ${sinks}`);
    expect(fault(tank, { sinks: 10 })).toBe(`${tank.name}: ${sinks}`);
  });

  it("is refused for a critical hit table that is missing or cut down, so it cannot dodge critical hits", () => {
    const slots = mech.slots!;
    expect(fault(mech, { slots: undefined })).toBe(`${mech.name}: ${table}`);
    expect(fault(mech, { slots: { ...slots, CT: [] } })).toBe(`${mech.name}: ${table}`);
    const noLeft = { ...slots };
    delete noLeft.LT;
    expect(fault(mech, { slots: noLeft })).toBe(`${mech.name}: ${table}`);
    expect(fault(mech, { slots: { ...slots, HD: [...slots.HD!, ...slots.HD!] } })).toBe(`${mech.name}: ${table}`);
    expect(fault(mech, { slots: { ...slots, RT: [{ kind: "heatSink", label: "Sink", sinks: 40 }, ...slots.RT!.slice(1)] } })).toBe(`${mech.name}: ${table}`);
    expect(fault(mech, { slots: { ...slots, RT: [{ kind: "shield" as never, label: "?" }, ...slots.RT!.slice(1)] } })).toBe(`${mech.name}: ${table}`);
  });

  it("is refused for arms it could not flip", () => {
    const why = "its arms cannot flip.";
    // The first ready-made design has no hands, so it may; give it one and it may not.
    expect(fault(mech, { canFlip: true })).toBe("sound");
    const hand = { ...mech.slots!, LA: [{ kind: "hand" as const, label: "Hand Actuator" }, ...mech.slots!.LA!.slice(1)] };
    expect(fault(mech, { canFlip: true, slots: hand })).toBe(`${mech.name}: ${why}`);
    expect(fault(tank, { canFlip: true })).toBe(`${tank.name}: ${why}`);
    expect(fault(testMech({ name: "Test", weapons: [], body: "quad", canFlip: true, slots: undefined, locations: undefined }), {})).toBe(`Test: ${why}`);
  });

  it("is refused for a turret on a unit that carries none", () => {
    const why = "it has no turret.";
    expect(fault(mech, { turret: 2 })).toBe(`${mech.name}: ${why}`);
    expect(fault(foot, { turret: 2 })).toBe(`${foot.name}: ${why}`);
    expect(fault(tank, { turret: 0 })).toBe("sound");
  });
});
