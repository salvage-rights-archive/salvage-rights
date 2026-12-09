// The battle armor .blk reader and writer, on made-up units.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromBaBlk, isBaBlk, toBaBlk } from "./blk";
import { newBaRecord, withDefaults } from "./record";
import type { BaRecord } from "./record";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const block = (tag: string, ...lines: (string | number)[]) => `<${tag}>\n${lines.join("\n")}${lines.length ? "\n" : ""}</${tag}>\n`;
const file = (parts: Record<string, (string | number)[]>) =>
  Object.entries({ UnitType: ["BattleArmor"], Name: ["Testmail"], Model: ["(Sqd4)"], year: [3070], type: ["IS Level 2"], motion_type: ["Jump"], cruiseMP: [1], jumpingMP: [3], armor_type: [28], armor_tech: [1], chassis: ["biped"], armor: [7], "Trooper Count": [4], weightclass: [2], ...parts })
    .map(([tag, lines]) => block(tag, ...lines))
    .join("\n");

function read(text: string): { record: BaRecord; notes: string[] } {
  let n = 0;
  const made = fromBaBlk(text, catalog, "tw", "2026-12-08", () => `id-${String((n += 1))}`);
  if (!made.ok) throw new Error(made.message);
  return made;
}

const bare = (record: BaRecord) => ({ ...record, id: "", mounts: record.mounts.map((m) => ({ ...m, id: "" })) });
const roundTrip = (record: BaRecord) => bare(read(toBaBlk(record, catalog).text).record);

const SQUAD = file({
  armor_type: [33],
  "Squad Equipment": [
    "ISBASmallLaser:RA",
    "ISBASRM2:Body",
    "BA-SRM2 Ammo:Body:Shots2#",
    "CLBAMG:LA",
    "BABattleClaw:LA",
    "BABasicManipulator:RA",
    "IS BA Stealth (Improved):Body",
    "IS BA Stealth (Improved):Body",
    "IS BA Stealth (Improved):Body",
    "IS BA Stealth (Improved):LA",
    "IS BA Stealth (Improved):RA",
  ],
  "Trooper 1 Equipment": [],
  slotless_equipment: ["BAJumpJet"],
  quirks: ["easy_maintain"],
  weaponQuirks: ["accurate:Squad:3:CLBAMG"],
});

