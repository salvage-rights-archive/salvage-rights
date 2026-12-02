// The kit a person carries, the gene therapy they were given, and what they take for fun. These are the entries
// `07-equipment.md` used to call "fluff": the story names them, so under the inclusion ruling they get a record, a
// mass or a cost, and a module switch. Every number here is **proposal** — the chapters give the item, not its
// statistics — and each carries the chapter that names it so a later sweep can tighten it.
import type { ExtensionId } from "../rules/extensions";

/** A single chapter, or the run of chapters that show the item. */
export type Citation = number | readonly number[];

export interface PersonalGear {
  readonly id: string;
  readonly name: string;
  readonly massKg: number;
  /** What it does at the table, in one line. */
  readonly effect: string;
  readonly chapter: Citation;
  readonly extension?: ExtensionId;
  readonly proposal?: true;
}

/**
 * Personnel kit. The service rifle, pistol and rocket launcher are weapons and live in `rules/catalog.ts`; this is
 * everything worn, carried or issued alongside them. Mass is carried by a character, not by a 'Mech.
 */
export const PERSONAL_GEAR: readonly PersonalGear[] = [
  {
    // Ch. 111, 121, 135: the Guard's full-body suit, worn on ceremony and close protection.
    id: "guard-exosuit",
    name: "Imperial Guard Exosuit",
    massKg: 18,
    effect:
      "AV 6 against flechettes and fragments, sealed for two hours, and a hard point on each forearm for a drone or a shield; the Guard's ceremonial and close-protection suit.",
    chapter: [111, 121, 135],
    extension: "field-kit",
    proposal: true,
  },
  {
    // Ch. 55, 84: fixed bayonets on Na'xir rifles, cadet blades in the duel.
    id: "combat-knife",
    name: "Combat Knife",
    massKg: 0.4,
    effect:
      "Melee, AP 1, damage 1. A bayonet is the same blade fixed to a rifle: no separate entry, no separate roll.",
    chapter: [55, 84],
    extension: "field-kit",
    proposal: true,
  },
  {
    // Ch. 27-34: a formal corset rated to stop a flechette rifle at the core.
    id: "armoured-formalwear",
    name: "Armoured Formalwear",
    massKg: 2,
    effect:
      "AV 3 on the torso only, and only where the corset covers; invisible under court dress, which is the point of it.",
    chapter: [27, 28, 29, 30, 31, 32, 33, 34],
    extension: "field-kit",
    proposal: true,
  },
  {
    // Ch. 99-104: corpsmen carry them; the story's casualty care is otherwise vehicle-mounted.
    id: "field-medical-kit",
    name: "Field Medical Kit",
    massKg: 9,
    effect:
      "One attempt per casualty to stabilise a wounded character; a second attempt at -2. Does not heal, and does not replace a Medisynth.",
    chapter: [99, 100, 101, 102, 103, 104],
    extension: "field-kit",
    proposal: true,
  },
  {
    // Ch. 32: Jessica launches drones from a hard-shelled briefcase and flies an overwatch pattern over the tarmac.
    id: "guard-drone",
    name: "Imperial Guard Recon Drone",
    massKg: 3,
    effect:
      "Overwatch: one drone per briefcase, four in the case. Sees a rooftop or window inside a kilometre and gives the guard an extra spotter for indirect fire; unarmed, and shot down by any anti-air hit.",
    chapter: 32,
    extension: "field-kit",
    proposal: true,
  },
  {
    // Ch. 20, 80: a kernel riding the lace, named by its cadet and lockable for a test.
    id: "shackled-ai",
    name: "Shackled AI",
    massKg: 0,
    effect:
      "One re-roll of a Gunnery or Piloting check per game, announced before the dice; the AI may be locked out for a graded test, which removes the re-roll. It never decides to fire (ch. 31).",
    chapter: [20, 31, 80],
    extension: "field-kit",
    proposal: true,
  },
  {
    // Ch. 55: a five-litre tank and converter in every mech, forty-eight hours sealed or submerged.
    id: "emergency-oxygen",
    name: "Emergency Oxygen",
    massKg: 6,
    effect:
      "Forty-eight hours of sealed or submerged operation for one pilot; a scenario that floods or vents a compartment counts down from there.",
    chapter: 55,
    extension: "field-kit",
  },
  {
    // Ch. 13: sealed bagged meals with a flameless heater; the technology predates the exodus.
    id: "imperial-standard-rations",
    name: "Imperial Standard Rations",
    massKg: 1,
    effect:
      "One day of food. The heater needs water to the printed line — overfill it and it boils over onto the ground.",
    chapter: 13,
    extension: "field-kit",
  },
];

export interface Genemod {
  readonly id: string;
  readonly name: string;
  /** What the modification does to a character, in one line. */
  readonly effect: string;
  readonly chapter: Citation;
  readonly extension?: ExtensionId;
  readonly proposal?: true;
}

/**
 * Gene therapy, as distinct from the cybernetic implants in `data/rpg.ts`. A character may hold one genemod per
 * point of a Constitution-style characteristic bonus the referee allows, capped at three; the mods are permanent,
 * which is why the story treats the package as a life choice rather than shopping (chs. 7, 27).
 */
