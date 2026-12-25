// The BattleTech designs of Stardate, StarDrive and White Wolf Magazine (data/other-magazines-books.ts), beside BattleTechnology's. Figures only, each cited to its printed page.
import type { EquipmentGroup } from "../rules/catalog";
import type { MagazineMechSpec, MagazineSpec, MagazineVehicleSpec } from "./battletechnology-designs";
import { HEDGEHOG_RULES } from "./hedgehog";
import { BLOWOUT_MAGAZINE, BLOWOUT_MAGAZINE_RULES } from "./blowout-magazine";
import { COOLANT_PACK, COOLANT_PACK_RULES } from "./coolant-pack";
import { METALLIC_SMOKE_CITE, METALLIC_SMOKE_RULES } from "./metallic-smoke";
import { corrected, undetermined } from "./print-correction";

const NOT_CANON = "Sarna files White Wolf Magazine's designs as Not Canon, so this one is never OFFICIAL, in any edition.";
const priced = (cbills: string): string => `The magazine prices it at ${cbills} C-bills.`;

/** StarDrive's armored cars keep the fractions of a ton, which the books of their day round up. */
const fractions = (printed: string, kept: string, rounded: string): string =>
  undetermined(`the sheet keeps the fractions of its weights (structure, controls, turret), and its parts add to ${printed} tons. By the rules they come to ${kept} tons where fractions may be kept (Maximum Tech), and to ${rounded} tons where each is rounded up to the half ton. The sheet does not say what would give way, so the print is kept and the weight check reports it`);
const HALF_TON = "Only Maximum Tech's fractional accounting lets a vehicle weigh a fraction of a ton (our reading of it), so a book without it lists this one as not OFFICIAL.";
const FLANK = corrected("the sheet prints a Flank MP of 8; one and a half times its Cruising MP of 6 is 9");
const IDLE_SINK = "The sheet weighs a heat sink for a car with no energy weapon. The rules do not ask for one, and the record carries it as printed.";

const HOG_ARMOR = { HD: 0, CT: { front: 22, rear: 0 }, LM: 12, RM: 12, CM: 12, LL: 16, RL: 16, CL: 16 };
const HOG_SLIPS = [
  undetermined("the sheet prints 9 Walking MP and 13 Running MP beside a 285 engine of 16.5 tons. At 35 tons, 9 asks for a 315 engine, which weighs 5 tons more than that; 285 is a little over the 280 that gives 8. The engine is kept as printed, so the record walks at 8 and runs at 12, and the engine check reports the rating."),
  undetermined("the sheet prints an armor factor of 112 for its 7 tons, and its locations add to 106. It does not say where the other 6 points go, so they stay off the record."),
  "The sheet gives the head no armor, the body no rear armor and the smoke projectors no weight. It prints no critical table: the slots of this body are ours.",
];

