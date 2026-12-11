// Conventional infantry files (.blk) of MegaMek and MegaMekLab, read and written. The units here are made up.
import { beforeAll, describe, expect } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromInfantryBlk, isInfantryBlk, toInfantryBlk } from "./blk";
import { eachRow } from "../each-row";
import { checkInfantry } from "./checks";
import { newInfantryRecord, withDefaults } from "./platoon";
import type { InfantryRecord } from "./platoon";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const file = (...blocks: string[]) => `#a made-up unit\n${blocks.join("\n\n")}\n`;

interface Made {
  type?: string;
  motion?: string;
  troopers?: string[];
  guns?: string[];
  size?: number;
  squads?: number;
  primary?: string;
  secondary?: string;
  secondn?: number;
  more?: string[];
}
const unit = (u: Made = {}) =>
  file(
    block("UnitType", "Infantry"),
    block("Name", "Testbed Platoon"),
    block("Model", "TP-1"),
    block("year", 3067),
    block("type", u.type ?? "IS Level 2"),
    block("motion_type", u.motion ?? "Leg"),
    block("Troopers Equipment", ...(u.troopers ?? [])),
    block("Field Guns Equipment", ...(u.guns ?? [])),
    block("squad_size", u.size ?? 7),
    block("squadn", u.squads ?? 4),
    ...(u.secondn === undefined ? [] : [block("secondn", u.secondn)]),
    block("Primary", u.primary ?? "InfantryAssaultRifle"),
    ...(u.secondary === undefined ? [] : [block("Secondary", u.secondary)]),
    ...(u.more ?? []),
  );

function read(text: string) {
  let n = 0;
  return fromInfantryBlk(text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => `id-${String((n += 1))}`);
}
function recordOf(text: string): { record: InfantryRecord; notes: string[] } {
  const made = read(text);
  if (!made.ok) throw new Error(made.message);
  return made;
}
/** Read, write and read again: the record and the written text. */
function trip(text: string) {
  const first = recordOf(text);
  const out = toInfantryBlk(first.record, catalog);
  const back = recordOf(out.text);
  expect(back.record).toEqual(first.record);
  return { ...first, ...out };
}

