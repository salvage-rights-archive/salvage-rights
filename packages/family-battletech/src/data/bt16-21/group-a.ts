// Slice A of the BattleTechnology issues 16-21 and the Special Editions (see data/battletechnology-16-21.ts): issues 16 (December 3050) and 17 (June 3051), both 1992.
import type { EquipmentGroup } from "../../rules/catalog";
import type { MagazineMechSpec, MagazineSpec, MagazineVehicleSpec } from "../battletechnology-designs";
import { battletechnologyBook } from "../battletechnology-books";
import { corrected, undetermined } from "../print-correction";

// Every table here prints "10 Double" or "16(32)" heat sinks with the first ten weighing 0.0, and the app's weight sheet agrees, so no design carries a sink slip. The lines the tables
// print for the engine, the structure, the controls and the turret are often a quarter ton or less off the half ton the rules take them to; each design says so where it matters.

const SAME_ARMOR_SLIP = undetermined(
  "the sheet prints an armor factor of 80 (4.5 tons of ferro-fibrous armor); its locations add to 81. The rules do not say which point is the slip, so the print is kept and the record carries the 81 points.",
);
const WEASEL_PARTS_SLIP = corrected(
  "the sheet weighs the endo steel structure at 1.25 tons and the 250 XL engine at 6.25; the rules take each up to the half ton, 1.5 and 6.5, which the record carries",
);

