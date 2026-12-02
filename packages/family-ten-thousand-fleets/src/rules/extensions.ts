// Optional modules. The ruling for this package is inclusion first: anything canon names gets a rule, and the rule is
// built as a module with a switch, so a table that does not want it can pull it without deleting work that took a
// chapter sweep to find. Everything here is on by default; a `Ruleset` is the set of explicit choices a table made,
// and anything it does not mention falls back to `defaultEnabled`.
//
// The registry is data, not behaviour. A module's code stays where it belongs (`support.ts`, `mines.ts`, `data.ts`,
// `data/kit.ts`); this file only says what may be switched off and what depends on what.

export type ExtensionId =
  /** Fixed mounts and pod tonnage: a pilot swaps the pod load between games. Chs. 9, 16. */
  | "modular-loadout"
  /** Systems bolted to the frame that cost tonnage without being guns: shields, designators, sensors, packs. */
  | "fitted-equipment"
  /** Personnel weapons and kit beyond the service rifle: knives, exosuits, formalwear, medkits, guard drones. */
  | "field-kit"
  /** Gene therapy as a character option, from the standard pilot package to the empress's telomeres. */
  | "genemods"
  /** Recreational and ritual intoxicants, with a cost instead of a prohibition. */
  | "intoxicants"
  /** Last-generation chassis still in service: the R-2 Skiritai scout and F-2 Tagma assault 'Mech. */
  | "legacy-chassis"
  /** Civilian and dispatch hulls that carry mechs and people rather than fight: the courier. */
  | "civilian-hulls"
  /** Off-table artillery, spotting, barrages and the battery budget that limits them. */
  | "support-fire"
  /** Minefields as hex markers, laid instead of fired. */
  | "mines"
  /** Psychic powers and the LeShaii psionic interface. */
  | "psionics"
  /** Unspent tonnage is lighter machine: longer battery life, more speed, finer handling. */
  | "spare-tonnage"
  /** Left/right mass balance; a lopsided machine loses the spare-tonnage handling bonus. */
  | "load-balance";

export interface Extension {
  readonly id: ExtensionId;
  readonly name: string;
  /** What the module adds, in one line. */
  readonly summary: string;
  /** What a table loses by switching it off, in one line. */
  readonly without: string;
  /** On unless a table says otherwise: canon first, mechanics can be pulled later. */
  readonly defaultEnabled: boolean;
  /** Modules this one needs; enabling it enables them, disabling one disables its dependants. */
  readonly requires?: readonly ExtensionId[];
}

export const EXTENSIONS: readonly Extension[] = [
  {
    id: "modular-loadout",
    name: "Modular loadout",
    summary: "Fixed chassis guns stay put; pod tonnage is swapped for the mission.",
    without: "Every mount is treated as fixed and a machine keeps the load it was built with.",
    defaultEnabled: true,
  },
  {
    id: "fitted-equipment",
    name: "Fitted equipment",
    summary: "Shields, designators, sensor suites, drop packs and thrusters cost tonnage like weapons.",
    without: "Only guns and armour count against the mass budget; the refit sheets stop fitting.",
    defaultEnabled: true,
  },
  {
    id: "field-kit",
    name: "Field kit",
    summary: "Personnel weapons and gear: combat knives, Guard exosuits, formalwear, medkits, guard drones.",
    without: "Characters carry a rifle and nothing else with a rule attached.",
    defaultEnabled: true,
  },
  {
    id: "genemods",
    name: "Genemods",
    summary: "Gene therapy from the standard pilot package to enhanced reflexes and telomere lengthening.",
    without: "Implants remain the only way to change a character's body.",
    defaultEnabled: true,
  },
  {
    id: "intoxicants",
    name: "Intoxicants",
    summary: "Spike, unprocessed flowers, Tuk'veer and death root, each with a cost after the scene.",
    without: "Drugs and drink stay background colour with no roll.",
    defaultEnabled: true,
  },
  {
    id: "legacy-chassis",
    name: "Legacy chassis",
    summary: "The R-2 Skiritai and F-2 Tagma, last-generation machines still on ducal guard duty.",
    without: "Only current-generation records can be fielded.",
    defaultEnabled: true,
  },
  {
    id: "civilian-hulls",
    name: "Civilian hulls",
    summary: "Dispatch and courier hulls that move mechs and people between systems.",
    without: "The fleet list is warships only.",
    defaultEnabled: true,
  },
  {
    id: "support-fire",
    name: "Support fire",
    summary: "Off-table artillery, spotters, ranging shots, barrages and the per-scenario battery budget.",
    without: "No indirect fire; a squad fights with what it can carry.",
    defaultEnabled: true,
  },
  {
    id: "mines",
    name: "Mines",
    summary: "Minefields laid as hex markers, triggered by entry, and the Crow's Foot rocket delivery.",
    without: "Mine weapons are catalogue entries with no laying or triggering rule.",
    defaultEnabled: true,
  },
  {
    id: "psionics",
    name: "Psionics",
    summary: "LeShaii powers, the psionic rifle's stun, and the Pulsar's psionic interface.",
    without: "Psychic abilities are narrative only and every machine needs a neural lace.",
    defaultEnabled: true,
  },
  {
    id: "spare-tonnage",
    name: "Spare tonnage",
    summary:
      "Unspent budget makes a lighter machine: extra battery charges, a top-speed bonus and finer handling.",
    without: "Unused mass is dead weight and buys nothing.",
    defaultEnabled: true,
  },
  {
    id: "load-balance",
    name: "Load balance",
    summary:
      "Mounts declare a side; a machine carrying much more on one side is flagged and loses the handling bonus.",
    without: "Mounts have no side and every load counts as central.",
    defaultEnabled: true,
  },
];

