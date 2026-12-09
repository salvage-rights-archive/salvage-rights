// What the current editions print of the material older editions list (plan 1998, task 3). The Master Rules, Revised lists hold keys the catalog has no current row or part for, or holds only as a row
// that names that edition alone (`onlyEditions`); the current books may still print the thing, in another form. Each key below is one a current book prints (our reading 3), read on the page image,
// with the book and the printed page; what no current book prints is left out, and so is what the walk of the older lists (task 4) returns as Licensed non-canon. Plain data.
import type { ListedBy } from "./rulesets";

const TM = "TechManual";
const TW = "Total Warfare";
const TO_AUE = "Tactical Operations: Advanced Units and Equipment";
const TO_AR = "Tactical Operations: Advanced Rules";
const TRO_3058U = "Technical Readout: 3058 Upgrade";

/** Both tech bases of a row the catalog keeps as a pair. */
const both = (stem: string, book: string, page: number): [string, string, number][] => [[`${stem}-is`, book, page], [`${stem}-clan`, book, page]];

const ROWS: readonly (readonly [key: string, book: string, page: number])[] = [
  // Equipment of the Master Rules, Revised, whose catalog rows name that edition alone (data/equipment/master-rules.ts).
  ...both("enhanced-satellite-uplink", TM, 212), // communications equipment; the uplink rules are TO:AR p. 162
  ...both("hand-held-weapon", TO_AUE, 126),
  ["amphibious-equipment-is", TM, 122], ["amphibious-equipment-clan", TM, 122],
  ["dune-buggy-equipment-is", TM, 122], ["dune-buggy-equipment-clan", TM, 122],
  ["snowmobile-equipment-is", TM, 122], ["snowmobile-equipment-clan", TM, 122],
  ...both("coolant-system", TO_AR, 103), // liquid storage, pp. 103-104
  ...both("mobile-hq", TM, 212), // communications equipment; TO:AR p. 162
  ...both("drone-carrier-package", TO_AUE, 117), ...both("drone-remote-equipment", TO_AUE, 117), ...both("drone-sensor-equipment", TO_AUE, 117),
  ...both("cargo-bay", TM, 64), // IndustrialMech cargo, pp. 64-76
  ...both("vehicle-jump-jets", TO_AUE, 160),
  ...both("ammo-inferno-fuel-vehicle-flamer", TO_AUE, 174), ...both("ammo-inferno-fuel-heavy-flamer", TO_AUE, 174),
  ["ammo-artemis-v-capable-clan", TO_AUE, 95], // the price is on p. 227
  // Chassis parts and construction options.
  ["engine:large", TO_AUE, 119], ["engine:large-xl", TO_AUE, 119], ["engine:large-xl-clan", TO_AUE, 119], ["engine:large-xxl", TO_AUE, 119], ["engine:large-xxl-clan", TO_AUE, 119], // pp. 119-120
  ["option:utility", TM, 64],
  ["option:armored", TO_AUE, 94],
  ["option:patchwork", TO_AUE, 189],
  ["option:fractional", TO_AUE, 188],
  ["option:second-turret", TO_AUE, 159], // the Vehicular Dual Turret
  ["option:sponsons", TO_AUE, 160],
  ["option:chin-turret", TO_AUE, 160],
  // Infantry: the special equipment of the Revised infantry chapter, each as the Specialized Infantry rules and tables of TO:AUE print it.
  ["unit-option:ecm", TO_AUE, 130], ["unit-option:camo", TO_AUE, 130], // Sneak Suits and the Infantry Stealth Modifiers Table
  ["unit-option:field-gun", TO_AUE, 122],
  ["unit-option:heavy-armor", TO_AUE, 129], // armor kits, the Conventional Infantry Armor Table
  ["unit-option:tag", TO_AUE, 153], ["unit-option:paratroops", TO_AUE, 153], ["unit-option:submersible", TO_AUE, 153], // the Specialized Infantry Types Table (TAG, paratroops, SCUBA)
  // Platoons: the current books design a platoon from a motive type and weapons (our reading 4), the combat engineers are a specialty.
  ...["foot", "motorized", "jump"].flatMap((motive) => ["rifle", "machine-gun", "flamer", "laser", "srm"].map((weapon): [string, string, number] => [`platoon:${motive}-${weapon}`, TM, 145])),
  ["platoon:foot-lrm", TM, 145], ["platoon:motorized-lrm", TM, 145], ["platoon:jump-lrm", TM, 145],
  ["platoon:motorized-engineers", TO_AUE, 153],
  // Battle armor suits: the sixteen Total Warfare p. 270 names, and the four Technical Readout: 3058 Upgrade prints with Battle Values of the current rules.
  ...["elemental", "gnome", "salamander", "sylph", "undine", "standard-is", "achileus", "fa-shih", "fenrir", "gray-death-standard", "infiltrator-mk-ii", "kage", "kanazuchi", "longinus", "raiden", "purifier"].map((id): [string, string, number] => [`suit:${id}`, TW, 270]),
  ["suit:cavalier", TRO_3058U, 19], ["suit:gray-death-light-scout", TRO_3058U, 13], ["suit:infiltrator-stealth", TRO_3058U, 15], ["suit:sloth", TRO_3058U, 35],
];

