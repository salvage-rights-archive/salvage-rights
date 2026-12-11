// Equipment first printed in BattleTechnology magazine (Pacific Rim Publishing Company, FASA-licensed), as far as the magazine prints it and no further.
// Each row is cited to the issue and printed page it comes from. The editions that list it (data/*.ts `equipment.plus`) name the same issue and page, so
// the newer books, which do not print it, reach it at Licensed non-canon through the walk of data/apocryphal.ts.
//
// The Light Laser (Omicron 1000), issue 0101 p. 41, the Falcon FLC-4N's weapon table: one critical slot, half a ton. The issue prints no heat, no
// damage, no range, no price and no year for it, and the app keeps none of those rather than invent them (the text printed under the table does not
// give them either). The year is the one the Falcon's text gives for its design (2536), kept as a floor and marked inferred.
import type { EquipmentGroup } from "../../rules/catalog";
import { BATTLETECHNOLOGY_0101 } from "../battletechnology-books";

export const BATTLETECHNOLOGY_ROWS: EquipmentGroup[] = [
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, directFire: true },
    items: [
      { id: "light-laser-is", name: "Light Laser", aliases: ["Omicron 1000 Light Laser"], tons: 0.5, slots: 1, availability: [{ from: 2536 }], cite: { book: BATTLETECHNOLOGY_0101, page: 41 } },
    ],
  },
];
