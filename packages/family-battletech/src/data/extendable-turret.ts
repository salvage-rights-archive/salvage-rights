// The extendable turret: Thunder's idea, posted as a comment in the Solaris7 thread "6 Legged mechs" (3 August 2020). The idea and the game
// mechanics Thunder gave (weapons fire as from a level higher, the 'Mech is fired on as if that location stood a level higher, under partial cover
// only what can be seen can be hit, 20 percent of the weapons' weight, 2 critical slots) are Thunder's; the rules as written out, the choices that
// fill the gaps and the fluff are the team's own. Thunder's post is linked from the bay entry, not copied. docs/house-rule-extendable-turret.md
// is this file for players. The Classic map board plays it in maps/extendable-turret.ts.
import type { Cite } from "./chassis";
import type { EquipmentGroup } from "../rules/catalog";
import type { HexapodRule } from "./hexapod";

export const EXTENDABLE_TURRET_BOOK: `Solaris7: ${string}` = "Solaris7: Extendable turret, an idea by Thunder; house rule written by the Salvage Rights Archive Team";
export const EXTENDABLE_TURRET_CITE: Cite = { book: EXTENDABLE_TURRET_BOOK, page: 1 };

export const EXTENDABLE_TURRET_CREDIT =
  "The extendable turret and its game mechanics are Thunder's idea, posted on the Solaris7 forum on 3 August 2020 in the 6 Legged mechs thread. We only write the rules out in full, in our own words, and build them into the app so that others can use them. The fluff, the fixes where a rule left a gap (marked \"Our part\") and the Alpha Strike and Aces rules are ours.";

/** The ids of the item, one for each tech base. */
export const EXTENDABLE_TURRET_IDS = ["extendable-turret-is", "extendable-turret-clan"] as const;
/** The weight formula's name (rules/formulas.ts). */
export const EXTENDABLE_TURRET_TONS = "extendable-turret-tons";
/** The share of the weapons' weight the turret weighs (Thunder's 20 percent). */
export const EXTENDABLE_TURRET_SHARE = 0.2;
/** Where the turret may go: the head or a torso. */
export const EXTENDABLE_TURRET_LOCATIONS = ["HD", "CT", "LT", "RT"] as const;

/** Our fluff for the extendable turret, in Technical Readout style. */
export const EXTENDABLE_TURRET_FLUFF: readonly { heading: string; text: string }[] = [
  {
    heading: "Overview",
    text: "Every MechWarrior learns the same hard lesson early: to shoot over a hill, you have to show the enemy most of your 'Mech. The extendable turret is an engineer's answer to that lesson. A short weapon pod sits on a telescoping mast of nested myomer-driven sleeves, folded flat into the torso or head on the march. When the 'Mech stops behind cover, the mast pushes the pod a full story up, and its guns look over the crest while the rest of the machine stays hidden below.",
  },
  {
    heading: "Capabilities",
    text: "The mast does not make the weapons any stronger, only higher. That height is the whole point: a turret raised over a ridge or a building lets its guns reach targets the 'Mech could not otherwise see, and an enemy who wants to answer must hit the pod, not the hull. The price is weight, since the mast and its bracing weigh a fifth of the guns they lift, and fragility. The sleeves jam easily, and a turret caught by a critical hit stays where it was, raised or folded, until a technician can free it. A raised pod is also a clear marker of where a hidden 'Mech is.",
  },
  {
    heading: "Deployment",
    text: "Extendable turrets are most common on defensive designs: garrison 'Mechs that hold city blocks and ridge lines, and the low-slung hexapods whose short bodies can hide behind almost anything. Raiders rarely bother with them, since a 'Mech that keeps moving gets little from a mast it must stop to raise. On Solaris VII, pop-up turrets have become a favorite of crowd-pleasing duelists, who hide behind the arena's walls and rise to fire at the last moment.",
  },
];