const MECHS: readonly MagazineMechSpec[] = [
  {
    // Issue 16, p. 54 (sheet), p. 55 (critical hit table), p. 52 (text). The ultra-heavy prototype: a Gauss rifle and a large laser in each arm, an LB 10-X over the centre and left torsos, a Guardian ECM suite,
    // CASE, triple-strength myomer (the table puts a slot in each arm, the head and the left torso), two jump jets and ten double sinks.
    family: "mech", issue: "16", page: 54, chassis: "Rampage", model: "RMP-1C", tons: 100, engine: 200, engineType: "xl", heatSinkType: "double", heatSinks: 10, sinksUnplaced: 2, myomer: "tsm", armorFactor: 280,
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    armor: { HD: 9, CT: { front: 40, rear: 15 }, LT: { front: 30, rear: 12 }, RT: { front: 30, rear: 12 }, LA: 34, RA: 34, LL: 32, RL: 32 },
    mounts: [
      ["gauss-rifle-is", "RA"], ["gauss-rifle-is", "LA"], ["large-laser-is", "RA"], ["large-laser-is", "LA"], ["tsm-is", "RA"], ["tsm-is", "LA"], ["tsm-is", "HD"],
      ["ammo-gauss-rifle-is", "RT", 2], ["ammo-gauss-rifle-is", "LT", 2], ["ammo-lb-10-x-is", "RT", 2], ["guardian-ecm-suite-is", "RT"], ["case-is", "LT"], ["jump-jet-is", "LT", 2],
    ],
    split: [["lb-10-x-ac-is", "CT", 10, "LT", 8, 4]],
    unplaced: [["tsm-is", null, 3]],
    slips: [
      corrected("the sheet weighs the armor at 17.0 tons; its 280 points need 17.5 (the text of the same issue says 17.5), which the record carries"),
      corrected("the sheet weighs the 200 XL engine at 4.25 tons and leaves the internal structure's weight blank; the rules take the engine up to the half ton, 4.5, and give a 100-ton 'Mech 10.0 tons of structure, which with the armor above makes the parts add up to the 100 tons (the print adds to 99.25 with the structure counted)"),
      corrected("the sheet gives each leg 20 points of internal structure; the rules give a 100-ton 'Mech 21 in each, which the record carries"),
      undetermined("the critical hit table shows seven triple-strength myomer slots (two in each arm, one in the head and two in the left torso) against the six of the weapon list, and a head slot is no place for it. The record carries the list's six: one in each arm and one in the head, where the table puts them and there is room, and three with no slot."),
      undetermined("the weapon list puts CASE in the left torso; the table puts it twice in the right torso and none in the left. The record follows the list."),
      undetermined("the table gives the XL engine two slots in each side torso (the rules give three) and the center torso five engine lines against the rules' six; with the rules' slots the left torso is full and the two double heat sinks beyond the engine's, which the table spreads over the right torso and the legs, stay unplaced. The table splits the LB 10-X between the center and left torsos; the rules split only weapons of eight slots or more, and the check says so. The print is kept."),
    ],
  },
  {
    // Issue 16, p. 51 (sheet), p. 50 (text). The 25-ton scout with a pulse laser to the front and small pulse lasers in the arms, a small laser to the rear, an anti-missile system with its rounds and CASE in the
    // right torso, and nine jump jets. No critical slots are printed: the jets go to the legs and torsos.
    family: "mech", issue: "16", page: 51, chassis: "Weasel", model: "WS3-L", tons: 25, engine: 250, engineType: "xl", structure: "endo-steel", armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 10, armorFactor: 80,
    armor: { HD: 9, CT: { front: 11, rear: 5 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: 6, RA: 6, LL: 10, RL: 10 },
    mounts: [
      ["medium-pulse-laser-is", "CT"], ["small-laser-is", "CT", 1, true], ["small-pulse-laser-is", "RA"], ["small-pulse-laser-is", "LA"], ["ams-is", "RT"], ["ammo-ams-is", "RT", 2], ["case-is", "RT"],
      ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LT", 3], ["jump-jet-is", "RT", 2],
    ],
    slips: [
      SAME_ARMOR_SLIP,
      WEASEL_PARTS_SLIP,
      corrected("the sheet weighs the anti-missile system at 1.5 tons in two slots; the Wild Weasel's sheet on the same page and the rules give it half a ton in one slot, which the record carries"),
      corrected("the sheet weighs the anti-missile ammunition at 1.5 tons (18 shots); ammunition is carried by the whole ton, so the record carries two tons, 24 shots"),
      undetermined("with the rules' weights the parts come to over 30 tons, more than five tons over the 25 the sheet prints (its own lines add to 30.5, five and a half over), and the weight check reports it. The rules do not say which part is the slip, so no figure is invented to make up the weight."),
      "The sheet prints no critical slots: the items sit in the locations it names, the nine jump jets in the legs and torsos, and the structure's and the armor's slots in what is free (the armor's last four find no room and stay unplaced).",
    ],
  },
  {
    // Issue 16, p. 51. The Weasel's sister: normal lasers in place of the pulse lasers, no jump jets, a Beagle probe and a Guardian ECM suite, one ton of anti-missile rounds.
    family: "mech", issue: "16", page: 51, chassis: "Wild Weasel", model: "WS3-L2", tons: 25, engine: 250, engineType: "xl", structure: "endo-steel", armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 10, armorFactor: 80,
    armor: { HD: 9, CT: { front: 11, rear: 5 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: 6, RA: 6, LL: 10, RL: 10 },
    mounts: [
      ["medium-laser-is", "CT"], ["small-laser-is", "RA"], ["small-laser-is", "LA"], ["ams-is", "RT"], ["ammo-ams-is", "RT"], ["case-is", "RT"], ["beagle-active-probe-is", "LT"], ["guardian-ecm-suite-is", "RT"],
    ],
    slips: [
      SAME_ARMOR_SLIP,
      WEASEL_PARTS_SLIP,
      undetermined("with those weights the parts come to half a ton over the 25 tons the sheet prints (its own lines add to exactly 25.0), and the weight check reports it. The rules do not say which other part is the slip, so no figure is invented to make up the half ton."),
    ],
  },
  {
    // Issue 17, p. 45 (table), p. 49 (record sheet). The new-tech Titan: two ER PPCs, seven medium pulse lasers (three right torso, two each arm), six SRM 4 (head, centre, two each side torso),
    // a Beagle probe, three jump jets (centre torso, one in each leg), sixteen double sinks, an extralight engine.
    family: "mech", issue: "17", page: 45, chassis: "Titan", model: "TIA-1D", tons: 100, engine: 300, engineType: "xl", heatSinkType: "double", heatSinks: 16, armorFactor: 304,
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["er-ppc-is", "RT"], ["er-ppc-is", "LT"], ["medium-pulse-laser-is", "RT", 3], ["medium-pulse-laser-is", "RA", 2], ["medium-pulse-laser-is", "LA", 2],
      ["srm-4-is", "HD"], ["srm-4-is", "CT"], ["srm-4-is", "RT", 2], ["srm-4-is", "LT", 2], ["ammo-srm-4-is", "RL"], ["ammo-srm-4-is", "LL"], ["beagle-active-probe-is", "LT"],
      ["jump-jet-is", "CT"], ["jump-jet-is", "RL"], ["jump-jet-is", "LL"],
    ],
    slips: [
      corrected("the record sheet prints Jumping 0; the table, the sheet's own critical hit table and the stat block give three jump jets and 3 jumping MP, which the record carries"),
      "The record sheet puts four double heat sink lines in each arm, one slot a line; a double heat sink takes three slots, so the record lays two sinks (six slots) in each arm, as the TIA-2D table of the same issue gives. The text says CASE is carried in both torsos; neither the table nor the sheet shows any (the TIA-1AD kit has it), so the record carries none. The text's Defiance 100T and the table's Defiance 1001 are the same ER PPC.",
    ],
  },
  {
    // Issue 17, p. 46. The Titan variant: the same weapons and armor, the probe and the jump jets listed with other slot counts, and a space allocation chart.
    family: "mech", issue: "17", page: 46, chassis: "Titan", model: "TIA-2D", tons: 100, engine: 300, engineType: "xl", heatSinkType: "double", heatSinks: 16, armorFactor: 304,
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["er-ppc-is", "RT"], ["er-ppc-is", "LT"], ["medium-pulse-laser-is", "RT", 3], ["medium-pulse-laser-is", "RA", 2], ["medium-pulse-laser-is", "LA", 2],
      ["srm-4-is", "HD"], ["srm-4-is", "CT"], ["srm-4-is", "RT", 2], ["srm-4-is", "LT", 2], ["ammo-srm-4-is", "RL"], ["ammo-srm-4-is", "LL"], ["beagle-active-probe-is", "LT"],
      ["jump-jet-is", "CT"], ["jump-jet-is", "RL"], ["jump-jet-is", "LL"],
    ],
    slips: [
      corrected("the table lists the ECM or Beagle probe in one slot and each of the three jump jets in two (2.0 tons each); the space allocation of the same page gives the probe two slots and each jet one, as the rules do, which the record carries"),
      "The sheet's equipment line reads ECM or Beagle probe; the record carries the Beagle probe, and the text says the Guardian ECM suite, of the same weight, can replace it in eight hours.",
    ],
  },
  {
    // Issue 17, p. 47. The upgrade kit for the TIA-1A: its standard 300 engine, no jump jets, fifteen double sinks, the new weapons, an SRM 6 in the centre torso and CASE in both side torsos.
    family: "mech", issue: "17", page: 47, chassis: "Titan Upgrade", model: "TIA-1AD", tons: 100, engine: 300, heatSinkType: "double", heatSinks: 15, armorFactor: 304,
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["er-ppc-is", "RT"], ["er-ppc-is", "LT"], ["medium-pulse-laser-is", "RT", 3], ["medium-pulse-laser-is", "RA", 2], ["medium-pulse-laser-is", "LA", 2],
      ["srm-4-is", "RT", 2], ["srm-4-is", "LT", 2], ["srm-6-is", "CT"], ["ammo-srm-4-is", "RT"], ["ammo-srm-4-is", "LT"], ["ammo-srm-6-is", "LT"], ["case-is", "RT"], ["case-is", "LT"],
    ],
    slips: [
      "The magazine prints the kit as a whole 'Mech (its engine, structure and armor as well as the weapons and sinks it replaces on a TIA-1A), and the record builds it so.",
      corrected("the table prints 1 point of internal structure in each side torso; the rules give a 100-ton 'Mech 21 there, as every other Titan table of the issue prints, which the record carries"),
      undetermined("the table's lines add to 102.0 tons, 2 over the 100 it prints, and the weight check reports it. The rules do not say which line is the slip, so the print is kept and no figure is invented to make up the weight."),
    ],
  },
  {
    // Issue 17, p. 50 (table), p. 51 (record sheet). The unit leader of the NAIS lance: a large pulse laser in the left arm and the right torso, an anti-missile system in the head with two tons of rounds, the C3 master
    // computer in the left torso, four jump jets (two a side torso), endo steel structure and ten double sinks.
    family: "mech", issue: "17", page: 50, chassis: "Pulse Leader", model: "LDR-1A", tons: 50, engine: 200, structure: "endo-steel", heatSinkType: "double", heatSinks: 10, armorFactor: 168,
    armor: { HD: 8, CT: { front: 26, rear: 6 }, LT: { front: 10, rear: 4 }, RT: { front: 10, rear: 4 }, LA: 16, RA: 16, LL: 24, RL: 24 },
    mounts: [
      ["large-pulse-laser-is", "LA"], ["large-pulse-laser-is", "RT"], ["ams-is", "HD"], ["ammo-ams-is", "CT", 2], ["c3-computer-master-is", "LT"], ["jump-jet-is", "LT", 2], ["jump-jet-is", "RT", 2],
    ],
    slips: [
      undetermined("the table prints an armor factor of 168 (10.5 tons, which with its other lines makes the exact 50 tons); its locations add to 148. The rules do not say which points are the slip (168 is reached if the side torsos read 20 in front, but the print does not say so), so the print is kept and the record carries the 148 points, 9.5 tons: it weighs a ton under 50, which the 1998 and Revised books, that bar a total under the tonnage, report."),
      undetermined("the table puts both external double heat sinks in the left torso; the record sheet puts one in each torso. The record follows the sheet, the left torso having no room for both beside the C3 computer."),
    ],
  },
  {
    // Issue 17, p. 52 (table), p. 53 (record sheet). The screening 'Mech: a large pulse laser in the left arm and the centre torso, the C3 slave in the head, five jump jets (two left torso, three right), ferro-fibrous armor and endo steel.
    family: "mech", issue: "17", page: 52, chassis: "Pulsar", model: "PLS-1A", tons: 45, engine: 225, structure: "endo-steel", armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 10, armorFactor: 153,
    armor: { HD: 9, CT: { front: 22, rear: 6 }, LT: { front: 17, rear: 5 }, RT: { front: 17, rear: 5 }, LA: 14, RA: 14, LL: 22, RL: 22 },
    mounts: [
      ["large-pulse-laser-is", "LA"], ["large-pulse-laser-is", "CT"], ["c3-computer-slave-is", "HD"], ["jump-jet-is", "LT", 2], ["jump-jet-is", "RT", 3],
    ],
    slips: [
      corrected("the table prints an armor factor of 161 (9.0 tons of ferro-fibrous armor); its locations add to 153, the most the frame's structure (3, 14, 11, 7 and 11 points) takes, so 161 cannot be placed. The record carries the 153 points, which the same 9 tons hold"),
      undetermined("the table lists a C3 computer (5 slots, 5.0 tons) and 2 tons of anti-missile rounds that the record sheet does not have (its inventory holds the two large pulse lasers and the C3 slave only). With them the table's lines add to 51.75 tons, without them to 44.75, and its Net Free Tons of 0.25 fits only the second sum. The record follows the sheet: a slave unit with no master computer and no anti-missile system."),
    ],
  },
  {
    // Issue 17, p. 54 (table), p. 55 (record sheet). The close-in 'Mech: a hand axe in the left arm, a large pulse laser in the centre torso, a small laser, the C3 slave in the head, five jump jets (two left torso, three right),
    // MASC, ferro-fibrous armor and endo steel.
    family: "mech", issue: "17", page: 54, chassis: "Ranger", model: "RGR-1A", tons: 60, engine: 300, structure: "endo-steel", armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 10, myomer: "masc", armorFactor: 201,
    armor: { HD: 9, CT: { front: 30, rear: 10 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 }, LA: 20, RA: 20, LL: 28, RL: 28 },
    mounts: [
      ["hatchet-is", "LA"], ["large-pulse-laser-is", "CT"], ["small-laser-is", "RT"], ["c3-computer-slave-is", "HD"], ["jump-jet-is", "LT", 2], ["jump-jet-is", "RT", 3],
    ],
    unplaced: [["masc-is", null]],
    slips: [
      corrected("the table prints an armor factor of 206 (11.5 tons of ferro-fibrous armor); its locations add to 201, the most the frame's structure (3, 20, 14, 10 and 14 points) takes, so 206 cannot be placed. The record carries the 201 points, which the same 11.5 tons hold"),
      corrected("the table's lines add to 57.0 tons with its Net Free Tons at 0.0, and the sheet names MASC under its special equipment: the MASC the table leaves out weighs 3.0 tons at 60 (a twentieth of the weight), which makes the parts add up to the 60 tons and fills the table's three free slots. The record carries it with no slot, the sheet placing none"),
      undetermined("the table puts the small laser in the left torso; the record sheet puts it in the right. The record follows the sheet. The magazine's Hand Axe is the catalog's Hatchet, four slots and four tons at 60."),
    ],
  },
];

