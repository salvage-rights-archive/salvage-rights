// Slice C of the BattleTechnology issues 16-21 and the Special Editions (see data/battletechnology-16-21.ts): issues 20 (July 3053, copyright 1993) and 21 (December 3054, copyright 1994).
// Figures only, read on the page images; the printed page cited is the one the stat block's data table is on.
//
// Left out of issue 20 (p. 55): Frankenstein's Monster, whose header block is the only stat block and prints no heat sinks, no armor locations and no slots, so no valid design can be built
// from it. Lorelei's Hope (p. 21, a JumpShip) is a large craft and waits for the aerospace slice. Issue 21 has no aerospace design.
import type { EquipmentGroup } from "../../rules/catalog";
import { battletechnologyBook } from "../battletechnology-books";
import type { MagazineMechSpec, MagazineSpec } from "../battletechnology-designs";
import { corrected, undetermined } from "../print-correction";

const NO_HANDS = { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } } as const;
const NO_HAND = { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } } as const;

const CLYTEMNESTRA: MagazineMechSpec = {
  // Issue 20, p. 53 (the text and header block are on p. 52). The Solaris arena 'Mech: an Ultra AC/5 and a ton of rounds in the left torso, an SRM 6 and its rounds in the right torso, a large
  // pulse laser in the right arm and a claw on each arm in place of the hand.
  family: "mech", issue: "20", page: 53, chassis: "Clytemnestra", model: "SA-CTP-005", tons: 65, engine: 325, engineType: "xl", armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 11,
  arms: NO_HAND, armorFactor: 170,
  armor: { HD: 9, CT: { front: 29, rear: 6 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 16, RA: 16, LL: 21, RL: 21 },
  mounts: [
    ["ultra-ac-5-is", "LT"], ["ammo-ultra-ac-5-is", "LT"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"],
    ["battleclaw-mk4-is", "LA", 1, undefined, 4], ["battleclaw-mk4-is", "RA", 1, undefined, 4], ["large-pulse-laser-is", "RA"],
  ],
  slips: [
    "The data table's title line reads AS-CTP-005; the text and the header block say SA-CTP-005, which is taken.",
    corrected("the sheet weighs the 325 XL engine at 11.75 tons and the gyro at 3.0; the rules take the engine up to the half ton, 12.0, and give a 325 engine a gyro of 4.0, which the record carries and which makes the parts add up to the 65 tons (the print adds to 63.75)"),
    "The sheet weighs each claw at 4 tons and 4 slots; the catalog's claw formula (a ton and a slot per 15 tons, rounded up) gives 5 at 65 tons, which would take the design two tons over. The record carries the sheet's size for each claw, by a row of the magazine's own (the Mk 4 BattleClaw), and the catalog's claw row is untouched.",
    "The sheet prints the internal structure of the centre torso as 18, the side torsos as 14 and the legs as 14; the rules give a 65-ton design 21, 15 and 15. The record builds the structure the rules give; the printed armor stays within both.",
    "The header block prints a cruising speed of 51 kph and a maximum of 83; 5 and 8 movement points are 54.0 and 86.4 kph, which the record's movement gives.",
  ],
};

const DRAGON: MagazineMechSpec = {
  // Issue 21, p. 21. The Dragon refitted in 3051 with an Ultra AC/5 in the right arm (its rounds and CASE in the right torso), an LRM 10 in the centre torso (rounds and CASE in the left torso) and
  // a medium laser in the left torso facing the rear.
  family: "mech", issue: "21", page: 21, chassis: "Dragon", model: "DRG-2N", tons: 60, engine: 300, heatSinkType: "double", heatSinks: 10, armorFactor: 144,
  // The armor locations are a reconstruction (owner ruling 2026-12-12: by weight the 144 points are right): the sheet's eight printed locations add to 182 and are the Avatar's, copied; these are the printed
  // ones scaled to 144, the head kept at its 9, each rounded to whole points and kept symmetric (the slips say which).
  armor: { HD: 9, CT: { front: 19, rear: 8 }, LT: { front: 13, rear: 5 }, RT: { front: 13, rear: 5 }, LA: 16, RA: 16, LL: 20, RL: 20 },
  mounts: [
    ["ultra-ac-5-is", "RA"], ["ammo-ultra-ac-5-is", "RT"], ["case-is", "RT"], ["lrm-10-is", "CT"], ["ammo-lrm-10-is", "LT", 2], ["case-is", "LT"], ["medium-laser-is", "LT", 1, true],
  ],
  slips: [
    "The title reads DRG-2N Puffing Dragon with a stray closing apostrophe, the type line DRG-2N Dragon; the model is taken from the type line.",
    corrected("the sheet's eight armor locations add to 182 (11.5 tons) against the armor factor of 144 (9.0 tons) it prints; the locations are the Avatar's, copied (the Avatar's sheet prints the same figures, where they are the ones that close its tonnage). By weight the 144 is right (owner ruling 2026-12-12; read on issue 21, p. 21): the sheet's own masses add to exactly the 60 tons on 9.0 tons of armor (6.0 structure, 19.0 engine, 4.0 gyro, 3.0 cockpit, 9.0 armor, 19.0 of weapons, rounds and CASE), and on 182 they would be 2.5 tons over. The record carries 144 points"),
    "Reconstructed: the armor distribution is ours, not the page's. The page prints no location figures that add to 144, so the printed ones were scaled down to 144 (head kept at its 9, every other location by about 0.78, rounded to whole points and kept symmetric, none over the most the 60 tons allow): centre torso 19 front and 8 rear (printed 25 and 10), each side torso 13 and 5 (17 and 6), each arm 16 (20), each leg 20 (26). The design stays as the page's design, with only this one reconstructed block named here.",
    corrected("the sheet prints a gyro of 4.0 tons; the rules give a 300 engine a gyro of 3.0 (a hundredth of its rating, rounded up), which the record carries"),
    undetermined("with the rules' gyro and the 144 points (9.0 tons) the parts come to 59.0 tons, a ton under the 60 the sheet prints; the sheet's own gyro of 4.0 would close it at exactly 60.0, but the rules give a 300 engine 3.0. The rules do not say which part is the slip, so no figure is invented to make up the ton (a book that bars a total under the tonnage reports it). The owner ruled 2026-12-12 to keep the design as printed, at 59.0 tons: the page's engine, weapons, sinks and 144 points stay, and nothing is added or taken out to close the ton."),
    "The sheet prints the internal structure of the centre torso as 17 and the side torsos as 15; the rules give a 60-ton design 20 and 14. The record builds the structure the rules give.",
  ],
};

const AVATAR: MagazineMechSpec = {
  // Issue 21, p. 39 (the header is on p. 38, the critical hit table on p. 40). The artillery support 'Mech: an Arrow IV over both side torsos and the centre torso, five tons of rounds in the side
  // torsos (the table's 5.0; the sheet's nine slots and the text's nine tons are not built, see the slips), an ER PPC in the left arm, three medium lasers in the right, triple-strength myomer (an actuator
  // slot in each arm and two in each leg) and, from the text (p. 38), the one ton of ferro-fibrous armor that covers the ammunition canisters. Weighed under BattleTech Compendium: The Rules of
  // Warfare (FASA 1691, copyright 1994, p. 105), the book current when issue 21 was written: 80.0 tons.
  family: "mech", issue: "21", page: 39, chassis: "Avatar", model: "AVT-7A", tons: 80, engine: 320, myomer: "tsm", heatSinkType: "double", heatSinks: 10, armorFactor: 144,
  armor: { HD: 9, CT: { front: 25, rear: 10 }, LT: { front: 17, rear: 6 }, RT: { front: 17, rear: 6 }, LA: 20, RA: 20, LL: 26, RL: 26 },
  mounts: [
    ["tsm-is", "LA"], ["tsm-is", "RA"], ["tsm-is", "LL", 2], ["tsm-is", "RL", 2], ["er-ppc-is", "LA"], ["medium-laser-is", "RA", 3], ["ammo-arrow-iv-is", "LT", 3], ["ammo-arrow-iv-is", "RT", 2], ["canister-armor-is", "RA"],
  ],
  split: [["arrow-iv-is", "RT", 4, "CT", 10, 2, [{ location: "LT", slot: 6, slots: 6 }]]],
  slips: [
    corrected("the sheet prints an armor factor of 144 (9.0 tons), the Dragon's line (the same sheet's structure column is the Dragon's too); its eight locations add to 182 (11.5 tons), the same locations as the Dragon's, which the record carries. Read against the page (issue 21, p. 39, 2026-12-12): the table's other masses (8.0 structure, 22.5 engine, 4.0 gyro, 3.0 cockpit, 8.0 PPC, 3.0 for the three lasers, 5.0 of rounds) and a 15-ton Arrow IV add to exactly 80.0 tons with 11.5 tons of armor, and to 77.5 with 9.0, so the 144 line is the slip"),
    corrected("the sheet weighs the ER PPC at 8 tons; it weighs 7, which the record carries. The book current in 1994, BattleTech Compendium: The Rules of Warfare (FASA 1691, copyright 1994, p. 105), gives an ER PPC 7 tons and 3 slots (the sheet's 3 slots agree) and prints no PPC capacitor (the one capacitor in that book is the Gauss rifle's own; the PPC capacitor is a later part, a prototype of 3060 in the universe), so the extra ton is not a capacitor"),
    corrected("the weapon table gives the Arrow IV 6 + 6 + 2 slots; the record sheet of the same issue gives 6 + 7 + 2, the 15 slots the Rules of Warfare (p. 105) give it, which the record carries"),
    "The Arrow IV lies over the left torso, the right torso and the centre torso, one location more than the rules allow a weapon; the split check says so. The print is kept. The Rules of Warfare grade the Arrow IV and its rounds as Advanced equipment, and its check says so.",
    "Reconstructed: the one ton of ferro-fibrous armor. The text (issue 21, p. 38, under Capabilities) says the ammunition canisters the Avatar carries in its hands, which hold up to nine tons of reloads, are covered with one ton of ferro-fibrous armor to protect the ammo; no sheet lists it. The record carries it as a weight-only part, Canister Armor (Ferro-Fibrous), one ton and no slots, in the right arm (the text puts the canisters in the hands; the arm is our choice), by the owner's ruling of 2026-12-12; the page gives no armor points for it, so none are built. With it the parts come to exactly the 80.0 tons the sheet prints: 182 points of armor 11.5, the rules' 7-ton PPC, the table's 5.0 tons of rounds, the 15-ton Arrow IV and this ton. The table's masses reach the same 80.0 with an 8.0-ton PPC and no armor ton; the rules weigh the PPC at 7 and the text supplies the ton.",
    "Reconstructed: the spread of the rounds. The table prints 5.0 tons of rounds, 2.5 in each side torso, in five slots of half a ton each; the Rules of Warfare (p. 105) and the Compendium (p. 113) give a ton a slot (5 rounds a ton), so the record builds five whole-ton slots, 3 in the left torso and 2 in the right. The sheet's 5 + 4 slots and its 45 rounds are not built; the nine tons of the text are the canisters' capacity, carried in the hands, not mounted weight.",
    "The sheet prints the internal structure as the Dragon's (centre torso 17, side torsos 15, arms 10, legs 14); the rules give an 80-ton design 25, 17, 13 and 17. The record builds the structure the rules give.",
    "The header prints a cruising speed of 54 kph and a maximum of 86.4; the table and the record sheet give 4 and 6 movement points, which at a 320 engine and 80 tons are what the rules give (43.2 and 64.8 kph). The text speaks of two targeting computers, but the sheets list none, so none is built.",
  ],
};

const SPY: MagazineMechSpec = {
  // Issue 21, p. 45. The Special Forces prototype of the Shadow Hawk: a large laser in the right arm, a medium pulse laser and TAG in the left, two medium lasers in each side torso, a Beagle probe in the
  // right torso, a Guardian ECM suite in the left, five jump jets (two in each leg, one in the centre torso) and half a ton of cargo in the head.
  family: "mech", issue: "21", page: 45, chassis: "Shadow Hawk Spy", model: "SHD-5S", tons: 55, engine: 330, engineType: "xl", structure: "endo-steel", heatSinkType: "double", heatSinks: 13, armorFactor: 184,
  armor: { HD: 9, CT: { front: 30, rear: 6 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 18, RA: 18, LL: 25, RL: 25 },
  mounts: [
    ["large-laser-is", "RA"], ["medium-pulse-laser-is", "LA"], ["tag-is", "LA"], ["medium-laser-is", "RT", 2], ["beagle-active-probe-is", "RT"], ["medium-laser-is", "LT", 2], ["guardian-ecm-suite-is", "LT"],
    ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2], ["jump-jet-is", "CT"], ["cargo-standard-is", "HD", 1, undefined, 0.5],
  ],
  slips: [
    undetermined("the sheet prints an armor factor of 184 (11.5 tons, which is 184 points at 16 to the ton); its locations add to 183. The rules do not say which point is the slip, so the print is kept and the record carries the 183 points, which the same 11.5 tons hold."),
    corrected("the sheet weighs the 330 XL engine at 12.25 tons and the endo steel structure at 2.75; the rules take each up to the half ton, 12.5 and 3.0, which the record carries and which makes the parts add up to the 55 tons (the print adds to 54.5)"),
    "The header prints a jump capacity of 200 m; the table, the engine and the five jump jets give 5 jumping movement points, 150 m, which the record carries.",
    "The sheet's half ton of cargo space sits in the head; the Rules of Warfare and the 1998 Master Rules list no cargo space for a 'Mech, and their check says so. The print is kept.",
  ],
};

const rattlesnake = (variant: boolean): MagazineMechSpec => ({
  // Issue 21, p. 55 (the text is on p. 54). The jumping recon 'Mech: seven medium lasers (one in the centre torso, two in each side torso, one in each arm), a small laser, seven jump jets (one in the centre
  // torso, three in each side torso) and, in the head, the C3 slave the sheet lists; the text says current production carries an eighth medium laser in the C3's space.
  family: "mech", issue: "21", page: 55, chassis: "Rattlesnake", model: variant ? "JR7-31P-8ML" : "JR7-31P", tons: 35, engine: 245, engineType: "xl", armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 11,
  arms: NO_HANDS, armorFactor: 116,
  armor: { HD: 9, CT: { front: 15, rear: 6 }, LT: { front: 11, rear: 5 }, RT: { front: 11, rear: 5 }, LA: 11, RA: 11, LL: 16, RL: 16 },
  mounts: [
    ["medium-laser-is", "CT"], ["medium-laser-is", "LT", 2], ["medium-laser-is", "RT", 2], ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["small-laser-is", "LT"],
    variant ? ["medium-laser-is", "HD"] : ["c3-computer-slave-is", "HD"], ["jump-jet-is", "CT"], ["jump-jet-is", "LT", 3], ["jump-jet-is", "RT", 3],
  ],
  slips: [
    ...(variant
      ? ["The text variant of the sheet: the text (p. 54) says the C3 slave's space holds an eighth medium laser in current production, at no change in weight, and the slave will be fitted free when it exists. Every other figure is the sheet's, and the model code is our own mark for it (the issue prints none)."]
      : ["The text (p. 54) says current production carries an eighth medium laser in the C3 slave's space; the second record of this design (JR7-31P-8ML) is that variant."]),
    "The sheet's weapon table prints a small laser (half a ton, one slot); the text calls the weapon a light laser, which the magazine's own Light Laser of issue 0101 matches in weight and slots. The table is followed.",
    "The header prints a cruising speed of 75.5 kph and a maximum of 118.9; 7 and 11 movement points are 75.6 and 118.8 kph, which the record's movement gives.",
  ],
});

/** The designs of this slice, as the stat blocks print them. */
export const DESIGNS: readonly MagazineSpec[] = [CLYTEMNESTRA, DRAGON, AVATAR, SPY, rattlesnake(false), rattlesnake(true)];

/** New catalog rows this slice needs (rows already in the catalog are reused, never repeated). */
export const ROWS: EquipmentGroup[] = [
  // The Mk 4 BattleClaw of the Clytemnestra (issue 20, p. 53, the footnote under its weapon table): a claw in place of the hand actuator, one ton and one slot for every fifteen tons of the 'Mech
  // by the footnote. The sheet weighs each at 4 tons and 4 slots at 65 tons, which the catalog's claw (rounded up, 5) does not give, so the row takes the size the sheet prints: the size is the
  // tons chosen, one slot each. The issue prints no price and no year; the floor is the masthead's (3053), marked inferred.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, cite: { book: battletechnologyBook("20"), page: 53 } },
    items: [
      {
        id: "battleclaw-mk4-is", name: "BattleClaw (Mk 4)", aliases: ["Mk 4 BattleClaw", "BattleClaw"], tons: "chosen-tons", slots: "ceil-amount", amount: { unit: "tons", min: 1, step: 1 },
        availability: [{ from: 3053 }], locations: ["LA", "RA"], locationsQuad: [],
      },
    ],
  },
  // The ferro-fibrous cover of the Avatar's ammunition canisters (issue 21, p. 38, the Capabilities text: the canisters are "covered with one ton of ferro-fibrous armor to protect the ammo"). The sheet lists no such
  // part, so the row is a weight and nothing else: one ton, no slots, for a 'Mech's arms (the canisters are carried in the hands), with no armor points. The issue prints no price and no year; the floor is the
  // masthead's (3054), marked inferred.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, cite: { book: battletechnologyBook("21"), page: 38 } },
    items: [{ id: "canister-armor-is", name: "Canister Armor (Ferro-Fibrous)", aliases: ["Ammo Clip Armor", "Ammo Canister Armor"], tons: 1, slots: 0, availability: [{ from: 3054 }], locations: ["LA", "RA"], locationsQuad: [] }],
  },
  // The Arrow IV Miser Missile Artillery System of Thornhill Arms (issue 21, p. 47, an advertisement): "functions exactly like the Arrow IV Missile Artillery System", with a missile that disarms itself and falls
  // harmlessly where it misses its target. The page prints a price (450,000 C-bills for the system, 18,000 a ton to reload) and the rules for a simulation: 80% of the missiles that miss can be reused after combat
  // at 200 C-bills a ton, and its hits start no fires and make no rubble. It prints no weight, slots, heat or damage, so those are the Arrow IV's (15 tons, 15 slots, heat 10, damage 20), marked inferred;
  // the year is the masthead's (3054), kept as a floor and marked inferred. The page's rules are data the play code can read: `hitEffects` on the weapon (no fires, no rubble), `missSalvage` and
  // `reloadCostPerTon` on the rounds (80% of the missed rounds come back at 200 C-bills a ton; a ton reloads at 18,000). The play board has no artillery, ammunition count or terrain fire yet, so nothing reads them today.
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "page", units: ["mech", "industrialmech", "vehicle"], yearsInferred: true, tonsInferred: true, cite: { book: battletechnologyBook("21"), page: 47 } },
    items: [
      {
        id: "arrow-iv-miser-is", name: "Arrow IV Miser Missile Artillery System", aliases: ["AMMAS", "ARRM System", "Arrow IV Miser"], tons: 15, slots: 15, heat: 10, damage: "20A", type: "AE, S, F",
        splittable: true, availability: [{ from: 3054 }], by: { vehicle: { slots: 1 } }, hitEffects: { fires: false, rubble: false },
      },
      {
        id: "ammo-arrow-iv-miser-is", name: "Arrow IV Miser Ammo", aliases: ["AMMAS Ammo", "Arrow IV Miser Missiles"], kind: "ammunition", tons: 1, slots: 1, shotsPerTon: 5, availability: [{ from: 3054 }],
        missSalvage: { share: 0.8, costPerTon: 200 }, reloadCostPerTon: 18_000,
        printedNote: "The page prints a reload price of 18,000 C-bills a ton. For a simulation, 80% of the missiles that missed can be reused after combat, at 200 C-bills a ton; hits start no fires and make no rubble.",
      },
    ],
  },
];

/** The new rows' listing by the books: [catalog id, printed page, issue id, the issue's year]; a book printed in or after the year lists the row. */
export const ITEMS: readonly (readonly [id: string, page: number, issue: string, year: number])[] = [["battleclaw-mk4-is", 53, "20", 1993], ["canister-armor-is", 38, "21", 1994], ["arrow-iv-miser-is", 47, "21", 1994], ["ammo-arrow-iv-miser-is", 47, "21", 1994]];