const EXTENSIONS_BY_ID: ReadonlyMap<ExtensionId, Extension> = new Map(
  EXTENSIONS.map((extension) => [extension.id, extension]),
);

export const extensionById = (id: ExtensionId): Extension | undefined =>
  EXTENSIONS_BY_ID.get(id);

/** A table's explicit choices. Anything absent falls back to the module's `defaultEnabled`. */
export type Ruleset = Readonly<Partial<Record<ExtensionId, boolean>>>;

/** The registry's own defaults: every module on. */
export const DEFAULT_RULESET: Ruleset = Object.freeze(
  Object.fromEntries(
    EXTENSIONS.map((extension) => [extension.id, extension.defaultEnabled]),
  ) as Record<ExtensionId, boolean>,
) as Ruleset;

const rawEnabled = (ruleset: Ruleset | undefined, id: ExtensionId): boolean => {
  const choice = ruleset?.[id];
  if (choice !== undefined) return choice;
  return extensionById(id)?.defaultEnabled ?? false;
};

/**
 * Whether a module is on. A module whose requirement is off is off too, whatever its own switch says: a pod load
 * without the construction rule behind it is not a rule a table can play.
 */
export const isEnabled = (
  ruleset: Ruleset | undefined,
  id: ExtensionId,
  seen: ReadonlySet<ExtensionId> = new Set<ExtensionId>(),
): boolean => {
  if (!rawEnabled(ruleset, id)) return false;
  if (seen.has(id)) return true;
  const next = new Set(seen).add(id);
  const requirements = extensionById(id)?.requires ?? [];
  return requirements.every((requirement) => isEnabled(ruleset, requirement, next));
};

/** Turns a module on or off. Turning one on also turns on what it needs; turning one off leaves dependants to fall. */
export const withExtension = (
  ruleset: Ruleset | undefined,
  id: ExtensionId,
  enabled: boolean,
): Ruleset => {
  const next: Partial<Record<ExtensionId, boolean>> = { ...DEFAULT_RULESET, ...ruleset };
  const apply = (target: ExtensionId, on: boolean): void => {
    next[target] = on;
    if (!on) return;
    for (const requirement of extensionById(target)?.requires ?? []) apply(requirement, true);
  };
  apply(id, enabled);
  return next;
};

/** The modules a table is actually playing with, in registry order. */
export const activeExtensions = (
  ruleset: Ruleset | undefined,
): readonly Extension[] =>
  EXTENSIONS.filter((extension) => isEnabled(ruleset, extension.id));

/**
 * Filters anything that names its module — a weapon, a piece of equipment, an armour type, a unit — down to what the
 * table has switched on. An item with no `extension` is core and always offered.
 */
export const availableUnder = <T extends { readonly extension?: ExtensionId }>(
  items: readonly T[],
  ruleset: Ruleset | undefined,
): readonly T[] =>
  items.filter(
    (item) => item.extension === undefined || isEnabled(ruleset, item.extension),
  );
