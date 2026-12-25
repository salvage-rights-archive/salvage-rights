// BattleTech: AeroTech weapon tables, per edition, as overlays on the equipment catalog. The catalog (data/equipment) is the one weapon table:
// a figure that is the same in every edition is a field of the catalog row (`bayClass`, `tonsPerShot`, `by.aero`, `by.dropship`, `by.ship`). What an
// edition prints differently is a row here, keyed by catalog id, holding only the fields that differ from what lies beneath it: the catalog for
// AeroTech 2, and for AeroTech 2: Revised the catalog with the AeroTech 2 rows laid over it (Revised is layered on AeroTech 2, so its rows hold only
// what Revised changed, including a change back to the catalog's figure). A test fails if a field repeats the value beneath it. Every row names the
// printed page all its fields were read from (against the page image). Figures and identifiers only; nothing here is book text.
//
// Where a weapon is printed with an Artemis system the key is the weapon's id with "+artemis": the figures are for the pair, and a field it shares
// with the weapon alone is not repeated (the pair's tons are always its own, since they include the system). The current edition has no such pairs:
// its Artemis system is a catalog row of its own.
//
// Books: AeroTech 2 (FASA 1718, the 2000 printing), Inner Sphere and Clan Standard Weapons printed pp. 99-101 and Capital Weapons p. 101 (scan index
// = printed - 1); AeroTech 2: Revised Edition (FanPro 35011, 2004), Inner Sphere pp. 72-73, Clan pp. 74-75, Capital Weapons p. 75 (index = printed);
// AeroTech (FASA 1609, 1986), the Weapons Table printed p. 15 (index = printed). TechManual (corrected sixth printing) supplies the bay classes
// (Aerospace Weapon Classes, printed p. 352; the class names printed p. 194).
//
// The Capital Weapons tables of both AeroTech 2 books print what the catalog's capital rows already hold (heat, attack value at capital scale, range
// class, tons: the same in both books and in Total Warfare, archive note for conflict 151), so those rows have no overlay; only the ammunition per shot
// and the class names are new, and they are catalog fields. The Long Tom artillery piece (AeroTech 2: Revised pp. 72 and 74) and the AeroTech 2 errata FAQ has a catalog row (TO:AUE p. 217, for vehicles
// only), whose figures already equal both books; the two editions list it here. The catalog's Long Tom Cannon is a different item.
//
// The AeroTech 2 errata (v1.2, 11 January 2003) outranks the print: its corrected rows and its FAQ list of newer weapons are the AeroTech 2 rows marked "errata v1.2".
// Revised folds them in, so its rows restate only where its own print differs.
//
// "attack" is the table's single Attack Value (a missile or autocannon value is for the whole weapon), kept as the book prints it ("25/20/10"
// for the heavy Gauss rifle). "maxRange" is the table's maximum range class. "ammoPerTon" is the Ammo per Ton column (Ammo (tons) in Revised).
import type { Catalog, AeroRange, EquipmentRow } from "../rules/catalog";
import { AERO_EDITIONS } from "./aero";
import { BATTLETECHNOLOGY_AERO_ITEMS } from "./battletechnology-books";
import { issueYear, magazineEditionsOf } from "./battletechnology-designs";
import { rowListed, rulesetOf } from "./rulesets";

export interface AeroWeaponRow {
  /** The printed page of the edition's table that every field here was read from; "errata v1.2" for a row read from the AeroTech 2 errata (11 January 2003), which outranks the print. */
  page: number | string;
  bayClass?: string;
  heat?: number;
  attack?: number | string;
  maxRange?: AeroRange;
  tons?: number;
  ammoPerTon?: number;
  note?: string;
}

/** The figures one edition uses for one item: the catalog's, with the edition's overlays laid over. */
export interface AeroWeaponFigures {
  id: string;
  bayClass?: string;
  heat?: number;
  attack?: number | string;
  maxRange?: AeroRange;
  /** AeroTech (1986) only: the hex ranges of its table (minimum, short, medium, long). */
  hexRange?: [number, number, number, number];
  tons?: number;
  ammoPerTon?: number;
  tonsPerShot?: number;
  note?: string;
}

