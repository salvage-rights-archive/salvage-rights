// The Sampson gear in Alpha Strike and in the pickers. The Companion lists none of it and ignores what it does not list (p. 101), so the weapons
// convert by our own rows (data/as-convert-fan.ts), built the way the book's rows are; and each item is offered at Fan-made and above (the Ultra
// PPC at Unlimited), to the unit types it is for.
import { beforeAll, describe, expect, it } from "vitest";
import { AS_WEAPON_TABLE } from "../data/as-convert";
import { FAN_ABILITIES } from "../data/as-fan-abilities";
import { FAN_AS_WEAPON_TABLE, FAN_EQUIPMENT_SPECIALS, FAN_HEAT_WEAPONS, FAN_WEAPON_ROW_OF, GROUND_EFFECT } from "../data/as-convert-fan";
import { ARCHAEOLOGY_EQUIPMENT, ARCHAEOLOGY_SITES } from "../data/archaeology-tro";
import { SAMPSON_FIGHTERS } from "../data/sampson-aero";
import { SAMPSON_SPECS, sampsonDesignId } from "../data/sampson-designs";
import { convertClassicMech, convertClassicVehicle } from "./as-convert-all";
import { convertAero } from "./as-convert-aero";
import { playGlossOf, playNameOf } from "./as-specials";
import { knownSpecial, parseSpecials } from "./as-unit";
import { equipmentAvailable } from "./availability";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import type { VehicleRecord } from "./vehicle/vehicle";
import { sampsonFighterRecord } from "./sampson-aero";
import { sampsonDesignOf } from "./sampson-designs";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const ROWS = ARCHAEOLOGY_EQUIPMENT.flatMap((group) => group.items.map((item) => ({ ...group.defaults, ...item })));
const SITE_IDS = new Set(ARCHAEOLOGY_SITES.find((site) => site.id === "sampson")?.itemIds ?? []);
const unitOf = (name: string, edition = "total-warfare") => {
  const spec = SAMPSON_SPECS.find((one) => one.name === name);
  if (spec === undefined) throw new Error(`no spec ${name}`);
  return sampsonDesignOf(sampsonDesignId(spec), edition, catalog);
};
const mech = (name: string, edition?: string): MechRecord => {
  const unit = unitOf(name, edition);
  if ("motive" in unit) throw new Error(`${name} is a vehicle`);
  return unit;
};
const vehicle = (name: string): VehicleRecord => {
  const unit = unitOf(name);
  if (!("motive" in unit)) throw new Error(`${name} is a 'Mech`);
  return unit;
};
const fighter = (name: string, edition?: string) => {
  const spec = SAMPSON_FIGHTERS.find((one) => one.name === name);
  if (spec === undefined) throw new Error(`no fighter ${name}`);
  return sampsonFighterRecord(spec, catalog, edition);
};
/** A copy of a 'Mech with one more mount of `id` in its centre torso (where it goes does not matter to the conversion). */
const withMount = (record: MechRecord, id: string, n = 1): MechRecord => {
  const name = catalog.byId(id)?.name ?? id;
  const extra = Array.from({ length: n }, (_, i) => ({ ...record.mounts[0]!, id: `extra-${id}-${String(i)}`, equipmentId: id, name, location: "CT" as const }));
  return { ...record, mounts: [...record.mounts, ...extra] };
};
const specials = (conversion: { unit: { card: { specials?: readonly { raw: string }[] } } }) => (conversion.unit.card.specials ?? []).map((s) => s.raw);
const blocks = (conversion: { findings: readonly { code: string }[] }) => conversion.findings.map((f) => f.code).filter((code) => code === "no-table-row" || code === "no-ammunition-row" || code === "unknown-mount");