describe("battle armor .blk files", () => {
  it("knows its own files", () => {
    expect(isBaBlk(SQUAD)).toBe(true);
    expect(isBaBlk(file({ UnitType: ["Infantry"] }))).toBe(false);
  });

  it("reads the suit", () => {
    const { record, notes } = read(SQUAD);
    expect(record.name).toEqual({ chassis: "Testmail", model: "(Sqd4)" });
    expect([record.techBase, record.weightClass, record.body, record.troopers, record.ground, record.year, record.rulesLevel]).toEqual(["inner-sphere", "medium", "humanoid", 4, 1, 3070, "standard"]);
    expect(record.motive).toEqual({ kind: "jump", mp: 3 });
    expect(record.manipulators).toEqual({ la: "battle-claw", ra: "basic" });
    expect(record.armor).toEqual({ type: "stealth-improved", points: 7, slots: { body: 3, la: 1, ra: 1 } });
    expect(record.mounts.map((m) => [m.equipmentId, m.location, m.shots])).toEqual([
      ["ba-small-laser-is", "ra", undefined],
      ["ba-srm-2-is", "body", 2],
      // MegaMek has one machine gun for both tech bases; it is the suit's own.
      ["ba-machine-gun-is", "la", undefined],
    ]);
    expect(record.mounts[2]?.quirks).toEqual(["accurate"]);
    expect(record.quirks).toEqual([{ id: "easy_maintain" }]);
    expect(notes).toEqual([expect.stringContaining("quirks")]);
    expect(withDefaults(record)).toEqual(record);
  });

  it("writes what it reads", () => {
    const { record } = read(SQUAD);
    const { fileName, text, warnings } = toBaBlk(record, catalog);
    expect(fileName).toBe("Testmail (Sqd4).blk");
    expect(text).toContain("<Squad Equipment>");
    expect(text).toContain("BA-SRM2 Ammo:Body:Shots2#");
    expect(text).toContain("<slotless_equipment>\nBAJumpJet\n</slotless_equipment>");
    expect(text).toContain("<Trooper 4 Equipment>");
    expect(text).toContain("<weightclass>\n2\n</weightclass>");
    expect(warnings).toEqual([]);
    expect(roundTrip(record)).toEqual(bare(record));
  });

  it("reads a Clan Point with a weapon pack, a squad weapon, anti-personnel mounts and gear we have no row for", () => {
    const { record, notes } = read(
      file({
        type: ["Clan Level 3"],
        motion_type: ["Leg"],
        jumpingMP: [0],
        cruiseMP: [2],
        armor_type: [35],
        armor_tech: [2],
        weightclass: [4],
        "Trooper Count": [5],
        "Point Equipment": [
          "ISDetachableWeaponPack:RA",
          "CLBAHeavy Recoilless Rifle:DWP",
          "CLBAFlamer:SSWM:LA",
          "BAAPMount:LA",
          "InfantryAssaultRifle:APM:LA",
          "CLBASRM2OS:Body",
          "BACargoLifter:RA:SIZE:2.0",
          "HHSearchlight:Body",
          "Clan BA Fire Resistant:Body",
          "Clan BA Fire Resistant:Body",
          "Clan BA Fire Resistant:Body",
          "Clan BA Fire Resistant:Body",
          "Clan BA Fire Resistant:Body",
        ],
      }),
    );
    expect(record.techBase).toBe("clan");
    // All the armor's slots in the body is what no plan means.
    expect(record.armor).toEqual({ type: "fire-resistant", points: 7 });
    expect(record.mounts[0]).toMatchObject({ equipmentId: "ba-heavy-recoilless-rifle-clan", location: "ra", pack: true });
    expect(record.mounts[1]).toMatchObject({ equipmentId: "ba-flamer-clan", location: "la", squadSupport: true });
    expect(record.mounts[2]).toMatchObject({ equipmentId: "ba-ap-mount-clan", location: "la" });
    expect(record.mounts[3]).toMatchObject({ equipmentId: "inf-auto-rifle-clan", apm: true });
    expect(record.mounts[5]).toMatchObject({ equipmentId: null, name: "HHSearchlight" });
    expect(record.manipulators).toMatchObject({ ra: "cargo-lifter", raSize: 2 });
    expect(record.mounts).toHaveLength(6);
    expect(notes.join(" ")).toContain("HHSearchlight");
    expect(toBaBlk(record, catalog).text).toContain("<Point Equipment>");
    expect(roundTrip(record)).toEqual(bare(record));
  });

  it("reads a quad with a turret, an exoskeleton flag, mixed technology and armor of the other base", () => {
    const { record } = read(
      file({
        type: ["Mixed (IS Chassis) Advanced"],
        chassis: ["quad"],
        turret: ["Modular:3"],
        exoskeleton: ["true"],
        motion_type: ["Leg"],
        jumpingMP: [0],
        armor_type: [31],
        armor_tech: [2],
        "Squad Equipment": ["CLBAERMicroLaser:TU", "Mission Equipment Storage:Body:SIZE:20.0"],
      }),
    );
    expect([record.body, record.mixed, record.exoskeleton, record.rulesLevel]).toEqual(["quad", true, true, "advanced"]);
    expect(record.turret).toEqual({ kind: "Modular", slots: 3 });
    expect(record.armor.techBase).toBe("clan");
    expect(record.mounts[0]).toMatchObject({ equipmentId: "ba-er-micro-laser-clan", location: "tu" });
    expect(record.mounts[1]).toMatchObject({ equipmentId: "ba-mission-equipment-is", size: 20 });
    expect(withDefaults(record)).toEqual(record);
    expect(roundTrip(record)).toEqual(bare(record));
  });

  it("keeps ammunition with no launcher, one trooper's items and unknown codes", () => {
    const { record, notes } = read(file({ armor_type: [99], weightclass: [9], "Squad Equipment": ["MadeUp Ammo:Body:Shots3#"], "Trooper 2 Equipment": ["ISBASmallLaser:RA"] }));
    expect(record.weightClass).toBe("weight class code 9");
    expect(record.armor.type).toBe("armor code 99");
    expect(record.mounts).toMatchObject([{ equipmentId: "ba-small-laser-is", trooper: 2 }, { equipmentId: null, name: "MadeUp Ammo", shots: 3 }]);
    expect(notes.join(" ")).toContain("MadeUp Ammo");
    expect(roundTrip(record)).toEqual(bare(record));
  });

  it("takes the same list in every trooper's block as what each suit carries", () => {
    const narc = ["CLBACompactNarc:LA", "BA-Compact Narc Ammo:LA:Shots2#"];
    const { record } = read(file({ "Squad Equipment": ["CLBALightTAG:RA"], "Trooper 1 Equipment": narc, "Trooper 2 Equipment": narc, "Trooper 3 Equipment": narc, "Trooper 4 Equipment": narc }));
    expect(record.mounts.map((m) => [m.equipmentId, m.location, m.shots, m.trooper])).toEqual([
      ["ba-light-tag-is", "ra", undefined, undefined],
      ["ba-compact-narc-clan", "la", 2, undefined],
    ]);
    expect(roundTrip(record)).toEqual(bare(record));
  });

  it("gives a weapon quirk to its slot only when the line there names that weapon", () => {
    const items = { "Squad Equipment": ["ISBASmallLaser:RA", "CLBAMG:LA", "ISBASmallLaser:LA"] };
    const right = read(file({ ...items, weaponQuirks: ["accurate:Squad:2:ISBASmallLaser"] }));
    expect(right.record.mounts.map((m) => m.quirks)).toEqual([undefined, undefined, ["accurate"]]);
    expect(right.notes.join(" ")).not.toContain("slot");
    const wrong = read(file({ ...items, weaponQuirks: ["accurate:Squad:1:ISBASmallLaser"] }));
    expect(wrong.record.mounts.map((m) => m.quirks)).toEqual([["accurate"], undefined, undefined]);
    expect(wrong.notes.join(" ")).toContain("that slot does not hold it");
    const none = read(file({ ...items, weaponQuirks: ["accurate:Squad:0:ISBAMediumLaser"] }));
    expect(none.record.mounts.some((m) => m.quirks)).toBe(false);
    expect(none.notes.join(" ")).toContain("it is left out");
  });

  it("reads a myomer booster listed once for each slot as one booster, and writes it back so", () => {
    const { record } = read(file({ type: ["Mixed (IS Chassis) Advanced"], "Squad Equipment": ["CLBAMyomerBooster:Body", "CLBAMyomerBooster:LA", "CLBAMyomerBooster:RA"] }));
    expect(record.mounts).toHaveLength(1);
    expect(record.mounts[0]).toMatchObject({ equipmentId: "ba-myomer-booster-clan", location: "body", spread: { body: 1, la: 1, ra: 1 } });
    expect(toBaBlk(record, catalog).text).toContain("CLBAMyomerBooster:Body\nCLBAMyomerBooster:LA\nCLBAMyomerBooster:RA");
    expect(roundTrip(record)).toEqual(bare(record));
    expect(read(file({ "Squad Equipment": ["CLBAMyomerBooster:Body"] })).record.mounts[0]?.spread).toBeUndefined();
  });

  it("has nothing to warn of for a squad support weapon or one trooper's item", () => {
    expect(read(file({ "Squad Equipment": ["CLBAFlamer:SSWM:RA"], "Trooper 1 Equipment": ["IS BA ECM:Body"] })).notes).toEqual([]);
  });

  it("writes one trooper's item back to that trooper's list only, where the others have none", () => {
    const { record } = read(file({ "Squad Equipment": ["CLBAFlamer:SSWM:RA"], "Trooper 1 Equipment": ["IS BA ECM:Body"] }));
    const { text } = toBaBlk(record, catalog);
    expect(text).toContain("<Squad Equipment>\nCLBAFlamer:SSWM:RA\n</Squad Equipment>");
    expect(text).toContain("<Trooper 1 Equipment>\nIS BA ECM:Body\n</Trooper 1 Equipment>");
    expect(text).toContain("<Trooper 2 Equipment>\n</Trooper 2 Equipment>");
    expect(roundTrip(record)).toEqual(bare(record));
  });

  it("marks a squad support weapon's ammunition as MegaMek does", () => {
    const lines = ["CLBASRM4:SSWM:Body", "BA-SRM4 Ammo:SSWM:Body:Shots4#"];
    const { record } = read(file({ type: ["Clan Level 2"], "Point Equipment": lines }));
    expect(record.mounts).toMatchObject([{ equipmentId: "ba-srm-4-clan", squadSupport: true, shots: 4 }]);
    expect(toBaBlk(record, catalog).text).toContain(lines.join("\n"));
    expect(roundTrip(record)).toEqual(bare(record));
  });

  it("writes a suit built here", () => {
    const record = newBaRecord({ chassis: "Fresh", weightClass: "light" }, "tw");
    record.armor = { type: "stealth-basic", points: 4 };
    record.mounts.push({ id: "m", equipmentId: "ba-lrm-3-is", name: "LRM 3", location: "body", shots: 5 });
    const { text, warnings } = toBaBlk(record, catalog);
    expect(text).toContain("ISBALRM3:Body");
    expect(text).toContain("IS BA Ammo LRM-3:Body:Shots5#");
    expect(text.match(/IS BA Stealth \(Basic\):Body/g)).toHaveLength(3);
    expect(warnings.join(" ")).toContain("no year");
  });

  it("refuses other files and never throws", () => {
    for (const text of ["", "nonsense", file({ UnitType: ["Tank"] })]) expect(fromBaBlk(text, catalog, "tw", "", () => "x").ok).toBe(false);
    expect(fromBaBlk(file({ armor: ["a"], cruiseMP: ["b"], turret: ["??"], "Squad Equipment": [":::", ":Shots#", "x:DWP"] }), catalog, "tw", "", () => "x").ok).toBe(true);
  });
});
