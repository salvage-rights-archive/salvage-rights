// The hexapod: Thunder's six-legged 'Mech, posted on the Solaris7 forum ("6 Legged mechs", 2 August 2020). The idea and its game mechanics
// are Thunder's; the wording here, the rules as written out and the fluff are the team's own. Thunder's post is linked, not copied: the bay
// entry carries the original address and the Internet Archive's copy (data/solaris7-bays.ts). docs/house-rule-hexapod.md is this file for players.
// Each rule keeps the letter of Thunder's rule it comes from. Where we fill a gap or choose between Thunder's options, `ours` says so.
import type { Cite } from "./chassis";

/** The source every hexapod rule cites: Thunder's post, as the team wrote it out. */
export const HEXAPOD_BOOK: `Solaris7: ${string}` = "Solaris7: 6 Legged mechs, an idea by Thunder; house rule written by the Salvage Rights Archive Team";
export const HEXAPOD_CITE: Cite = { book: HEXAPOD_BOOK, page: 1 };

export const HEXAPOD_CREDIT =
  "The six-legged 'Mech and its game mechanics are Thunder's idea, posted on the Solaris7 forum on 2 August 2020. We only write the rules out in full, in our own words, and build them into the app so that others can use them. The fluff, the fixes where a rule left a gap (marked \"Our part\") and the Alpha Strike and Aces rules are ours.";

/** Our fluff for the hexapod, in Technical Readout style. Thunder's post gave the idea of a computer that places the feet; the telling is ours. */
export const HEXAPOD_FLUFF: readonly { heading: string; text: string }[] = [
  {
    heading: "Overview",
    text: "For most of the Succession Wars a 'Mech with more than four legs was a joke told in design bureaus. Every extra limb was one more thing for the pilot to think about, and the neurohelmet could only carry so much. The answer came from an unlikely place: the gait computers built for four-legged battle armor, which work out where each foot goes so the trooper never has to. Scaled up and wired into a 'Mech's gyro, the same software walks six legs as easily as two. The result is the hexapod: low, wide and very hard to knock over.",
  },
  {
    heading: "Capabilities",
    text: "A hexapod stands about half as tall as a biped of the same weight. That keeps it out of sight behind cover a biped would only crouch behind, but it also means it can never lean over a ridge and fire with its legs hidden. Six feet make it sure-footed: it climbs and drops ledges that would stop a quad, and when it does fall it lands on its belly rather than its back. Each leg is lighter than a quad's and carries less armor, but the 'Mech can lose one and walk on as if nothing happened, and crews in the field have learned to cut away a crippled leg rather than drag it along. The wide body has a price: its flanks face more of the battlefield, and its side torsos take a beating.",
  },
  {
    heading: "Deployment",
    text: "No great House has adopted the hexapod in numbers. It turns up where its strengths count most: in mountain garrisons, on broken ground where wheels and quads bog down, and in the arenas of Solaris VII, where a 'Mech that will not stay down is worth its weight in betting slips. Engineers who build one tend to praise its balance; pilots who fight one tend to aim for the sides.",
  },
];

/** The six legs, front to rear, left before right. */
export const HEXAPOD_LEGS = ["FLL", "FRL", "MLL", "MRL", "RLL", "RRL"] as const;
export type HexapodLeg = (typeof HEXAPOD_LEGS)[number];

/** The legs on each side, front to rear: the 1D6 leg roll of rule F picks one. */
export const HEXAPOD_SIDE_LEGS = { left: ["FLL", "MLL", "RLL"], right: ["FRL", "MRL", "RRL"] } as const;

export interface HexapodRule {
  /** Thunder's letter(s), or "" for a rule we added. */
  letter: string;
  title: string;
  text: string;
  /** Where the rule is ours: a gap filled, a choice made, or a change to Thunder's wording. */
  ours?: string;
}

