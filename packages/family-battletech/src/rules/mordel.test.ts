import { describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import { mordelBiped, mordelOdd, mordelQuad, mordelWith } from "./fixtures";
import { unitCost } from "./cost";
import { editRecord, layout, weights, type LocationCode, type MechRecord } from "./mech";
import { changedSinceImport, fromMordel, importOmniSet, importOmniSingle, omniFacts, parseMordelRef } from "./mordel";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();
let counter = 0;
const NOW = "2026-11-24T10:00:00.000Z";
const run = (response: unknown) => fromMordel(response, catalog, "total-warfare", NOW, () => `rec-${++counter}`);
function imported(response: unknown): { record: MechRecord; notes: string[]; fixedIds?: string[] } {
  const result = run(response);
  if (!result.ok) throw new Error(result.message);
  return result;
}
const mountOf = (record: MechRecord, name: string, nth = 0) => record.mounts.filter((m) => m.name === name)[nth];
const entry = (id: number | null, name: string, location: string | number | null, extra: Record<string, unknown> = {}) => ({
  id,
  name,
  location,
  technology: "Inner Sphere",
  slots: 1,
  associated_id: null,
  ...extra,
});
/** The biped with its equipment list replaced. */
const withEquipment = (equipment: unknown[], patch: Record<string, unknown> = {}) => mordelWith(mordelBiped(), { equipment, ...patch });
const placed = (record: MechRecord, part: "structure" | "armor") => record.mounts.filter((m) => m.part === part).map((m) => `${m.location}${m.slot}`);

describe("parseMordelRef", () => {
  eachRow<[string, { unitType: string; id: number } | null]>([
    ["474", { unitType: "bm", id: 474 }],
    [" BM/474 ", { unitType: "bm", id: 474 }],
    ["https://mordel.net/unit.php?ut=bm&id=474", { unitType: "bm", id: 474 }],
    ["mordel.net/unit.php?id=77&ut=cv", { unitType: "cv", id: 77 }],
    ["", null],
    ["bm 0", null],
    ["https://example.com/unit?ut=bm&id=474", null],
  ])("reads %j", (text, want) => {
    expect(parseMordelRef(text)).toEqual(want);
  });
});

describe("fromMordel", () => {
  it("maps identity, tonnage, year, chassis keys, armor and Mordel's own values", () => {
    const { record, notes } = imported(mordelBiped());
    expect(record).toMatchObject({
      schema: 1,
      editionId: "total-warfare",
      name: { chassis: "Test Walker", model: "TW-1" },
      techBase: "inner-sphere",
      year: 3025,
      tons: 50,
      configuration: "biped",
      chassis: {
        engine: { type: "standard", rating: 200 },
        gyro: "standard",
        cockpit: "standard",
        structure: "standard",
        armorType: "standard",
        myomer: "standard",
        heatSinks: { type: "single", count: 10 },
      },
      notes: { overview: "A made-up walker." },
      source: {
        kind: "mordel",
        unitType: "bm",
        id: 900001,
        designer: "Nobody In Particular",
        fetchedAt: NOW,
        values: { battleValue: 1000, cost: 2000000, rulesLevel: "Introductory", era: "Succession Wars" },
      },
    });
    expect(record.armor).toEqual({
      HD: { front: 9 },
      CT: { front: 14, rear: 4 },
      LT: { front: 10, rear: 3 },
      RT: { front: 10, rear: 3 },
      LA: { front: 8 },
      RA: { front: 8 },
      LL: { front: 6 },
      RL: { front: 5 },
    });
    expect(notes).toEqual([]);
  });

  it("makes a mount of each equipment entry, places them in list order after the fixed slots and leaves one that does not fit", () => {
    const { record } = imported(mordelBiped());
    expect(record.mounts.map((m) => [m.name, m.equipmentId, m.location, m.slot])).toEqual([
      ["AC/10", "ac-10-is", "RT", 0],
      ["AC/10 Ammo", "ammo-ac-10-is", "LT", 0],
      ["Medium Laser", "medium-laser-is", "LA", 4],
      ["Medium Laser", "medium-laser-is", "RA", 4],
      ["Jump Jet", "jump-jet-is", "CT", 10],
      ["Jump Jet", "jump-jet-is", "LL", 4],
      ["Jump Jet", "jump-jet-is", "RL", 4],
      ["Heat Sink", "heat-sink-is", "LL", 5],
      ["Heat Sink", "heat-sink-is", "RL", 5],
    ]);
    // A third item in a leg has no room left and stays unplaced.
    const crowded = withEquipment([entry(1, "Jump Jet", "LL"), entry(2, "Jump Jet", "LL"), entry(3, "Jump Jet", "LL")]);
    expect(imported(crowded).record.mounts.map((m) => m.slot)).toEqual([4, 5, null]);
  });

  it("reads an equipment entry with Rear facing as a rear-firing mount, and Front as a plain one (and 4 more checks, each labelled in the body)", () => {
    // reads an equipment entry with Rear facing as a rear-firing mount, and Front as a plain one
    {
      const { record } = imported(withEquipment([entry(1, "Medium Laser", "LT", { facing: "Rear" }), entry(2, "Medium Laser", "LT", { facing: "Front" })]));
      expect(record.mounts.filter((m) => m.rear).map((m) => m.id)).toEqual(["mount-1"]);
    }
    // keeps an unmatched item with Mordel's slot count, links associated items, and stores odd configurations as given
    {
      const { record, notes } = imported(mordelWith(mordelOdd(), { configuration: "Biped" }));
      expect(notes).toContain("Frobnicator 9000 is not in our equipment table.");
      const frob = mountOf(record, "Frobnicator 9000");
      expect(frob).toMatchObject({ equipmentId: null, location: "LT", slots: 2 });
      // A two-slot item among one-slot items takes two cells and the next item follows it.
      const cells = layout(record, catalog.factsOf).slots.LT?.slice(0, 6).map((c) => c.mountId);
      const [lrm, artemis, ammo] = [mountOf(record, "LRM 10"), mountOf(record, "Artemis IV"), mountOf(record, "LRM 10 (Ammo 12)")];
      expect(cells).toEqual([lrm?.id, lrm?.id, artemis?.id, frob?.id, frob?.id, ammo?.id]);
      expect(artemis?.linkedTo).toBe(lrm?.id);
      expect(lrm?.linkedTo).toBeUndefined();
      // An item that takes no slot has no location, no slot, and is not left unplaced.
      expect(mountOf(record, "Mystery Box")).toMatchObject({ location: null, slot: null, slots: 0 });
      expect(layout(record, catalog.factsOf).unplaced.map((m) => m.name)).not.toContain("Mystery Box");

      const odd = imported(mordelOdd());
      expect(odd.record).toMatchObject({ configuration: "octopod", year: null, chassis: { myomer: "" } });
      expect(odd.notes.join("\n")).toMatch(/octopod[^]*myomer|myomer[^]*octopod/);
      // The center leg is kept: its armor, and its laser in the location, though an octopod has no slots laid out.
      expect(odd.record.armor.CL).toEqual({ front: 6 });
      expect(odd.record.mounts.find((m) => m.location === "CL")).toMatchObject({ name: "Medium Laser", slot: null });
      expect(imported(mordelWith(mordelBiped(), { engine: { type: "Plasma Drive", rating: 200 } })).record.chassis.engine.type).toBe("Plasma Drive");
    }
    // takes the hand actuator, then the lower arm actuator, out of an arm whose equipment cannot fit otherwise, and says so
    {
      const unit = withEquipment([
        entry(1, "Ultra AC/20", "LA", { slots: 10 }),
        entry(2, "AC/10", "RA", { slots: 7 }),
        entry(3, "Medium Laser", "RA"),
        entry(4, "Medium Laser", "RA"),
      ]);
      const { record, notes } = imported(unit);
      expect(record.arms).toEqual({ LA: { lowerArm: false, hand: false }, RA: { lowerArm: true, hand: false } });
      expect(layout(record, catalog.factsOf).unplaced).toEqual([]);
      expect(notes).toEqual([
        expect.stringMatching(/Left Arm.*needs 10 slots.*lower arm and hand actuators were left out/),
        expect.stringMatching(/Right Arm.*needs 9 slots.*hand actuator was left out/),
      ]);
      expect(imported(mordelBiped()).record.arms).toBeUndefined();
    }
    // places structure and armor slots in the first free cells, arms first, and says so once for each
    {
      const unit = withEquipment([], { structure: { type: "Endo Steel", technology: "Inner Sphere" }, armor: { type: "Ferro-Fibrous", technology: "Inner Sphere", points: 100, tons: 6 } });
      const { record, notes } = imported(unit);
      expect(record.mounts.filter((m) => m.part)).toHaveLength(28);
      expect(record.mounts.every((m) => m.equipmentId === null || m.part === undefined)).toBe(true);
      // Left arm slots 5 to 12 first, then the right arm; the armor takes up where the structure left off.
      expect(placed(record, "structure")).toEqual([..."01234567"].map((i) => `LA${4 + Number(i)}`).concat([..."012345"].map((i) => `RA${4 + Number(i)}`)));
      expect(placed(record, "armor").slice(0, 4)).toEqual(["RA10", "RA11", "LT0", "LT1"]);
      expect(notes).toContain("Mordel does not say where the 14 Endo Steel slots are. They were placed in the first free slots.");
      expect(notes).toContain("Mordel does not say where the 14 Ferro-Fibrous slots are. They were placed in the first free slots.");
      expect(layout(record, catalog.factsOf).unplaced).toEqual([]);
      const clan = imported(withEquipment([], { tech_base: "Clan", structure: { type: "Endo Steel", technology: "Clan" } })).record;
      expect(clan.chassis.structure).toBe("endo-steel-clan");
      expect(clan.mounts.filter((m) => m.part === "structure")).toHaveLength(7);
    }
    // places stealth armor two to a location by its rule, and leaves it unplaced where the location is full
    {
      const stealth = { type: "Stealth", technology: "Inner Sphere", points: 100, tons: 6 };
      const roomy = imported(withEquipment([], { armor: stealth })).record;
      const counts = (record: MechRecord) => {
        const by: Partial<Record<LocationCode, number>> = {};
        for (const m of record.mounts.filter((x) => x.part === "armor" && x.location)) by[m.location as LocationCode] = (by[m.location as LocationCode] ?? 0) + 1;
        return by;
      };
      expect(counts(roomy)).toEqual({ LA: 2, RA: 2, LT: 2, RT: 2, LL: 2, RL: 2 });
      // Two jump jets fill the free cells of the left leg.
      const full = imported(withEquipment([entry(1, "Jump Jet", "LL"), entry(2, "Jump Jet", "LL")], { armor: stealth })).record;
      expect(counts(full)).toEqual({ LA: 2, RA: 2, LT: 2, RT: 2, RL: 2 });
      expect(full.mounts.filter((m) => m.part === "armor" && !m.location)).toHaveLength(2);
    }
  });

  it("makes Triple-Strength Myomer's six mounts when only the myomer type names it (and 3 more checks, each labelled in the body)", () => {
    // makes Triple-Strength Myomer's six mounts when only the myomer type names it
    {
      const { record } = imported(withEquipment([], { myomer: { type: "Triple Strength Myomer" } }));
      const tsm = record.mounts.filter((m) => m.equipmentId === "tsm-is");
      expect(record.chassis.myomer).toBe("tsm");
      expect(tsm).toHaveLength(6);
      expect(tsm.every((m) => m.location !== null && m.slot !== null)).toBe(true);
    }
    // keeps the tech base Mordel gives a standard structure on a mixed-tech unit
    {
      const tagged = (technology: string) => imported(mordelWith(mordelBiped(), { mixed_tech: true, structure: { type: "Standard", technology } })).record;
      expect(tagged("Clan").chassis).toMatchObject({ structure: "standard", structureTech: "clan" });
      expect(tagged("Inner Sphere").chassis.structureTech).toBe("inner-sphere");
      expect(imported(mordelWith(mordelBiped(), { tech_base: "Clan", structure: { type: "Standard", technology: "Clan" } })).record.chassis.structureTech).toBeUndefined();
    }
    // reads a mixed-tech unit's parts by their own technology and Clan CASE where the ammunition is, or as one unplaced mount
    {
      const mixed = imported(
        mordelWith(mordelBiped(), { mixed_tech: true, engine: { type: "XL", technology: "Clan", rating: 200 }, structure: { type: "Endo Steel" } }),
      );
      expect(mixed.record).toMatchObject({ techBase: "mixed", chassis: { engine: { type: "xl-clan" }, structure: "endo-steel" } });
      expect(mixed.notes.join("\n")).toMatch(/did not say whether the structure "Endo Steel" is Clan/);

      const clan = imported(mordelWith(mordelBiped(), { tech_base: "Clan", fire_control: { artemis: false, apollo: false, clan_case: true }, equipment: [] }));
      expect(mountOf(clan.record, "CASE")).toMatchObject({ equipmentId: "case-clan", location: null, slot: null });
      expect(clan.notes).toContain("Mordel does not say which locations Clan CASE protects; one CASE is added unplaced.");
      // With ammunition aboard, the flag is read as a CASE in each location that holds it.
      const loaded = imported(mordelWith(mordelBiped(), { mixed_tech: true, fire_control: { artemis: false, apollo: false, clan_case: true }, equipment: [entry(1, "Machine Gun", "RA"), entry(2, "Machine Gun (Ammo 200)", "LT")] }));
      expect(loaded.record.mounts.filter((m) => m.equipmentId === "case-clan").map((m) => m.location)).toEqual(["LT"]);
    }
    // puts the unit flag's Clan CASE in the torsos that hold ammunition when other locations hold some too, and where the ammunition is when no torso does (TM p.210: CASE in torsos only)
    {
      const flag = { mixed_tech: true, fire_control: { artemis: false, apollo: false, clan_case: true } };
      const bin = (id: number, where: string) => entry(id, "Machine Gun (Ammo 200)", where);
      const both = imported(mordelWith(mordelBiped(), { ...flag, equipment: [bin(1, "LT"), bin(2, "RA"), bin(3, "RT"), bin(4, "LA")] }));
      expect(both.record.mounts.filter((m) => m.equipmentId === "case-clan").map((m) => m.location).sort()).toEqual(["LT", "RT"]);
      const limbs = imported(mordelWith(mordelBiped(), { ...flag, equipment: [bin(1, "RA"), bin(2, "LL")] }));
      expect(limbs.record.mounts.filter((m) => m.equipmentId === "case-clan").map((m) => m.location).sort()).toEqual(["LL", "RA"]);
    }
  });

  eachRow<[string, string | null, string | null]>([
    ["LRM 10 (Ammo 12)", "ammo-lrm-10-is", null],
    ["Machine Gun (Ammo 200)", "ammo-machine-gun-is", null],
    ["Machine Gun (Ammo 100)", "ammo-machine-gun-half-is", null],
    ["Machine Gun (Ammo 50)", null, "bin of a size this tool does not recognise"],
    ["Heavy Machine Gun Array Module", "machine-gun-array-is", null],
    ["Frobnicator 9000", null, "is not in our equipment table"],
  ])("matches %j to %j", (name, id, why) => {
    const { record, notes } = imported(withEquipment([entry(1, name, "LT")]));
    expect(record.mounts[0]?.equipmentId).toBe(id);
    if (why) expect(notes.join("\n")).toContain(why);
    else expect(notes).toEqual([]);
  });

  it("maps Mordel's quad location codes to ours and leaves an item in a location the quad lacks unplaced", () => {
    const { record } = imported(mordelQuad());
    expect(record.configuration).toBe("quad");
    expect(Object.keys(record.armor)).toEqual(["HD", "CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"]);
    expect(mountOf(record, "Heat Sink")).toMatchObject({ location: "RRL", slot: 4 });
    const arm = imported(mordelWith(mordelQuad(), { equipment: [entry(1, "Medium Laser", "LA")] }));
    expect(arm.record.mounts[0]).toMatchObject({ location: "LA", slot: null });
    expect(arm.notes.join("\n")).toMatch(/Medium Laser is in the LA, which this quad does not have/);
  });

  eachRow<[string, Record<string, unknown>, RegExp]>([
    ["year", { year: "3025" }, /year/],
    ["designer", { designer: 5 }, /designer/],
    ["battle value", { battle_value: "high" }, /battle value/],
    ["cost", { cost: [] }, /cost/],
    ["rules level", { rules_level: {} }, /rules level/],
    ["era", { era: false }, /era/],
    ["a rear armor", { locations: [{ code: "CT", armor: 10, rear_armor: "3" }] }, /CT rear armor/],
    ["an equipment id", { equipment: [entry(null, "Medium Laser", "LA", { id: "x" })] }, /Medium Laser id/],
    ["an equipment slot count", { equipment: [entry(1, "Medium Laser", "LA", { slots: "one" })] }, /Medium Laser slots/],
    ["an associated id", { equipment: [entry(1, "Medium Laser", "LA", { associated_id: "x" })] }, /Medium Laser associated_id/],
    ["an equipment location", { equipment: [entry(1, "Medium Laser", 7)] }, /Medium Laser location/],
  ])("notes a wrong-typed %s and carries on", (_name, patch, note) => {
    const { record, notes } = imported(mordelWith(mordelBiped(), patch));
    expect(notes.join("\n")).toMatch(note);
    expect(record.name.chassis).toBe("Test Walker");
  });

  eachRow<[string, unknown, RegExp | null]>([
    ["null", null, /not an object/],
    ["a list", [], /not an object/],
    ["an empty object", {}, /no unit/],
    ["a combat vehicle", mordelWith(mordelBiped(), { unit_type_short: "cv" }), /cv/],
    ["an error status", { status: "Error", message: "No such unit" }, /Error.*No such unit/],
    ["a string tonnage", mordelWith(mordelBiped(), { tons: "fifty" }), null],
    ["equipment as an object", mordelWith(mordelBiped(), { equipment: { a: 1 } }), null],
    ["null entries", mordelWith(mordelBiped(), { equipment: [null, 5, "x", []], locations: [null, 3] }), null],
    ["parts nested the wrong way", mordelWith(mordelBiped(), { engine: { type: { type: {} }, rating: [] }, armor: "x", fluff: 4 }), null],
    ["the odd unit", mordelOdd(), null],
  ])("answers %s without throwing", (_name, response, message) => {
    const result = run(response);
    if (message === null) expect(result.ok).toBe(true);
    else expect(result).toMatchObject({ ok: false, message: expect.stringMatching(message) as unknown });
  });
});

describe("fromMordel: IndustrialMechs (unit type im)", () => {
  const IS = "Inner Sphere";
  /** A hand-made 25-ton ICE IndustrialMech: industrial cockpit and structure, Heavy Industrial armor, as Mordel words them. */
  const industrial = (equipment: unknown[] = [], patch: Record<string, unknown> = {}) =>
    mordelWith(mordelBiped(), {
      unit_type_short: "im",
      tons: 25,
      engine: { type: "Internal Combustion", technology: IS, rating: 100 },
      cockpit: { type: "Industrial", technology: IS },
      structure: { type: "Industrial", technology: IS },
      armor: { type: "Heavy Industrial", technology: IS, points: 40, tons: 2.5 },
      heat_sinks: { count: 1, type: "Single", technology: IS },
      equipment,
      ...patch,
    });
  const facts = (record: MechRecord, mount: ReturnType<typeof mountOf>) => (mount ? catalog.factsOf(mount, record) : undefined);

  eachRow<[string, Record<string, unknown>, string, (record: MechRecord) => string]>([
    ["internal combustion, industrial cockpit and structure, Heavy Industrial armor", {}, "industrialmech ice industrial industrial standard", (r) => `${r.unitType} ${r.chassis.engine.type} ${r.chassis.cockpit} ${r.chassis.structure} ${r.chassis.armorType}`],
    ["a fuel cell", { engine: { type: "Fuel Cell", technology: IS, rating: 100 } }, "fuel-cell", (r) => r.chassis.engine.type],
    ["fission", { engine: { type: "Fission", technology: IS, rating: 100 } }, "fission", (r) => r.chassis.engine.type],
    ["commercial armor", { armor: { type: "Commercial", technology: IS, points: 40 } }, "commercial", (r) => r.chassis.armorType],
    ["industrial armor", { armor: { type: "Industrial", technology: IS, points: 40 } }, "industrial", (r) => r.chassis.armorType],
    ["industrial triple-strength myomer", { myomer: { type: "Industrial Triple-Strength Myomer", technology: IS } }, "industrial-tsm", (r) => r.chassis.myomer],
  ])("reads %s by Mordel's words", (_name, patch, expected, read) => {
    const { record, notes } = imported(industrial([], patch));
    expect(read(record)).toBe(expected);
    expect(notes.filter((n) => /not one this tool knows/.test(n))).toEqual([]);
  });

  it("makes the cockpit's Advanced Fire Control, which Mordel lists as an item with no place, the industrial cockpit's variant (and 4 more checks, each labelled in the body)", () => {
    // makes the cockpit's Advanced Fire Control, which Mordel lists as an item with no place, the industrial cockpit's variant
    {
      const { record } = imported(industrial([entry(null, "Advanced Fire Control System", null, { slots: 0 }), entry(1, "Medium Laser", "RA")]));
      expect(record.chassis.cockpit).toBe("industrial-afc");
      const tripod = imported(industrial([entry(null, "Advanced Fire Control System", null, { slots: 0 })], { cockpit: { type: "Tripod", technology: IS } }));
      expect([tripod.record.chassis.cockpit, tripod.record.chassis.fireControl]).toEqual(["tripod", true]);
      expect(record.mounts.map((m) => m.name)).toEqual(["Medium Laser"]);
    }
    // takes the size of cargo and communications equipment from Mordel's stacks, and a dumper's weight from the cargo it is linked to
    {
      const { record } = imported(
        industrial([
          entry(1, "Cargo, Standard", "LT", { slots: 8, stacks: { count: 16, unit: "increments" } }),
          entry(2, "Dumper", "LT", { associated_id: 1 }),
          entry(3, "Communications Equipment", "CT", { slots: 3, stacks: { count: 3, unit: "increments" } }),
        ]),
      );
      expect(record.mounts.map((m) => m.amount)).toEqual([8, undefined, 3]);
      expect(facts(record, mountOf(record, "Cargo, Standard"))).toMatchObject({ tons: 8, slots: 8 });
      expect(facts(record, mountOf(record, "Dumper"))).toMatchObject({ tons: 0.5, slots: 1 });
      expect(facts(record, mountOf(record, "Communications Equipment"))).toMatchObject({ tons: 3, slots: 3 });
    }
    // matches an ammunition bin by the launcher's tag, and drops a tag it has no use for
    {
      const { record } = imported(
        industrial([entry(1, "MML 7 (Ammo 17) [LRM]", "LT"), entry(2, "MML 7 (Ammo 14) [SRM]", "LT"), entry(3, "Fluid Gun (Ammo 20) [Water]", "RT"), entry(4, "Fluid Gun (Ammo 20) [Inferno]", "RT")]),
      );
      expect(record.mounts.map((m) => m.equipmentId)).toEqual(["ammo-mml-7-lrm-is", "ammo-mml-7-srm-is", "ammo-fluid-gun-is", "ammo-flamer-inferno-fuel-is"]);
    }
    // reads Mordel's names for improved heavy weapons and a bin tag with a munition after a slash, and a capacitor labelled Clan as the Inner Sphere one
    {
      const { record, notes } = imported(
        industrial([
          entry(1, "Improved Heavy Medium Laser", "RA", { technology: "Clan" }),
          entry(2, "Improved Heavy Gauss Rifle", "LT"),
          entry(3, "MML 7 (Ammo 14) [SRM / Artemis IV]", "LT"),
          entry(4, "PPC Capacitor", "LA", { technology: "Clan" }),
        ]),
      );
      expect(record.mounts.map((m) => m.equipmentId)).toEqual(["improved-heavy-laser-medium-clan", "improved-heavy-gauss-is", "ammo-mml-7-srm-is", "ppc-capacitor-is"]);
      expect(notes.some((n) => /PPC Capacitor/.test(n) && /Inner Sphere technology only/.test(n))).toBe(true);
    }
    // reads compact and laser heat sinks by their own keys
    {
      const sinks = (type: string, technology: string) => imported(withEquipment([], { heat_sinks: { type, technology, count: 10 } })).record.chassis.heatSinks.type;
      expect([sinks("Compact", "Inner Sphere"), sinks("Laser", "Clan")]).toEqual(["compact", "laser"]);
    }
  });

  it("adds the jump jets of a unit that gives its jump movement and jump jet kind but lists no jump jet item, unplaced, and says so (and 4 more checks, each labelled in the body)", () => {
    // adds the jump jets of a unit that gives its jump movement and jump jet kind but lists no jump jet item, unplaced, and says so
    {
      const { record, notes } = imported(withEquipment([entry(1, "Medium Laser", "LA")], { movement: { walk: 4, run: 6, jump: 3 }, jump_jets: { type: "Standard", technology: "Inner Sphere" } }));
      expect(record.mounts.filter((m) => m.equipmentId === "jump-jet-is").map((m) => m.location)).toEqual([null, null, null]);
      expect(notes.some((n) => /3 jump movement/.test(n) && /not placed/.test(n))).toBe(true);
      expect(imported(withEquipment([entry(1, "Jump Jet", "LL")], { movement: { walk: 4, run: 6, jump: 1 }, jump_jets: { type: "Standard", technology: "Inner Sphere" } })).record.mounts).toHaveLength(1);
    }
    // keeps a partial wing's two entries as two mounts, one in each side torso, and prices its whole weight without rounding it up
    {
      const { record } = imported(withEquipment([entry(7, "Partial Wing", "LT", { slots: 3 }), entry(7, "Partial Wing", "RT", { slots: 3 })], { tons: 45 }));
      const wings = record.mounts.filter((m) => m.equipmentId === "partial-wing-is");
      expect(wings.map((m) => [m.location, m.split])).toEqual([["LT", undefined], ["RT", undefined]]);
      // 7 percent of 45 tons is 3.15, a 3.5 ton wing at 50,000 a ton.
      expect(unitCost(record, catalog).lines.find((l) => l.label === "Partial Wing")?.cost).toBe(175_000);
    }
    // assigns the items Mordel marks as turret-facing to their torso's shoulder turret, so the turret weighs a tenth of them and is priced
    {
      const { record } = imported(
        withEquipment([entry(1, "Shoulder Turret", "RT"), entry(2, "AC/10", "RT", { slots: 7, facing: "Turret" }), entry(3, "Medium Laser", "RT"), entry(4, "Medium Laser", "LT", { facing: "Turret" })]),
      );
      const turret = mountOf(record, "Shoulder Turret");
      expect(mountOf(record, "AC/10")?.linkedTo).toBe(turret?.id);
      expect(mountOf(record, "Medium Laser", 0)?.linkedTo).toBeUndefined();
      expect(mountOf(record, "Medium Laser", 1)?.linkedTo).toBeUndefined(); // no turret in its torso
      expect(facts(record, turret)).toMatchObject({ tons: 1.5, slots: 1 }); // 12 tons held
      expect(unitCost(record, catalog).lines.find((l) => l.label === "Shoulder Turret")?.cost).toBe(15_000);
    }
    // assigns a turret-facing item in the head to the head turret, whose mechanism sits in the center torso
    {
      const { record } = imported(withEquipment([entry(1, "Head Turret", "CT"), entry(2, "Large Laser", "H", { slots: 2, facing: "Turret" })]));
      expect(mountOf(record, "Large Laser")?.linkedTo).toBe(mountOf(record, "Head Turret")?.id);
      expect(facts(record, mountOf(record, "Head Turret"))).toMatchObject({ tons: 0.5 });
    }
    // turns Mordel's armored flag on an item into an armored component linked to it: half a ton and 150,000 a slot of the item, in the item's own tech base
    {
      const { record } = imported(
        withEquipment([entry(1, "Gauss Rifle", "RT", { slots: 6, armored: true, technology: "Clan" }), entry(2, "Medium Laser", "LT", { armored: false })]),
      );
      const gauss = mountOf(record, "Gauss Rifle");
      const armor = record.mounts.filter((m) => m.equipmentId === "armored-component-clan");
      expect(armor).toHaveLength(1);
      expect(armor[0]).toMatchObject({ linkedTo: gauss?.id, location: "RT" });
      expect(record.mounts.filter((m) => m.equipmentId?.startsWith("armored-component"))).toHaveLength(1);
      expect(facts(record, armor[0])).toMatchObject({ tons: 3, slots: 0 });
      expect(unitCost(record, catalog).lines.find((l) => l.label === "Armored Component")?.cost).toBe(6 * 150_000);
    }
  });

  it("reads Mordel's plain Actuator Enhancement System in a leg as the leg one (700 x tons), and in an arm as the arm one (500 x tons) (and 3 more checks, each labelled in the body)", () => {
    // reads Mordel's plain Actuator Enhancement System in a leg as the leg one (700 x tons), and in an arm as the arm one (500 x tons)
    {
      const { record } = imported(withEquipment([entry(1, "Actuator Enhancement System", "LL", { slots: 2 }), entry(2, "Actuator Enhancement System", "RL", { slots: 2 }), entry(3, "Actuator Enhancement System", "LA", { slots: 2 })]));
      expect(record.mounts.filter((m) => m.name === "Actuator Enhancement System").map((m) => [m.location, m.equipmentId])).toEqual([["LL", "aes-leg-is"], ["RL", "aes-leg-is"], ["LA", "aes-arm-is"]]);
      expect(unitCost(record, catalog).lines.filter((l) => l.label.startsWith("Actuator Enhancement")).map((l) => l.cost)).toEqual([700 * 50, 700 * 50, 500 * 50]);
    }
    // knows Mordel's RISC Super-Cooled Myomer: no note about an unknown myomer, and the musculature priced at 10,000 a ton
    {
      const { record, notes } = imported(mordelWith(mordelBiped(), { myomer: { type: "RISC Super-Cooled Myomer", technology: "Inner Sphere" } }));
      expect(record.chassis.myomer).toBe("super-cooled");
      expect(notes.join(" ")).not.toMatch(/myomer .* is not one this tool knows/);
      expect(unitCost(record, catalog).lines.find((l) => l.label.startsWith("Musculature"))?.cost).toBe(10_000 * 50);
    }
    // takes the hand actuator out of an arm that carries a tool that replaces it, and both lower arm and hand for a pile driver
    {
      const { record, notes } = imported(industrial([entry(1, "Backhoe", "LA", { slots: 6 }), entry(2, "Heavy Duty Pile-Driver", "RA", { slots: 8 })]));
      expect(record.arms).toEqual({ LA: { lowerArm: true, hand: false }, RA: { lowerArm: false, hand: false } });
      expect(notes).toEqual([expect.stringMatching(/Backhoe in the Left Arm replaces the hand actuator/), expect.stringMatching(/Pile-Driver in the Right Arm replaces the lower arm and hand actuators/)]);
    }
    // counts a spot welder as a heavy energy weapon, so an internal combustion engine carries power amplifiers for it
    {
      const { record } = imported(industrial([entry(1, "Spot Welder", "RA")]));
      expect(weights(record, catalog.factsOf).lines.find((l) => l.label === "Power amplifiers")?.tons).toBe(0.5);
    }
  });
});

describe("changedSinceImport", () => {
  const base = imported(mordelBiped()).record;
  const ac = mountOf(base, "AC/10");
  eachRow<[string, (draft: MechRecord) => void, (string | undefined)[]]>([
    ["nothing", () => undefined, []],
    ["a changed readout text and arm", (d) => void ((d.notes.overview = "Mine."), (d.arms = { LA: { lowerArm: true, hand: false } })), ["notes.overview", "arms.LA"]],
    ["an armor edit and a tonnage", (d) => void ((d.armor.LA = { front: 20 }), (d.tons = 55)), ["armor.LA", "tons"]],
    ["a moved mount", (d) => void (d.mounts.find((m) => m.id === ac?.id)!.slot = 3), [ac?.id]],
    ["a replaced mount", (d) => void (d.mounts.find((m) => m.id === ac?.id)!.equipmentId = "ac-20-is"), [ac?.id]],
    ["an added mount", (d) => void d.mounts.push({ id: "mine", equipmentId: null, name: "Mine", techBase: "inner-sphere", location: null, slot: null }), ["mine"]],
    ["a removed mount", (d) => void d.mounts.pop(), ["mounts.removed"]],
    ["a picture of its own, which is not a change to the design", (d) => void (d.picture = { dataUrl: "data:image/png;base64,AAAA" }), []],
  ])("names %s", (_name, edit, want) => {
    expect(changedSinceImport(editRecord(base, edit))).toEqual(new Set(want));
  });

  it("compares with the stored baseline alone: no baseline, no source, or a response the importer cannot read, shows nothing", () => {
    expect(base.source?.baseline?.mounts).toEqual(base.mounts);
    expect(changedSinceImport({ ...base, source: undefined })).toEqual(new Set());
    expect(changedSinceImport({ ...base, tons: 99, source: base.source && { ...base.source, baseline: undefined } })).toEqual(new Set());
    for (const original of [null, 5, { status: "Error" }]) {
      expect(changedSinceImport({ ...base, source: base.source?.kind === "mordel" ? { ...base.source, original } : base.source })).toEqual(new Set());
    }
  });
});

describe("an OmniMech set (omni, omni_base_id, omni_variants; without a fixed flag a variant's pods are its equipment minus the base's)", () => {
  const fixed = [entry(5, "Jump Jet", "CT"), entry(6, "Jump Jet", "LL"), entry(7, "Jump Jet", "RL"), entry(8, "Heat Sink", "LL"), entry(9, "Heat Sink", "RL")];
  const unit = (id: number, model: string, extra: Record<string, unknown>, equipment: unknown[]) =>
    mordelWith(mordelBiped(), { id, name_parts: { name: model === "[BASE]" ? "Test Walker [BASE]" : "Test Walker", alternate_name: null, model: model === "[BASE]" ? "" : model }, equipment, ...extra });
  const base = unit(900010, "[BASE]", { omni: true, omni_base_id: 900010, omni_variants: [900011, 900012] }, fixed);
  const prime = unit(900011, "Prime", { omni: true, omni_base_id: 900010 }, [entry(1, "AC/10", "RT", { slots: 7 }), entry(2, "AC/10 Ammo", "LT"), ...fixed]);
  const alt = unit(900012, "A", { omni: true, omni_base_id: 900010 }, [entry(3, "Medium Laser", "LA"), entry(4, "Medium Laser", "RA"), ...fixed.slice(0, 4)]);

  it("reads the Omni facts, makes one chassis of the base and its variants, and reports what a variant lacks", async () => {
    expect(omniFacts(base)).toMatchObject({ omni: true, isBase: true, id: 900010, baseId: 900010, variantIds: [900011, 900012] });
    expect(omniFacts(prime)).toMatchObject({ omni: true, isBase: false, baseId: 900010 });
    expect(omniFacts(mordelBiped()).omni).toBe(false);
    let n = 0;
    const newId = () => `id-${++n}`;
    const record = (response: unknown) => imported(response).record;
    const { chassis, notes } = importOmniSet(record(base), [record(prime), record(alt)], newId);
    expect(chassis.name.chassis).toBe("Test Walker");
    expect(chassis.base.mounts.map((m) => m.name).sort()).toEqual(["Heat Sink", "Heat Sink", "Jump Jet", "Jump Jet", "Jump Jet"]);
    expect(chassis.configurations.map((c) => [c.code, c.mounts.map((m) => m.name).sort()])).toEqual([
      ["Prime", ["AC/10", "AC/10 Ammo"]],
      ["A", ["Medium Laser", "Medium Laser"]],
    ]);
    expect(chassis.primaryId).toBe(chassis.configurations[0]?.id);
    expect(chassis.configurations[0]?.source?.baseline).toBeUndefined();
    expect(notes.some((t) => t.startsWith("A does not list Heat Sink"))).toBe(true);
    expect(isOmniShaped(chassis)).toBe(true);
  });

  it("notes that Mordel leaves out the Omni arm actuators, which we keep", () => {
    const record = (response: unknown) => imported(response).record;
    const { notes } = importOmniSet(record(base), [record(prime)], () => "x");
    expect(notes.at(-1)).toContain("Mordel leaves out the lower arm and hand actuators");
  });

  it("falls back, labelled, to a one-configuration chassis when the base is not to be had", async () => {
    const { chassis, notes } = importOmniSingle(imported(prime).record, catalog, () => `solo-${++counter}`, "This variant names no base.");
    expect(chassis.configurations).toHaveLength(1);
    expect(chassis.configurations[0]?.code).toBe("Prime");
    expect(chassis.base.mounts.filter((m) => m.part === undefined).map((m) => m.name).sort()).toEqual(["Heat Sink", "Heat Sink", "Jump Jet", "Jump Jet", "Jump Jet"]);
    expect(chassis.configurations[0]?.mounts.map((m) => m.name).sort()).toEqual(["AC/10", "AC/10 Ammo"]);
    expect(notes[0]).toContain("a guess");
  });

  describe("the per-item fixed flag (live check, 2026-11-25)", () => {
    const flag = (items: ReturnType<typeof entry>[], on: boolean) => items.map((e) => ({ ...e, fixed: on }));
    const flagged = (model: string, pods: ReturnType<typeof entry>[], baseId: number | null) =>
      unit(900020, model, { omni: true, omni_base_id: baseId }, [...flag(pods, false), ...flag(fixed, true)]);
    const ids = () => {
      let n = 0;
      return () => `f-${++n}`;
    };

    it("rebuilds a private base from the variant: the fixed marks decide, not our guess", () => {
      const variant = flagged("Prime", [entry(1, "AC/10", "RT", { slots: 7 }), entry(2, "Heat Sink", "LT")], null);
      expect(omniFacts(variant)).toMatchObject({ omni: true, isBase: false, baseId: null });
      const made = imported(variant);
      const { chassis, notes } = importOmniSingle(made.record, catalog, ids(), "This variant names no base.", made.fixedIds);
      expect(chassis.base.mounts.filter((m) => m.part === undefined).map((m) => m.name).sort()).toEqual(["Heat Sink", "Heat Sink", "Jump Jet", "Jump Jet", "Jump Jet"]);
      expect(chassis.configurations[0]?.mounts.map((m) => m.name).sort()).toEqual(["AC/10", "Heat Sink"]);
      expect(notes[0]).toContain("rebuilt the base from this variant");
    });

    it("keeps the subtraction when the base is in hand, so nothing is lost, and names the items the fixed marks place differently, once", () => {
      const baseUnit = unit(900010, "[BASE]", { omni: true, omni_base_id: 900010 }, flag(fixed, true));
      const agrees = flagged("Prime", [entry(1, "AC/10", "RT", { slots: 7 })], 900010);
      const differs = unit(900012, "A", { omni: true, omni_base_id: 900010 }, [...flag([entry(3, "Medium Laser", "LA")], true), ...flag(fixed, true)]);
      const [b, p, a] = [baseUnit, agrees, differs].map(imported);
      const { chassis, notes } = importOmniSet(b!.record, [p!.record, a!.record], ids(), [p!.fixedIds, a!.fixedIds]);
      expect(chassis.configurations.map((c) => [c.code, c.mounts.map((m) => m.name)])).toEqual([["Prime", ["AC/10"]], ["A", ["Medium Laser"]]]);
      expect(notes.filter((t) => t.includes("fixed marks"))).toEqual(["A: the base's equipment list and Mordel's fixed marks disagree about Medium Laser; we followed the base's list, so this configuration carries exactly the equipment Mordel lists for it."]);
    });

    it("reports a fixed flag that is not a boolean and then reads the unit by subtraction", () => {
      const made = imported(withEquipment([entry(1, "AC/10", "RT", { fixed: "yes" })]));
      expect(made.notes).toContain("Mordel's AC/10 fixed flag is not the kind of value expected and was ignored.");
      expect(made.fixedIds).toBeUndefined();
    });
  });
});

const isOmniShaped = (c: { base: { mounts: unknown[] }; configurations: unknown[]; primaryId: string }) => c.base.mounts.length > 0 && c.configurations.length > 0 && c.primaryId !== "";

describe("Mordel's words for the superheavy, Primitive and QuadVee parts", () => {
  const part = (type: string, technology: string, extra: Record<string, unknown> = {}) => ({ type, technology, ...extra });
  it("maps a Primitive 'Mech's parts and tech base to the Primitive type, drops a QuadVee's conversion gear, and knows the superheavy gyro and cockpit (and 1 more checks, each labelled in the body)", () => {
    // maps a Primitive 'Mech's parts and tech base to the Primitive type, drops a QuadVee's conversion gear, and knows the superheavy gyro and cockpit
    {
      const primitive = imported(mordelWith(mordelBiped(), { tech_base: "Primitive", year: 2445, engine: part("Primitive Fusion", "Primitive", { rating: 200 }), gyro: part("Primitive", "Primitive"), cockpit: part("Primitive", "Primitive"), structure: part("Primitive", "Primitive"), armor: part("Primitive", "Primitive"), myomer: part("Primitive", "Primitive") })).record;
      expect([primitive.unitType, primitive.techBase, primitive.chassis.engine.type, primitive.chassis.gyro, primitive.chassis.cockpit, primitive.chassis.structure, primitive.chassis.armorType]).toEqual(["primitive-mech", "inner-sphere", "standard", "standard", "primitive", "standard", "primitive"]);
      const quadvee = imported(mordelWith(mordelQuad(), { configuration: "QuadVee", tech_base: "Clan", cockpit: part("QuadVee", "Clan"), equipment: [entry(1, "Conversion Gear", "FLL"), entry(2, "Conversion Gear", "FRL")] })).record;
      expect([quadvee.configuration, quadvee.chassis.cockpit, quadvee.mounts.filter((m) => m.name === "Conversion Gear")]).toEqual(["quadvee", "quadvee", []]);
      expect(imported(mordelWith(mordelBiped(), { gyro: part("Superheavy", "Inner Sphere"), cockpit: part("Superheavy", "Inner Sphere") })).record.chassis).toMatchObject({ gyro: "superheavy", cockpit: "superheavy" });
    }
    // lays the ammunition bins of one weapon on a superheavy 'Mech two to a slot, as the book lets them share (IO:AE p.157), so four bins fill two slots
    {
      const bins = [1, 2, 3, 4].map((i) => entry(i, "AC/10 Ammo", "LT"));
      const { record } = imported(mordelWith(mordelBiped(), { tons: 150, gyro: part("Superheavy", "Inner Sphere"), cockpit: part("Superheavy", "Inner Sphere"), equipment: bins }));
      const slots = record.mounts.filter((m) => m.name === "AC/10 Ammo").map((m) => m.slot);
      expect(slots[0]).toBe(slots[1]);
      expect(slots[2]).toBe(slots[3]);
      expect(slots[0]).not.toBe(slots[2]);
      expect(layout(record, catalog.factsOf).conflicts).toEqual([]);
      // a standard 'Mech gives each bin its own slot
      const standard = imported(mordelWith(mordelBiped(), { equipment: bins })).record;
      expect(new Set(standard.mounts.filter((m) => m.name === "AC/10 Ammo").map((m) => m.slot)).size).toBe(4);
    }
  });

  it("reads a Land-Air 'Mech's configuration and leaves out its landing gear and avionics, which the layout fixes", () => {
    const lam = imported(mordelWith(mordelBiped(), { configuration: "Land-Air (Standard)", equipment: [entry(1, "Landing Gear", "CT"), entry(2, "Avionics", "H"), entry(3, "Medium Laser", "RA")] })).record;
    expect([lam.configuration, lam.mounts.map((m) => m.name)]).toEqual(["lam", ["Medium Laser"]]);
    expect(imported(mordelWith(mordelBiped(), { configuration: "Land-Air (Bimodal)" })).record.configuration).toBe("bimodal-lam");
  });

  it("reads the interface cockpit by tech base and a 'Mech with no gyro, which weighs and costs nothing for it (and 2 more checks, each labelled in the body)", () => {
    // reads the interface cockpit by tech base and a 'Mech with no gyro, which weighs and costs nothing for it
    {
      const record = imported(mordelWith(mordelBiped(), { tech_base: "Clan", cockpit: part("Interface", "Clan"), gyro: part("None", "None") })).record;
      expect(record.chassis).toMatchObject({ cockpit: "interface-clan", gyro: "none" });
      expect(weights(record, catalog.factsOf).lines.find((l) => l.label === "Gyro")?.tons).toBe(0);
      expect(unitCost(record, catalog).lines.find((l) => l.label === "Gyro (none)")?.cost).toBe(0);
    }
    // reads the artillery cannons by the names Mordel gives them, with their ammunition bins
    {
      const { record } = imported(withEquipment([entry(1, "Long Tom Artillery Cannon", "LT"), entry(2, "Long Tom Artillery Cannon (Ammo 5)", "RT"), entry(3, "Sniper Artillery Cannon", "RA"), entry(4, "Sniper Artillery Cannon (Ammo 10)", "RT")]));
      expect(record.mounts.map((m) => m.equipmentId)).toEqual(["long-tom-cannon-is", "ammo-long-tom-cannon-is", "sniper-cannon-is", "ammo-sniper-cannon-is"]);
    }
    // reads an improved one-shot launcher, a prototype jump jet, a prototype autocannon's bin and the Jumping MP of a Mechanical Jump Booster
    {
      const list = [entry(1, "SRM 6 (I-OS)", "LA"), entry(2, "Improved (Prototype) Jump Jet", "LL"), entry(3, "Autocannon/10 (Prototype)", "RA"), entry(4, "Autocannon/10 (Prototype) (Ammo 8)", "RT"), entry(5, "Mechanical Jump Booster", "LL")];
      const { record } = imported(withEquipment(list, { movement: { walk: 4, run: 6, jump: 1, mechanical_jump_booster: 5 } }));
      expect(record.mounts.map((m) => m.equipmentId)).toEqual(["srm-6-ios-is", "prototype-improved-jump-jet-is", "primitive-prototype-ac-10-is", "ammo-primitive-prototype-ac-10-is", "mechanical-jump-booster-is"]);
      expect(record.mounts[4]?.amount).toBe(5);
    }
  });
});

describe("canon designs whose printed sheet leaves arm actuators out", () => {
  const named = (name: string, extra: Record<string, unknown> = {}) => mordelWith(withEquipment([entry(1, "Medium Laser", "RA")]), { name, canon: true, ...extra });
  eachRow<[string, MechRecord["arms"]]>([
    ["Mackie MSK-5S", { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } }],
    ["Mackie MSK-6S", { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } }],
    ["Wasp WSP-1", { RA: { lowerArm: true, hand: false } }],
    ["Ostwar OWR-2M", { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } }],
    ["Helepolis HEP-1H", { RA: { lowerArm: false, hand: false } }],
    ["Icarus ICR-1X", { LA: { lowerArm: true, hand: false } }],
    ["Crossbow CRS-X", { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } }],
    ["BattleAxe BKX-1X", { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } }],
  ])("reads %s from the table when the Mordel record is silent, and says so", (name, arms) => {
    const { record, notes } = imported(named(name));
    expect(record.arms).toEqual(arms);
    expect(notes.some((n) => /printed record sheet/.test(n))).toBe(true);
  });
  it("leaves a unit the table does not name, or one Mordel does not mark canon, alone (and 1 more checks, each labelled in the body)", () => {
    // leaves a unit the table does not name, or one Mordel does not mark canon, alone
    expect(imported(named("Wasp WSP-1A")).record.arms).toBeUndefined();
    expect(imported(named("Wasp WSP-1", { canon: false })).record.arms).toBeUndefined();
    // lets the unit's own .mtf file win over the table
    {
      const full = { arms: { LA: { lowerArm: true, hand: true }, RA: { lowerArm: true, hand: true } }, legsMissing: {} };
      const result = fromMordel(named("Mackie MSK-5S"), catalog, "total-warfare", NOW, () => `rec-${++counter}`, "bm", full);
      if (!result.ok) throw new Error(result.message);
      expect(result.record.arms).toBeUndefined();
    }
  });
});
