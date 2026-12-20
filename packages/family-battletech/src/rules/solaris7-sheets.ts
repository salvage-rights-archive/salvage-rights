// Which Dig Digest holds the sheet of a Solaris7 design: its first armory's, so an armory and its sheets are one digest. A design with no armory has one of its own.
// The rules fetch nothing themselves: the page hands them its reader (loadDigest of the shared package).
import { armoryDigest } from "../data/solaris7-armory-designs";
import type { SheetsDigest } from "../data/solaris7-armory-designs";
import type { Solaris7UnitRow } from "../data/solaris7-units";

/** Reads one digest by its id. `has` says whether it holds what is wanted: a copy kept on the device from before that was dug up does not, and is renewed. */
export type DigestReader = <T>(id: string, has?: (data: T) => boolean) => Promise<T>;

export const sheetDigest = ([id, , , , , armories]: Solaris7UnitRow): string => (armories[0] === undefined ? `sheet/${id}` : armoryDigest(armories[0]));
export const loadSheets = (row: Solaris7UnitRow, read: DigestReader, has?: (sheets: SheetsDigest) => boolean): Promise<SheetsDigest> => read<SheetsDigest>(sheetDigest(row), has);