describe("Sampson's weapons in Alpha Strike", () => {
  it("each have one of our rows, named apart from the book's, and cited to the site's card", () => {
    const weapons = ROWS.filter((row) => row.kind === "weapon" && SITE_IDS.has(row.id)).map((row) => row.id);
    const ours = FAN_WEAPON_ROW_OF.filter((entry) => SITE_IDS.has(entry.id));
    expect(ours.map((entry) => entry.id).sort()).toEqual([...weapons].sort());
    const book = new Set(AS_WEAPON_TABLE.map((row) => `${row.tech}/${row.name}`));
    for (const entry of ours) {
      const row = FAN_AS_WEAPON_TABLE.find((one) => one.tech === entry.tech && one.name === entry.name);
      expect(row, entry.id).toBeDefined();
      expect(book.has(`${entry.tech}/${entry.name}`), entry.name).toBe(false);
      expect(row?.cite).toMatchObject({ book: "Archaeology-TRO: Sampson Mechanized Industries", checked: "text" });
    }
    for (const name of Object.keys(FAN_HEAT_WEAPONS)) expect(FAN_AS_WEAPON_TABLE.some((row) => row.name === name), name).toBe(true);
  });

  it("follow the book's pattern: damage / 10 in each bracket the long range reaches (M at 4, L at 16, E at 24), a minimum range cutting Short", () => {
    const row = (name: string) => FAN_AS_WEAPON_TABLE.find((one) => one.name === name);
    expect(row("Medium Flamer")).toMatchObject({ short: 0.6, medium: 0.6, long: null, extreme: null }); // 6 damage, 2/4/6
    expect(row("Large EMP Cannon")).toMatchObject({ short: 0, medium: 0, long: 0, extreme: null }); // no damage, 7/14/21
    expect(row("Light Mech Buster Assault Cannon")).toMatchObject({ short: 1.375, medium: 1.5, long: 1.5, extreme: null }); // 15, minimum 1, 2/6/18
    expect(row("Heavy Mech Buster Assault Cannon")).toMatchObject({ short: 2.49, medium: 3, long: 3, extreme: null }); // 30, minimum 2, 3/8/22
    expect(row("Ultra PPC")).toMatchObject({ short: 1.25, medium: 1.25, long: 1.25, extreme: 1.25, heat: 6.25 }); // 50 at 10/30/75, a quarter
    expect(row("Demolition Charge")).toMatchObject({ short: 0.4, medium: null, builtInRounds: true }); // 40, one throw: x0.1
  });

  it("convert every Sampson 'Mech, vehicle and fighter with nothing left unplaced", () => {
    for (const spec of SAMPSON_SPECS) {
      const unit = sampsonDesignOf(sampsonDesignId(spec), "total-warfare", catalog);
      const conversion = "motive" in unit ? convertClassicVehicle(unit, catalog) : convertClassicMech(unit, catalog);
      expect([spec.name, blocks(conversion)]).toEqual([spec.name, []]);
      expect([spec.name, (conversion.unit.card.pv ?? 0) > 0]).toEqual([spec.name, true]);
    }
    for (const spec of SAMPSON_FIGHTERS) {
      const conversion = convertAero(sampsonFighterRecord(spec, catalog), catalog);
      expect([spec.name, blocks(conversion)]).toEqual([spec.name, []]);
    }
  });

  it("give the Gunslinger's two Ultra PPCs 2.5 at every range, and the cloak Angel ECM and Stealth", () => {
    const with2 = convertClassicMech(mech("Gunslinger GUN-3R"), catalog).weapons;
    const record = mech("Gunslinger GUN-3R");
    const without = convertClassicMech({ ...record, mounts: record.mounts.filter((m) => m.equipmentId !== "ultra-ppc-is") }, catalog).weapons;
    expect(with2 && without && [with2.subtotal.short - without.subtotal.short, with2.subtotal.medium - without.subtotal.medium, with2.subtotal.long - without.subtotal.long].map((x) => Math.round(x * 100) / 100)).toEqual([2.5, 2.5, 2.5]);
    for (const name of ["Arrow II AV-RO3", "Arrow II AV-RO3 Heavy Assault"]) expect([name, specials(convertAero(fighter(name), catalog))]).toEqual([name, expect.arrayContaining(["AECM", "STL"])]);
  });

  it("give heat to the target as the Heat (HT) ability, as the book does for flamers, and convert thrown grenades and the vehicle-only Mech Busters", () => {
    expect(specials(convertClassicMech(withMount(mech("Hudson HUD-5Q"), "large-emp-cannon-is"), catalog))).toContain("HT2/2/2");
    // One Medium Flamer puts 4 heat on its target, under the table's 5; two put 8.
    expect(specials(convertClassicMech(withMount(mech("Hudson HUD-5Q"), "medium-flamer-is"), catalog)).some((raw) => raw.startsWith("HT"))).toBe(false);
    expect(specials(convertClassicMech(withMount(mech("Hudson HUD-5Q"), "medium-flamer-is", 2), catalog))).toEqual(expect.arrayContaining([expect.stringMatching(/^HT1\/1\//)]));
    expect(blocks(convertClassicMech(withMount(mech("Hudson HUD-5Q"), "mech-grenade-is", 2), catalog))).toEqual([]);
    const avenger = vehicle("Avenger AVG-1");
    const tpl = avenger.mounts[0]!;
    const busted: VehicleRecord = {
      ...avenger,
      mounts: [...avenger.mounts, { ...tpl, id: "mb", equipmentId: "mech-buster-heavy-is", name: "Heavy Mech Buster Assault Cannon" }, { ...tpl, id: "mba", equipmentId: "ammo-mech-buster-heavy-is", name: "Heavy Mech Buster Ammo" }],
    };
    expect(blocks(convertClassicVehicle(busted, catalog))).toEqual([]);
  });
});

describe("Sampson's other gear in Alpha Strike", () => {
  const JETS = ["LL", "RL", "CT"] as const;
  const jumper = (over: Partial<MechRecord> = {}): MechRecord => {
    const record = mech("Hudson HUD-5Q");
    const bare = record.mounts.filter((one) => catalog.byId(one.equipmentId ?? "")?.kind !== "jump-jet");
    const jets = JETS.map((location, i) => ({ ...record.mounts[0]!, id: `jet-${String(i)}`, equipmentId: "jump-jet-is", name: "Jump Jet", location }));
    return { ...record, ...over, mounts: [...bare, ...jets] };
  };

  it("gives the ground-effect jets a skim of three times the jump Move, and nothing to a 'Mech they do not fit", () => {
    expect(specials(convertClassicMech(withMount(jumper(), "ground-effect-jump-jets-is"), catalog))).toContain("GEJ18");
    for (const record of [{ ...jumper(), tons: 80 }, { ...jumper(), mounts: jumper().mounts.filter((one) => one.location !== "LL" || one.equipmentId !== "jump-jet-is") }]) {
      const conversion = convertClassicMech(withMount(record, "ground-effect-jump-jets-is"), catalog);
      expect(specials(conversion).some((raw) => raw.startsWith("GEJ"))).toBe(false);
      expect(conversion.findings.map((finding) => finding.code)).toContain("ground-effect");
    }
  });

  it("counts the Spider drones and their modules, adds their Point Value, and takes a bomb for an explosive", () => {
    const base = mech("Hudson HUD-5Q");
    const plain = convertClassicMech(base, catalog);
    const two = convertClassicMech(withMount(base, "advanced-spider-drone-is", 2), catalog);
    expect(specials(two)).toContain("ASD2");
    expect((two.unit.card.pv ?? 0) - (plain.unit.card.pv ?? 0)).toBe(5);
    expect(specials(convertClassicMech(withMount(base, "basic-spider-drone-is"), catalog))).toContain("BSD1");
    const bomb = withMount(withMount(mech("Gunslinger GUN-3R"), "basic-spider-drone-is"), "spider-drone-bomb-module-is");
    expect(specials(convertClassicMech(bomb, catalog))).toEqual(expect.arrayContaining(["BSD1", "DMB1"]));
    expect(specials(convertClassicMech(bomb, catalog))).not.toContain("ENE");
    const avenger = vehicle("Avenger AVG-1");
    const carrier: VehicleRecord = { ...avenger, mounts: [...avenger.mounts, ...["advanced-spider-drone-is", "spider-drone-sensor-module-is", "ammo-screamer-narc-pods-is"].map((id) => ({ ...avenger.mounts[0]!, id, equipmentId: id, name: id }))] };
    expect(specials(convertClassicVehicle(carrier, catalog))).toEqual(expect.arrayContaining(["ASD1", "DMS1", "SCRM"]));
  });

  it("explains every code of ours, and reads each back from a card's text", () => {
    for (const { code } of FAN_ABILITIES) {
      expect([code, knownSpecial(code), playNameOf(code) !== undefined, playGlossOf(code) !== undefined]).toEqual([code, true, true, true]);
      expect(parseSpecials(`${code}2`)[0]).toMatchObject({ code, values: ["2"] });
    }
    for (const entry of [...FAN_EQUIPMENT_SPECIALS.flatMap((one) => one.codes), GROUND_EFFECT.code]) expect([entry, knownSpecial(entry)]).toEqual([entry, true]);
  });

  it("gives the extendable turret its XTUR", () => {
    expect(specials(convertClassicMech(withMount(mech("Hudson HUD-5Q"), "extendable-turret-is"), catalog))).toContain("XTUR");
  });
});

describe("Sampson's gear in the pickers", () => {
  it("is offered to a 'Mech or vehicle from Fan-made up, the Ultra PPC from Unlimited, in every Classic edition they are built in", () => {
    for (const edition of ["total-warfare", "bcr-tm", "master-rules-1998", "master-rules-revised"]) {
      const record = mech("Gunslinger GUN-3R", edition);
      const offered = (level: MechRecord["rulesLevel"]) => [...SITE_IDS].filter((id) => equipmentAvailable(catalog.byId(id)!, { ...record, rulesLevel: level }, catalog));
      expect([edition, offered("experimental")]).toEqual([edition, []]);
      expect([edition, offered("fan-made")]).toEqual([edition, expect.arrayContaining(["large-emp-cannon-is", "mech-grenade-is", "ground-effect-jump-jets-is"])]);
      expect([edition, offered("fan-made").includes("ultra-ppc-is")]).toEqual([edition, false]);
      expect([edition, offered("unlimited").includes("ultra-ppc-is")]).toEqual([edition, true]);
      expect([edition, offered("unlimited").some((id) => id.startsWith("mech-buster") || id === "stealth-cloak-is")]).toEqual([edition, false]);
    }
  });
});
