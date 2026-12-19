// The Pleiades Mechworks gear in Alpha Strike: rows of ours for its weapons, built as the book's are, and abilities of ours for the rest
// (data/as-convert-fan.ts, data/as-fan-abilities.ts; the method is in docs/pleiades-alpha-strike.md).
import { beforeAll, describe, expect, it } from "vitest";
import { AS_WEAPON_TABLE } from "../data/as-convert";
import { FAN_AS_WEAPON_TABLE, FAN_EQUIPMENT_SPECIALS, FAN_WEAPON_ROW_OF } from "../data/as-convert-fan";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { PLEIADES_EQUIPMENT } from "../data/pleiades-mechworks";
import { convertClassicMech, convertClassicVehicle } from "./as-convert-all";
import { convertAero } from "./as-convert-aero";
import { munitionEffect } from "./as-munitions";
import { pointValue } from "./as-pv";
import { parseSpecials, type AsCard } from "./as-unit";
import { expand, loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { homebrewDesignOf } from "./homebrew-designs";
import type { MechRecord } from "./mech";
import { sampsonAeroOf } from "./sampson-aero";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const ROWS = expand(PLEIADES_EQUIPMENT);
const mech = () => homebrewDesignOf("sampson-hudson-hud-5q", "total-warfare", catalog) as MechRecord;
const vehicle = () => homebrewDesignOf("sampson-avenger-avg-1", "total-warfare", catalog) as VehicleRecord;
/** The 'Mech with nothing on it but the items named, each in the centre torso (where it goes does not matter to the conversion). */
const mechOf = (...ids: string[]): MechRecord => {
  const base = mech();
  return { ...base, mounts: ids.map((id, i) => ({ ...base.mounts[0]!, id: `m-${String(i)}`, equipmentId: id, name: catalog.byId(id)?.name ?? id, location: "CT" as const })) };
};
const vehicleOf = (...ids: string[]): VehicleRecord => {
  const base = vehicle();
  return { ...base, mounts: ids.map((id, i) => ({ ...base.mounts[0]!, id: `v-${String(i)}`, equipmentId: id, name: id })) };
};
const raws = (conversion: { unit: { card: { specials?: readonly { raw: string }[] } } }) => (conversion.unit.card.specials ?? []).map((s) => s.raw);
const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "special-ammunition"];
const blocks = (conversion: { findings: readonly { code: string }[] }) => conversion.findings.map((f) => f.code).filter((code) => BLOCKS.includes(code));
const short = (...ids: string[]) => convertClassicMech(mechOf(...ids), catalog).weapons?.subtotal.short;

describe("Pleiades' weapons in Alpha Strike", () => {
  it("each have a row: the improved ones the standard weapon's in the book, the rest one of ours cited to the post", () => {
    for (const weapon of ROWS.filter((row) => row.kind === "weapon")) {
      const entry = FAN_WEAPON_ROW_OF.find((one) => one.id === weapon.id);
      const find = (table: typeof AS_WEAPON_TABLE) => table.find((row) => row.tech === entry?.tech && row.name === entry.name);
      const inBook = find(AS_WEAPON_TABLE);
      const ours = find(FAN_AS_WEAPON_TABLE);
      expect([weapon.id, inBook !== undefined, ours !== undefined]).toEqual([weapon.id, weapon.id.startsWith("improved-"), !weapon.id.startsWith("improved-")]);
      if (ours) expect([weapon.id, ours.cite.book]).toEqual([weapon.id, weapon.cite.book]);
    }
  });

  it("give the rotary autocannons 4 shots of damage and 6 of heat, as the book's own rotary rows", () => {
    const row = (name: string) => [...AS_WEAPON_TABLE, ...FAN_AS_WEAPON_TABLE].find((one) => one.tech === "is" && one.name === `Rotary Autocannon/${name}`)!;
    for (const [bore, heat] of [[2, 1], [5, 1], [10, 3], [20, 7]] as const) expect([bore, row(String(bore)).short, row(String(bore)).heat]).toEqual([bore, (4 * bore) / 10, 6 * heat]);
  });

  it("feed the improved autocannons from standard bins, and count boosted rounds as shots", () => {
    expect(short("improved-ac-10-is", "ammo-ac-10-is")).toBe(1);
    expect(short("improved-ac-10-is")).toBe(0.75);
    expect(short("improved-ac-5-is", "ammo-boosted-ac-5-is")).toBe(0.375);
    expect(short("ac-20-is", "ammo-ac-20-is", "ammo-boosted-ac-20-is")).toBe(1.5); // 5 + 2 shots, under 10
    expect(short("ac-12-is", "ammo-ac-12-is", "ammo-boosted-ac-12-is")).toBe(1.2); // 8 + 4
    expect(short("light-ac-10-is", "ammo-boosted-ac-10-is")).toBe(0.75); // never for a light autocannon
  });

  it("count the Spitfire and Beehive rounds as the launcher's shots, on a 'Mech and a vehicle", () => {
    for (const round of ["ammo-spitfire-lrm-is", "ammo-beehive-lrm-is"]) {
      const onMech = convertClassicMech(mechOf("lrm-20-is", "ammo-lrm-20-is", round), catalog);
      expect([round, blocks(onMech), onMech.weapons?.subtotal.medium]).toEqual([round, [], 1.2]);
      const onVehicle = convertClassicVehicle(vehicleOf("lrm-20-is", "ammo-lrm-20-is", round), catalog);
      expect([round, blocks(onVehicle), onVehicle.weapons?.subtotal.medium]).toEqual([round, [], 1.2]);
    }
    expect(convertClassicMech(mechOf("lrm-20-is", "ammo-lrm-20-is"), catalog).weapons?.subtotal.medium).toBeCloseTo(0.9);
  });

  it("convert the Autocannon/12 on a fighter and the recoilless rifle on a vehicle", () => {
    const fighter = sampsonAeroOf("sampson-star-fire-str-fr3", catalog, DEFAULT_AERO_EDITION)!;
    const armed = { ...fighter, mounts: [...fighter.mounts, ...["ac-12-is", "ammo-ac-12-is"].map((id) => ({ ...fighter.mounts[0]!, id, equipmentId: id, name: id }))] };
    expect(blocks(convertAero(armed, catalog))).toEqual([]);
    const jeep = convertClassicVehicle(vehicleOf("recoilless-rifle-vehicle-is", "ammo-recoilless-rifle-vehicle-is"), catalog);
    expect([blocks(jeep), jeep.weapons?.subtotal.short, jeep.weapons?.subtotal.medium]).toEqual([[], 0.3, 0.3]);
  });
});

