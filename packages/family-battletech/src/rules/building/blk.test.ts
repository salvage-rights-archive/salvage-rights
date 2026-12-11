// MegaMek's gun emplacement and building files (.blk), read and written. The units here are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromBuildingBlk, isBuildingBlk, toBuildingBlk } from "./blk";
import type { BuildingRecord } from "./building";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const file = (...blocks: string[]) => `#a made-up unit\n${blocks.join("\n\n")}\n`;

function read(text: string) {
  let n = 0;
  return fromBuildingBlk(text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => `id-${String((n += 1))}`);
}
function recordOf(text: string): { record: BuildingRecord; notes: string[] } {
  const made = read(text);
  if (!made.ok) throw new Error(made.message);
  return made;
}
const mounts = (r: BuildingRecord) =>
  r.mounts.map(
    (m) =>
      `${m.equipmentId ?? `?${m.name}`}@${m.location}${m.level === undefined ? "" : `/${String(m.level)}`}${m.turret ? " turret" : ""}${m.facing ? ` ${m.facing}` : ""}${m.rear ? " rear" : ""}${m.size === undefined ? "" : ` size ${String(m.size)}`}${m.flags ? ` ${m.flags.join(",")}` : ""}`,
  );

const BUNKER = file(
  block("UUID", "00000000-0000-0000-0000-000000000001"),
  block("UnitType", "GunEmplacement"),
  block("Name", "Testbed Bunker"),
  block("Model", "(2990)"),
  block("year", 2990),
  block("type", "IS Level 3"),
  block("GUNS Equipment", "Large Laser", "Medium Laser", "LRM 5", "IS Ammo LRM-5", "IS Ammo LRM-5", "Mystery Gizmo:DWP"),
  block("turret", 1),
  block("quirks", "anti_air"),
  block("history", "<p>Built for a test.</p>"),
);

const KEEP = file(
  block("UUID", "00000000-0000-0000-0000-000000000002"),
  block("UnitType", "BuildingEntity"),
  block("Name", "Testbed Keep"),
  block("Model", "(Fusion)"),
  block("year", 3050),
  block("type", "Clan Level 2"),
  block("motion_type", "None"),
  block("cruiseMP", 0),
  block("armor", 80),
  block("Level 0 0.0,0.0,0.0 Equipment", "CLERLargeLaser(ST)", "CLERLargeLaser (FL)", "(R) Searchlight", "FUSION PowerGenerator:SIZE:16.0"),
  block("Level 1 0.0,0.0,0.0 Equipment", "CLLRM5 (F)(ST)"),
  block("capabilities", "<p>Holds the line.</p>"),
  block("manufacturer", "Nobody"),
  block("height", 2),
  block("building_class", 2),
  block("building_type", 3),
  block("height", 2),
  block("cf", 80),
  block("coords", "0.0,0.0,0.0"),
  block("bv", 1234),
  block("weaponQuirks", "jettison_capable:L0:0:CLERLargeLaser"),
);

describe("which files are buildings", () => {
  it("knows a gun emplacement and a building from other units, and refuses other units plainly", () => {
    {
      // knows a gun emplacement and a building from other units
      expect(isBuildingBlk(BUNKER)).toBe(true);
      expect(isBuildingBlk(KEEP)).toBe(true);
      expect(isBuildingBlk(file(block("UnitType", "Tank")))).toBe(false);
    }
    {
      // refuses other units plainly
      const made = read(file(block("UnitType", "Tank"), block("Name", "X")));
      expect(made.ok).toBe(false);
      if (!made.ok) expect(made.message).toMatch(/Tank/);
    }
  });
});

describe("reading a gun emplacement", () => {
  it("reads the name, year, tech, level and turret, each line as a mount (keeping what it does not know under its own name), and a missing turret block as a turret", () => {
    {
      // reads the name, year, tech, level and turret
      const { record } = recordOf(BUNKER);
      expect(record).toMatchObject({ kind: "emplacement", name: { chassis: "Testbed Bunker", model: "(2990)" }, year: 2990, techBase: "inner-sphere", rulesLevel: "advanced", turret: true, uuid: "00000000-0000-0000-0000-000000000001" });
      expect(record.structure).toBeUndefined();
      expect(record.quirks).toEqual([{ id: "anti_air" }]);
      expect(record.fluff).toEqual([{ tag: "history", lines: ["<p>Built for a test.</p>"] }]);
    }
    {
      // reads each line as a mount, and keeps what it does not know under its own name
      const { record, notes } = recordOf(BUNKER);
      expect(mounts(record)).toEqual(["large-laser-is@guns", "medium-laser-is@guns", "lrm-5-is@guns", "ammo-lrm-5-is@guns", "ammo-lrm-5-is@guns", "?Mystery Gizmo@guns DWP"]);
      expect(notes.join(" ")).toMatch(/Not in our equipment table: Mystery Gizmo\./);
    }
    {
      // takes a missing turret block as a turret, and a 0 as none
      const without = BUNKER.replace(/<turret>[\s\S]*?<\/turret>/, "");
      expect(recordOf(without).record.turret).toBe(true);
      expect(recordOf(BUNKER.replace("<turret>\n1", "<turret>\n0")).record.turret).toBe(false);
    }
  });
});