describe("reading a conventional infantry file", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["knows its own files", () => {
      expect(isInfantryBlk(unit())).toBe(true);
      expect(isInfantryBlk(file(block("UnitType", "BattleArmor")))).toBe(false);
      expect(isInfantryBlk("nonsense")).toBe(false);
    }],

    ["refuses plainly what it cannot read, and never throws", () => {
      expect(read(file(block("UnitType", "Tank")))).toEqual({ ok: false, message: "This file holds a Tank unit, not conventional infantry." });
      expect(read("")).toEqual({ ok: false, message: "That file names no unit type, so it is not a unit file we can read." });
      expect(read(file(block("UnitType", "Infantry"), block("motion_type", "Leg")))).toEqual({ ok: false, message: "The file does not say how many squads the platoon has, or how big they are." });
    }],

    ["reads the platoon, its weapons, anti-'Mech gear and armor kit", () => {
      const { record, notes } = trip(unit({ motion: "Jump", size: 7, squads: 3, secondn: 2, secondary: "InfantryHeavySRM", troopers: ["AntiMekGear", "Federated Suns Infantry Kit"] }));
      expect(record).toMatchObject({
        kind: "infantry",
        name: { chassis: "Testbed Platoon", model: "TP-1" },
        year: 3067,
        techBase: "inner-sphere",
        rulesLevel: "advanced",
        motive: "jump",
        formation: "generic",
        squads: 3,
        perSquad: 7,
        primary: "inf-auto-rifle-is",
        secondary: { weapon: "inf-srm-launcher-heavy-is", perSquad: 2 },
        armor: "kit-federated-suns",
        antiMech: true,
      });
      expect(notes).toEqual([expect.stringContaining("rules level")]);
      expect(withDefaults(record, "x")).toEqual(record);
    }],

    ["reads a Clan platoon", () => {
      const { record } = trip(unit({ type: "Clan Level 3", size: 5, squads: 5, primary: "Laser Rifle (Mauser IIC IAS)", troopers: ["Clan Armor Kit (All)"], more: [block("armordivisor", "2.0")] }));
      expect(record).toMatchObject({ techBase: "clan", formation: "clan", rulesLevel: "advanced", primary: "inf-laser-rifle-mauser-iic-clan", armor: "kit-clan" });
    }],

    ["keeps the chassis word of a mixed unit", () => {
      const { record, text } = trip(unit({ type: "Mixed (Clan Chassis) Advanced" }));
      expect(record.techBase).toBe("clan");
      expect(record.rulesLevel).toBe("advanced");
      expect(text).toContain("<type>\nMixed (Clan Chassis) Advanced\n</type>");
    }],
  ])("reading a conventional infantry file: %s", (_name, run) => run());

  eachRow([
    ["Leg", "foot"],
    ["Motorized", "motorized"],
    ["Jump", "jump"],
    ["Hover", "hover"],
    ["Wheeled", "wheeled"],
    ["Tracked", "tracked"],
    ["Microlite", "microlite"],
    ["Microcopter", "microcopter"],
  ])("reads motion %s", (motion, motive) => {
    const { record, text } = trip(unit({ motion }));
    expect(record.motive).toBe(motive);
    expect(text).toContain(`<motion_type>\n${motion}\n</motion_type>`);
  });

  eachRow<[string, () => void | Promise<void>]>([
    ["reads a beast mount, and keeps one we do not have", () => {
      expect(trip(unit({ motion: "Beast:Odessan Raxx" })).record).toMatchObject({ motive: "beast", beast: "odessan-raxx" });
      const other = trip(unit({ motion: "Beast:Made-up Lizard" }));
      expect(other.record).toMatchObject({ motive: "beast", beast: null });
      expect(other.notes.join(" ")).toContain("Made-up Lizard");
      expect(other.text).toContain("Beast:Made-up Lizard");
    }],

    ["reads the SCUBA platoons", () => {
      expect(trip(unit({ motion: "SCUBA", more: [block("specialization", 4096)] })).record).toMatchObject({ motive: "foot", specializations: ["scuba-standard"] });
      expect(trip(unit({ motion: "Motorized SCUBA", more: [block("specialization", 4096)] })).record).toMatchObject({ motive: "motorized", specializations: ["scuba-motorized"] });
      const sub = trip(unit({ motion: "Submarine", more: [block("specialization", 4096)] }));
      expect(sub.record).toMatchObject({ motive: "submarine", specializations: ["scuba-mechanized"] });
      expect(sub.notes.join(" ")).toContain("mechanized SCUBA");
      const orca = trip(unit({ motion: "Beast:Orca", more: [block("specialization", 4096)] }));
      expect(orca.record.specializations).toEqual([]);
      expect(orca.text).toContain("<specialization>\n4096\n</specialization>");
    }],

    ["reads sneak suits and DEST, with the flags the file has for them", () => {
      const sneak = trip(unit({ troopers: ["Sneak Suit (Camo/ECM)"], more: [block("sneakcamo", "true"), block("sneakecm", "true")] }));
      expect(sneak.record).toMatchObject({ armor: "sneak-2", sneakSystems: ["camo", "ecm"] });
      const dest = trip(unit({ troopers: ["DEST Infiltration Suit"], more: [block("dest", "true")] }));
      expect(dest.record.armor).toBe("sneak-dest");
      expect(dest.text).toContain("<dest>\ntrue\n</dest>");
    }],

    ["keeps armor flags that come with no kit, and a kit we have no row for", () => {
      const bare = trip(unit({ more: [block("sneakir", "true")] }));
      expect(bare.record.armor).toBeNull();
      expect(bare.notes.join(" ")).toContain("armor");
      expect(bare.text).toContain("<sneakir>");
      const vest = trip(unit({ troopers: ["Vintage Bulletproof Vest"] }));
      expect(vest.record.armor).toBeNull();
      expect(vest.notes.join(" ")).toContain("Vintage Bulletproof Vest");
      expect(vest.text).toContain("<Troopers Equipment>\nVintage Bulletproof Vest\n</Troopers Equipment>");
    }],

    ["reads the SLDF kit as our row and writes MegaMek's name for it", () => {
      const sldf = trip(unit({ type: "IS Level 3", troopers: ["SLDF Infantry Kit"] }));
      expect(sldf.record.armor).toBe("kit-sldf");
      expect(sldf.text).toContain("<Troopers Equipment>\nSLDF Infantry Kit\n</Troopers Equipment>");
    }],

    ["reads engineers with their tools, marines and paratroops", () => {
      const eng = trip(unit({ troopers: ["Vibro-Shovel", "Vibro-Shovel", "Infantry Bridge Kit"], more: [block("specialization", 33)] }));
      expect(eng.record.specializations).toEqual(["combat-engineers"]);
      expect(eng.text).toContain("<specialization>\n33\n</specialization>");
      expect(eng.text).toContain("Vibro-Shovel\nVibro-Shovel\nInfantry Bridge Kit");
      const both = trip(unit({ troopers: ["Demolition Charge"], more: [block("specialization", 514)] }));
      expect(both.record.specializations).toEqual(["combat-engineers", "paratroops"]);
      expect(trip(unit({ more: [block("specialization", 64)] })).record.specializations).toEqual(["marines"]);
      expect(trip(unit({ more: [block("specialization", 128)] })).record.specializations).toEqual(["mountain"]);
    }],

    ["reads TAG troops from the TAG secondary", () => {
      const { record, text } = trip(unit({ secondn: 2, secondary: "InfantryTAG", more: [block("specialization", 1024)] }));
      expect(record).toMatchObject({ tagTroops: 2, secondary: { weapon: null, perSquad: 0 } });
      expect(text).toContain("<Secondary>\nInfantryTAG\n</Secondary>");
    }],

    ["keeps paramedics and XCT, whose number and environment the file does not give", () => {
      const { record, notes, text } = trip(unit({ more: [block("specialization", 2304)] }));
      expect(record).toMatchObject({ paramedics: 0, xct: null });
      expect(notes.join(" ")).toMatch(/paramedics/i);
      expect(notes.join(" ")).toMatch(/XCT/);
      expect(text).toContain("<specialization>\n2304\n</specialization>");
    }],

    ["reads field guns by their count, with the ammunition lines kept", () => {
      const guns = ["ISLBXAC2", "ISLBXAC2", "IS LB 2-X Cluster Ammo", "IS LB 2-X Cluster Ammo"];
      const { record, text, notes } = trip(unit({ motion: "Motorized", guns }));
      expect(record.fieldGun).toEqual({ weapon: "lb-2-x-ac-is", count: 2 });
      expect(record.fieldArtillery).toBeNull();
      expect(notes).toEqual([]);
      expect(text).toContain(`<Field Guns Equipment>\n${guns.join("\n")}\n</Field Guns Equipment>`);
    }],

    ["reads field artillery, and keeps pieces past the one we count", () => {
      const guns = ["ISThumper", "ISThumper", "ISThumperAmmo", "ISThumperAmmo"];
      const { record, notes, text } = trip(unit({ motion: "Wheeled", guns }));
      expect(record).toMatchObject({ fieldArtillery: "thumper-artillery-is", fieldGun: { weapon: null, count: 0 } });
      expect(notes.join(" ")).toContain("2");
      expect(text).toContain(guns.join("\n"));
    }],

    ["gives a Clan platoon the Clan artillery piece, whichever name the file uses (IO:AE p. 31)", () => {
      for (const [name, id] of [["ISSniper", "sniper-artillery-clan"], ["ISThumper", "thumper-artillery-clan"]] as const) {
        const guns = [name, `${name}Ammo`];
        const { record, text, notes } = trip(unit({ type: "Clan Level 3", motion: "Wheeled", primary: "Laser Rifle (Mauser IIC IAS)", guns }));
        expect(record).toMatchObject({ techBase: "clan", fieldArtillery: id, fieldGun: { weapon: null, count: 0 } });
        expect(notes).toEqual([]);
        expect(text).toContain(`<Field Guns Equipment>\n${guns.join("\n")}\n</Field Guns Equipment>`);
        // Written afresh (the file's own lines no longer stand), it still reads back as the same piece.
        const fresh = toInfantryBlk({ ...record, megamek: undefined }, catalog);
        expect(recordOf(fresh.text).record.fieldArtillery).toBe(id);
      }
      expect(recordOf(unit({ motion: "Wheeled", guns: ["ISSniper"] })).record.fieldArtillery).toBe("sniper-artillery-is");
    }],

    ["raises the rules level to Advanced for an armor kit, says so, and writes the file's own type back (TO:AUE p. 129)", () => {
      for (const type of ["IS Level 2", "IS Level 1", "Clan Level 2"]) {
        const { record, notes, text } = trip(unit({ type, troopers: ["Flak, Standard"] }));
        expect(record.rulesLevel).toBe("advanced");
        expect(notes).toEqual(["Infantry armor kits are an Advanced option, so the rules level is set to Advanced."]);
        expect(text).toContain(`<type>\n${type}\n</type>`);
      }
      const { record } = recordOf(unit({ troopers: ["Flak, Standard"] }));
      expect(checkInfantry(record, catalog).map((f) => f.check)).not.toContain("armor-level");
      // Changed here, the level is written as it stands.
      expect(toInfantryBlk({ ...record, armor: null }, catalog).text).toContain("IS Level 3");
      expect(toInfantryBlk({ ...record, rulesLevel: "experimental" }, catalog).text).toContain("IS Level 4");
    }],

    ["leaves the level alone where it already takes the kit, or no kit of ours is worn", () => {
      for (const [type, level, troopers] of [["IS Level 3", "advanced", ["Flak, Standard"]], ["IS Level 4", "experimental", ["Flak, Standard"]], ["IS Level 2", "standard", ["Vintage Bulletproof Vest"]], ["IS Level 2", "standard", []]] as const) {
        const { record, notes } = trip(unit({ type, troopers: [...troopers] }));
        expect(record.rulesLevel).toBe(level);
        expect(notes.join(" ")).not.toContain("rules level");
      }
    }],

    ["keeps the augmentations and other blocks the record has no fields for", () => {
      const { notes, text } = trip(unit({ more: [block("augmentation", "dermal_armor", "tsm_implant"), block("prostheticEnhancement1", "Grappler"), block("prostheticEnhancement1Count", 2)] }));
      expect(text).toContain("<augmentation>\ndermal_armor\ntsm_implant\n</augmentation>");
      expect(text).toContain("<prostheticEnhancement1Count>\n2\n</prostheticEnhancement1Count>");
      expect(notes.join(" ")).toMatch(/augmentation/i);
    }],

    ["keeps a weapon we have no row for", () => {
      const { record, notes, text } = trip(unit({ primary: "Rifle (Made Up)", secondn: 1, secondary: "Imaginary Launcher" }));
      expect(record.primary).toBeNull();
      expect(record.secondary).toEqual({ weapon: null, perSquad: 1 });
      expect(notes.join(" ")).toContain("Rifle (Made Up), Imaginary Launcher");
      expect(text).toContain("<Primary>\nRifle (Made Up)\n</Primary>");
      expect(text).toContain("<Secondary>\nImaginary Launcher\n</Secondary>");
    }],

    ["keeps the incendiary form of a weapon by its own name", () => {
      const { record, notes, text } = trip(unit({ secondn: 1, secondary: "InfantryAutoGLInferno" }));
      expect(record.secondary.weapon).toBe("inf-grenade-launcher-automatic-is");
      expect(notes.join(" ")).toContain("incendiary");
      expect(text).toContain("InfantryAutoGLInferno");
    }],
  ])("reading a conventional infantry file, the rest: %s", (_name, run) => run());
});