/** What the current editions print of keys older editions list where the catalog holds no current row or part for them (our reading 3), each with the current book and page; and the suits Total Warfare p. 270 names. */
export const CURRENT_EDITION_PRINTS: ReadonlyMap<string, ListedBy> = new Map(ROWS.map(([key, book, page]) => [key, { level: "standard", book, page }]));

export type ApocryphalKind = "equipment" | "part" | "option" | "unit" | "unitType" | "weight";
/** A thing an older edition lists and a newer one lacks: the key, what it is, the edition whose list gives it, and the book and page of that list at Licensed non-canon. */
export interface Apocryphal {
  key: string;
  kind: ApocryphalKind;
  from: string;
  listed: ListedBy;
}
export interface WalkStep {
  edition: string;
  /** `BOOKS[play book].printed`: the order of the walk and the date test. */
  printed: string;
  /** Every key it lists: equipment ids, "kind:key" parts, "suit:" and "platoon:" entries, "weight:N", "unitType:id". */
  listed: ReadonlyMap<string, ListedBy>;
  /** For an edition without lists (the current ones): whether it prints a key an older edition lists. */
  prints?: (key: string) => boolean;
  /** A key the edition's book lists in an older edition but has no rules to build (the Land-Air 'Mech where its `lam` check is off): the walk leaves it
   * to the configuration check, which names the book it is missing from. */
  lacks?: (key: string) => boolean;
}

/** What a key stands for: a bare id is equipment; `option:` and `unit-option:` an option; `suit:` and `platoon:` a fixed unit entry; `weight:` a BattleMech weight; `unitType:` a unit type; any other `kind:key` a part. */
export const kindOf = (key: string): ApocryphalKind => {
  if (!key.includes(":")) return "equipment";
  const kind = key.split(":")[0];
  if (kind === "option" || kind === "unit-option") return "option";
  if (kind === "suit" || kind === "platoon") return "unit";
  if (kind === "weight") return "weight";
  if (kind === "unitType") return "unitType";
  return "part";
};

/** Keys older steps list and this one neither lists nor prints, each from the newest older step that lists it in a book printed before this edition's book, at Licensed non-canon. Throws on an edition the walk
 * does not name, and on a book with no printed date (the date decides, so a guess would hide a wrong answer). The steps are read newest first, by `printed`. */
export function apocryphalWalk(walk: readonly WalkStep[], editionId: string, printed: (book: string) => string | undefined): ReadonlyMap<string, Apocryphal> {
  const steps = [...walk].sort((a, b) => (a.printed < b.printed ? 1 : a.printed > b.printed ? -1 : 0));
  const at = steps.findIndex((step) => step.edition === editionId);
  const mine = steps[at];
  if (mine === undefined) throw new Error(`${editionId}: not a step of the walk`);
  const out = new Map<string, Apocryphal>();
  for (const older of steps.slice(at + 1)) {
    for (const [key, by] of older.listed) {
      if (out.has(key) || mine.listed.has(key) || mine.prints?.(key) === true || mine.lacks?.(key) === true) continue;
      const date = printed(by.book);
      if (date === undefined) throw new Error(`${key}: ${by.book} has no printed date, so the walk cannot place it against ${mine.edition}`);
      if (date >= mine.printed) continue;
      out.set(key, { key, kind: kindOf(key), from: older.edition, listed: { level: "licensed-noncanon", book: by.book, page: by.page } });
    }
  }
  return out;
}