describe("Pleiades' other gear in Alpha Strike", () => {
  it("earns an ability for every row that is not a weapon or its plain ammunition", () => {
    const plain = new Set(ROWS.filter((row) => row.kind === "weapon").map((row) => `ammo-${row.id}`));
    for (const row of ROWS.filter((one) => one.kind !== "weapon" && !plain.has(one.id))) {
      const entry = FAN_EQUIPMENT_SPECIALS.find((one) => one.ids.includes(row.id));
      expect([row.id, entry?.cite.book]).toEqual([row.id, row.cite.book]);
      expect([row.id, raws(convertClassicMech(mechOf(row.id), catalog)).some((raw) => raw.startsWith(entry!.codes[0]!))]).toEqual([row.id, true]);
    }
  });

  it("writes boosted rounds of two bores as one ability, counts what is used up, and gives the personal ECM the book's Light ECM", () => {
    expect(raws(convertClassicMech(mechOf("ammo-boosted-ac-5-is", "ammo-boosted-ac-5-is", "ammo-boosted-ac-10-is"), catalog))).toContain("BAC5/10");
    expect(raws(convertClassicMech(mechOf("recon-drone-is", "sr1-heat-sink-is", "sr1-heat-sink-is"), catalog))).toEqual(expect.arrayContaining(["RDL1", "JHS2"]));
    expect(raws(convertClassicVehicle(vehicleOf("personal-ecm-suite-is", "assault-smoke-launcher-is"), catalog))).toEqual(expect.arrayContaining(["LECM", "ASL1"]));
  });

  it("takes the Blue Saviour and the smoke launcher for explosives, and nothing else that is not ammunition", () => {
    const ene = (id: string) => raws(convertClassicMech(mechOf(id), catalog)).includes("ENE");
    expect(["blue-saviour-dispersion-field-is", "assault-smoke-launcher-is", "personal-ecm-suite-is", "sr1-heat-sink-is"].map(ene)).toEqual([false, false, true, true]);
  });

  it("prices the Blue Saviour as the Blue Shield (armor x 1.2) and Alcyone as Artemis IV (a fifth of its missile values)", () => {
    const base = convertClassicMech(mech(), catalog).unit.card as AsCard;
    const plain = { ...base, specials: [] };
    const withRaw = (text: string) => pointValue({ ...plain, specials: parseSpecials(text) });
    const bsf = withRaw("BSF");
    expect(bsf.working.find((line) => line.rule.startsWith("Defensive Interaction Rating"))?.detail).toContain(`${String(base.armor)} x 2.4 `);
    expect((bsf.defense ?? 0) > (pointValue(plain).defense ?? 0)).toBe(true);
    // LRM 1/2/2 counts 1 + 2 x 2 + 2 = 7, SRM 2/2 counts 6: a fifth of 13.
    expect((withRaw("ALC, LRM1/2/2, SRM2/2").offense ?? 0) - (withRaw("LRM1/2/2, SRM2/2").offense ?? 0)).toBeCloseTo(2.6);
    expect(withRaw("ALC").offense).toBe(pointValue(plain).offense);
  });

  it("works out the three special rounds in the munitions calculator", () => {
    const of = (id: string, range?: string, bore20 = false) => munitionEffect({ id, damage: 4, value: 2, targetType: "BM", bore20, ...(range === undefined ? {} : { range }) });
    expect([of("beehive"), of("spitfire")].map((e) => [e.tn, e.damage])).toEqual([[1, 2], [0, 3]]);
    expect(["S", "M", "L", "E"].map((range) => of("boosted-ac", range).tn)).toEqual([1, 0, -1, 0]);
    expect(["S", "M"].map((range) => of("boosted-ac", range, true).tn)).toEqual([1, -1]);
    expect(of("boosted-ac", "M").damage).toBe(2);
    expect(munitionEffect({ id: "spitfire", damage: 1, value: 1, targetType: "BM" }).damage).toBe(1);
  });
});
