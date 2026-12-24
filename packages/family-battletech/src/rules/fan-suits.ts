// Every fan battle armor, whichever site it is from, most of them kept in the Dig Digests: the pages that open one ask here (rules/fan-mechs.ts is the 'Mechs').
import type { BaRecord } from "./battlearmor/record";
import { builtForWarSuitOf } from "./built-for-war";
import { liveSuitOf } from "./live-suits";
import type { DigestReader } from "./solaris7-sheets";
import { solaris7SuitOf } from "./solaris7-suits";

/** Undefined for an id that is not one of them. */
export const fanSuitOf = async (id: string, read: DigestReader): Promise<BaRecord | undefined> => (await liveSuitOf(id)) ?? (await solaris7SuitOf(id, read)) ?? builtForWarSuitOf(id, read);
