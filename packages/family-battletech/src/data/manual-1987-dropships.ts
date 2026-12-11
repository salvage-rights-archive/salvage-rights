// The three DropShip record sheets of The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987), PDF pages 95 (Leopard), 96 (Union) and 97 (Overlord); the AeroTech
// chapter pictures them small on p. 51. The book has no rules for building a DropShip, only these sheets (the audit's s. 1), so the edition offers them as fixed
// units, as Battledroids offers its tanks. Read on the page images at 150 and 300 dpi: the header block (thrust, overthrust, structural integrity, total heat sinks),
// each firing arc's fire factors and weapons, and the boxes of the armor drawing, counted grid by grid by program on the 300 dpi render and checked by eye. The sheets
// print no tonnage, no cargo or bays, no crew, no cost and no Battle Value, and say nothing of what a box is worth: none is given here. Positions are the places on our own
// drawing of the sheet (1700 by 2200 units), taken from where the page puts them; the weapon names are ours in the book's meaning. Notes are our own words.
import type { DropShipArea, FixedDropShip } from "./master-rules";

/** What every one of the sheets leaves out. */
const NOT_PRINTED = ["tonnage", "cargo and bays", "crew", "cost", "Battle Value", "armor points a box is worth", "ammunition", "year"] as const;

export const MANUAL_1987_DROPSHIPS: readonly FixedDropShip[] = [
  {
    id: "leopard",
    name: "Leopard",
    page: 95,
    thrust: 4,
    overthrust: 6,
    structuralIntegrity: 7,
    heatSinks: 80,
    arcs: [
      { id: "nose", label: "Nose", fireFactors: 5, weapons: [{ count: 2, name: "PPC" }, { count: 1, name: "LRM-20 rack" }, { count: 3, name: "Medium laser" }], at: { x: 719, y: 563 } },
      { id: "left-wing", label: "Left wing", fireFactors: 3, weapons: [{ count: 1, name: "LRM-20 rack" }, { count: 1, name: "Medium laser" }, { count: 2, name: "Large laser" }], at: { x: 150, y: 1059 } },
      { id: "right-wing", label: "Right wing", fireFactors: 3, weapons: [{ count: 1, name: "LRM-20 rack" }, { count: 1, name: "Medium laser" }, { count: 2, name: "Large laser" }], at: { x: 1173, y: 1059 } },
      { id: "aft", label: "Aft", fireFactors: 2, weapons: [{ count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 726, y: 1760 } },
    ],
    cell: 20,
    armor: [
      { id: "nose", area: "nose", boxes: 100, cols: 10, x: 840, y: 876 },
      { id: "left-upper", area: "left side", boxes: 30, cols: 3, x: 639, y: 1019 },
      { id: "left-lower", area: "left side", boxes: 30, cols: 3, x: 639, y: 1242 },
      { id: "right-upper", area: "right side", boxes: 30, cols: 3, x: 1044, y: 1017 },
      { id: "right-lower", area: "right side", boxes: 30, cols: 3, x: 1044, y: 1240 },
      { id: "centre", area: "fuselage", boxes: 100, cols: 10, x: 838, y: 1133 },
      { id: "centre-low", area: "fuselage", boxes: 40, cols: 10, x: 838, y: 1305 },
      { id: "aft", area: "engine", boxes: 60, cols: 10, x: 837, y: 1495 },
      { id: "aft-left", area: "unplaced", boxes: 30, cols: 3, x: 586, y: 1465, rot: 30 },
      { id: "aft-right", area: "unplaced", boxes: 30, cols: 3, x: 1102, y: 1465, rot: -30 },
    ],
    notPrinted: NOT_PRINTED,
    notes: [
      { text: "The two angled panels at the aft corners are not named by the sheet's armor key, which names nose, left side, right side, fuselage and engine boxes only.", page: 95 },
      { text: "The 40-box strip under the centre block is read as fuselage, the key's line running to the centre block.", page: 95 },
    ],
  },
  {
    id: "union",
    name: "Union",
    page: 96,
    thrust: 3,
    overthrust: 5,
    structuralIntegrity: 11,
    heatSinks: 90,
    arcs: [
      { id: "nose", label: "Nose", fireFactors: 7, weapons: [{ count: 2, name: "Autocannon/5" }, { count: 2, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "PPC" }], at: { x: 721, y: 647 } },
      { id: "left-side", label: "Left side", fireFactors: 6, weapons: [{ count: 2, name: "Autocannon/5" }, { count: 2, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "PPC" }, { count: 1, name: "Large laser" }], at: { x: 150, y: 944 } },
      { id: "right-side", label: "Right side", fireFactors: 6, weapons: [{ count: 2, name: "Autocannon/5" }, { count: 2, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "PPC" }, { count: 1, name: "Large laser" }], at: { x: 1262, y: 944 } },
      { id: "left-rear", label: "Left side rear", fireFactors: 2, weapons: [{ count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 60, y: 1415 } },
      { id: "right-rear", label: "Right side rear", fireFactors: 2, weapons: [{ count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 1225, y: 1415 } },
      { id: "aft", label: "Aft", fireFactors: 2, weapons: [{ count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 724, y: 1695 } },
    ],
    cell: 17,
    armor: [
      { id: "nose", area: "nose", boxes: 100, cols: 10, x: 838, y: 1061 },
      { id: "nose-left", area: "nose", boxes: 20, cols: 2, x: 728, y: 1062 },
      { id: "nose-right", area: "nose", boxes: 20, cols: 2, x: 950, y: 1062 },
      { id: "left-side", area: "left side", boxes: 100, cols: 10, x: 610, y: 1241 },
      { id: "right-side", area: "right side", boxes: 100, cols: 10, x: 1073, y: 1239 },
      { id: "centre", area: "fuselage", boxes: 100, cols: 10, x: 841, y: 1258 },
      { id: "centre-low", area: "fuselage", boxes: 80, cols: 10, x: 842, y: 1409 },
      { id: "aft", area: "engine", boxes: 60, cols: 10, x: 842, y: 1538 },
      { id: "aft-left", area: "unplaced", boxes: 40, cols: 4, x: 609, y: 1426, rot: -21 },
      { id: "aft-right", area: "unplaced", boxes: 40, cols: 4, x: 1075, y: 1426, rot: 22 },
    ],
    notPrinted: NOT_PRINTED,
    notes: [
      { text: "The sheet's key points its nose boxes at the top block, a block of ten columns with a narrow column of twenty beside it on each side; all three are read as nose.", page: 96 },
      { text: "The two angled panels at the lower corners are not named by the sheet's armor key.", page: 96 },
      { text: "The sheet prints the right side's heading as Rt. Side Weaopns; the heading is ours.", page: 96 },
    ],
  },
  {
    id: "overlord",
    name: "Overlord",
    page: 97,
    thrust: 3,
    overthrust: 5,
    structuralIntegrity: 18,
    heatSinks: 120,
    arcs: [
      { id: "nose", label: "Nose", fireFactors: 8, weapons: [{ count: 2, name: "Autocannon/20" }, { count: 2, name: "Autocannon/5" }, { count: 2, name: "PPC" }, { count: 2, name: "Medium laser" }], at: { x: 721, y: 590 } },
      { id: "left-side", label: "Left side", fireFactors: 5, weapons: [{ count: 1, name: "PPC" }, { count: 1, name: "Autocannon/5" }, { count: 1, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 148, y: 1040 } },
      { id: "right-side", label: "Right side", fireFactors: 5, weapons: [{ count: 1, name: "PPC" }, { count: 1, name: "Autocannon/5" }, { count: 1, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 1274, y: 1040 } },
      { id: "left-rear", label: "Left side rear", fireFactors: 3, weapons: [{ count: 1, name: "PPC" }, { count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 100, y: 1511 } },
      { id: "right-rear", label: "Right side rear", fireFactors: 3, weapons: [{ count: 1, name: "PPC" }, { count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }], at: { x: 1271, y: 1511 } },
      { id: "aft", label: "Aft", fireFactors: 5, weapons: [{ count: 2, name: "Autocannon/5" }, { count: 1, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 2, name: "Large laser" }], at: { x: 721, y: 1812 } },
    ],
    cell: 17,
    armor: [
      { id: "nose", area: "nose", boxes: 100, cols: 10, x: 858, y: 928 },
      { id: "nose-left", area: "nose", boxes: 35, cols: 4, x: 728, y: 954 },
      { id: "nose-right", area: "nose", boxes: 35, cols: 4, x: 988, y: 955 },
      { id: "left-upper", area: "left side", boxes: 30, cols: 3, x: 628, y: 1172 },
      { id: "left-side", area: "left side", boxes: 100, cols: 10, x: 619, y: 1344 },
      { id: "left-lower", area: "left side", boxes: 30, cols: 3, x: 628, y: 1514 },
      { id: "right-upper", area: "right side", boxes: 30, cols: 3, x: 1093, y: 1173 },
      { id: "right-side", area: "right side", boxes: 100, cols: 10, x: 1102, y: 1345 },
      { id: "right-lower", area: "right side", boxes: 30, cols: 3, x: 1095, y: 1515 },
      { id: "centre-upper", area: "fuselage", boxes: 100, cols: 10, x: 860, y: 1161 },
      { id: "centre", area: "fuselage", boxes: 100, cols: 10, x: 857, y: 1344 },
      { id: "centre-strip", area: "fuselage", boxes: 10, cols: 10, x: 857, y: 1448 },
      { id: "aft", area: "engine", boxes: 100, cols: 10, x: 856, y: 1573 },
    ],
    notPrinted: NOT_PRINTED,
    notes: [
      { text: "The sheet prints 120 total heat sinks, but its grid of boxes beside the figure has 220 boxes (two blocks of 100 and a row of 20). The figure is the one given here, and the drawing shows 120 boxes. Undetermined: the book gives no tonnage or weight totals for the ship and its heat rules only say how a sink is counted, so nothing in the book settles 120 against 220 (the Leopard's and Union's printed figures do match their grids, 80 and 90; the print is kept).", page: 97 },
      { text: "The two stepped blocks beside the nose block are counted box by box as 35 each, and read as nose, as the key points at the whole top group.", page: 97 },
    ],
  },
];

/** The ship with the id, or undefined. */
export const dropShipOf = (id: string): FixedDropShip | undefined => MANUAL_1987_DROPSHIPS.find((ship) => ship.id === id);

/** The fire factors of every arc together. */
export const fireFactorsTotal = (ship: FixedDropShip): number => ship.arcs.reduce((sum, arc) => sum + arc.fireFactors, 0);

/** The armor boxes of each area of the key, with those the key does not name apart. */
export function armorBoxesByArea(ship: FixedDropShip): Record<DropShipArea, number> {
  const totals: Record<DropShipArea, number> = { nose: 0, "left side": 0, "right side": 0, fuselage: 0, engine: 0, unplaced: 0 };
  for (const group of ship.armor) totals[group.area] += group.boxes;
  return totals;
}
