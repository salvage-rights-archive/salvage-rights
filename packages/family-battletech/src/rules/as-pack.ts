// A Force Pack as units and a force: each printed card becomes a unit with the card's own figures, and the pack becomes a force with one group
// of the pack's organisation and formation. Pure; the page saves what this returns.
import { AS_BASE_UNITS } from "../data/as-formations";
import { AS_PACK_PUBLISHER } from "../data/as-packs";
import type { AsPack, AsPackCard } from "../data/as-packs";
import { newAsForce, newGroup } from "./as-force";
import type { AsForce } from "./as-force";
import { newAsUnit, parseDamage, parseMove, parseSpecials } from "./as-unit";
import type { AsDamage, AsUnit } from "./as-unit";

export const packUnitId = (pack: AsPack, index: number): string => `pack-${pack.id}-${String(index + 1).padStart(2, "0")}`;
export const packForceId = (pack: AsPack): string => `pack-${pack.id}`;

const damage = (text: string): AsDamage => {
  const parsed = parseDamage(text);
  return parsed.ok ? parsed.value : null;
};

/** One card as a unit. The card's Skill box is blank, so the unit keeps the default Skill. */
export function packCardUnit(pack: AsPack, card: AsPackCard, index: number): AsUnit {
  const unit = newAsUnit(packUnitId(pack, index));
  const move = parseMove(card.move);
  unit.name = { chassis: card.chassis, model: card.model };
  unit.card = {
    type: card.type,
    size: card.size,
    tmm: card.tmm,
    move: move.ok ? move.value : [],
    role: card.role,
    pv: card.pv,
    damage: { s: damage(card.dmg[0]), m: damage(card.dmg[1]), l: damage(card.dmg[2]) },
    ov: card.ov,
    armor: card.armor,
    structure: card.structure,
    ...(card.threshold === undefined ? {} : { threshold: card.threshold }),
    specials: parseSpecials(card.specials),
  };
  unit.techBase = pack.side === "clan" ? "clan" : "inner-sphere";
  unit.source = { kind: "scan", credit: `${pack.product}, ${AS_PACK_PUBLISHER}`, official: { book: pack.product } };
  return unit;
}

export const packUnits = (pack: AsPack): AsUnit[] => pack.cards.map((card, index) => packCardUnit(pack, card, index));

/**
 * The card indexes of the pack lances or Stars. A pack prints each chassis twice (two variants) and a lance takes one of each, so the cards
 * split into a first set (the first card of each chassis) and a second set (the second); a chassis printed once is in the first only.
 */
export function packSets(pack: AsPack): number[][] {
  const chassis = new Set(pack.cards.map((card) => card.chassis));
  if (chassis.size * 2 < pack.cards.length) {
    // One chassis in many variants (the UrbanMech pack): split in card order into groups of a lance or Star.
    const size = AS_BASE_UNITS.ground[pack.side];
    return Array.from({ length: Math.ceil(pack.cards.length / size) }, (_, n) => pack.cards.slice(n * size, n * size + size).map((_card, i) => n * size + i));
  }
  const seen = new Map<string, number>();
  const sets: number[][] = [[], []];
  pack.cards.forEach((card, index) => {
    const n = seen.get(card.chassis) ?? 0;
    seen.set(card.chassis, n + 1);
    sets[Math.min(n, 1)]?.push(index);
  });
  return sets.filter((set) => set.length > 0);
}

export const packSetName = (pack: AsPack, set: number): string => `${pack.name}, set ${String(set + 1)}`;

/** The pack as a force: every card unit at the default Skill, in one group per set, each of the pack organisation and (where its name gives one) formation. */
export function packForce(pack: AsPack): AsForce {
  const force = newAsForce(packForceId(pack), pack.name);
  const sets = packSets(pack);
  const groups = sets.map((_, set) => ({ ...newGroup(`${packForceId(pack)}-set-${String(set + 1)}`, packSetName(pack, set)), org: pack.org, ...(pack.formation ? { formation: pack.formation } : {}) }));
  return {
    ...force,
    notes: `${pack.product}, ${AS_PACK_PUBLISHER}. Card figures as printed. The pack prints two cards of each chassis (or many of one); each group is one set of them.`,
    groups,
    // A Command Lance needs a named commander; the first card of each set stands in for one, and the player may change it.
    members: sets.flatMap((set, n) =>
      set.map((index, place) => ({
        unitId: packUnitId(pack, index),
        skill: 4,
        group: groups[n]?.id,
        ...(pack.formation === "command" && place === 0 ? { officer: "commander" as const } : {}),
      })),
    ),
  };
}