describe("writing a platoon made here", () => {
  const made = (over: Partial<InfantryRecord>): InfantryRecord => ({ ...newInfantryRecord({ year: 3050 }, "t"), name: { chassis: "Written", model: "W-1" }, primary: "inf-laser-rifle-is", ...over });

  eachRow<[string, () => void | Promise<void>]>([
    ["writes a file that reads back the same", () => {
      const record = made({ motive: "motorized", secondary: { weapon: "inf-machine-gun-support-is", perSquad: 2 }, armor: "sneak-3", antiMech: true, fieldGun: { weapon: "ac-2-is", count: 2 } });
      const out = toInfantryBlk(record, catalog);
      expect(out.fileName).toBe("Written W-1.blk");
      expect(out.warnings).toEqual([]);
      const back = recordOf(out.text).record;
      expect(back).toMatchObject({ motive: "motorized", primary: "inf-laser-rifle-is", secondary: record.secondary, armor: "sneak-3", antiMech: true, fieldGun: record.fieldGun, year: 3050 });
      expect(out.text).toContain("IS Ammo AC/2");
    }],

    ["follows a change over what the file said", () => {
      const { record } = recordOf(unit({ motion: "Motorized", guns: ["ISThumper", "ISThumperAmmo"], troopers: ["Vibro-Shovel"], primary: "Rifle (Made Up)", more: [block("specialization", 32), block("armordivisor", "2.0")] }));
      const out = toInfantryBlk({ ...record, primary: "inf-laser-rifle-is", fieldArtillery: null, specializations: [], armor: "flak-standard" }, catalog);
      expect(out.text).not.toContain("Made Up");
      expect(out.text).not.toContain("ISThumper");
      expect(out.text).not.toContain("Vibro-Shovel");
      expect(out.text).not.toContain("specialization");
      expect(out.text).toContain("Flak, Standard");
    }],

    ["warns about what the file cannot hold", () => {
      const { warnings } = toInfantryBlk(made({ primary: null, year: null, paramedics: 1, xct: "cold", specializations: ["combat-engineers"] }), catalog);
      const all = warnings.join(" ");
      expect(all).toMatch(/primary weapon/i);
      expect(all).toMatch(/3150/);
      expect(all).toMatch(/paramedics/i);
      expect(all).toMatch(/environment/i);
      expect(all).toMatch(/engineer/i);
    }],

    ["every infantry weapon row reads back as itself", () => {
      const wrong: string[] = [];
      for (const techBase of ["inner-sphere", "clan"] as const) {
        for (const row of catalog.offered("total-warfare", { techBase, year: null, unit: "infantry", level: "unlimited" })) {
          // A row of the other tech base is MegaMek's same item, so it reads as the platoon's own where both have it.
          if (!row.infantry || row.techBase !== techBase) continue;
          const out = toInfantryBlk(made({ techBase, primary: row.id }), catalog);
          const back = recordOf(out.text).record;
          if (back.primary !== row.id) wrong.push(`${row.id} -> ${String(back.primary)}`);
        }
      }
      expect(wrong).toEqual([]);
    }],
  ])("writing a platoon made here: %s", (_name, run) => run());
});
