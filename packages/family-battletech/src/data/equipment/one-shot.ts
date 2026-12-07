// One-shot (OS) and improved one-shot (I-OS) missile launchers. Neither has rows of its own in the books: each is an option on a launcher
// the tables already list, so the rows here are made from those launchers' rows and carry `oneShot`.
//
// One-shot (TechManual): the option adds half a ton to the launcher and is part of the weapon, which carries its one volley and no further
// ammunition (the weapons table, printed p. 342, and its dagger note: LRM, MRM, SRM, Streak SRM, Narc and iNarc only). The price is the
// launcher's times 0.5, with the launcher's availability; introduced 2676 (Terran Hegemony), extinct 2800, reintroduced 3030 (Free Worlds
// League), with a dash for the Clans (the cost table, printed p. 291). A ProtoMech may not mount one (printed p. 231).
//
// Improved one-shot (Tactical Operations: Advanced Units and Equipment): half a ton lighter than the launcher, to no less than half a ton, or a
// quarter of a ton for a Clan-made one (printed p. 138); the same slots; the launcher's price times 0.8; 3056 (Inner Sphere) and 3058 (Clan);
// Advanced rules (the tables, printed pp. 220-221, and the entry, p. 139). The entry's unit list has no ProtoMech.
//
// Torpedo launchers (SRT, LRT) are not on the one-shot list (p. 342), but MegaMek's unit files carry one (a one-shot SRT-2). Owner ruling, 2026-12-07:
// allow it, as the standard one-shot only, at the Unlimited rules level (anything goes; the check still says what breaks the rules). No table prints its
// Battle Value, so it has none.
//
// A Thunderbolt launcher may be either kind as well (TO:AUE printed p. 158), but no table prints a one-shot Battle Value for it, so it has no
// rows here yet. The Battle Values are in data/bv.ts (`ONE_SHOT_BV`).

import type { EquipmentGroup, EquipmentRow } from "../../rules/catalog";

const TM = "TechManual";
const TO = "Tactical Operations: Advanced Units and Equipment";

type Span = EquipmentRow["availability"][number];

export const ONE_SHOT = {
  /** The launchers the option may be applied to (TechManual printed p. 342). */
  launchers: /^((lrm|mrm|srm|streak-srm)-\d+|narc-missile-beacon|improved-narc-launcher)-(is|clan)$/,
  /** Launchers the book does not list that get the standard one-shot row anyway, at the Unlimited level (owner ruling, 2026-12-07). */
  unlisted: /^(srt|lrt)-\d+-(is|clan)$/,
  /** The unit types that may not mount either kind. */
  barredUnits: ["protomech", "abomination"],
  standard: {
    cite: { book: TM, page: 342 },
    costCite: { book: TM, page: 291 },
    tag: "os",
    label: "OS",
    words: "One-Shot",
    addTons: 0.5,
    costFactor: 0.5,
    /** The Inner Sphere's years; the Clan column prints a dash, so a Clan row keeps its launcher's years and is marked as inferred. */
    innerSphere: [{ from: 2676, to: 2800 }, { from: 3030 }] as Span[],
  },
  improved: {
    cite: { book: TO, page: 221 },
    costCite: { book: TO, page: 221 },
    tag: "ios",
    label: "I-OS",
    words: "Improved One-Shot",
    addTons: -0.5,
    minTons: { "inner-sphere": 0.5, clan: 0.25 },
    costFactor: 0.8,
    from: { "inner-sphere": 3056, clan: 3058 },
  },
} as const;

/** The id of a launcher's one-shot row: the tag goes before the tech base ending ("srm-6-clan" to "srm-6-ios-clan"). */
export const oneShotId = (launcherId: string, tag: string) => launcherId.replace(/-(is|clan)$/, `-${tag}-$1`);

/** The years both lists cover. */
function overlap(a: Span[], b: readonly Span[]): Span[] {
  const out: Span[] = [];
  for (const x of a) {
    for (const y of b) {
      const from = Math.max(x.from, y.from);
      const to = Math.min(x.to ?? Infinity, y.to ?? Infinity);
      if (from <= to) out.push(to === Infinity ? { from } : { from, to });
    }
  }
  return out;
}

/** The one-shot and improved one-shot rows of every launcher in `groups` that may be one, as groups of their own. */
export function oneShotGroups(groups: EquipmentGroup[]): EquipmentGroup[] {
  const standard: EquipmentGroup = { defaults: { kind: "weapon", cite: ONE_SHOT.standard.cite, checked: "page" }, items: [] };
  const improved: EquipmentGroup = { defaults: { kind: "weapon", cite: ONE_SHOT.improved.cite, checked: "page", rulesLevel: "advanced" }, items: [] };
  for (const group of groups) {
    for (const item of group.items) {
      const unlisted = ONE_SHOT.unlisted.test(item.id);
      if (!ONE_SHOT.launchers.test(item.id) && !unlisted) continue;
      const base = { ...group.defaults, ...item };
      const { tons, techBase, availability } = base;
      if (typeof tons !== "number" || techBase === undefined || availability === undefined) continue;
      // The play figures and the other unit types' columns are the launcher's; what the launcher's own row says about its years, its games and
      // its edition differences is not carried over.
      const kept = { ...base };
      for (const field of ["prototypeYear", "yearsInferred", "games", "editions", "aliases", "cite", "playCite", "rulesLevel"] as const) delete kept[field];
      const units = base.units?.filter((u) => !(ONE_SHOT.barredUnits as readonly string[]).includes(u));
      const shared = {
        ...kept,
        ...(units ? { units } : {}),
        type: base.type ? `${base.type}, OS` : "OS",
        playCite: base.playCite ?? base.cite,
      };
      const named = (rule: { tag: string; label: string; words: string }) => ({
        id: oneShotId(item.id, rule.tag),
        name: `${item.name} (${rule.label})`,
        aliases: [`${item.name} ${rule.label}`, `${item.name} ${rule.words}`, `${item.name} (${rule.words})`],
      });
      const clan = techBase === "clan";
      standard.items.push({
        ...shared,
        ...named(ONE_SHOT.standard),
        tons: tons + ONE_SHOT.standard.addTons,
        availability: clan ? availability : overlap(availability, ONE_SHOT.standard.innerSphere),
        ...(clan ? { yearsInferred: true } : {}),
        ...(unlisted ? { rulesLevel: "unlimited" as const } : base.rulesLevel ? { rulesLevel: base.rulesLevel } : {}),
        oneShot: { of: item.id },
      });
      if (unlisted) continue;
      improved.items.push({
        ...shared,
        ...named(ONE_SHOT.improved),
        tons: Math.max(ONE_SHOT.improved.minTons[techBase], tons + ONE_SHOT.improved.addTons),
        availability: overlap(availability, [{ from: ONE_SHOT.improved.from[techBase] }]),
        oneShot: { of: item.id, improved: true },
      });
    }
  }
  return [standard, improved];
}
