// Equipment first printed in BattleTechnology magazine (Pacific Rim Publishing Company, FASA-licensed), as far as the magazine prints it and no further.
// Each row is cited to the issue and printed page it comes from. The editions that list it (data/*.ts `equipment.plus`) name the same issue and page, so
// the newer books, which do not print it, reach it at Licensed non-canon through the walk of data/apocryphal.ts.
//
// The Light Laser (Omicron 1000), issue 0101 p. 41, the Falcon FLC-4N's weapon table: one critical slot, half a ton. The issue prints no heat, no
// damage, no range, no price and no year for it, and the app keeps none of those rather than invent them (the text printed under the table does not
// give them either). The year is the one the Falcon's text gives for its design (2536), kept as a floor and marked inferred.
import type { EquipmentGroup } from "../../rules/catalog";
import { BATTLETECHNOLOGY_0101, battletechnologyBook } from "../battletechnology-books";
import { BATTLETECHNOLOGY_NEW_ROWS } from "../battletechnology-16-21";
import { UNDERWATER_BOOK, UNDERWATER_MELEE, UNDERWATER_PAGES, UNDERWATER_WEAPONS, classicDamageOfPrinted, classicDamageText, reconstructedNote } from "../battletechnology-underwater";

export { BATTLETECHNOLOGY_NEW_ROWS };
export { OTHER_MAGAZINE_ROWS } from "../other-magazines";

