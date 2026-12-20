// The battle armor is in the Dig Digests, with the armory it is from (rules/solaris7-sheets.ts).
import type { BaRecord } from "../rules/battlearmor/record";

/** Per suit: [marks, 0, what its designer or the reader says of it, the source's address, its capture, the day it was posted, the record]. Marks: r the app's checks find a rules error in the design itself. */
export type Solaris7SuitFile = readonly [marks: string, unused: number, doubts: readonly string[], url: string, capture: string, posted: string, record: BaRecord];
