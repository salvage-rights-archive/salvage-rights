// What players invented in Heavy Metal Pro and Heavy Metal Vehicle. Both programs let a designer add an item by hand, and a design file carries the whole record of each: its weight, slots, heat, damage,
// ranges, shots, price, year and Battle Value. These are the records of the files that went around among players and that no item of ours is (data/heavy-metal-gear-rows.ts).
//
// The files do not name who made an item. Every figure is the file's own but these, which are the Salvage Rights Archive Team's:
//   Years: the file's, but the program fills in 3050 by itself, so they count as inferred.
//   Battle Value: the file's, under the new system and the old alike. The 'Mech Bazooka's (its file says 0) is an Autocannon/5's by range. Ammunition the file gives none: the weapon's / 8.
//   Alpha Strike: the method of docs/solaris7-weapons-figures.md, from the file's damage and ranges.
//   Prices: the file's; where it gives none (some ammunition, the I.H.U.), neither do we.
//   Names: where one of ours has the name, a figure that tells the two apart is added.
//
// The rows whose ids start with "ssw-" (data/ssw-gear-rows.ts) are from another place: "Custom Equipment", a spreadsheet of weapons for Solaris Skunk Werks. It does not say who put it together, but it names a book for
// each weapon and often whose idea it was. All their figures, years and Battle Values are the list's, but a plain autocannon's ammunition, which is the TechManual's (docs/skunk-werks-weapons-list.md).
import type { AsWeaponRow } from "./as-convert";
import type { Cite } from "./chassis";
import type { EquipmentGroup, EquipmentRow } from "../rules/catalog";
import { HEAVY_METAL_INVENTIONS } from "./heavy-metal-gear-rows";

export interface HeavyMetalInvention {
  readonly id: string;
  readonly name: string;
  readonly tech: "inner-sphere" | "clan";
  readonly tons: number;
  readonly slots: number;
  readonly year: number;
  readonly price: number;
  readonly bv: number;
  /** Its Battle Value is defensive. */
  readonly defensive?: true | boolean;
  /** A weapon with ranges; anything else is gear, a hand weapon or a pod. */
  readonly weapon?: boolean;
  readonly kind?: string;
  readonly type?: string;
  readonly heat?: number;
  readonly damage?: string;
  /** Minimum, short, medium, long. */
  readonly range?: readonly number[];
  /** Gear: how far it reaches. */
  readonly reach?: number;
  /** Counts heat as the official weapons of this kind: "ultra", "rotary" or "streak". */
  readonly rate?: string;
  readonly gauss?: boolean;
  readonly section?: string;
  readonly direct?: boolean;
  /** The damage an average shot does, for Alpha Strike. */
  readonly average?: number;
  /** Where it goes, if not on a 'Mech or a vehicle alike. */
  readonly units?: string;
  readonly level?: string;
  readonly shots?: number;
  readonly reload?: number;
  readonly ammoBv?: number;
  readonly note?: string;
  /** The Skunk Werks list: the book it names, and whose idea it says the weapon was. */
  readonly list?: string;
  readonly by?: string;
}

export const HEAVY_METAL_MAKER = "Heavy Metal designers";
export const HEAVY_METAL_CITE: Cite = { book: "Heavy Metal Pro and Heavy Metal Vehicle design files, items added by hand", page: 1 };
const CREDIT =
  "A player added this item by hand to Heavy Metal Pro or Heavy Metal Vehicle, and the design files that went around carry its figures. They do not say who made it. The words are the Salvage Rights Archive Team's.";
export const SSW_LIST_MAKER = "Skunk Werks weapons list";
export const SSW_LIST_CITE: Cite = { book: "Custom Equipment, a weapons list for Solaris Skunk Werks", page: 1 };
export const isSswItem = (id: string): boolean => /^(?:ammo-)?ssw-/.test(id);
const sswCredit = (one: HeavyMetalInvention): string =>
  `From Custom Equipment, a spreadsheet of weapons that players loaded into Solaris Skunk Werks. It does not say who put it together. ${one.by === undefined ? "" : `It names ${one.by} for this one. `}It gives "${one.list ?? ""}" as the source. The words are the Salvage Rights Archive Team's.`;
/** The half load of the infantry 'Mech's machine gun: a sixth of a ton. */
export const SUPPORT_GUN = "hm-support-machine-gun-is";
export const SUPPORT_GUN_SMALL_BIN = "ammo-hm-support-machine-gun-34-is";

type Item = EquipmentGroup["items"][number];
const UNITS: Record<string, NonNullable<EquipmentRow["units"]>> = { mech: ["mech", "industrialmech"], vehicle: ["vehicle"], both: ["mech", "industrialmech", "vehicle"] };
const levelOf = (one: HeavyMetalInvention): Pick<Item, "rulesLevel"> => (one.level === "unlimited" ? { rulesLevel: "unlimited" } : {});
const shared = (one: HeavyMetalInvention) => ({ techBase: one.tech, availability: [{ from: one.year }], units: UNITS[one.units ?? "both"], ...levelOf(one), ...(isSswItem(one.id) ? { cite: SSW_LIST_CITE, credit: sswCredit(one) } : {}) });

