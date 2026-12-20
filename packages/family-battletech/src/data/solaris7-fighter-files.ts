// The fighters and the Omnis are in the Dig Digests, with the armory they are from (rules/solaris7-sheets.ts).
import type { AeroRecord } from "../rules/aero";
import type { AnyChassis } from "../rules/omni-core";

/** Per fighter or ship: [marks, tons the design leaves unused, the reader's doubts, the source's address, its capture, the day it was posted, the record]. Marks: y the source gives no year, r the app's checks find a rules error in the design itself. */
export type Solaris7FighterFile = readonly [marks: string, unused: number, doubts: readonly string[], url: string, capture: string, posted: string, record: AeroRecord];

/** An Omni: its chassis, and by the id of each layout what is told of it, in the form of the files of its family. */
export interface Solaris7OmniFile {
  readonly doc: AnyChassis;
  readonly layouts: Readonly<Record<string, readonly [marks: string, unused: number, doubts: readonly string[], url: string, capture: string, posted: string]>>;
}