export const GENEMODS: readonly Genemod[] = [
  {
    id: "enhanced-coordination",
    name: "Enhanced Coordination",
    effect: "+1 to Athletics and to any Piloting check that is about hands and feet rather than nerve.",
    chapter: 7,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "enhanced-health",
    name: "Enhanced Health",
    effect: "+1 maximum wound level, and +1 to resist infection and depressurisation sickness.",
    chapter: 7,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "enhanced-intelligence",
    name: "Enhanced Intelligence",
    effect: "+1 to Insight and to recall checks; the character reads faster and forgets less.",
    chapter: 7,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "enhanced-nmda-receptors",
    name: "Enhanced NMDA Receptors",
    effect: "+1 to any check to learn a skill or a machine during a campaign break; stacks with nothing else.",
    chapter: 7,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "toxin-neutralising-protein",
    name: "Toxin-Neutralising Protein",
    effect: "+2 to resist poison and gas, including riot gas and death-root toxin.",
    chapter: 7,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "enhanced-reflexes",
    name: "Enhanced Reflexes",
    effect:
      "+1 to initiative, once per game re-rolled rather than added; the withdrawal reflex is retroviral and near-universal among aces.",
    chapter: 27,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "enhanced-adrenal-gland",
    name: "Enhanced Adrenal Gland",
    effect:
      "Once per game, ignore the first wound penalty for one turn; afterwards take a -1 to all checks until the scene ends.",
    chapter: 27,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "telomere-lengthening",
    name: "Telomere Lengthening",
    effect:
      "No ageing penalty for the campaign's span; the empress looks decades younger than her years, and so does anyone who can afford it.",
    chapter: 64,
    extension: "genemods",
    proposal: true,
  },
  {
    id: "cardiovascular-overhaul",
    name: "Cardiovascular Overhaul",
    effect: "+1 to endurance checks and to resist G-load blackout; a zero-g pilot's standard first purchase.",
    chapter: [29, 135],
    extension: "genemods",
    proposal: true,
  },
  {
    id: "regenerative-adaptation",
    name: "Regenerative Adaptation",
    effect:
      "Heals one extra wound level per week of recovery; cannot regrow a limb, and does not touch neural damage.",
    chapter: [29, 135],
    extension: "genemods",
    proposal: true,
  },
];

export interface Intoxicant {
  readonly id: string;
  readonly name: string;
  /** What it does, and what it costs afterwards. */
  readonly effect: string;
  readonly chapter: Citation;
  readonly extension?: ExtensionId;
  readonly proposal?: true;
}

/**
 * The setting's drugs and drink. None has a stated game effect in the chapters read, so each line is a **proposal**
 * small enough to pull: a one-scene benefit and a cost after it, never a new subsystem.
 */
export const INTOXICANTS: readonly Intoxicant[] = [
  {
    id: "spike",
    name: "Spike",
    effect:
      "Snorted. One re-roll this scene; afterwards -1 to every check until the character sleeps. Two doses in a day and the referee rolls for addiction.",
    chapter: [26, 31, 136],
    extension: "intoxicants",
    proposal: true,
  },
  {
    id: "unprocessed-flowers",
    name: "Unprocessed Flowers",
    effect:
      "The mild leaf version: +1 to resist fear for the scene, -1 to Insight; withdrawal is real and gives -1 to all checks for a day.",
    chapter: [72, 79],
    extension: "intoxicants",
    proposal: true,
  },
  {
    id: "tuk-veer",
    name: "Tuk'veer",
    effect:
      "Torean fruit spirit, drunk like red wine: a social lubricant, +1 to Carouse, -1 to any check that needs a steady hand. LeShaii cannot drink it.",
    chapter: 86,
    extension: "intoxicants",
    proposal: true,
  },
  {
    id: "death-root",
    name: "Death Root",
    effect:
      "Not a recreational dose: a toxin. Treat exposure as a poison attack at AP 4 against the character's AV; the gangs smuggle it out of the jungle for the same reason the Imperium bans it.",
    chapter: [31, 78, 101, 128],
    extension: "intoxicants",
    proposal: true,
  },
];

const byId = <T extends { readonly id: string }>(items: readonly T[]): ReadonlyMap<string, T> =>
  new Map(items.map((item) => [item.id, item]));

const PERSONAL_GEAR_BY_ID = byId(PERSONAL_GEAR);
const GENEMODS_BY_ID = byId(GENEMODS);
const INTOXICANTS_BY_ID = byId(INTOXICANTS);

export const personalGearById = (id: string): PersonalGear | undefined =>
  PERSONAL_GEAR_BY_ID.get(id);
export const genemodById = (id: string): Genemod | undefined => GENEMODS_BY_ID.get(id);
export const intoxicantById = (id: string): Intoxicant | undefined =>
  INTOXICANTS_BY_ID.get(id);

/** The kit a character can be issued, in one list, for the character sheet and the scenario brief. */
export const carriedKit = (ids: readonly string[]): readonly PersonalGear[] =>
  ids
    .map((id) => personalGearById(id))
    .filter((item): item is PersonalGear => item !== undefined);