/** The rules for Classic BattleTech (Total Warfare and every older edition). The letters number our rules; Thunder gave no letters here. */
export const EXTENDABLE_TURRET_CLASSIC_RULES: readonly HexapodRule[] = [
  {
    letter: "A",
    title: "What it is",
    text: "An extendable turret lifts a group of weapons on a mast, one level above the 'Mech. It is a Fan-made item for BattleMechs and IndustrialMechs of any body, Inner Sphere or Clan, offered in every edition at the Fan-made rules level.",
    ours: "Thunder gave no year. We date it from 3060, after the head turret (3055) that it most resembles.",
  },
  {
    letter: "B",
    title: "Construction",
    text: "The turret goes in the head or a torso location and takes 2 critical slots there. It weighs 20 percent of the weapons it holds, rounded up to the half ton. Each weapon it holds sits in the same location and is linked to the turret in the editor. Ammunition stays in ordinary slots and does not count toward the weight. A location holds at most one extendable turret, and a weapon split between locations cannot go in one. Price: 10,000 C-bills for each ton of the turret. Battle Value: none for the turret itself.",
    ours: "The 20 percent and the 2 slots are Thunder's. The rounding, the locations, the one-per-location limit, the price (the rate TO:AUE p. 223 charges a 'Mech turret) and the Battle Value are ours.",
  },
  {
    letter: "C",
    title: "Raising and lowering",
    text: "A turret starts the game lowered. At the end of the 'Mech's movement its player says whether the turret is raised or lowered; it stays that way until the 'Mech next moves. A prone 'Mech cannot raise its turret, and a 'Mech that falls lowers it.",
    ours: "Thunder did not say when the turret moves; the timing is ours.",
  },
  {
    letter: "D",
    title: "Firing while raised",
    text: "While the turret is raised, the weapons it holds trace line of sight and fire as though the 'Mech stood one level higher. They keep the firing arc of their location. The 'Mech's other weapons fire as usual.",
    ours: "The extra level is Thunder's. Keeping the location's arc is ours: the turret lifts, it does not turn.",
  },
  {
    letter: "E",
    title: "Being fired on",
    text: "While the turret is raised, an attacker traces line of sight to the turret's location as though that location stood one level higher. An attacker that can see only the raised turret may still fire, with the partial cover modifier. If the 'Mech is in partial cover, only a location the attacker can see can be hit: a hit on any other location misses.",
    ours: "Both halves are Thunder's. The partial cover modifier for an attacker that sees only the turret is ours.",
  },
  {
    letter: "F",
    title: "Critical hits",
    text: "A critical hit on either of the turret's slots jams it as it is, raised or lowered, for the rest of the game. Its weapons still fire.",
    ours: "Ours: Thunder gave the slots but not what a hit on them does.",
  },
];

/** Alpha Strike and Aces: our reading, as text only; the card converter does not add the special. */
export const EXTENDABLE_TURRET_AS_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "The card",
    text: "A unit with an extendable turret converts as one without it; its weapons count as usual. Add the special XTUR (Extendable Turret, unofficial) to the card by hand.",
    ours: "XTUR is our code, not a printed one, and the converter does not add it yet.",
  },
  {
    letter: "",
    title: "Play",
    text: "At the end of its movement the unit raises or lowers its turret. While raised, the unit counts as 1\" taller for line of sight, both for its own attacks and for attacks against it. An attack that has line of sight only because of the raised turret, either way, deals half damage (rounded down, minimum 0*), and the target gets the partial cover modifier. A critical hit to weapons jams the turret as it is.",
    ours: "All of it is ours: Thunder posted the idea for Classic play only.",
  },
];

const PRINTED_NOTE =
  "Fan-made, Thunder's idea (Solaris7): a mast that lifts the weapons linked to it one level above the 'Mech. 20% of those weapons' weight, rounded up to the half ton; 2 slots in the head or a torso; its weapons in the same location; one per location. Raised or lowered at the end of movement. Raised, its weapons fire as from one level higher, and an attacker traces line of sight to its location one level higher; in partial cover only a location the attacker can see can be hit. A critical hit jams it as it is. Price: 10,000 a ton.";

export const EXTENDABLE_TURRET_EQUIPMENT: EquipmentGroup[] = [
  {
    defaults: {
      kind: "other", rulesLevel: "fan-made", credit: EXTENDABLE_TURRET_CREDIT, checked: "text", cite: EXTENDABLE_TURRET_CITE,
      tons: EXTENDABLE_TURRET_TONS, slots: 2, locations: [...EXTENDABLE_TURRET_LOCATIONS], units: ["mech", "industrialmech"],
      availability: [{ from: 3060 }], yearsInferred: true, bvInferred: true, printedNote: PRINTED_NOTE,
    },
    items: [
      { id: "extendable-turret-is", name: "Extendable Turret", aliases: ["Pop-up Turret"], techBase: "inner-sphere" },
      { id: "extendable-turret-clan", name: "Extendable Turret", aliases: ["Pop-up Turret"], techBase: "clan" },
    ],
  },
];
