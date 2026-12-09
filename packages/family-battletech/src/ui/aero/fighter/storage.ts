// What the simplified fighter's builder keeps on the device: saved fighters under `fighter:` in the family store, and the fighter file (the Rules
// of Warfare's one-page system, pp. 70-75; see ../../unitStorage.ts). A saved fighter is read back leniently (`fighterWithDefaults`), so one from
// an earlier or later version keeps what this version does not know; one that is not a fighter is reported, never thrown or dropped.
import { fighterWithDefaults } from "../../../rules/simplified-fighter";
import type { SimplifiedFighterRecord } from "../../../rules/simplified-fighter";
import { unitStore } from "../../unitStorage";
import type { UnitEntry, UnitStorage } from "../../unitStorage";

export type FighterEntry = UnitEntry<SimplifiedFighterRecord>;
export type FighterStorage = UnitStorage<SimplifiedFighterRecord>;

export const {
  toFile: toFighterFile,
  fromFile: fromFighterFile,
  download: downloadFighter,
  open: openFighterStorage,
} = unitStore({ kind: "fighter", withDefaults: fighterWithDefaults, aUnit: "a fighter", saved: "fighter", fileName: "fighter", extension: "fighter", pictures: false });