const STARDATE_MECHS: readonly MagazineMechSpec[] = [
  {
    // Vol. 3 No. 2, p. 59, both Longbows, read on the page image. Neither is the official design of its name: other armor, sinks and weapons.
    family: "mech", issue: "SD3-2", page: 59, chassis: "Longbow", model: "LGB-0W", tons: 85, engine: 340, heatSinks: 13, armorFactor: 168,
    armor: { HD: 9, CT: { front: 23, rear: 10 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 }, LA: 15, RA: 15, LL: 20, RL: 20 },
    mounts: [
      ["lrm-20-is", "RA"], ["ammo-lrm-20-is", "RT"], ["lrm-20-is", "LA"], ["ammo-lrm-20-is", "LT"], ["lrm-5-is", "RT"], ["lrm-5-is", "LT"], ["ammo-lrm-5-is", "CT"],
    ],
    slips: [undetermined("the parts the sheet prints add to 83 tons of its 85, and it does not say what the other two carry. The official Longbow of this name has a small laser and two more tons of LRM ammunition")],
  },
  {
    family: "mech", issue: "SD3-2", page: 59, chassis: "Longbow", model: "LGB-8C", tons: 85, engine: 255, heatSinks: 22, armorFactor: 232,
    armor: { HD: 9, CT: { front: 35, rear: 14 }, LT: { front: 25, rear: 14 }, RT: { front: 25, rear: 14 }, LA: 28, RA: 28, LL: 20, RL: 20 },
    mounts: [
      ["lrm-20-is", "LA"], ["ammo-lrm-20-is", "LT"], ["lrm-20-is", "RA"], ["ammo-lrm-20-is", "RT"], ["lrm-5-is", "LT"], ["lrm-5-is", "RT"], ["ammo-lrm-5-is", "CT"],
      ["medium-laser-is", "RT"], ["medium-laser-is", "RT", 1, true], ["medium-laser-is", "LT"], ["medium-laser-is", "LT", 1, true],
    ],
    slips: [undetermined("the sheet prints 25 points in front and 14 behind on each side torso, 39 in all. The 1987 Manual gives the rear a maximum of its own, so that is legal there; the books that give front and rear one maximum allow 36. The locations add to the printed 232 points and 14.5 tons, so the print is kept and the armor check reports it in those books")],
  },
  {
    family: "mech", issue: "SD3-5", page: 321, chassis: "Pillager", model: "PLG-1N", tons: 100, engine: 300, heatSinks: 16, armorFactor: 272,
    armor: { HD: 9, CT: { front: 38, rear: 17 }, LT: { front: 26, rear: 11 }, RT: { front: 26, rear: 11 }, LA: 30, RA: 30, LL: 37, RL: 37 },
    mounts: [
      ["ac-20-is", "LT"], ["ammo-ac-20-is", "LT", 2], ["ac-20-is", "RT"], ["ammo-ac-20-is", "RT", 2], ["srm-4-is", "CT"], ["ammo-srm-4-is", "CT"],
      ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "HD", 1, true], ["jump-jet-is", "LL"], ["jump-jet-is", "RL"],
    ],
    overview: "Its article lets the Pillager punch on a 3 or better.",
  },
  {
    // Text only (p. 319), so the armor below is a reading of it.
    family: "mech", issue: "SD3-5", page: 319, chassis: "Matchmaker", model: "PLG-1F", tons: 100, engine: 300, heatSinks: 16, armorFactor: 288, apocryphal: true,
    armor: { HD: 9, CT: { front: 42, rear: 17 }, LT: { front: 31, rear: 11 }, RT: { front: 31, rear: 11 }, LA: 31, RA: 31, LL: 37, RL: 37 },
    mounts: [
      ["ac-20-is", "LT"], ["ammo-ac-20-is", "LT", 2], ["ac-20-is", "RT"], ["ammo-ac-20-is", "RT", 2], ["flamer-is", "CT", 2],
      ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "HD", 1, true], ["jump-jet-is", "LL"], ["jump-jet-is", "RL"],
    ],
    slips: ["The article describes this variant of the Pillager in words, and its sheet is not printed in the magazine: two flamers and a ton of armor in place of the SRM 4 and its ammunition. Where the added ton of armor goes is taken from jymset's record sheet on The LosTech Cache."],
  },
  // The HdG-2B Hedgehog and its Harasser: a tripod with a mounting for each leg in place of arms and side torsos (data/hedgehog.ts).
  {
    family: "mech", issue: "SD3-5", page: 324, chassis: "Hedgehog", model: "HdG-2B", configuration: "armless-tripod", tons: 35, engine: 285, heatSinks: 10, armorFactor: 112, printedYear: 2602,
    armor: HOG_ARMOR, mounts: [["medium-laser-is", "CT"], ["smoke-projector-is", "CT", 4]], overview: HEDGEHOG_RULES, 
    slips: [...HOG_SLIPS, corrected("the sheet weighs the medium laser at 2 tons; it weighs 1, so a ton of the 35 is not used")],
  },
  {
    family: "mech", issue: "SD3-5", page: 324, chassis: "Hedgehog", model: "HdG-2B1", heading: "Harasser", configuration: "armless-tripod", tons: 35, engine: 285, heatSinks: 10, armorFactor: 112, printedYear: 2602,
    armor: HOG_ARMOR, mounts: [["small-laser-is", "CT", 2], ["smoke-projector-is", "CT", 4]], overview: HEDGEHOG_RULES,
    slips: [...HOG_SLIPS, corrected("the sheet weighs each small laser at 1 ton; it weighs half a ton, so a ton of the 35 is not used")],
  },
  {
    family: "mech", issue: "SD3-6", page: 436, chassis: "Mite", model: "MTE-12C", tons: 10, engine: 100, heatSinks: 10, armorFactor: 24,
    armor: { HD: 6, CT: { front: 4, rear: 2 }, LT: { front: 2, rear: 1 }, RT: { front: 2, rear: 1 }, LA: 1, RA: 1, LL: 2, RL: 2 },
    mounts: [["small-laser-is", "CT"]],
  },
  // StarDrive's "A Muster of Mini-'Mechs", by John A. Theisen.
  {
    family: "mech", issue: "SDR1-1", page: 7, chassis: "Junior", model: "JNR-7P", tons: 10, engine: 40, heatSinks: 10, armorFactor: 32,
    armor: { HD: 4, CT: { front: 4, rear: 2 }, LT: { front: 4, rear: 1 }, RT: { front: 4, rear: 1 }, LA: 2, RA: 2, LL: 4, RL: 4 },
    mounts: [["medium-laser-is", "CT"], ["small-laser-is", "LT"], ["small-laser-is", "RT"]],
    overview: priced("786,243"),
  },
  {
    family: "mech", issue: "SDR1-1", page: 9, chassis: "Slowpoke", model: "SLP-2U", tons: 10, engine: 20, heatSinks: 10, armorFactor: 40,
    armor: { HD: 8, CT: { front: 6, rear: 2 }, LT: { front: 4, rear: 2 }, RT: { front: 4, rear: 2 }, LA: 2, RA: 2, LL: 4, RL: 4 },
    mounts: [["medium-laser-is", "CT"], ["jump-jet-is", "LT"], ["jump-jet-is", "RT"]],
    overview: priced("840,327"),
  },
  {
    family: "mech", issue: "SDR1-1", page: 10, chassis: "Stiletto", model: "STL-7D", tons: 15, engine: 90, heatSinks: 10, armorFactor: 48, printedYear: 2473,
    armor: { HD: 6, CT: { front: 7, rear: 3 }, LT: { front: 5, rear: 3 }, RT: { front: 5, rear: 3 }, LA: 3, RA: 3, LL: 5, RL: 5 },
    mounts: [["srm-4-is", "CT"], ["ammo-srm-4-is", "CT"], ["small-laser-is", "HD"]],
    overview: priced("979,398"),
  },
  {
    family: "mech", issue: "SDR1-1", page: 12, chassis: "Apollo", model: "APL-1J", tons: 15, engine: 90, heatSinks: 10, armorFactor: 48,
    armor: { HD: 6, CT: { front: 6, rear: 2 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: 4, RA: 4, LL: 5, RL: 5 },
    mounts: [["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["machine-gun-is", "CT"], ["ammo-machine-gun-is", "CT"]],
    overview: priced("965,310"),
  },
  {
    family: "mech", issue: "SDR1-1", page: 13, chassis: "Foxfire", model: "FXR-4R", tons: 15, engine: 135, heatSinks: 10, armorFactor: 40,
    armor: { HD: 5, CT: { front: 6, rear: 3 }, LT: { front: 4, rear: 2 }, RT: { front: 4, rear: 2 }, LA: 3, RA: 3, LL: 4, RL: 4 },
    mounts: [["small-laser-is", "HD"], ["flamer-is", "CT"]],
    overview: priced("1,278,972"),
  },
  {
    family: "mech", issue: "SDR1-1", page: 15, chassis: "Ambassador", model: "MBSDR-I", tons: 15, engine: 165, heatSinks: 10, armorFactor: 24,
    armor: { HD: 9, CT: { front: 2, rear: 1 }, LT: { front: 2, rear: 1 }, RT: { front: 2, rear: 1 }, LA: 1, RA: 1, LL: 2, RL: 2 },
    mounts: [["jump-jet-is", "CT", 2]],
    overview: priced("1,487,410"),
  },
];

const VEHICLES: readonly MagazineVehicleSpec[] = [
  // Stardate Vol. 3 No. 2, "Off the Shelf": the American battle tank of the 1980s, with BattleTech sheets for both guns (p. 102).
  {
    family: "vehicle", issue: "SD3-2", page: 102, chassis: "Abrams", model: "M1", tons: 60, motive: "tracked", cruise: 4, engine: "ice", turret: true,
    armor: { f: 30, l: 20, r: 20, b: 15, t: 35 }, armorTons: 7.5, heatSinks: 0,
    mounts: [["ac-5-is", "t"], ["ammo-ac-5-is", "body", 2], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "body", 1]],
    slips: [
      corrected("the sheet prints a Cruising MP of 5 (Flank 8) beside a 250 engine of 25 tons. A 60-ton tracked vehicle needs a 300 engine for that, and its 38 tons put the tank 8 tons over. The sheet's own weights add to the 60 tons only with the smaller engine, and that is enough for a Cruising MP of 4, which the record carries (Flank 6, a 240 engine of 23 tons)"),
      "The sheet weighs the internal structure at 7 tons and the turret at 5; the rules give 6 and 1, so the parts come to 53 tons and 7 are left over. It names no place for the three machine guns: the record puts them in the turret.",
    ],
  },
  {
    family: "vehicle", issue: "SD3-2", page: 102, chassis: "Abrams", model: "M1A1", tons: 63, motive: "tracked", cruise: 4, engine: "ice", turret: true,
    armor: { f: 30, l: 20, r: 20, b: 15, t: 35 }, armorTons: 7.5, heatSinks: 0,
    mounts: [["ac-10-is", "t"], ["ammo-ac-10-is", "body", 3], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "body", 1]],
    slips: [
      corrected("the sheet prints a Cruising MP of 5 (Flank 8) beside a 250 engine of 25 tons. A 63-ton tracked vehicle needs a 315 engine for that, which puts the tank 16.5 tons over, so the record carries a Cruising MP of 4 (Flank 6, a 255 engine of 26 tons)"),
      corrected("the sheet weighs the autocannon/10 at 10 tons; it weighs 12"),
      corrected("the sheet counts 40 autocannon rounds in 3 tons; a ton holds 10, so the 3 tons are 30 rounds, and a fourth ton would put the tank half a ton over"),
      "The sheet weighs the internal structure at 7 tons, the controls at 3 and the turret at 5; the rules give 6.5, 3.5 and 1.5, so the parts come to 62.5 tons. It names no place for the three machine guns: the record puts them in the turret.",
    ],
  },
  // StarDrive Vol. 1 No. 1, "Off the Shelf: Armored Cars" (pp. 60-62): five armored cars of the twentieth century.
  {
    family: "vehicle", issue: "SDR1-1", page: 60, chassis: "Alvis Saladin", model: "", tons: 15.5, motive: "wheeled", cruise: 4, engine: "ice", turret: true, fractional: true,
    armor: { f: 4, l: 3, r: 3, b: 3, t: 3 }, armorTons: 1, heatSinks: 1,
    mounts: [["ac-2-is", "t"], ["ammo-ac-2-is", "body", 1], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "body", 1]],
    slips: [fractions("15.4", "16.03", "17"), HALF_TON, IDLE_SINK],
  },
  {
    family: "vehicle", issue: "SDR1-1", page: 61, chassis: "Panhard ALM", model: "", tons: 17.5, motive: "wheeled", cruise: 6, engine: "ice", turret: true, fractional: true,
    armor: { f: 2, l: 2, r: 2, b: 1, t: 1 }, armorTons: 0.5, heatSinks: 1,
    mounts: [["ac-2-is", "t"], ["ammo-ac-2-is", "body", 1], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "body", 0.5]],
    slips: [fractions("17.5", "17.78", "18.5"), HALF_TON, FLANK, IDLE_SINK],
  },
  {
    family: "vehicle", issue: "SDR1-1", page: 61, chassis: "BRDM-1", model: "", tons: 16, motive: "wheeled", cruise: 5, engine: "ice", turret: true, fractional: true,
    armor: { f: 10, l: 8, r: 8, b: 8, t: 6 }, armorTons: 2.5, heatSinks: 4,
    mounts: [["srm-6-is", "t"], ["ammo-srm-6-is", "body", 1]],
    slips: [
      fractions("16", "16.2", "17"),
      undetermined("the sheet gives the turret 6 points of armor but no weight, and places the SRM 6 in the body. The record puts the launcher in the turret, as jymset's record sheet on The LosTech Cache does"),
      "The sheet weighs four heat sinks for a car with no energy weapon. The rules do not ask for them, and the record carries them as printed.",
    ],
  },
  {
    family: "vehicle", issue: "SDR1-1", page: 61, chassis: "Renault VBC-90", model: "", tons: 17.5, motive: "wheeled", cruise: 6, engine: "ice", turret: true, fractional: true,
    armor: { f: 2, l: 2, r: 2, b: 1, t: 1 }, armorTons: 0.5, heatSinks: 0,
    mounts: [["ac-2-is", "t"], ["ammo-ac-2-is", "body", 1], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "body", 0.5]],
    slips: [fractions("17.225", "17.33", "18"), HALF_TON, FLANK],
  },
  {
    family: "vehicle", issue: "SDR1-1", page: 62, chassis: "Cadillac Gage V-600", model: "", tons: 17.5, motive: "wheeled", cruise: 5, engine: "ice", turret: true, fractional: true,
    armor: { f: 2, l: 2, r: 2, b: 1, t: 1 }, armorTons: 0.5, heatSinks: 1,
    mounts: [["ac-2-is", "t"], ["ammo-ac-2-is", "body", 1], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "body", 0.5]],
    slips: [fractions("17.225", "17.33", "18"), HALF_TON, IDLE_SINK],
  },
  {
    family: "vehicle", issue: "SD3-4", page: 206, chassis: "Quicksilver Hover Scout", model: "", tons: 35, motive: "hover", cruise: 13, engine: "standard", turret: false,
    armor: { f: 10, l: 8, r: 8, b: 6 }, armorTons: 2, heatSinks: 10, mounts: [],
  },
  {
    family: "vehicle", issue: "SD3-4", page: 208, chassis: "Gremlin Armored Car", model: "", tons: 30, motive: "wheeled", cruise: 7, engine: "standard", turret: true,
    armor: { f: 10, l: 9, r: 9, b: 6, t: 14 }, armorTons: 3, heatSinks: 10, mounts: [["ac-5-is", "t"], ["ammo-ac-5-is", "body", 2]],
  },
  {
    family: "vehicle", issue: "SD3-4", page: 208, chassis: "Gremlin Armored Car", model: "Gremlin-B", tons: 30, motive: "wheeled", cruise: 7, engine: "standard", turret: true, apocryphal: true,
    armor: { f: 10, l: 9, r: 9, b: 6, t: 14 }, armorTons: 3, heatSinks: 10, mounts: [["ac-5-is", "t"], ["ammo-ac-5-is", "body", 1], ["medium-laser-is", "f"]],
    slips: ["The article describes this variant in words and prints no sheet: the Gremlin with half its ammunition and a medium laser in the front."],
  },
  {
    // Text only, as the next one: the armor beyond the Gremlin's 48 points is ours.
    family: "vehicle", issue: "SD3-4", page: 208, chassis: "Gremlin Armored Car", model: "Pixie", tons: 30, motive: "wheeled", cruise: 7, engine: "standard", turret: true, apocryphal: true,
    armor: { f: 17, l: 11, r: 11, b: 8, t: 17 }, armorTons: 4, heatSinks: 10, mounts: [["ac-2-is", "t"], ["medium-laser-is", "t"], ["ammo-ac-2-is", "body", 2]],
    slips: ["The article describes this variant in words and prints no sheet: the Gremlin with an Autocannon/2, a medium laser and more armor in place of its Autocannon/5. It does not say how much armor, or where. The laser in the turret follows jymset's record sheet on The LosTech Cache, which has 3.5 tons of armor and leaves half a ton free; that half ton is armor here, and its placing is ours."],
  },
  {
    family: "vehicle", issue: "SD3-4", page: 208, chassis: "Gremlin Armored Car", model: "Firebug", tons: 30, motive: "wheeled", cruise: 7, engine: "standard", turret: true, apocryphal: true,
    armor: { f: 10, l: 9, r: 9, b: 6, t: 14 }, armorTons: 3, heatSinks: 11,
    mounts: [["large-laser-is", "t"], ["flamer-is", "t"], ["vehicle-flamer-is", "t"], ["vehicle-flamer-is", "t"], ["ammo-vehicle-flamer-is", "body", 2]],
    slips: ["The article describes this variant in words and prints no sheet: the Gremlin with a large laser and three flamers in the turret in place of its autocannon. Three flamers that run off the engine would need more heat sinks than the car can carry, so one is of that kind and two burn fuel, as on jymset's record sheet on The LosTech Cache."],
  },
  {
    family: "vehicle", issue: "SD3-6", page: 434, chassis: "Shillelagh Missile Tank", model: "", tons: 40, motive: "tracked", cruise: 5, engine: "ice", turret: true,
    armor: { f: 22, l: 19, r: 19, b: 10, t: 26 }, armorTons: 6, heatSinks: 0, mounts: [["lrm-15-is", "t"], ["ammo-lrm-15-is", "body", 2], ["flamer-is", "f"]],
    slips: [undetermined("the sheet runs its flamer on an internal combustion engine with no heat sinks and no power amplifier, and comes to the 40 tons that way. The rules ask for both, so the weight and heat checks report them; the sheet does not say what would give way, so the print is kept")],
  },
];