export const BATTLETECHNOLOGY_ROWS: EquipmentGroup[] = [
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, directFire: true },
    items: [
      { id: "light-laser-is", name: "Light Laser", aliases: ["Omicron 1000 Light Laser"], tons: 0.5, slots: 1, availability: [{ from: 2536 }], cite: { book: BATTLETECHNOLOGY_0101, page: 41 } },
    ],
  },
  // The vehicle equipment issue 0204 weighs in the Sniper and its ammunition carrier (p. 35), as far as the sheets print it: a weight and nothing else. The issue gives no year, so the
  // floor is the one every other vehicle item of the catalog has (1950), marked inferred.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["vehicle"], yearsInferred: true, availability: [{ from: 1950 }], slots: 1, cite: { book: battletechnologyBook("0204"), page: 35 } },
    items: [
      { id: "gunnery-targeting-equipment-is", name: "Gunnery and Targeting Equipment", aliases: ["SureFire/3"], tons: 1.5 },
      { id: "loading-equipment-is", name: "Loading Equipment", tons: 2 },
      { id: "passenger-compartment-is", name: "Passenger Compartment", aliases: ["Passenger Cmpt"], tons: 1 },
    ],
  },
  // Issue 08's Modified Rifleman (p. 57): "2 are double", twelve sinks weighing two tons in all, the engine's ten riding free. The issue prints no slot count, no heat dissipation, no
  // price and no year for the experimental double heat sink, and the app keeps none of those. Its ton is worked out from the sheet (two tons for the two sinks beyond the engine's ten)
  // and marked inferred; the slot count of 1 is only the placeholder every row needs (the record carries the sinks as unplaced mounts), and the item dissipates nothing in the app's
  // heat figures, so the unit reports ten sinks of dissipation, not twelve, until a book prints the figure. The year is the masthead's (3029), the issue that tests them, kept as a floor.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, tonsInferred: true, cite: { book: battletechnologyBook("08"), page: 57 } },
    items: [{ id: "experimental-double-heat-sink-is", name: "Experimental Double Heat Sink", aliases: ["Double Heat Sink (experimental)"], tons: 1, slots: 1, availability: [{ from: 3029 }] }],
  },
  // Issues 12 and 13 (1990). The ram plate of the Rhino (issue 12, p. 57): a tenth of the weight of the unit (6 tons at 60) in two center torso slots. The infantry carriers and the myomer whip of the
  // Brawler (issue 13, p. 55), each with the weight and slots its weapon table prints. No year, price or Battle Value is printed; the year is the masthead's, kept as a floor.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, cite: { book: battletechnologyBook("13"), page: 55 } },
    items: [
      { id: "ram-plate-is", name: "Ram Plate", aliases: ["Ram Plate (BattleTechnology)"], tons: "tenth-tons", slots: 2, availability: [{ from: 3046 }], locations: ["CT"], cite: { book: battletechnologyBook("12"), page: 57 } },
      { id: "foot-infantry-carrier-is", name: "Foot Infantry Carrier", tons: 3, slots: 3, availability: [{ from: 3049 }] },
      { id: "jump-infantry-carrier-is", name: "Jump Infantry Carrier", tons: 4, slots: 4, availability: [{ from: 3049 }] },
      { id: "myomer-whip-is", name: "Myomer Whip", tons: 0.75, slots: 1, availability: [{ from: 3049 }] },
    ],
  },
  // The dual cockpit of the Ventilator (issue 15, p. 53) weighs 6 tons: the standard cockpit's 3, and this second seat for the other 3. The sheet gives it no slots of its own beside the head,
  // so the row takes none. The text dates the design about 2780.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, tonsInferred: true, cite: { book: battletechnologyBook("15"), page: 53 } },
    items: [{ id: "dual-cockpit-seat-is", name: "Dual Cockpit (second seat)", aliases: ["Dual Cockpit"], tons: 3, slots: 0, availability: [{ from: 2780 }] }],
  },
  // The service refueling arms of the Wildcat tanker (issue 10, p. 29): one ton each, housed one in each wing, ten meters of reach, usable in space and on a world's surface but not in flight. The issue
  // prints no slot count, heat, price, Battle Value or year: the slot count is the placeholder every row needs (an aerospace item takes none), and the year is the earliest the issue's own text
  // supports (the Fourth Succession War ended in 3030, and the tanker is made after it), kept as a floor and marked inferred. The issue prints no level; as a licensed magazine's item it is Licensed non-canon
  // to the books printed after FASA's licence, and the AeroTech books of the FASA years list it (data/aero-weapons.ts `aeroOtherOffered`).
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["aero"], yearsInferred: true, rulesLevel: "licensed-noncanon", levelInferred: true, cite: { book: battletechnologyBook("10"), page: 29 } },
    items: [{ id: "service-refueling-arm-is", name: "Service Refueling Arm", aliases: ["Service Refueling Arms"], tons: 1, slots: 0, availability: [{ from: 3030 }] }],
  },
  // The vehicle gear of the Athena (issue 08, p. 51: a weight and nothing else), and the bays of the Iroquois transport (issue 09, p. 45: 7 tons) and the Lifesaver (p. 46: 3.5 tons),
  // each weighed by the size the sheet gives. The slot count is a placeholder; no year is printed, so the floor is the one every other vehicle item of the catalog has (1950), inferred.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["vehicle"], yearsInferred: true, availability: [{ from: 1950 }], slots: 1 },
    items: [
      { id: "communications-fire-direction-equipment-is", name: "Communications and Fire Direction Equipment", tons: 3, cite: { book: battletechnologyBook("08"), page: 51 } },
      { id: "passenger-bay-is", name: "Passenger Bay", tons: "chosen-tons", amount: { unit: "tons", min: 0.5, step: 0.5 }, cite: { book: battletechnologyBook("09"), page: 45 } },
      { id: "medical-bay-is", name: "Medical Bay", tons: "chosen-tons", amount: { unit: "tons", min: 0.5, step: 0.5 }, cite: { book: battletechnologyBook("09"), page: 46 } },
    ],
  },
  // Issue 09's chin turret (p. 49: 1 ton, on a VTOL of 20 tons or more, one weapon of half a ton or less, 300 degrees of fire) and lobster claws (p. 59: 20 percent of the 'Mech's weight, no slot
  // count printed), and issue 11's Icewind cooling unit (p. 20: 0.5 ton, 500 C-bills, 4 points of heat once, on a heat point the pilot sets). The issues print no year; the floor is the masthead's,
  // marked inferred. The slot counts are placeholders (the issues print none for the claws and Icewind). The limits on the weapon, the +2 melee damage and the one-shot cooling are
  // rules text the row does not model: the unit's heat and damage figures are unchanged by them.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", yearsInferred: true },
    items: [
      { id: "chin-turret-is", name: "Chin Turret", tons: 1, slots: 1, units: ["vehicle"], availability: [{ from: 3030 }], cite: { book: battletechnologyBook("09"), page: 49 } },
      { id: "lobster-claws-is", name: "Lobster Claws", tons: "lobster-claws", slots: 0, units: ["mech"], availability: [{ from: 3030 }], cite: { book: battletechnologyBook("09"), page: 59 } },
      { id: "icewind-cooling-is", name: "Icewind Cooling Unit", aliases: ["Icewind BattleMech Cooling System"], tons: 0.5, slots: 1, units: ["mech"], availability: [{ from: 3040 }], cite: { book: battletechnologyBook("11"), page: 20 } },
    ],
  },
  // The underwater gear of issue 12 (pp. 43-45, 1990): the weapons and equipment the article introduces for BattleTroops and MechWarrior, as rows for infantry. The article prints no weight, price or
  // year for a weapon, so a weapon weighs nothing here (the infantry builder takes no weight from it) and its year is the masthead's (3046), kept as a floor and marked inferred. Chart 5 prints
  // BattleTroops and MechWarrior figures, never Classic BattleTech ones: the BattleTroops figures and the prices are in data/battletechnology-underwater.ts, the MechWarrior ones in the RPG gear
  // (rpg/gear/bt-12-underwater-weapons.ts). A weapon's `damage` here is the Classic conversion of its BattleTroops damage (L / 4, BattleTroops p. 24; the impact dot's, the rings out are in
  // `classicOf`) and its reach in hexes is `classicOf`'s too; both are reconstructed, and each row's `printedNote` says so. The gear is printed in the issue, so the books of 1990 and after list it
  // (`BATTLETECHNOLOGY_UNDERWATER`): canon by year, Licensed non-canon in the later books (owner ruling 2026-12-12).
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "page", units: ["infantry"], yearsInferred: true, slots: 0, availability: [{ from: 3046 }], rulesLevel: "licensed-noncanon", levelInferred: true },
    items: [
      ...UNDERWATER_WEAPONS.flatMap((weapon) =>
        weapon.introduced === true && weapon.row !== undefined
          ? [{ id: weapon.row, name: weapon.name, tons: 0, damage: classicDamageText(weapon), printedNote: reconstructedNote(weapon.battleTroops.damage), cite: { book: UNDERWATER_BOOK, page: weapon.page } }]
          : [],
      ),
      { id: "underwater-bang-stick-is", name: "Bang Stick", tons: 0, damage: classicDamageOfPrinted(UNDERWATER_MELEE.find((one) => one.row === "underwater-bang-stick-is")?.battleTroops ?? ""), printedNote: reconstructedNote(UNDERWATER_MELEE.find((one) => one.row === "underwater-bang-stick-is")?.battleTroops ?? ""), cite: { book: UNDERWATER_BOOK, page: UNDERWATER_PAGES.chart6 } },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["infantry"], yearsInferred: true, tons: 0, slots: 0, availability: [{ from: 3046 }], rulesLevel: "licensed-noncanon", levelInferred: true, cite: { book: UNDERWATER_BOOK, page: UNDERWATER_PAGES.equipment } },
    items: [
      { id: "underwater-scuba-is", name: "SCUBA (underwater breathing apparatus)", aliases: ["SCUBA Gear"], tons: 0.008 },
      { id: "underwater-wet-suit-is", name: "Wet Suit" },
      { id: "underwater-jump-pack-is", name: "Underwater Jump Pack", aliases: ["Modified Jump Pack"] },
      { id: "underwater-aquatic-mammal-is", name: "Trained Aquatic Mammal", aliases: ["Terran Dolphin"] },
    ],
  },
];
