// Every fan fighter and ship, whichever site it is from, most of them kept in the Dig Digests: the pages that open one ask here (rules/fan-mechs.ts is the 'Mechs').
import { aberShipOf, isAberShip } from "./aber-tro";
import type { AeroRecord } from "./aero";
import { isLiveBattleSpaceShip, isLiveCraft, isLiveFighter, isLiveShip, liveBattleSpaceShipOf, liveCraftOf, liveFighterOf, liveShipOf } from "./live-aero";
import { solaris7FighterOf, solaris7FighterRow } from "./solaris7-fighters";
import { isOldSiteShip, oldSiteShipOf } from "./old-site-ships";
import type { DigestReader } from "./solaris7-sheets";

export const isFanAero = (id: string): boolean => isLiveFighter(id) || isLiveShip(id) || isLiveCraft(id) || isLiveBattleSpaceShip(id) || solaris7FighterRow(id) !== undefined || isAberShip(id) || isOldSiteShip(id);
/** Undefined for an id that is not one of them. */
export const fanAeroOf = async (id: string, read: DigestReader): Promise<AeroRecord | undefined> => (await liveFighterOf(id)) ?? (await liveShipOf(id)) ?? (await liveCraftOf(id)) ?? liveBattleSpaceShipOf(id) ?? (await solaris7FighterOf(id, read)) ?? (await aberShipOf(id, read)) ?? oldSiteShipOf(id, read);