// White Wolf 9, "The Useless 'Mechs", by Stewart and Stephan Wieck.
const WHITE_WOLF: readonly MagazineMechSpec[] = [
  {
    family: "mech", issue: "WW9", page: 41, chassis: "Ballista", model: "BLS-2H", tons: 65, engine: 260, heatSinks: 10, armorFactor: 144, apocryphal: true,
    armor: { HD: 9, CT: { front: 28, rear: 7 }, LT: { front: 22, rear: 4 }, RT: { front: 22, rear: 4 }, LA: 2, RA: 2, LL: 22, RL: 22 },
    mounts: [["lrm-20-is", "RT"], ["ammo-lrm-20-is", "RT", 2], ["lrm-20-is", "LT"], ["ammo-lrm-20-is", "LT", 2], ["lrm-10-is", "CT"], ["ammo-lrm-10-is", "HD"]],
    slips: [NOT_CANON, corrected("the sheet weighs the right torso's LRM 20 ammunition at 5 tons; its two slots and 12 rounds are 2 tons, and with those the parts make the 65 tons")],
  },
  {
    family: "mech", issue: "WW9", page: 42, chassis: "Box", model: "BX-8S", tons: 80, engine: 240, heatSinks: 10, armorFactor: 232, apocryphal: true,
    arms: { RA: { lowerArm: true, hand: false } },
    armor: { HD: 9, CT: { front: 40, rear: 9 }, LT: { front: 28, rear: 6 }, RT: { front: 28, rear: 6 }, LA: 25, RA: 25, LL: 28, RL: 28 },
    mounts: [
      ["housing-frame-is", "CT"], ["ac-10-is", "RA"], ["ammo-ac-10-is", "RT", 2], ["ac-2-is", "RA"], ["ammo-ac-2-is", "RA"], ["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"],
      ["machine-gun-is", "LL", 2], ["machine-gun-is", "RL", 2], ["ammo-machine-gun-is", "RT"], ["ammo-machine-gun-is", "LT"], ["small-laser-is", "LA", 5],
    ],
    slips: [
      NOT_CANON,
      corrected("the sheet names a 260 engine; its 11.5 tons and its 3/5 movement are the 240's, which the record carries"),
      "The right arm's items take nine slots, one more than an arm with a hand has, so the record leaves the hand out.",
      "The Jack JCK-3E sits in the housing frame and shares the Box's head and engine. The app builds the two as separate units.",
    ],
  },
  {
    family: "mech", issue: "WW9", page: 43, chassis: "Jack", model: "JCK-3E", tons: 20, engine: 240, heatSinks: 10, armorFactor: 0, apocryphal: true,
    armor: { HD: 0, CT: { front: 0, rear: 0 }, LT: { front: 0, rear: 0 }, RT: { front: 0, rear: 0 }, LA: 0, RA: 0, LL: 0, RL: 0 },
    mounts: [["jump-jet-is", "CT"]],
    slips: [NOT_CANON, "The sheet gives its one jump jet no location (the center torso is ours) and allows it for the ejection from the Box BX-8S only. The Jack has no weapons and no armor."],
  },
  {
    family: "mech", issue: "WW9", page: 44, chassis: "Hawk", model: "HWK-3W", heading: "HWK-4W", tons: 30, engine: 180, heatSinks: 10, armorFactor: 80, apocryphal: true,
    armor: { HD: 8, CT: { front: 14, rear: 2 }, LT: { front: 10, rear: 2 }, RT: { front: 10, rear: 2 }, LA: 7, RA: 7, LL: 9, RL: 9 },
    mounts: [["sonic-cannon-is", "RA"], ["medium-laser-is", "LA"], ["jump-jet-is", "CT", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2]],
    slips: [
      NOT_CANON,
      corrected("the sheet names a 240 engine; its 7 tons and its 6/9 movement are the 180's, which the record carries. The 180's gyro weighs 2 tons, not the 3 printed, so the parts come to 29 of the 30 tons"),
      "The sheet calls it the HWK-3W, the text the HWK-4W. The text says many of the Hawks left carry a large laser in place of the sonic cannon.",
    ],
  },
  {
    family: "mech", issue: "WW9", page: 45, chassis: "Meteor", model: "MTR-5H", tons: 70, engine: 280, heatSinks: 15, armorFactor: 216, apocryphal: true,
    armor: { HD: 8, CT: { front: 30, rear: 14 }, LT: { front: 22, rear: 8 }, RT: { front: 22, rear: 8 }, LA: 21, RA: 21, LL: 30, RL: 30 },
    mounts: [
      ["lrm-15-is", "RA"], ["ammo-lrm-15-is", "RT"], ["medium-laser-is", "CT", 2], ["flamer-is", "LA", 2], ["machine-gun-is", "LT", 3],
      ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LT", 2], ["jump-jet-is", "RT", 2],
    ],
    unplaced: [["ammo-machine-gun-is", "CT"]],
    slips: [
      NOT_CANON,
      undetermined("the sheet prints an armor factor of 216; its locations add to 214. The record carries the locations"),
      undetermined("the sheet jumps 8 on a walk of 4, and the rules allow no more jump than walk. The eight jets are kept, the jump check reports them, and a shared map refuses the 'Mech"),
      corrected("the weights and slots of the weapon table are printed against the wrong rows; the record takes each item's own"),
      "The sheet puts two medium lasers and the machine gun ammunition in the center torso, which has two free slots, so the ammunition stays unplaced. It gives the jump jets no location: the legs and side torsos are ours.",
    ],
  },
  {
    family: "mech", issue: "WW9", page: 46, chassis: "Sprite", model: "SPT-2R", tons: 15, engine: 45, heatSinks: 10, armorFactor: 32, apocryphal: true,
    armor: { HD: 4, CT: { front: 7, rear: 1 }, LT: { front: 4, rear: 1 }, RT: { front: 4, rear: 1 }, LA: 1, RA: 1, LL: 4, RL: 4 },
    mounts: [["lrm-5-is", "CT"], ["ammo-lrm-5-is", "CT"], ["small-laser-is", "HD"], ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LT"], ["jump-jet-is", "RT"]],
    slips: [
      NOT_CANON,
      undetermined("the sheet jumps 6 on a walk of 3, and the rules allow no more jump than walk. The six jets are kept, the jump check reports them, and a shared map refuses the 'Mech"),
      "The sheet gives the jump jets no location: the legs and side torsos are ours.",
    ],
  },
];

export const OTHER_MAGAZINE_DESIGNS: readonly MagazineSpec[] = [...STARDATE_MECHS, ...VEHICLES, ...WHITE_WOLF];

/** The two items White Wolf 9 prints. The issue gives no year, price or Battle Value for either; the year is the floor of 3025, marked inferred.
 * It gives the sonic cannon no range either, so the ranges are ours, from how sound travels. Above 20 kHz the air swallows about half a decibel a meter (45 dB, all but a thirty-thousandth, in three hexes)
 * and a beam from a 30 cm muzzle opens some 4 degrees to each side, where a laser's stays a point. Sea water swallows about a hundred and fifty times less, and passes some 12% of the sound into steel where
 * air passes 0.004%. So the cannon reaches less far than the large laser in air, as far as it in water, and does nothing in a vacuum. The damage and the heat stay as printed. */
export const OTHER_MAGAZINE_ROWS: EquipmentGroup[] = [
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: { book: "White Wolf Magazine 9", page: 44 }, availability: [{ from: 3025 }] },
    items: [
      {
        id: "sonic-cannon-is", name: "Sonic Cannon", tons: 5, slots: 2, type: "DE", heat: 5, damage: "10", range: [0, 3, 6, 9], directFire: true,
        printedNote:
          "The magazine prints no range, so the ranges are ours: 3/6/9 in air, which swallows and spreads high sound; 5/10/15 when both the cannon and its target are under water, which carries it well; none in a vacuum, which carries no sound. As printed: on a hit, roll 2D6: 10 or more is also an internal critical hit. A hit to the head wounds the pilot once, as a fall does. After about a year of use the cannon fires only on a 7 or more, rolled for each shot.",
      },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: { book: "White Wolf Magazine 9", page: 42 }, availability: [{ from: 3025 }] },
    items: [{ id: "housing-frame-is", name: "Housing Frame", aliases: ["Jack Housing Frame"], tons: 3.5, slots: 2, locations: ["CT"] }],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "page", units: ["aero"], yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: { book: "Stardate Vol. 3 No. 2", page: 91 }, availability: [{ from: 3025 }] },
    items: [
      {
        id: "slayer-grenade-launcher-is", bayClass: "SRM", name: "Slayer Grenade Launcher", aliases: ["Krupps Invicta grenade launcher"], tons: 0.5, slots: 1, type: "DB", heat: 0, damage: "2", range: [0, 3, 6, 9], by: { aero: { rangeClass: "Short" } },
        printedNote:
          "The door gun of the Wombat, whose sheet gives its weight and its one critical space. It is a grenadier's hand weapon: Stardate Vol. 3 No. 1 (p. 30) gives it the damage and the ranges of a short-range missile launcher and clips of five grenades. No page prints its heat or its shots to a ton for a mounted one: no heat, one grenade a shot, 100 to a ton (as many as a ton holds of the missiles of an SRM 2) and the SRM bay class are ours.",
      },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: { book: "Stardate Vol. 3 No. 5", page: 324 }, availability: [{ from: 2602 }] },
    items: [
      {
        id: "smoke-projector-is", name: "Smoke Projector", aliases: ["Krupps-Invicta smoke projector"], tons: 0, slots: 1,
        printedNote: "It throws a smoke shell up to one hex (30 meters). The smoke is full of metal and weakens laser fire; the article prints no figure for that, no number of shells and no weight. Stardate Vol. 3 No. 6 (p. 474) has rules for metallic smoke; see the Metallic Smoke rounds.",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", checked: "page", units: ["aero"], tons: 1, slots: 1, yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: { book: "Stardate Vol. 3 No. 2", page: 91 }, availability: [{ from: 3025 }] },
    items: [{ id: "ammo-slayer-grenade-launcher-is", name: "Slayer Grenade Launcher Ammo", shotsPerTon: 100, printedNote: "The page prints the two tons of grenades and not their number: 100 to a ton is ours." }],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: COOLANT_PACK.cite, availability: [{ from: 3025 }] },
    items: [{ id: COOLANT_PACK.id, name: "Coolant Backpack", aliases: ["Coolant Pack"], tons: COOLANT_PACK.tons, slots: 0, locations: ["CT"], printedNote: `Worn on the back, so it takes no critical space (our reading: the page prints none). It counts as 9 heat sinks and takes 30% off every speed, rounded down. ${COOLANT_PACK_RULES}` }],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: BLOWOUT_MAGAZINE.cite, availability: [{ from: 3025 }] },
    items: [{ id: BLOWOUT_MAGAZINE.id, name: "Blowout Magazine", aliases: ["Blowout Magazine Kit"], tons: 0, slots: 0, printedNote: `One kit for each ton of ammunition, in the location of the ammunition. The page prints a price and neither weight nor critical spaces, so it takes none of either (our reading). ${BLOWOUT_MAGAZINE_RULES}` }],
  },
  {
    // Metallic smoke. The page dates such smoke to 1997; the rounds start with the weapons that fire them, as the later smoke rounds do. A ton carries the weapon's standard shots: a smoke round weighs what an ordinary one does.
    defaults: { kind: "ammunition", techBase: "inner-sphere", checked: "page", units: ["mech", "industrialmech", "vehicle"], tons: 1, slots: 1, yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: METALLIC_SMOKE_CITE, printedNote: METALLIC_SMOKE_RULES },
    items: [
      { id: "ammo-metallic-smoke-srm-is", name: "Metallic Smoke SRM Ammo", feeds: ["srm", "mml"], availability: [{ from: 2370 }] },
      { id: "ammo-metallic-smoke-lrm-is", name: "Metallic Smoke LRM Ammo", feeds: ["lrm", "mml"], availability: [{ from: 2333 }] },
      { id: "ammo-metallic-smoke-ac-is", name: "Metallic Smoke Autocannon Ammo", feeds: ["ac"], availability: [{ from: 2250 }] },
      { id: "grenade-metallic-smoke-is", name: "Metallic Smoke Grenade", availability: [{ from: 1997 }], choiceFor: ["vehicular-grenade-launcher"] },
    ],
  },
];