const itemOf = (one: HeavyMetalInvention): Item => {
  const [min = 0, short = 0, medium = 0, long = 0] = one.range ?? [];
  return {
    ...shared(one),
    id: one.id,
    name: one.name,
    tons: one.tons,
    slots: one.slots,
    kind: one.weapon === true || one.damage !== undefined ? "weapon" : "other",
    ...(one.type === undefined ? {} : { type: one.type }),
    ...(one.heat === undefined ? {} : { heat: one.heat }),
    ...(one.damage === undefined ? {} : { damage: one.damage }),
    ...(one.range ? { range: [min, short, medium, long] as const } : one.reach === undefined ? {} : { range: [0, 0, 0, one.reach] as const }),
    ...(one.kind === "pod" ? { type: "AI, OS, PB", locations: ["LL", "RL", "FLL", "FRL", "RLL", "RRL"] } : {}),
    ...(one.kind === "melee" ? { locations: ["LA", "RA"] } : {}),
    ...(one.direct ? { directFire: true } : {}),
    ...(one.slots > 1 && one.units === undefined ? { by: { vehicle: { slots: 1 } } } : {}),
    ...(one.slots >= 8 ? { splittable: true } : {}),
    printedNote: `${one.note === undefined ? "" : `${one.note} `}(fan-made)`,
  } as Item;
};
const ammoOf = (one: HeavyMetalInvention): Item => ({ ...shared(one), id: `ammo-${one.id}`, name: `${one.name} Ammo`, tons: 1, slots: 1, shotsPerTon: one.shots, ...(one.reload ? { reloadCostPerTon: one.reload } : {}) });

const defaults: EquipmentGroup["defaults"] = { rulesLevel: "fan-made", checked: "text", yearsInferred: true, cite: HEAVY_METAL_CITE, credit: CREDIT };
const LOADED = HEAVY_METAL_INVENTIONS.filter((one) => one.shots !== undefined);
export const HEAVY_METAL_GEAR: EquipmentGroup[] = [
  { defaults, items: HEAVY_METAL_INVENTIONS.map(itemOf) },
  {
    defaults: { ...defaults, kind: "ammunition" },
    items: [
      ...LOADED.map(ammoOf),
      ...LOADED.filter((one) => one.id === SUPPORT_GUN).map((one): Item => ({ ...ammoOf(one), id: SUPPORT_GUN_SMALL_BIN, name: "Support Machine Gun Ammo (34 shots)", tons: 0.17, shots: 34, shotsPerTon: undefined })),
    ],
  },
];

/** Prices by row stem (the id without -is or -clan). */
const pricesOf = (ssw: boolean): Readonly<Record<string, number>> => Object.fromEntries(HEAVY_METAL_INVENTIONS.filter((one) => isSswItem(one.id) === ssw).map((one) => [one.id.replace(/-(is|clan)$/, ""), one.price]));
export const HEAVY_METAL_PRICES = pricesOf(false);
export const SSW_LIST_PRICES = pricesOf(true);

const AS_TECH = { "inner-sphere": "is", clan: "clan" } as const;
const RATE_HEAT: Record<string, number> = { ultra: 2, rotary: 6 };
const round = (value: number): number => Math.round(value * 1000) / 1000;
/** Our Alpha Strike rows: the average damage / 10, Short less by a minimum range, and each further bracket its long range reaches. The Heavy Flamer has the book's row, as it differs in weight alone. */
export const HEAVY_METAL_AS_ROWS: readonly AsWeaponRow[] = HEAVY_METAL_INVENTIONS.flatMap((one): AsWeaponRow[] => {
  if (one.average === undefined || !one.range || one.id === "hm-heavy-flamer-clan") return [];
  const [min = 0, , , long = 0] = one.range;
  const full = round(one.average / 10);
  return [
    {
      tech: AS_TECH[one.tech],
      section: one.section as AsWeaponRow["section"],
      name: one.name,
      heat: (one.heat ?? 0) * (RATE_HEAT[one.rate ?? ""] ?? 1),
      short: round(full * (1 - min / 12)),
      medium: long >= 4 ? full : null,
      long: long >= 16 ? full : null,
      extreme: long >= 24 ? full : null,
      tc: one.direct === true,
      notes: [],
      cite: { book: (isSswItem(one.id) ? SSW_LIST_CITE : HEAVY_METAL_CITE).book, page: 1, checked: "text" },
      checked: "text",
    },
  ];
});
export const HEAVY_METAL_AS_ROW_OF: readonly { id: string; tech: "is" | "clan"; name: string }[] = [
  ...HEAVY_METAL_INVENTIONS.filter((one) => HEAVY_METAL_AS_ROWS.some((row) => row.name === one.name && row.tech === AS_TECH[one.tech])).map((one) => ({ id: one.id, tech: AS_TECH[one.tech], name: one.name })),
  { id: "hm-heavy-flamer-clan", tech: "clan", name: "Heavy Flamer" },
];
