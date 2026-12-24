// Every fan fighter and ship kept in the Dig Digests, whichever site it is from: the pages that open one ask here (rules/fan-mechs.ts is the 'Mechs').
import { aberShipOf, isAberShip } from "./aber-tro";
import type { AeroRecord } from "./aero";
import { solaris7FighterOf, solaris7FighterRow } from "./solaris7-fighters";
import { isOldSiteShip, oldSiteShipOf } from "./old-site-ships";
import type { DigestReader } from "./solaris7-sheets";

export const isFanAero = (id: string): boolean => solaris7FighterRow(id) !== undefined || isAberShip(id) || isOldSiteShip(id);
/** Undefined for an id that is not one of them. */
export const fanAeroOf = async (id: string, read: DigestReader): Promise<AeroRecord | undefined> => (await solaris7FighterOf(id, read)) ?? (await aberShipOf(id, read)) ?? oldSiteShipOf(id, read);