describe("reading an advanced building", () => {
  it("reads a building's classification, type, CF, armor, levels and hexes, each level's items with their marks and size, and keeps fluff, weapon quirks and blocks it does not read", () => {
    {
      // reads its classification, type, CF, armor, levels and hexes
      const { record } = recordOf(KEEP);
      expect(record).toMatchObject({ kind: "building", techBase: "clan", rulesLevel: "standard", year: 3050 });
      expect(record.structure).toEqual({ classification: "fortress", type: "heavy", levels: 2, cf: 80, armor: 80, hexes: ["0.0,0.0,0.0"] });
    }
    {
      // reads each level's items with their turret, facing and rear marks and their size
      const { record, notes } = recordOf(KEEP);
      expect(mounts(record)).toEqual([
        "er-large-laser-clan@0.0,0.0,0.0/0 turret",
        "er-large-laser-clan@0.0,0.0,0.0/0 FL",
        "searchlight-clan@0.0,0.0,0.0/0 rear",
        "?FUSION PowerGenerator@0.0,0.0,0.0/0 size 16",
        "lrm-5-clan@0.0,0.0,0.0/1 turret F",
      ]);
      expect(notes.join(" ")).not.toMatch(/PowerGenerator/);
    }
    {
      // keeps fluff, weapon quirks and blocks it does not read
      const { record, notes } = recordOf(KEEP);
      expect(record.fluff).toEqual([
        { tag: "capabilities", lines: ["<p>Holds the line.</p>"] },
        { tag: "manufacturer", lines: ["Nobody"] },
      ]);
      expect(record.weaponQuirks).toEqual([{ id: "jettison_capable", location: "L0", slot: 0, weapon: "CLERLargeLaser" }]);
      expect(record.otherBlocks).toEqual([{ tag: "bv", lines: ["1234"] }]);
      expect(notes.join(" ")).toMatch(/bv/);
    }
  });
});
  it("keeps a class or type code it does not know and says so, and reads a building file that lacks its CF without failing", () => {
    {
      // keeps a class or type code it does not know, and says so
      const { record, notes } = recordOf(KEEP.replace("<building_class>\n2", "<building_class>\n7"));
      expect(record.structure).toMatchObject({ classification: null, type: "heavy", megamekCodes: { classCode: 7, typeCode: 3 } });
      expect(notes.join(" ")).toMatch(/class/i);
    }
    {
      // reads a building file that lacks its CF without failing, and says so
      const made = read(KEEP.replace(/<cf>[\s\S]*?<\/cf>/, ""));
      expect(made.ok).toBe(true);
      if (made.ok) {
        expect(made.record.structure?.cf).toBe(0);
        expect(made.notes.join(" ")).toMatch(/CF/);
      }
    }
  });

describe("writing", () => {
  it("names the file after the unit, and writes an emplacement that reads back the same", () => {
    {
      // names the file after the unit
      const { record } = recordOf(BUNKER);
      expect(toBuildingBlk(record, catalog).fileName).toBe("Testbed Bunker (2990).blk");
    }
    {
      // writes an emplacement that reads back the same
      const first = recordOf(BUNKER).record;
      const { text } = toBuildingBlk(first, catalog);
      expect(text).toMatch(/<UnitType>\nGunEmplacement\n<\/UnitType>/);
      expect(text).toMatch(/<turret>\n1\n<\/turret>/);
      expect(text).toMatch(/Mystery Gizmo:DWP/);
      expect(recordOf(text).record).toEqual(first);
    }
  });

  it("writes a building that reads back the same, empty levels included", () => {
    const first = recordOf(KEEP).record;
    const { text, warnings } = toBuildingBlk(first, catalog);
    expect(text).toMatch(/<building_class>\n2\n<\/building_class>/);
    expect(text).toMatch(/<building_type>\n3\n<\/building_type>/);
    expect(text).toMatch(/<Level 1 0\.0,0\.0,0\.0 Equipment>/);
    expect(text).toMatch(/FUSION PowerGenerator:SIZE:16\.0/);
    expect(text).toMatch(/\(R\) /);
    expect(text).toMatch(/ \(F\)\(ST\)/);
    expect(recordOf(text).record).toEqual(first);
    expect(warnings).toEqual([]);
  });

  it("keeps the file's own name where ours would read back as another munition", () => {
    const text = file(block("UnitType", "GunEmplacement"), block("Name", "Testbed Battery"), block("Model", "A"), block("year", 3070), block("type", "Clan Level 2"), block("GUNS Equipment", "CLiATM3", "Clan Ammo iATM-3 ER", "Clan Ammo iATM-3"));
    const first = recordOf(text).record;
    const wrote = toBuildingBlk(first, catalog).text;
    expect(wrote).toMatch(/Clan Ammo iATM-3 ER/);
    expect(recordOf(wrote).record).toEqual(first);
  });
});
  it("writes a turret of 0 for an emplacement without one, an unknown class code back as it came, and warns where a classification has no MegaMek code", () => {
    {
      // writes a turret of 0 for an emplacement without one
      const first = recordOf(BUNKER.replace("<turret>\n1", "<turret>\n0")).record;
      const { text } = toBuildingBlk(first, catalog);
      expect(recordOf(text).record.turret).toBe(false);
    }
    {
      // writes an unknown class code back as it came
      const first = recordOf(KEEP.replace("<building_class>\n2", "<building_class>\n7")).record;
      const { text } = toBuildingBlk(first, catalog);
      expect(text).toMatch(/<building_class>\n7\n<\/building_class>/);
      expect(recordOf(text).record).toEqual(first);
    }
    {
      // warns where a classification has no MegaMek code
      const first = recordOf(KEEP).record;
      const castle: BuildingRecord = { ...first, structure: { ...(first.structure as NonNullable<BuildingRecord["structure"]>), classification: "castle-brian" } };
      expect(toBuildingBlk(castle, catalog).warnings.join(" ")).toMatch(/Castles Brian/);
    }
  });