/** The rules for Classic BattleTech (Total Warfare and every older edition), in Thunder's order. */
export const HEXAPOD_CLASSIC_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "What it is",
    text: "A hexapod is a BattleMech or IndustrialMech with six legs and no arms: a front, a middle and a rear pair. It is a Fan-made body type, offered in every edition at the Fan-made rules level.",
    ours: "Thunder's fluff ties it to the foot-placement computers of quad battle armor but gives no year, so it takes the quad's years (prototype 2460, production 2470).",
  },
  {
    letter: "E, N, L",
    title: "Construction",
    text: "Build it as a quad, with a middle pair of legs between the front and rear legs. Each of the six legs has 6 critical slots holding the hip and the upper leg, lower leg and foot actuators, and the internal structure of an arm, not of a leg, for the 'Mech's weight; its armor limit is twice that. The internal structure weighs what any 'Mech's of the same type does. Equipment that a quad may put in its legs may go in any of the six.",
    ours: "Rule N left the weight open (standard, or 10 percent more as a tripod pays); we keep the standard weight, as Thunder planned. Rule L (12-slot legs with double-size actuators) is left out, as Thunder expected to drop it.",
  },
  {
    letter: "O",
    title: "Leg-mounted weapons",
    text: "Weapons in the front legs fire into the front arc only. Weapons in the middle legs fire into the front arc, or into the rear arc if they are marked rear-firing when the 'Mech is built. Weapons in the rear legs fire into the rear arc only.",
  },
  {
    letter: "A",
    title: "Height",
    text: "A hexapod is 1 level tall, as a vehicle is, not 2. It is in the same level as the hex it stands in for line of sight, and it never takes partial cover from terrain (rule M is the only exception). Water of Depth 1 submerges it.",
    ours: "We added what 1 level tall means for line of sight, partial cover and water, by the vehicle rules.",
  },
  {
    letter: "C",
    title: "Level changes",
    text: "A hexapod may change up to 3 levels in a hex, up or down, and each change costs 1 MP less than a 'Mech pays: 1 level costs nothing extra, 2 levels cost 1 MP, 3 levels cost 2 MP.",
  },
  {
    letter: "B",
    title: "Prone and standing",
    text: "Dropping prone and standing up cost no MP. Standing up still asks for the Piloting Skill roll whenever a quad would make one.",
    ours: "Thunder says only that there is no movement cost; the roll stays as a quad's.",
  },
  {
    letter: "D",
    title: "Attack direction",
    text: "The direction an attack comes from is found with the vehicle diagram, not the 'Mech diagram, so more attacks strike its sides.",
  },
  {
    letter: "F",
    title: "Hit locations",
    text: "Roll on the quad's column of the 'Mech hit location table for the attack direction. Torso and head results stand. A result that names a leg or an arm hits a leg on that side: roll 1D6 (1-2 front leg, 3-4 middle leg, 5-6 rear leg), with -1 to the roll if the attack comes from the front and +1 if it comes from the rear. The same roll picks the leg whenever any other table (a kick, a punch, a fall, a cluster table) names a leg or an arm of the hexapod.",
    ours: "We made the 1D6 leg roll serve every table that names a limb, so that a kick or a punch hits one of the six legs too.",
  },
  {
    letter: "G",
    title: "Damage transfer",
    text: "Damage past a destroyed leg transfers into the side torso on the same side, as a quad's does. A destroyed side torso takes the front leg on its side with it, as a quad's takes its front leg.",
    ours: "Thunder named only the transfer; the lost front leg follows the quad.",
  },
  {
    letter: "M",
    title: "Prone above the attacker",
    text: "A prone hexapod in a higher level than the unit attacking it counts as in partial cover: +1 to hit it, and a hit that the location table puts on a leg strikes the terrain instead. A result that names an arm still goes to the 1D6 leg roll of rule F.",
    ours: "We spelled out partial cover as the books do (+1 to hit, the leg hit lost); Thunder said only \"as though the mech had partial cover\".",
  },
  {
    letter: "H, I",
    title: "Piloting Skill rolls and lost legs",
    text: "A hexapod takes -2 to every Piloting Skill roll, as a quad with all its legs does, and keeps it until it has lost two legs. For every other effect of destroyed legs (lost MP, roll modifiers, being unable to stand), count half of its destroyed legs, rounded down, as a quad's destroyed legs: two lost legs are one lost leg of a quad, four are two.",
    ours: "Thunder said a hexapod loses the bonus at its second leg, as a quad does at its first. We carried the same halving to the other lost-leg effects.",
  },
  {
    letter: "J",
    title: "Jettisoning a leg",
    text: "In the End Phase, a hexapod may jettison one leg that has a critical hit on an actuator. The leg is destroyed with everything in it, no damage transfers, and its actuator penalties go with it; it counts as a lost leg for rule I.",
    ours: "Thunder did not say when or how; we use the End Phase and count the leg as destroyed.",
  },
  {
    letter: "K",
    title: "Falling",
    text: "A fall from a failed Piloting Skill roll does half the usual falling damage, rounded up. Any other fall (off a cliff, through a collapsing building, from a skid) does full damage.",
  },
];

/** The same body in Alpha Strike and in Aces, which plays Alpha Strike cards. Alpha Strike has no hit locations or Piloting Skill rolls, so
 * only the rules that touch its own systems carry over; the card carries them with the HEX special. */
export const HEXAPOD_AS_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "The card",
    text: "Convert the hexapod as any 'Mech; its card gets the special HEX (Hexapod, unofficial). Armor, structure, damage and Move come from the record as usual.",
    ours: "HEX is our code, not a printed one.",
  },
  {
    letter: "A",
    title: "Height",
    text: "A unit with HEX is 1\" (one level) tall, as a vehicle is, for line of sight and partial cover: terrain 1\" high hides it rather than giving partial cover. Water 1\" deep submerges it.",
  },
  {
    letter: "C",
    title: "Level changes",
    text: "It may climb or drop one level more than a 'Mech may, and pays 1\" of Move less for each level change, to no less than nothing.",
    ours: "Thunder's rule C in Alpha Strike's inches.",
  },
  {
    letter: "B",
    title: "Hull down",
    text: "Going hull down costs it 2\" of Move, as a quad pays.",
    ours: "Rule B in Alpha Strike, where a 'Mech never goes prone.",
  },
  {
    letter: "I",
    title: "Motive hits",
    text: "With six legs it shrugs off the first lost leg: the first MP critical hit it takes in a game has no effect. Later ones apply as usual.",
    ours: "Alpha Strike folds leg damage into the MP critical hit, so rule I's spare pair of legs becomes one ignored MP hit.",
  },
];

/** The HEX special on an Alpha Strike or Aces card. */
export const AS_HEXAPOD = {
  code: "HEX",
  name: "Hexapod (unofficial)",
  because: "a six-legged 'Mech, played by the unofficial hexapod rules",
  cite: { book: HEXAPOD_BOOK, page: 1, checked: "text" as const },
  gloss: "Unofficial six-legged 'Mech: 1\" tall as a vehicle is (no partial cover from 1\" terrain, submerged in 1\" water); climbs or drops one level more than a 'Mech and pays 1\" less per level change; hull down costs 2\"; the first MP critical hit in a game has no effect. See the 6 Legged mechs entry in Thunder's Solaris7 bay.",
} as const;
