// The ProtoMech .blk reader and writer, on made-up units.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromProtoBlk, isProtoBlk, toProtoBlk } from "./blk";
import { newProtoRecord, withDefaults } from "./record";
import type { ProtoRecord } from "./record";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const block = (tag: string, ...lines: (string | number)[]) => `<${tag}>\n${lines.join("\n")}${lines.length ? "\n" : ""}</${tag}>\n`;
const file = (parts: Record<string, (string | number)[]>) =>
  Object.entries({ UnitType: ["ProtoMek"], Name: ["Testling"], Model: ["2"], year: [3070], type: ["Clan Level 2"], motion_type: ["Biped"], cruiseMP: [5], jumpingMP: [0], interface_cockpit: ["false"], armor_type: [42], armor_tech_level: [2], armor: [3, 10, 2, 2, 6], tonnage: ["6.0"], ...parts })
    .map(([tag, lines]) => block(tag, ...lines))
    .join("\n");

function read(text: string): { record: ProtoRecord; notes: string[] } {
  let n = 0;
  const made = fromProtoBlk(text, catalog, "tw", "2026-12-08", () => `id-${String((n += 1))}`);
  if (!made.ok) throw new Error(made.message);
  return made;
}

/** A record without its ids, which a second reading makes anew. */
const bare = (record: ProtoRecord) => ({ ...record, id: "", mounts: record.mounts.map((m) => ({ ...m, id: "" })) });
const roundTrip = (record: ProtoRecord) => bare(read(toProtoBlk(record, catalog).text).record);

const RUNNER = file({
  jumpingMP: [3],
  "Body Equipment": ["ProtoMechJumpJet", "ProtoMechJumpJet", "ProtoMechJumpJet", "CLMyomerBooster", "Clan Ammo SRM-3 (12)", "CLAPGaussRifle Ammo (20)", "EIInterface"],
  "Torso Equipment": ["CLSRM3", "(R) CLERMicroLaser"],
  "Right Arm Equipment": ["CLAPGaussRifle"],
  "Left Arm Equipment": ["CLAPGaussRifle"],
  quirks: ["distracting"],
});

