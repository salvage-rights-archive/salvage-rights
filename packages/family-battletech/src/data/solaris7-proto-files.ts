// The ProtoMechs are in the Dig Digests, with the armory they are from (rules/solaris7-sheets.ts).
import type { ProtoRecord } from "../rules/protomech/record";

/** Per ProtoMech: [marks, 0, what the reader says of its page, the source's address, its capture, the day it was posted, the record]. Marks: r the app's checks find a rules error in the design itself. */
export type Solaris7ProtoFile = readonly [marks: string, unused: number, doubts: readonly string[], url: string, capture: string, posted: string, record: ProtoRecord];