export const AERO_WEAPON_EDITIONS = { at1: "aerotech-1986", m87: "manual-1987", c90: "compendium-1990", at2: "aerotech2", at2r: "aerotech2-revised", current: "tw-tm-so" } as const;

/** The editions whose fighters fire the ground Weapons Table's own figures (hex ranges, damage, shots a ton): AeroTech (1986) from its p. 15 table, the Manual (1987) from its Weapons Table p. 87 (the same seventeen weapons; its three artillery pieces are ground weapons and are not offered), and the Compendium (1990) from the Weapons and Equipment charts of pp. 115-116 as its own lists carry them. */
const GROUND_FIGURE_EDITIONS: readonly string[] = [AERO_WEAPON_EDITIONS.at1, AERO_WEAPON_EDITIONS.m87, AERO_WEAPON_EDITIONS.c90];

/** AeroTech (1986), Weapons Table printed p. 15: the 17 catalog weapons it lists (the table's Particle Cannon is the PPC). Its figures are the catalog's own
 * hex figures, so there are no rows to overlay; the test checks them against the page. */
export const AT1_WEAPONS = {
  page: 15,
  ids: ["small-laser-is", "medium-laser-is", "large-laser-is", "ppc-is", "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "machine-gun-is", "flamer-is", "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is"],
};


/** The items AeroTech 2 lists (Inner Sphere, Clan and Capital Weapons tables, printed pp. 99-101), by catalog id. The Clan table prints one Capital table for both powers; the Inner Sphere-only items are the ones the catalog has an Inner Sphere row for. */
export const AT2_OFFERED: string[] = [
  "er-large-laser-is", "er-medium-laser-is", "er-small-laser-is", "flamer-is",
  "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
  "er-ppc-is", "large-pulse-laser-is", "medium-pulse-laser-is", "small-pulse-laser-is",
  "ams-is", "ac-2-is", "ac-5-is", "ac-10-is",
  "ac-20-is", "gauss-rifle-is", "light-gauss-rifle-is", "lb-2-x-ac-is",
  "lb-5-x-ac-is", "lb-10-x-ac-is", "lb-20-x-ac-is", "machine-gun-is",
  "ultra-ac-2-is", "ultra-ac-5-is", "ultra-ac-10-is", "ultra-ac-20-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is",
  "lrm-5-is+artemis", "lrm-10-is+artemis", "lrm-15-is+artemis", "lrm-20-is+artemis",
  "mrm-10-is", "mrm-20-is", "mrm-30-is", "mrm-40-is",
  "narc-missile-beacon-is", "improved-narc-launcher-is", "srm-2-is", "srm-4-is",
  "srm-6-is", "srm-2-is+artemis", "srm-4-is+artemis", "srm-6-is+artemis",
  "streak-srm-2-is", "streak-srm-4-is", "streak-srm-6-is", "er-large-laser-clan",
  "er-medium-laser-clan", "er-small-laser-clan", "heavy-large-laser-clan", "heavy-medium-laser-clan",
  "heavy-small-laser-clan", "flamer-clan", "er-ppc-clan", "large-pulse-laser-clan",
  "medium-pulse-laser-clan", "small-pulse-laser-clan", "ams-clan", "gauss-rifle-clan",
  "lb-2-x-ac-clan", "lb-5-x-ac-clan", "lb-10-x-ac-clan", "lb-20-x-ac-clan",
  "machine-gun-clan", "ultra-ac-2-clan", "ultra-ac-5-clan", "ultra-ac-10-clan",
  "ultra-ac-20-clan", "atm-3-clan", "atm-6-clan", "atm-9-clan",
  "atm-12-clan", "lrm-5-clan", "lrm-10-clan", "lrm-15-clan",
  "lrm-20-clan", "lrm-5-clan+artemis", "lrm-10-clan+artemis", "lrm-15-clan+artemis",
  "lrm-20-clan+artemis", "narc-missile-beacon-clan", "srm-2-clan", "srm-4-clan",
  "srm-6-clan", "srm-2-clan+artemis", "srm-4-clan+artemis", "srm-6-clan+artemis",
  "streak-srm-2-clan", "streak-srm-4-clan", "streak-srm-6-clan", "nl-35-is",
  "nl-35-clan", "nl-45-is", "nl-45-clan", "nl-55-is",
  "nl-55-clan", "light-n-ppc-is", "light-n-ppc-clan", "medium-n-ppc-is",
  "medium-n-ppc-clan", "heavy-n-ppc-is", "heavy-n-ppc-clan", "nac-10-is",
  "nac-10-clan", "nac-20-is", "nac-20-clan", "nac-25-is",
  "nac-25-clan", "nac-30-is", "nac-30-clan", "nac-35-is",
  "nac-35-clan", "nac-40-is", "nac-40-clan", "light-n-gauss-is",
  "light-n-gauss-clan", "medium-n-gauss-is", "medium-n-gauss-clan", "heavy-n-gauss-is",
  "heavy-n-gauss-clan", "killer-whale-is", "killer-whale-clan", "white-shark-is",
  "white-shark-clan", "barracuda-is", "barracuda-clan", "ar-10-launcher-is",
  "ar-10-launcher-clan", "kraken-t-is", "killer-whale-t-is", "white-shark-t-is",
  "barracuda-t-is", "screen-launcher-is",
  // The weapons made since AeroTech 2 that its errata (v1.2, FAQ) lists, Inner Sphere then Clan; AeroTech 2: Revised lists the same.
  "heavy-gauss-rifle-is", "rotary-ac-2-is", "rotary-ac-5-is", "rocket-launcher-10-is",
  "rocket-launcher-15-is", "rocket-launcher-20-is", "arrow-iv-is", "thumper-artillery-is",
  "sniper-artillery-is", "long-tom-artillery-is", "tag-is", "beagle-active-probe-is",
  "guardian-ecm-suite-is", "light-machine-gun-clan", "heavy-machine-gun-clan", "er-micro-laser-clan",
  "micro-pulse-laser-clan", "arrow-iv-clan", "thumper-artillery-clan", "sniper-artillery-clan",
  "long-tom-artillery-clan", "tag-clan", "light-tag-clan", "active-probe-clan",
  "light-active-probe-clan", "ecm-suite-clan",
];

const ARTILLERY_NOTE = "DropShips only, fired only while grounded against ground targets (footnote).";

/** AeroTech 2, printed pp. 99-101: the rows where it prints something the catalog does not. */
export const AT2_WEAPONS: Record<string, AeroWeaponRow> = {
  "ams-is": { page: 99, bayClass: "AMS", attack: 3, note: "Only against missiles (footnote, p. 99)." },
  "ultra-ac-10-is": { page: "errata v1.2", heat: 6 },
  "lrm-5-is+artemis": { page: 99, attack: 4, tons: 3 },
  "lrm-10-is+artemis": { page: 99, attack: 8, tons: 6 },
  "lrm-15-is+artemis": { page: 99, attack: 12, tons: 8 },
  "lrm-20-is+artemis": { page: 99, attack: 16, tons: 11 },
  "narc-missile-beacon-is": { page: 99, maxRange: "Short", note: "Works only against ground units (footnote)." },
  "improved-narc-launcher-is": { page: 99, maxRange: "Medium", ammoPerTon: 3 },
  "srm-4-is": { page: 99, attack: 6 },
  // The errata reprints the Artemis pairs (SRM 2, 4 and 6, Inner Sphere and Clan) where the print has misprints. Its Inner Sphere rows equal its Clan rows, and the page image shows them so.
  "srm-2-is+artemis": { page: "errata v1.2", tons: 1.5 },
  "srm-4-is+artemis": { page: "errata v1.2", attack: 6 },
  "srm-6-is+artemis": { page: "errata v1.2", tons: 4 },
  "heavy-large-laser-clan": { page: 100, maxRange: "Long" },
  "heavy-medium-laser-clan": { page: 100, maxRange: "Medium" },
  "flamer-clan": { page: 100, heat: 2 },
  "ams-clan": { page: 100, bayClass: "AMS", attack: 5, note: "Only against missiles (footnote, p. 100)." },
  "lb-2-x-ac-clan": { page: 100, attack: 1 },
  "atm-6-clan": { page: 100, attack: 8 },
  "lrm-5-clan+artemis": { page: 100, attack: 4, tons: 2 },
  "lrm-10-clan+artemis": { page: 100, attack: 8, tons: 3.5 },
  "lrm-15-clan+artemis": { page: 100, attack: 12, tons: 4.5 },
  "lrm-20-clan+artemis": { page: 100, attack: 16, tons: 6 },
  "srm-4-clan": { page: 101, attack: 6 },
  "srm-2-clan+artemis": { page: "errata v1.2", tons: 1.5 },
  "srm-4-clan+artemis": { page: "errata v1.2", attack: 6, tons: 2 },
  "srm-6-clan+artemis": { page: "errata v1.2", tons: 4 },
  "ar-10-launcher-is": { page: 101, bayClass: "AR10" },
  "ar-10-launcher-clan": { page: 101, bayClass: "AR10" },
  "screen-launcher-is": { page: 101, bayClass: "Screen" },
  // The errata FAQ list of weapons made since AeroTech 2 (AeroTech 2: Revised prints the same figures, pp. 72-75, except where its own row below says otherwise).
  "arrow-iv-is": { page: "errata v1.2", bayClass: "Artillery", attack: 20, maxRange: "Extreme", note: ARTILLERY_NOTE },
  "thumper-artillery-is": { page: "errata v1.2", bayClass: "Artillery", attack: 5, maxRange: "Extreme", note: ARTILLERY_NOTE },
  "sniper-artillery-is": { page: "errata v1.2", bayClass: "Artillery", attack: 10, maxRange: "Extreme", note: ARTILLERY_NOTE },
  "long-tom-artillery-is": { page: "errata v1.2", bayClass: "Artillery", attack: 20, maxRange: "Extreme", note: ARTILLERY_NOTE },
  "arrow-iv-clan": { page: "errata v1.2", bayClass: "Artillery", attack: 20, maxRange: "Extreme", tons: 15, note: ARTILLERY_NOTE },
  "thumper-artillery-clan": { page: "errata v1.2", bayClass: "Artillery", attack: 5, maxRange: "Extreme", note: ARTILLERY_NOTE },
  "sniper-artillery-clan": { page: "errata v1.2", bayClass: "Artillery", attack: 10, maxRange: "Extreme", note: ARTILLERY_NOTE },
  "long-tom-artillery-clan": { page: "errata v1.2", bayClass: "Artillery", attack: 20, maxRange: "Extreme", note: ARTILLERY_NOTE },
  "rocket-launcher-10-is": { page: "errata v1.2", heat: 0 },
  "rocket-launcher-15-is": { page: "errata v1.2", heat: 0 },
  "rocket-launcher-20-is": { page: "errata v1.2", heat: 0 },
  "tag-is": { page: "errata v1.2", bayClass: "Point Defense", attack: 0, maxRange: "Medium" },
  "beagle-active-probe-is": { page: "errata v1.2", bayClass: "Point Defense", attack: 0 },
  "guardian-ecm-suite-is": { page: "errata v1.2", bayClass: "Point Defense", attack: 0 },
  "tag-clan": { page: "errata v1.2", bayClass: "Point Defense", attack: 0, maxRange: "Medium" },
  "light-tag-clan": { page: "errata v1.2", bayClass: "Point Defense", attack: 0, maxRange: "Short" },
  "active-probe-clan": { page: "errata v1.2", bayClass: "Point Defense", attack: 0 },
  "light-active-probe-clan": { page: "errata v1.2", bayClass: "Point Defense", attack: 0 },
  "ecm-suite-clan": { page: "errata v1.2", bayClass: "Point Defense", attack: 0 },
  "heavy-machine-gun-clan": { page: "errata v1.2", bayClass: "Autocannon" },
};

/** AeroTech 2: Revised Edition, printed pp. 72-75: the rows where it prints something other than the catalog with AeroTech 2 beneath it. */
export const AT2R_WEAPONS: Record<string, AeroWeaponRow> = {
  // Revised folds the errata in, so with the errata laid beneath it these rows restate only what Revised prints otherwise.
  "ultra-ac-10-is": { page: 72, heat: 8 },
  "srm-2-is+artemis": { page: 73, tons: 2 },
  "srm-4-is+artemis": { page: 73, tons: 3 },
  "arrow-iv-clan": { page: 74, tons: 12 },
  "heavy-machine-gun-clan": { page: 74, bayClass: "Point Defense" },
};

/** Fields the overlays may hold (everything but the page and the note). */
export const OVERLAY_FIELDS = ["bayClass", "heat", "attack", "maxRange", "tons", "ammoPerTon"] as const;

const AERO_UNITS = ["aero", "smallcraft", "dropship", "ship"] as const;
const normal = (damage: string | undefined): number | string | undefined => {
  if (damage === undefined) return undefined;
  const text = /^[0-9.]+-C$/.test(damage) ? damage.slice(0, -2) : damage;
  return /^[0-9.]+$/.test(text) ? Number(text) : text;
};

/** The ammunition row of a weapon, by the catalog's naming ("ammo-" and the weapon's id, the LB-X family without its "-ac"). */
export function ammoRowOf(catalog: Catalog, id: string): EquipmentRow | undefined {
  const base = id.replace(/\+artemis$/, "");
  return catalog.byId(`ammo-${base}`) ?? catalog.byId(`ammo-${base.replace(/-ac-(is|clan)$/, "-$1")}`);
}

/** The catalog's own figures for an item, as the current edition uses them: `by.aero`, then `by.dropship` and `by.ship` (the capital rows), then the ground figures. */
export function aeroCatalogFigures(catalog: Catalog, id: string): AeroWeaponFigures | undefined {
  const row = catalog.byId(id);
  if (!row) return undefined;
  const by = row.by?.aero ?? row.by?.dropship ?? row.by?.ship;
  const ammo = ammoRowOf(catalog, id);
  const figures: AeroWeaponFigures = { id };
  if (row.bayClass !== undefined) figures.bayClass = row.bayClass;
  const heat = by?.heat ?? row.heat;
  if (heat !== undefined) figures.heat = heat;
  const attack = normal(by?.damage ?? row.damage);
  if (attack !== undefined) figures.attack = attack;
  if (by?.rangeClass !== undefined) figures.maxRange = by.rangeClass;
  const tons = by?.tons ?? row.tons;
  if (typeof tons === "number") figures.tons = tons;
  const shots = ammo?.shotsPerTon ?? ammo?.shots;
  if (shots !== undefined) figures.ammoPerTon = shots;
  if (row.tonsPerShot !== undefined) figures.tonsPerShot = row.tonsPerShot;
  return figures;
}

const layer = (figures: AeroWeaponFigures, row: AeroWeaponRow | undefined): AeroWeaponFigures => {
  if (!row) return figures;
  const fields: Partial<AeroWeaponRow> = { ...row };
  delete fields.page;
  return { ...figures, ...fields };
};

/** The equipment that is no weapon that the two AeroTech 2 books list for a fighter: CASE (Aerospace Equipment Table, AeroTech 2 p. 47 and Revised p. 65: .5 ton a class of ammunition for the Inner Sphere, built in
 * for the Clans and so no catalog row to offer) and the Targeting Computer ("See p. 148, BMR", the errata adds it to AeroTech 2). */
export const AT2_OTHER_OFFERED: string[] = ["case-is", "targeting-computer-is", "targeting-computer-clan"];

/** Whether an edition's books list the item, which is no weapon, for a unit (the current edition offers the catalog's own; this is for the older AeroTech books): the AeroTech 2 books' own list, and
 * what BattleTechnology prints, which the AeroTech editions of the FASA years printed in or after the issue's year take as canon (owner ruling 2026-12-11). Later books hide it, and keep it on a unit that holds it. */
/** A fan work's row (only fan works carry a credit): owner ruling 13 (2026-12-03) sends Fan-made work to every edition at its own figures. The AeroTech books keep no rules levels,
 * so every edition with a weapon list offers it (the picker marks it Fan-made); BattleSpace, which lists no weapons yet, does not. */
const fanOffered = (editionId: string, row: { credit?: string } | undefined): boolean =>
  row?.credit !== undefined && (Object.values(AERO_WEAPON_EDITIONS) as string[]).includes(editionId);

/** Whether a magazine of the FASA years prints the item for a fighter, and the edition is of the issue's year or later. */
const magazineOffered = (editionId: string, id: string): boolean =>
  BATTLETECHNOLOGY_AERO_ITEMS.some(([item, , issue]) => item === id && magazineEditionsOf(issueYear(issue), AERO_EDITIONS).canon.includes(editionId));

export function aeroOtherOffered(editionId: string, id: string, row?: { credit?: string }): boolean {
  if (fanOffered(editionId, row)) return true;
  if ((editionId === AERO_WEAPON_EDITIONS.at2 || editionId === AERO_WEAPON_EDITIONS.at2r) && AT2_OTHER_OFFERED.includes(id)) return true;
  return magazineOffered(editionId, id);
}

/** Whether an edition lists the item. AeroTech (1986) lists 17 weapons and BattleSpace (Fire Factors, a later piece) none yet. */
export function aeroWeaponOffered(editionId: string, id: string, row?: { credit?: string }): boolean {
  if (fanOffered(editionId, row) || magazineOffered(editionId, id)) return true;
  switch (editionId) {
    case AERO_WEAPON_EDITIONS.at1:
    case AERO_WEAPON_EDITIONS.m87:
      return AT1_WEAPONS.ids.includes(id);
    case AERO_WEAPON_EDITIONS.c90:
      // The Compendium has no Artemis pairs here: its own list names the launcher and the Artemis system apart.
      return !id.includes("+") && rowListed(id, rulesetOf(editionId));
    case AERO_WEAPON_EDITIONS.at2:
    case AERO_WEAPON_EDITIONS.at2r:
      return AT2_OFFERED.includes(id);
    case AERO_WEAPON_EDITIONS.current:
      return !id.includes("+");
    default:
      return false;
  }
}

/** The figures an edition uses for an item: AeroTech 2 Revised is the catalog with the AeroTech 2 rows and then its own laid over; AeroTech 2 the catalog with
 * its rows; the current edition the catalog (`by.aero`, else the capital columns, else the ground figures); AeroTech (1986) the ground figures of its 17
 * weapons (hex ranges, damage, shots a ton). Undefined for an item the edition does not list, an id the catalog lacks, or an edition without a table yet. */
export function aeroWeaponFigures(catalog: Catalog, id: string, editionId: string): AeroWeaponFigures | undefined {
  if (!aeroWeaponOffered(editionId, id)) return undefined;
  const base = aeroCatalogFigures(catalog, id.replace(/\+artemis$/, ""));
  const row = catalog.byId(id.replace(/\+artemis$/, ""));
  if (!base || !row) return undefined;
  const own = { ...base, id };
  if (GROUND_FIGURE_EDITIONS.includes(editionId)) {
    // AeroTech (1986) reads the catalog row as it is; the Manual and the Compendium read the row as their own lists carry it.
    const shown = editionId === AERO_WEAPON_EDITIONS.at1 ? row : (catalog.rowFor(id, editionId) ?? row);
    if (!shown) return undefined;
    const figures: AeroWeaponFigures = { id };
    if (shown.heat !== undefined) figures.heat = shown.heat;
    if (shown.damage !== undefined) figures.attack = shown.damage;
    if (shown.range) figures.hexRange = shown.range;
    if (typeof shown.tons === "number") figures.tons = shown.tons;
    if (own.ammoPerTon !== undefined) figures.ammoPerTon = own.ammoPerTon;
    return figures;
  }
  if (editionId === AERO_WEAPON_EDITIONS.current) return (row.units ?? []).some((u) => (AERO_UNITS as readonly string[]).includes(u)) ? own : undefined;
  const at2 = layer(own, AT2_WEAPONS[id]);
  return editionId === AERO_WEAPON_EDITIONS.at2 ? at2 : layer(at2, AT2R_WEAPONS[id]);
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Total Warfare, Inner Sphere and Clan Weapons and Equipment Tables (printed pp. 303-304, read against the page images; 11th printing): the parts of the aerospace columns
// the catalog has no field for. The Aero Attack Value column prints a missile weapon as two numbers, the second for a launcher linked to an Artemis IV FCS; a multi-mode
// launcher has a line for each mode (the catalog row holds the LRM mode, the SRM mode is here, range Short); the To-Hit Modifier column is a number for every weapon.
// Keys are catalog ids without the tech base, the figures the same for the Inner Sphere and the Clan table.
// ---------------------------------------------------------------------------------------------------------------------------------

/** The Aero Attack Value of a launcher linked to Artemis IV (the number after the slash), by catalog stem. */
export const AERO_ARTEMIS_AV: Record<string, number> = {
  "lrm-5": 4, "lrm-10": 8, "lrm-15": 12, "lrm-20": 16,
  "srm-2": 4, "srm-4": 6, "srm-6": 10,
  // A multi-mode launcher in its LRM mode (the row it is catalogued by).
  "mml-3": 2, "mml-5": 4, "mml-7": 6, "mml-9": 7,
};

/** A multi-mode launcher in SRM mode: its Aero Attack Value alone and linked to Artemis IV, by catalog stem; its aerospace range is Short. */
export const AERO_MML_SRM: Record<string, { attack: number; linked: number }> = {
  "mml-3": { attack: 4, linked: 4 }, "mml-5": { attack: 6, linked: 8 }, "mml-7": { attack: 8, linked: 12 }, "mml-9": { attack: 10, linked: 14 },
};

/** The To-Hit Modifier column, for the weapons whose figure is not 0: pulse lasers -2, LB-X autocannon -1 (aerospace units always take it, as for cluster ammunition), heavy lasers, MRMs and rocket launchers +1, Barracuda -2. */
export const AERO_TO_HIT: Record<string, number> = {
  "small-pulse-laser": -2, "medium-pulse-laser": -2, "large-pulse-laser": -2, "micro-pulse-laser": -2,
  "lb-2-x-ac": -1, "lb-5-x-ac": -1, "lb-10-x-ac": -1, "lb-20-x-ac": -1,
  "heavy-small-laser": 1, "heavy-medium-laser": 1, "heavy-large-laser": 1,
  "mrm-10": 1, "mrm-20": 1, "mrm-30": 1, "mrm-40": 1,
  "rocket-launcher-10": 1, "rocket-launcher-15": 1, "rocket-launcher-20": 1,
  barracuda: -2,
};

/** The to-hit modifier the table prints for the item (0 where it prints none). */
export const aeroToHit = (id: string): number => AERO_TO_HIT[id.replace(/-(is|clan)$/, "")] ?? 0;

/** The Aero Attack Value of a launcher linked to Artemis IV, or undefined where the table prints none for it. */
export const aeroArtemisAttack = (id: string): number | undefined => AERO_ARTEMIS_AV[id.replace(/-(is|clan)$/, "")];

/** The SRM-mode figures of a multi-mode launcher, or undefined for any other item. */
export const aeroMmlSrm = (id: string): { attack: number; linked: number } | undefined => AERO_MML_SRM[id.replace(/-(is|clan)$/, "")];