const VEHICLES: readonly MagazineVehicleSpec[] = [
  {
    // Issue 16, p. 47 (sheet), p. 46 (text). The wheeled urban scout: two SRM 6 and three machine guns in the turret, a machine gun to the front and each side, structural bracing.
    family: "vehicle", issue: "16", page: 47, chassis: "Interloper Urban Scout", model: "URS-12A", heading: "UBS-1C", tons: 35, motive: "wheeled", cruise: 4, engine: "ice", turret: true,
    armor: { f: 30, l: 26, r: 26, b: 20, t: 26 }, armorTons: 8, heatSinks: 0,
    mounts: [
      ["srm-6-is", "t"], ["srm-6-is", "t"], ["ammo-srm-6-is", "body", 2], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["machine-gun-is", "f"], ["machine-gun-is", "r"], ["machine-gun-is", "l"],
      ["ammo-machine-gun-is", "body", 1.5], ["structural-bracing-is", "body"],
    ],
    slips: [
      "The article's heading prints UBS-1C for the design; its sheet prints URS-12A, which is the model code; the heading's UBS-1C is printed text of that page, not a second model code. The text speaks of seven machine guns and eight tons of StarSlab armor; the sheet has six and names the armor Valiant Buckler, and the sheet is taken.",
      corrected("the power plant line names an Interstar 175; the sheet's rating is 120, which the 4 cruising MP of a 35-ton wheeled vehicle give, and which weighs the 8.0 tons the sheet prints"),
      corrected("the sheet weighs the controls at 1.75 tons and the turret at 0.75; the rules take each up to the half ton, 2.0 and 1.0, which the record carries"),
      undetermined("with those weights the parts come to half a ton over the 35 tons the sheet prints (its own lines add to exactly 35.0), and the weight check reports it. The rules do not say which other part is the slip, so no figure is invented to make up the half ton."),
    ],
  },
  {
    // Issue 16, p. 48 (sheet), p. 46 (text). The tracked city tank: an AC/10 and two SRM 6 and three machine guns in the turret, two machine guns to the front, each side and the rear, a compartment for ten troops.
    family: "vehicle", issue: "16", page: 48, chassis: "Mauler Cititank", model: "MCT-5C", tons: 75, motive: "tracked", cruise: 3, engine: "ice", turret: true,
    armor: { f: 42, l: 40, r: 40, b: 35, t: 35 }, armorTons: 12, heatSinks: 0,
    mounts: [
      ["ac-10-is", "t"], ["ammo-ac-10-is", "body", 2], ["srm-6-is", "t"], ["srm-6-is", "t"], ["ammo-srm-6-is", "body", 2], ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["machine-gun-is", "t"],
      ["machine-gun-is", "f"], ["machine-gun-is", "f"], ["machine-gun-is", "r"], ["machine-gun-is", "r"], ["machine-gun-is", "l"], ["machine-gun-is", "l"], ["machine-gun-is", "b"], ["machine-gun-is", "b"],
      ["ammo-machine-gun-is", "body", 2], ["compartment-infantry-is", "body", 1.5],
    ],
    slips: [
      corrected("the power plant line names an InterStar 210; the sheet's rating is 225, which the 3 cruising MP of a 75-ton tracked vehicle give, and which weighs the 20 tons the sheet prints"),
      corrected("the sheet weighs the controls at 3.75 tons and the turret at 1.65; the rules take the controls up to the half ton, 4.0, and the turret to a tenth of the 19.5 tons of weapons it holds, up to the half ton, 2.0, which the record carries"),
      undetermined("with those weights the parts come to a ton and a half over the 75 tons the sheet prints (its own lines add to 75.9), and the weight check reports it. The rules do not say which other part is the slip, so no figure is invented to make up the weight."),
    ],
  },
  {
    // Issue 17, p. 41. The eight-wheeled combat car: two medium lasers in the turret, a fusion engine of rating 50.
    family: "vehicle", issue: "17", page: 41, chassis: "Kruger Combat Car", model: "KGT-2", tons: 10, motive: "wheeled", cruise: 7, engine: "standard", turret: true,
    armor: { f: 15, l: 12, r: 12, b: 13, t: 12 }, armorTons: 4, heatSinks: 10,
    mounts: [["medium-laser-is", "t"], ["medium-laser-is", "t"]],
    slips: [
      corrected("the sheet weighs the engine at 2.25 tons and the turret at 0.20; the rules take each up to the half ton, 2.5 and 0.5, which the record carries"),
      undetermined("with those weights the parts come to half a ton over the 10 tons the sheet prints (its own lines add to 9.95), and the weight check reports it. The rules do not say which other part is the slip, so no figure is invented to make up the half ton."),
    ],
  },
];

