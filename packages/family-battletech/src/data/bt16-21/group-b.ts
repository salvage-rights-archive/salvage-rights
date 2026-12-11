// Slice B of the BattleTechnology issues 16-21 and the Special Editions (see data/battletechnology-16-21.ts): issues 18 and 19 (both 1992).
// Issue 18 (cover date January 3052): the Bushido and Achilles, two UrbanMech modifications and the SuburbanMech. Issue 19 (May-June 3052): the Snowfire task force's nine 'Mechs,
// the three modular vehicle families (one chassis per base, each package a variant) and the Sky Ranger and Gryphon sheets. Every figure was read on the page image against the
// sheet; pages cited are the printed ones (the printed page is the PDF page less two).
import type { EquipmentGroup } from "../../rules/catalog";
import type { MagazineMechSpec, MagazineSpec, MagazineVehicleSpec } from "../battletechnology-designs";
import { battletechnologyBook } from "../battletechnology-books";
import { corrected, undetermined } from "../print-correction";

const OLD_SINKS = "The sheet weighs its heat sinks with ten free (the old convention); the app counts the free sinks by the book of the edition it builds the unit under, so the spare tonnage under the current books is a rules note, not a refusal.";

const MECHS: readonly MagazineMechSpec[] = [
  {
    // Issue 18, p. 47. A PPC in the right torso, a large laser in the left, a medium laser in each arm, a small laser facing the rear from each side torso, the katana blade in the right arm, four jump jets in the legs.
    family: "mech", issue: "18", page: 47, chassis: "Bushido", model: "BSD-7K", tons: 75, engine: 300, heatSinks: 15, armorFactor: 232,
    armor: { HD: 9, CT: { front: 30, rear: 16 }, LT: { front: 20, rear: 12 }, RT: { front: 20, rear: 12 }, LA: 24, RA: 24, LL: 32, RL: 32 },
    mounts: [
      ["ppc-is", "RT"], ["large-laser-is", "LT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["small-laser-is", "RT", 1, true], ["small-laser-is", "LT", 1, true],
      ["sword-is", "RA"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    slips: [
      undetermined("the sheet prints an armor factor of 232 (14.5 tons); its locations add to 231. The rules do not say which point is the slip, so the print is kept: the record carries the 231 points and the 14.5 tons."),
      OLD_SINKS,
    ],
  },
  {
    // Issue 18, p. 49 (the text is on p. 48). Three Gauss rifles (right torso, right arm, left torso) with 40 rounds, three medium lasers (head, right torso, one facing the rear), three machine guns, an anti-missile system. No jump jets.
    family: "mech", issue: "18", page: 49, chassis: "Achilles", model: "ACH-09S", tons: 100, engine: 200, heatSinks: 10, armorFactor: 304,
    armor: { HD: 9, CT: { front: 47, rear: 14 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["gauss-rifle-is", "RT"], ["gauss-rifle-is", "RA"], ["ammo-gauss-rifle-is", "RT", 3], ["gauss-rifle-is", "LT"], ["ammo-gauss-rifle-is", "CT", 2],
      ["medium-laser-is", "HD"], ["medium-laser-is", "RT"], ["medium-laser-is", "RT", 1, true], ["machine-gun-is", "LA", 2], ["machine-gun-is", "LT"], ["ammo-machine-gun-half-is", "LT"],
      ["ams-is", "LT"], ["ammo-ams-is", "LT"],
    ],
    slips: [
      undetermined("the sheet's parts add to 99.0 tons, a ton under the 100 it prints. The armor line says the plating is fitted with CASE and the text names a twin laser, but the weapon table lists no CASE and no twin laser (it has three medium lasers where the text lists two and the twin), so no figure is invented to fill the ton; the record follows the weapon table."),
      "The page footer reads November 3051 (a leftover of the issue before); the sheet is the one in the January 3052 issue.",
      OLD_SINKS,
    ],
  },
  {
    // Issue 18, p. 51. The first of the two UrbanMech refits: a large laser in the right arm, an SRM 4 in each side torso with 25 rounds, four jump jets (two a side torso), a 120 engine for 4 walking MP.
    family: "mech", issue: "18", page: 51, chassis: "UrbanMech (Mod)", model: "UM-R60 Design 1", tons: 30, engine: 120, heatSinks: 10, armorFactor: 96,
    armor: { HD: 9, CT: { front: 11, rear: 8 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: 10, RA: 10, LL: 12, RL: 12 },
    mounts: [["large-laser-is", "RA"], ["srm-4-is", "RT"], ["srm-4-is", "LT"], ["ammo-srm-4-is", "RT"], ["jump-jet-is", "RT", 2], ["jump-jet-is", "LT", 2]],
    slips: [OLD_SINKS],
  },
  {
    // Issue 18, p. 52. The second refit (the Winslow retrofit): a PPC and two machine guns in the right arm, a small laser and two machine guns in the left, a machine gun in each side torso with a half ton of rounds, two jump jets, a 60 engine for 2 walking MP.
    family: "mech", issue: "18", page: 52, chassis: "UrbanMech (Mod)", model: "UM-R60 Design 2", tons: 30, engine: 60, heatSinks: 13, armorFactor: 104,
    armor: { HD: 9, CT: { front: 11, rear: 8 }, LT: { front: 9, rear: 5 }, RT: { front: 9, rear: 5 }, LA: 10, RA: 10, LL: 14, RL: 14 },
    mounts: [
      ["ppc-is", "RA"], ["small-laser-is", "LA"], ["machine-gun-is", "RA", 2], ["ammo-machine-gun-half-is", "RT"], ["machine-gun-is", "LA", 2], ["machine-gun-is", "RT"], ["machine-gun-is", "LT"],
      ["jump-jet-is", "CT", 2],
    ],
    slips: [
      corrected("the sheet gives the pair of machine guns in the left arm one slot; two machine guns take two (the right arm's pair is printed with two), which the record carries"),
      OLD_SINKS,
    ],
  },
  {
    // Issue 18, p. 55 (the text is on p. 54). The Phoenix refit of the UrbanMech: a PPC in the right arm, two medium lasers in the left torso, a small laser in the left arm, three jump jets (centre and side torsos), a 90 engine.
    family: "mech", issue: "18", page: 55, chassis: "SuburbanMech", model: "UM-R690", tons: 30, engine: 90, heatSinks: 13, armorFactor: 96,
    armor: { HD: 9, CT: { front: 11, rear: 8 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: 10, RA: 10, LL: 12, RL: 12 },
    mounts: [["ppc-is", "RA"], ["medium-laser-is", "LT", 2], ["small-laser-is", "LA"], ["jump-jet-is", "CT"], ["jump-jet-is", "LT"], ["jump-jet-is", "RT"]],
    slips: [
      "The title and text of the article call the 'Mech the UM-R90; the stat block prints UM-R690, which is taken. The text says the sheet has two heat sinks more than the UrbanMech's ten and the sheet counts thirteen (three more, which its 3 tons need to make the 30), so the sheet is kept.",
      "The text puts both medium lasers in the torsos; the sheet puts both in the left torso, which is kept.",
      OLD_SINKS,
    ],
  },
  // ---- Issue 19 ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
  {
    // Issue 19, p. 30. The assault 'Mech of the Mitsou Force: a Gauss rifle in each arm, seven medium lasers (two facing the rear), a Guardian ECM suite, a C3 slave in the head, three jump jets.
    family: "mech", issue: "19", page: 30, chassis: "Boomer", model: "BMR-100", tons: 100, engine: 300, engineType: "xl", heatSinkType: "double", heatSinks: 12, armorFactor: 304,
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    armor: { HD: 9, CT: { front: 45, rear: 16 }, LT: { front: 31, rear: 11 }, RT: { front: 31, rear: 11 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["c3-computer-slave-is", "HD"], ["guardian-ecm-suite-is", "LT"], ["medium-laser-is", "LT"], ["medium-laser-is", "CT"], ["medium-laser-is", "RT", 3], ["medium-laser-is", "LT", 1, true], ["medium-laser-is", "RT", 1, true],
      ["gauss-rifle-is", "RA"], ["ammo-gauss-rifle-is", "RT", 4], ["gauss-rifle-is", "LA"], ["ammo-gauss-rifle-is", "LT", 4], ["jump-jet-is", "RL"], ["jump-jet-is", "LL"], ["jump-jet-is", "CT"],
    ],
    slips: [
      "The stat line under the sheet (tons, arm damage, damage, range, movement points, special) is cut off and blank, so none is carried.",
    ],
  },
  {
    // Issue 19, p. 31. The command 'Mech of a task force lance: a Gauss rifle in the left arm, a C3 master in the right torso, a Guardian ECM suite, seven medium lasers (one facing the rear), a small laser facing the rear in the head, four jump jets.
    family: "mech", issue: "19", page: 31, chassis: "Kangaroo", model: "KGR-00", tons: 85, engine: 340, engineType: "xl", heatSinkType: "double", heatSinks: 13, armorFactor: 256,
    armor: { HD: 9, CT: { front: 42, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: 28, RA: 28, LL: 33, RL: 33 },
    mounts: [
      ["gauss-rifle-is", "LA"], ["ammo-gauss-rifle-is", "LT", 4], ["guardian-ecm-suite-is", "CT"], ["c3-computer-master-is", "RT"], ["medium-laser-is", "RT", 3], ["medium-laser-is", "RT", 1, true],
      ["medium-laser-is", "LT", 3], ["small-laser-is", "HD", 1, true], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    slips: [
      corrected("the sheet weighs the 13 double heat sinks at 4 tons; the engine's ten ride free (as the other sheets of the issue weigh theirs), so the three outside it weigh 3, which the record carries and which makes the parts add up to the 85 tons (the print adds to 86)"),
      "The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried.",
    ],
  },
  {
    // Issue 19, p. 32. The fire-support 'Mech of the lance: four medium lasers in the arms, two facing the rear from the centre torso, an LRM 15 with Artemis IV, a ton of rounds and CASE in each side torso, a C3 slave in the head, four jump jets.
    family: "mech", issue: "19", page: 32, chassis: "Wombat", model: "KGR-W0", tons: 85, engine: 340, engineType: "xl", heatSinkType: "double", heatSinks: 14, armorFactor: 256,
    armor: { HD: 9, CT: { front: 42, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: 28, RA: 28, LL: 33, RL: 33 },
    mounts: [
      ["c3-computer-slave-is", "HD"], ["medium-laser-is", "RA", 2], ["medium-laser-is", "LA", 2], ["medium-laser-is", "CT", 2, true], ["artemis-iv-is", "RT"], ["lrm-15-is", "RT"], ["ammo-lrm-15-is", "RT", 4],
      ["case-is", "RT"], ["artemis-iv-is", "LT"], ["lrm-15-is", "LT"], ["ammo-lrm-15-is", "LT", 4], ["case-is", "LT"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    slips: ["The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried."],
  },
  {
    // Issue 19, p. 33. The close-assault 'Mech: an ER large laser and a large laser in each side torso, a rear medium laser each side, a Guardian ECM suite, a C3 slave, a small laser facing the rear in the head, four jump jets, 21 double sinks.
    family: "mech", issue: "19", page: 33, chassis: "Wallaby", model: "KGR-WA", tons: 85, engine: 340, engineType: "xl", heatSinkType: "double", heatSinks: 21, sinksUnplaced: 3, armorFactor: 256,
    armor: { HD: 9, CT: { front: 42, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: 28, RA: 28, LL: 33, RL: 33 },
    mounts: [
      ["c3-computer-slave-is", "HD"], ["guardian-ecm-suite-is", "LT"], ["er-large-laser-is", "RT"], ["large-laser-is", "RT"], ["medium-laser-is", "RT", 1, true], ["er-large-laser-is", "LT"], ["large-laser-is", "LT"],
      ["medium-laser-is", "LT", 1, true], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    unplaced: [["small-laser-is", "HD", 1, true]],
    slips: [
      "The sheet places none of its heat sinks. The engine holds 13 of the 21 double sinks; the free slots hold five of the other eight, and the other three stay unplaced.",
      undetermined("the sheet puts the C3 slave and a small laser facing the rear in the head, which has one free slot beside its cockpit and sensors: the C3 slave takes it and the small laser stays unplaced there."),
      corrected("the sheet prints each arm's armor as 18; its locations then add to 236, not the 256 points (16 tons) it prints, and the other two 85-ton sheets of the issue print 28, the arm's most, which makes 256, which the record carries"),
      "The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried.",
    ],
  },
  {
    // Issue 19, p. 33. The light command 'Mech: a large laser and a C3 master in the right arm, a Guardian ECM suite and a Beagle probe in the left torso, seven medium lasers (one facing the rear), five jump jets.
    family: "mech", issue: "19", page: 33, chassis: "Joey", model: "KGR-000", tons: 55, engine: 275, engineType: "xl", heatSinkType: "double", heatSinks: 12, armorFactor: 176,
    armor: { HD: 9, CT: { front: 26, rear: 9 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 16, RA: 16, LL: 24, RL: 24 },
    mounts: [
      ["large-laser-is", "RA"], ["c3-computer-master-is", "RA"], ["guardian-ecm-suite-is", "LT"], ["beagle-active-probe-is", "LT"], ["medium-laser-is", "RT", 3], ["medium-laser-is", "LT", 3], ["medium-laser-is", "LT", 1, true],
      ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "CT"],
    ],
    slips: [
      corrected("the sheet gives the Beagle probe 1.5 slots, which no item takes; it takes two, which the record carries"),
      "The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried.",
    ],
  },
  {
    // Issue 19, p. 34. The Joey's twin with an ER large laser: a C3 slave in the head, a Guardian ECM suite in the left torso and a Beagle probe in the right, eight medium lasers (two facing the rear), five jump jets.
    family: "mech", issue: "19", page: 34, chassis: "Bandicoot", model: "KGR-BCT", tons: 55, engine: 275, engineType: "xl", heatSinkType: "double", heatSinks: 15, armorFactor: 176,
    armor: { HD: 9, CT: { front: 26, rear: 9 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 16, RA: 16, LL: 24, RL: 24 },
    mounts: [
      ["er-large-laser-is", "RA"], ["c3-computer-slave-is", "HD"], ["guardian-ecm-suite-is", "LT"], ["beagle-active-probe-is", "RT"], ["medium-laser-is", "RT", 3], ["medium-laser-is", "LT", 3],
      ["medium-laser-is", "CT", 1, true], ["medium-laser-is", "RT", 1, true], ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "CT"],
    ],
    slips: [
      corrected("the sheet gives the Beagle probe 1.5 slots, which no item takes; it takes two, which the record carries"),
      "The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried.",
    ],
  },
  {
    // Issue 19, p. 34. The Gauss version of the lance's scout: a Gauss rifle in the right arm with 24 rounds, a C3 slave, three medium lasers in the left torso, five jump jets.
    family: "mech", issue: "19", page: 34, chassis: "Striped Bandicoot", model: "KGY-BCS", tons: 55, engine: 275, engineType: "xl", heatSinkType: "double", heatSinks: 10, armorFactor: 176,
    armor: { HD: 9, CT: { front: 26, rear: 9 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 16, RA: 16, LL: 24, RL: 24 },
    mounts: [
      ["gauss-rifle-is", "RA"], ["ammo-gauss-rifle-is", "RT", 3], ["c3-computer-slave-is", "HD"], ["medium-laser-is", "LT", 3], ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "CT"],
    ],
    slips: [
      corrected("the sheet weighs the 24 Gauss rounds at 3.5 tons in 4 slots; a ton holds 8 rounds, so 24 weigh 3 and take 3 slots, which the record carries and which makes the parts add up to the 55 tons (the print adds to 55.5)"),
      "The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried.",
    ],
  },
  {
    // Issue 19, p. 35. The missile boat of the lance: an LRM 15 and 16 rounds in each side torso, a medium laser in each of three locations, a C3 slave, five jump jets.
    family: "mech", issue: "19", page: 35, chassis: "Dwarf Wombat", model: "KGY-WBT", tons: 55, engine: 275, engineType: "xl", heatSinkType: "double", heatSinks: 10, armorFactor: 176,
    armor: { HD: 9, CT: { front: 26, rear: 9 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 16, RA: 16, LL: 24, RL: 24 },
    mounts: [
      ["c3-computer-slave-is", "HD"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["medium-laser-is", "CT"], ["lrm-15-is", "LT"], ["ammo-lrm-15-is", "LT", 2], ["lrm-15-is", "RT"], ["ammo-lrm-15-is", "RT", 2],
      ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "CT"],
    ],
    slips: [
      corrected("the sheet gives the single jump jet in the centre torso 2 slots; one jet takes one, which the record carries"),
      "The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried.",
    ],
  },
  {
    // Issue 19, p. 35. The 30-ton scout: a C3 slave in the head, a Beagle probe in the left torso, a medium laser in each of three locations, a small laser, 240 XL for 8 walking MP, six jump jets (three rows of two).
    family: "mech", issue: "19", page: 35, chassis: "Kookaburra", model: "KBA-01", tons: 30, engine: 240, engineType: "xl", heatSinkType: "double", heatSinks: 10, armorFactor: 104,
    armor: { HD: 9, CT: { front: 14, rear: 5 }, LT: { front: 9, rear: 5 }, RT: { front: 9, rear: 5 }, LA: 10, RA: 10, LL: 14, RL: 14 },
    mounts: [
      ["c3-computer-slave-is", "HD"], ["beagle-active-probe-is", "LT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["medium-laser-is", "CT"], ["small-laser-is", "CT"],
      ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2],
    ],
    unplaced: [["jump-jet-is", "CT", 2]],
    slips: [
      corrected("the sheet weighs the internal structure at 5.5 tons; a 30-ton frame's is 3, which the record carries"),
      corrected("the sheet gives the Beagle probe 1.5 slots, which no item takes; it takes two, which the record carries"),
      undetermined("the sheet prints 8 jumping MP but lists three rows of two jets (six jets, 3 tons); eight jets would weigh 4. Its parts add to 33 tons as printed (30.5 with the rules' structure), so it closes at 30 in no reading and the rules do not say which figure is the slip: the print's six jets are kept, so the record jumps 6, and the weight check reports the half ton over."),
      undetermined("the sheet puts a medium laser, a small laser and two jump jets in the centre torso, which has two free slots beside the extralight engine and the gyro: the items that do not fit stay unplaced there."),
      "The stat line under the sheet (arm damage, damage, range, movement points, special) is not carried.",
    ],
  },
];

/** Costs printed with the vehicle packages stay in the slip text: the app prices a unit from its parts and keeps no price of the magazine's. */
const price = (cost: string): string => `The sheet prints a price of ${cost} C-bills for the package with its base; the app prices a unit from its parts, so the sheet's price is kept here only.`;

const ENGINE_XL = corrected("the sheet weighs the 300 XL engine at 14.25 tons; the rules shield a fusion engine and take its weight up to the half ton, 14.5, which the record carries");
const HOVER_ENGINE = undetermined("the sheet's base engine is the Omni 175 of 10.5 tons, a larger rating than the 165 the cruising speed of 8 needs, and the app derives the rating from the cruising speed; the record's 165 engine weighs the hover minimum, a fifth of the tonnage (10 tons), half a ton under the print, which a book that asks every ton used reports. The rules do not say which is the slip, and the sheet's own editor's note calls the 165 engine legal.");
const TURRET_ROUNDS = (printed: string, rules: string): string =>
  `The sheet's turret of ${printed} tons is what the older books' rule gives; the Total Warfare and Core Rulebook rule takes a turret up to the half ton (${rules}), half a ton more, and their weight check reports the half ton over. The rules do not say which is the slip.`;

const T100 = { family: "vehicle", issue: "19", page: 36, chassis: "100-Ton Tracked Vehicle", tons: 100, motive: "tracked", cruise: 3, engine: "xl", turret: true } as const;
const T75 = { family: "vehicle", issue: "19", page: 37, chassis: "75-Ton Tracked Tank", tons: 75, motive: "tracked", cruise: 4, engine: "xl", turret: true } as const;
const H50 = { family: "vehicle", issue: "19", page: 38, chassis: "50-Ton Hover Vehicle", tons: 50, motive: "hover", cruise: 8, engine: "standard" } as const;
const ml = (count: number, location = "t"): MagazineVehicleSpec["mounts"] => Array.from({ length: count }, () => ["medium-laser-is", location] as const);

const VEHICLES: readonly MagazineVehicleSpec[] = [
  // ---- The 100-ton tracked family (p. 36) ----
  {
    ...T100, model: "Sniper Mobile Artillery", armor: { f: 48, l: 44, r: 44, b: 44, t: 44 }, armorTons: 14, heatSinks: 12,
    mounts: [["sniper-artillery-is", "f"], ["ammo-sniper-artillery-is", "body", 20], ...ml(4), ["cargo-standard-is", "body", 10]],
    slips: [
      ENGINE_XL,
      corrected("the sheet prints the turret at 0.4 tons; a tenth of the 4 tons it holds is 0.4, which the rules take up to the half ton, 0.5, which with the engine makes the parts add up to the 100 tons (the print adds to 99.65)"),
      price("13,752,000"),
    ],
  },
  {
    ...T100, model: "Long Tom Mobile Artillery", armor: { f: 48, l: 44, r: 44, b: 44, t: 44 }, armorTons: 14, heatSinks: 12,
    mounts: [["long-tom-artillery-is", "f"], ["ammo-long-tom-artillery-is", "body", 20], ...ml(4)],
    slips: [
      ENGINE_XL,
      corrected("the sheet prints the turret at 0.4 tons; a tenth of the 4 tons it holds is 0.4, which the rules take up to the half ton, 0.5, which with the engine makes the parts add up to the 100 tons (the print adds to 99.65)"),
      price("14,212,000"),
    ],
  },
  {
    ...T100, model: "Arrow IV Mobile Artillery", armor: { f: 48, l: 48, r: 48, b: 48, t: 48 }, armorTons: 15, heatSinks: 15,
    mounts: [["arrow-iv-is", "f"], ["ammo-arrow-iv-is", "body", 30], ...ml(5)],
    slips: [
      ENGINE_XL,
      price("14,825,000"),
    ],
  },
  {
    ...T100, model: "Cargo Carrier (100 t)", armor: { f: 48, l: 44, r: 44, b: 44, t: 44 }, armorTons: 14, heatSinks: 15,
    mounts: [...ml(5), ["cargo-standard-is", "body", 46]],
    slips: [
      ENGINE_XL,
      undetermined("the sheet lists no cargo line, but its package tonnage of 70.5 leaves 46 tons beyond the 24.5 of its printed parts; the record carries those 46 tons as cargo space, which makes the parts add up to the 100 tons"),
      price("13,005,000"),
    ],
  },
  {
    ...T100, model: "Anti-Air or Anti-'Mech (100 t)", armor: { f: 56, l: 48, r: 48, b: 48, t: 48 }, armorTons: 15.5, heatSinks: 38,
    mounts: [["ppc-is", "t"], ["ppc-is", "t"], ...ml(6), ["lrm-5-is", "f"], ["ammo-lrm-5-is", "body", 2], ["tag-is", "t"]],
    slips: [
      ENGINE_XL,
      TURRET_ROUNDS("2.0", "2.5"),
      price("14,302,000"),
    ],
  },
  {
    ...T100, model: "Improved Anti-Air or Anti-'Mech (100 t)", armor: { f: 64, l: 48, r: 48, b: 48, t: 48 }, armorTons: 16, heatSinks: 15,
    mounts: [["gauss-rifle-is", "t"], ["gauss-rifle-is", "t"], ["ammo-gauss-rifle-is", "body", 10], ...ml(5), ["tag-is", "t"]],
    slips: [
      ENGINE_XL,
      TURRET_ROUNDS("3.5", "4.0"),
      price("14,775,000"),
    ],
  },
  // ---- The 75-ton tracked family (p. 37) ----
  {
    ...T75, model: "Assault Tank", armor: { f: 48, l: 48, r: 48, b: 48, t: 48 }, armorTons: 15, heatSinks: 17,
    mounts: [["gauss-rifle-is", "t"], ["ammo-gauss-rifle-is", "body", 5], ...ml(5), ["cargo-standard-is", "body", 10]],
    slips: [
      ENGINE_XL,
      corrected("the sheet weighs the 40 Gauss rounds at 7 tons; a ton holds 8 rounds, so 40 weigh 5, which the record carries and which makes its weapons and turret add up to the 27 tons the sheet prints for the package"),
      undetermined("the sheet also lists 10 tons of cargo, which its package tonnage of 27.0 does not hold (the weapons, rounds and turret already make 27); the rules do not say which figure is the slip, so the cargo is kept as printed and the weight check reports the record 10 tons over"),
      price("12,055,750"),
    ],
  },
  {
    ...T75, model: "Field Tank", armor: { f: 48, l: 48, r: 48, b: 48, t: 48 }, armorTons: 15, heatSinks: 19,
    mounts: [["ppc-is", "t"], ["lrm-15-is", "t"], ["ammo-lrm-15-is", "body", 6], ["medium-laser-is", "t"], ["small-laser-is", "r"], ["small-laser-is", "l"], ["small-laser-is", "b"]],
    slips: [
      ENGINE_XL,
      corrected("the sheet prints 46 rounds of LRM 15 in a 6-ton bin; rounds are carried by the whole ton, 8 to the ton, so the 6 tons hold 48, which the record carries"),
      undetermined("the sheet prints a package tonnage of 27.0 but its parts add to 26.0; the rules do not say which part is the slip, so no figure is invented to make up the ton. The price printed here, 12,322,625, is the one the unit list of the same page gives the Support Tank (it gives the Field Tank 12,178,650), so the price is undetermined too"),
      price("12,322,625"),
    ],
  },
  {
    ...T75, model: "Support Tank", armor: { f: 48, l: 48, r: 48, b: 48, t: 48 }, armorTons: 15, heatSinks: 17,
    mounts: [["lrm-15-is", "f"], ["lrm-15-is", "f"], ["ammo-lrm-15-is", "body", 7], ...ml(5)],
    slips: [
      ENGINE_XL,
      undetermined("the sheet's base and package add to 74.25 tons, under the 75 it prints; with the rules' engine the record is half a ton under, which a book that asks every ton used reports. The rules do not say which part is the slip, so no figure is invented to fill it"),
      "The sheet prints no price for this package; the unit list of the same page gives 12,322,625 C-bills for a Support Tank.",
    ],
  },
  // ---- The 50-ton hover family (p. 38) ----
  {
    ...H50, model: "Infantry Carrier", turret: true, armor: { f: 32, l: 24, r: 24, b: 24, t: 32 }, armorTons: 8.5, heatSinks: 12,
    mounts: [...ml(4), ["compartment-infantry-is", "body", 12]],
    slips: [
      HOVER_ENGINE,
      corrected("the sheet prints the armor at 14.0 tons for 136 points, which need 8.5, and the package tonnage of 26.9 adds up only with 8.5, which the record carries"),
      corrected("the sheet prints the turret at 0.4 tons; the rules take it up to the half ton, 0.5, which the record carries"),
      "Where a book's list lacks the infantry compartment (a TechManual item) the equipment check says so; the sheet's 4 platoons of infantry in 12 tons of compartment are kept",
      price("1,918,668"),
    ],
  },
  {
    ...H50, model: "Cargo Carrier (50 t)", turret: true, armor: { f: 32, l: 24, r: 24, b: 24, t: 32 }, armorTons: 8.5, heatSinks: 10,
    mounts: [...ml(3), ["cargo-standard-is", "body", 15]],
    slips: [
      HOVER_ENGINE,
      corrected("the sheet prints the armor at 14.0 tons for 136 points, which need 8.5, and the package tonnage of 26.8 adds up only with 8.5, which the record carries"),
      corrected("the sheet prints the turret at 0.3 tons; the rules take it up to the half ton, 0.5, which the record carries"),
      price("1,829,668"),
    ],
  },
  {
    ...H50, model: "M.A.S.H.", turret: true, armor: { f: 24, l: 16, r: 16, b: 16 }, armorTons: 14, heatSinks: 10,
    mounts: [...ml(3), ["hospital-equipment-is", "body", 18]],
    slips: [
      HOVER_ENGINE,
      corrected("the sheet prints the turret at 0.3 tons; the rules take it up to the half ton, 0.5, which the record carries"),
      undetermined("the sheet prints the armor at 14.0 tons for 72 points (4.5 tons), and its package tonnage of 27.0 matches neither (its parts add to 25.8 with 4.5); the rules do not say which figure is the slip, so the print is kept: the record carries the 72 points and the 14.0 tons, and the weight check reports it 8 tons over"),
      price("6,529,668 (5,000,000 of it medical equipment)"),
    ],
  },
  {
    ...H50, model: "Arrow IV Artillery (50 t)", turret: false, armor: { f: 40, l: 24, r: 24, b: 24 }, armorTons: 7, heatSinks: 10,
    mounts: [["arrow-iv-is", "f"], ["ammo-arrow-iv-is", "body", 5]],
    slips: [
      HOVER_ENGINE,
      corrected("the sheet prints the armor at 14.0 tons for 112 points, which need 7.0, and the package tonnage of 27.0 adds up only with 7.0, which the record carries"),
      price("2,606,668"),
    ],
  },
  {
    ...H50, model: "Anti-Air (50 t)", turret: true, armor: { f: 56, l: 48, r: 48, b: 48, t: 48 }, armorTons: 10, heatSinks: 18,
    mounts: [...ml(6), ["lrm-5-is", "f"], ["ammo-lrm-5-is", "body", 2], ["tag-is", "t"]],
    slips: [
      HOVER_ENGINE,
      corrected("the sheet prints the turret at 0.6 tons; a tenth of the 7 tons it holds, up to the half ton, is 1.0, which the record carries"),
      undetermined("the sheet prints the armor at 10.0 tons for 248 points (15.5 tons), and its package tonnage of 26.6 implies 7.0 tons: three readings; the rules do not say which is the slip, so the print is kept: the record carries the 248 points and the 10.0 tons, and the armor and weight checks report them. The unit list prices the Anti-Air hover at 2,174,688, 20 more than the package page"),
      price("2,174,668"),
    ],
  },
  {
    ...H50, model: "Anti-'Mech (50 t)", turret: true, armor: { f: 44, l: 24, r: 24, b: 24, t: 44 }, armorTons: 10, heatSinks: 16,
    mounts: [["large-laser-is", "t"], ["large-laser-is", "t"]],
    slips: [
      HOVER_ENGINE,
      price("2,050,668"),
    ],
  },
  // ---- The scouts (p. 39) ----
  {
    family: "vehicle", issue: "19", page: 39, chassis: "Sky Ranger High Scout Drone Carrier", model: "", tons: 75, motive: "tracked", cruise: 4, engine: "standard", turret: true,
    armor: { f: 48, l: 32, r: 32, b: 24, t: 40 }, armorTons: 11, heatSinks: 10,
    mounts: [...ml(3), ["small-laser-is", "t"], ["sensor-comm-gear-is", "body"], ["drone-carrying-bay-is", "body", 15]],
    slips: ["The sheet prints a final price of 5,000,000 C-bills with its drones (3 tracked and 3 hover drones, to the Technical Readout); the app prices a unit from its parts, so the sheet's price is kept here only, and the drones are not units of the record."],
  },
  {
    family: "vehicle", issue: "19", page: 39, chassis: "Gryphon", model: "GRY-01", tons: 35, motive: "hover", cruise: 9, engine: "standard", turret: true,
    armor: { f: 32, l: 24, r: 24, b: 24, t: 24 }, armorTons: 8, heatSinks: 15,
    mounts: [["scout-sensors-is", "f"], ...ml(2), ["small-laser-is", "t"], ["cargo-standard-is", "body", 1.5]],
    slips: ["The sheet notes a Beagle active probe or TAG may fill the cargo space in future; the cargo space is kept as printed. The composition list of the issue prices a Scout Tank (35 ton), the modified Pegasus, at 1,428,334 C-bills; the app prices a unit from its parts."],
  },
];

/** The designs of this slice, as the stat blocks print them. */
export const DESIGNS: readonly MagazineSpec[] = [...MECHS, ...VEHICLES];

/** New catalog rows this slice needs (rows already in the catalog are reused, never repeated): the vehicle gear of issue 19's M.A.S.H. hover (p. 38), the Sky Ranger (p. 39) and the Gryphon (p. 39), each by the weight its sheet prints and nothing else. */
export const ROWS: EquipmentGroup[] = [
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["vehicle"], yearsInferred: true, availability: [{ from: 1950 }], slots: 1, cite: { book: battletechnologyBook("19"), page: 39 } },
    items: [
      { id: "hospital-equipment-is", name: "Hospital Equipment", tons: "chosen-tons", amount: { unit: "tons", min: 0.5, step: 0.5 }, cite: { book: battletechnologyBook("19"), page: 38 } },
      { id: "sensor-comm-gear-is", name: "Sensor/Comm Gear", tons: 5 },
      { id: "drone-carrying-bay-is", name: "Drone Carrying Bay", tons: "chosen-tons", amount: { unit: "tons", min: 0.5, step: 0.5 } },
      { id: "scout-sensors-is", name: "Sensors (Scout)", tons: 1 },
    ],
  },
];
/** The new rows' listing by the books: [catalog id, printed page, issue id, the issue's year]; a book printed in or after the year lists the row. */
export const ITEMS: readonly (readonly [id: string, page: number, issue: string, year: number])[] = [
  ["hospital-equipment-is", 38, "19", 1992],
  ["sensor-comm-gear-is", 39, "19", 1992],
  ["drone-carrying-bay-is", 39, "19", 1992],
  ["scout-sensors-is", 39, "19", 1992],
];