describe("ProtoMech .blk files", () => {
  it("knows its own files (and 4 more checks, each labelled in the body)", () => {
    // knows its own files
    expect(isProtoBlk(RUNNER)).toBe(true);
    expect(read(RUNNER.replace("ProtoMek", "ProtoMech")).record.name).toEqual({ chassis: "Testling", model: "2" });
    expect(isProtoBlk(file({ UnitType: ["BattleArmor"] }))).toBe(false);
    // reads the chassis, movement, armor and items
    {
      const { record, notes } = read(RUNNER);
      expect(record.name).toEqual({ chassis: "Testling", model: "2" });
      expect([record.tons, record.walk, record.jump, record.booster, record.mainGun, record.year, record.techBase, record.rulesLevel]).toEqual([6, 5, 3, true, false, 3070, "clan", "standard"]);
      expect(record.armor).toEqual({ hd: 3, t: 10, ra: 2, la: 2, lg: 6, mg: 0 });
      const items = record.mounts.map((m) => [m.equipmentId, m.location, m.tubes, m.shots, m.rear]);
      expect(items).toContainEqual(["srm-2-clan", "t", 3, 12, undefined]);
      expect(items).toContainEqual(["er-micro-laser-clan", "t", undefined, undefined, true]);
      // One bin for two rifles is kept on the first of them, and the player is told.
      expect(items).toContainEqual(["ap-gauss-rifle-clan", "ra", undefined, 20, undefined]);
      expect(items).toContainEqual(["ap-gauss-rifle-clan", "la", undefined, undefined, undefined]);
      expect(notes.join(" ")).toContain("AP Gauss");
      expect(record.mounts).toHaveLength(4);
      // The file gives no heat sinks: the unit has what its energy weapons need.
      expect(record.heatSinks).toBe(1);
      expect(record.quirks).toEqual([{ id: "distracting" }]);
      expect(withDefaults(record)).toEqual(record);
    }
    // writes what it reads
    {
      const { record } = read(RUNNER);
      const { fileName, text } = toProtoBlk(record, catalog);
      expect(fileName).toBe("Testling 2.blk");
      expect(text).toContain("<UnitType>\nProtoMek\n</UnitType>");
      expect(text).toContain("<armor>\n3\n10\n2\n2\n6\n</armor>");
      expect(text).toContain("Clan Ammo SRM-3 (12)");
      expect(text).toContain("(R) CLERMicroLaser");
      expect(text).toContain("EIInterface");
      expect(roundTrip(record)).toEqual(bare(record));
    }
    // reads a main gun, a quad, Electric Discharge armor, the interface and armor-piercing rounds
    {
      const { record } = read(
        file({
          type: ["Mixed (Clan Chassis) Experimental"],
          motion_type: ["Quad"],
          interface_cockpit: ["true"],
          armor_type: [18],
          armor: [3, 10, 0, 0, 12, 4],
          "Body Equipment": ["Clan ProtoMech AC/4 Ammo (6)", "Clan ProtoMech AC/4 Armor-Piercing Ammo (4)", "Clan Streak LRM 5 Ammo (8)"],
          "Torso Equipment": ["Clan Electric Discharge ProtoMech", "ProtoMechPartialWing", "CLStreakLRM5"],
          "Main Gun Equipment": ["CLProtoMechAC4"],
        }),
      );
      expect([record.configuration, record.cockpit, record.armorType, record.partialWing, record.mainGun, record.techBase, record.rulesLevel]).toEqual(["quad", "interface", "edp", true, true, "mixed", "experimental"]);
      expect(record.armor.mg).toBe(4);
      const gun = record.mounts.find((m) => m.location === "mg");
      expect([gun?.equipmentId, gun?.shots, gun?.apShots]).toEqual(["protomech-ac-4-clan", 10, 4]);
      const streak = record.mounts.find((m) => m.location === "t");
      expect([streak?.equipmentId, streak?.tubes, streak?.shots]).toEqual(["streak-lrm-protomech-tube-clan", 5, 8]);
      expect(record.mounts).toHaveLength(2);
      expect(roundTrip(record)).toEqual(bare(record));
    }
    // reads a glider and extended jump jets
    {
      const glider = read(file({ motion_type: ["WiGE"], tonnage: ["11.0"] })).record;
      expect(glider.configuration).toBe("glider");
      expect(roundTrip(glider)).toEqual(bare(glider));
      const jumper = read(file({ jumpingMP: [2], "Body Equipment": ["ExtendedJumpJetSystem", "ExtendedJumpJetSystem"] })).record;
      expect([jumper.jumpType, jumper.jump, jumper.mounts.length]).toEqual(["xjj", 2, 0]);
      expect(roundTrip(jumper)).toEqual(bare(jumper));
    }
  });

  it("reads the magnetic clamp (and 4 more checks, each labelled in the body)", () => {
    // reads the magnetic clamp
    {
      const { record } = read(file({ "Torso Equipment": ["ProtoMagneticClamp"] }));
      expect(record.mounts.map((m) => m.equipmentId)).toEqual(["magnetic-clamp-system-clan"]);
      expect(toProtoBlk(record, catalog).text).toContain("ProtoMagneticClamp");
    }
    // gives a weapon quirk to its slot only when the line there names that weapon
    {
      const items = { "Torso Equipment": ["CLERMicroLaser", "CLSRM3", "CLERMicroLaser"] };
      const right = read(file({ ...items, weaponQuirks: ["accurate:T:2:CLERMicroLaser"] }));
      expect(right.record.mounts.map((m) => m.quirks)).toEqual([undefined, undefined, ["accurate"]]);
      expect(right.notes.join(" ")).not.toContain("slot");
      const wrong = read(file({ ...items, weaponQuirks: ["accurate:T:1:CLERMicroLaser"] }));
      expect(wrong.record.mounts.map((m) => m.quirks)).toEqual([["accurate"], undefined, undefined]);
      expect(wrong.notes.join(" ")).toContain("that slot does not hold it");
      const none = read(file({ ...items, weaponQuirks: ["accurate:T:0:CLERMediumLaser"] }));
      expect(none.record.mounts.some((m) => m.quirks)).toBe(false);
      expect(none.notes.join(" ")).toContain("it is left out");
    }
    // keeps what it does not know and says so
    {
      const { record, notes } = read(file({ armor_type: [99], "Torso Equipment": ["CLMadeUpGadget"], "Body Equipment": ["CLMadeUpGadget Ammo (3)"] }));
      expect(record.mounts.map((m) => [m.equipmentId, m.name, m.location, m.shots])).toEqual([[null, "CLMadeUpGadget", "t", undefined], [null, "CLMadeUpGadget Ammo", "body", 3]]);
      expect(notes.join(" ")).toContain("CLMadeUpGadget");
      expect(record.armorType).toBe("armor code 99");
      expect(roundTrip(record)).toEqual(bare(record));
    }
    // writes a unit built here
    {
      const record = newProtoRecord({ chassis: "Fresh", tons: 5, walk: 4, editionId: "tw" });
      record.mounts.push({ id: "m", equipmentId: "lrm-5-clan", name: "LRM 7", location: "t", tubes: 7, shots: 6 });
      const { text, warnings } = toProtoBlk(record, catalog);
      expect(text).toContain("CLLRM7");
      expect(text).toContain("Clan Ammo ProtoMech LRM-7 (6)");
      expect(warnings.join(" ")).toContain("no year");
    }
    // refuses other files and never throws
    for (const text of ["", "nonsense", file({ UnitType: ["Tank"] }), "<UnitType>\nProtoMek"]) expect(fromProtoBlk(text, catalog, "tw", "", () => "x").ok).toBe(false);
    expect(fromProtoBlk(file({ armor: ["a"], cruiseMP: ["b"], "Torso Equipment": [":::", "(R) "] }), catalog, "tw", "", () => "x").ok).toBe(true);
  });
});