/** The designs of this slice, as the stat blocks print them. */
export const DESIGNS: readonly MagazineSpec[] = [...MECHS, ...VEHICLES];
/** New catalog rows this slice needs (rows already in the catalog are reused, never repeated): the structural bracing of the Interloper (issue 16, p. 47; the Mauler's compartment is the catalog row that exists) and the dual combat cockpit of issue 17 (p. 11). */
export const ROWS: EquipmentGroup[] = [
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["vehicle"], yearsInferred: true, availability: [{ from: 1950 }], slots: 1, cite: { book: battletechnologyBook("16"), page: 47 } },
    items: [{ id: "structural-bracing-is", name: "Structural Bracing", tons: 0.5 }],
  },
  // The second seat of issue 17's dual cockpit rules (p. 11): a ton and one slot in the head, whose two cockpit lines are marked Pilot and Gunner. It is the later rule: the issue 15 Ventilator (p. 53)
  // carries a heavier seat of its own and keeps its own row.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, cite: { book: battletechnologyBook("17"), page: 11 }, locations: ["HD"] },
    items: [{ id: "dual-combat-cockpit-is", name: "Dual Combat Cockpit", aliases: ["DCC", "Dual Cockpit (BattleTechnology 17)"], tons: 1, slots: 1, availability: [{ from: 3051 }] }],
  },
];
/** The new rows' listing by the books: [catalog id, printed page, issue id, the issue's year]; a book printed in or after the year lists the row. The Mauler's infantry compartment is an old catalog row no FASA book of the period lists. */
export const ITEMS: readonly (readonly [id: string, page: number, issue: string, year: number])[] = [
  ["structural-bracing-is", 47, "16", 1992],
  ["compartment-infantry-is", 48, "16", 1992],
  ["dual-combat-cockpit-is", 11, "17", 1992],
];
