// Every link is built from one base, so moving the family or renaming the game is a one-line change here.
export const TKF_BASE = "/ten-thousand-fleets/tacticalis";

// The roleplaying game is a second game in the same family, so it gets its own base beside Tacticalis.
export const RPG_BASE = "/ten-thousand-fleets/rpg";

// The atlas is the third: the universe map, its system charts and the body charts under them.
export const ATLAS_BASE = "/ten-thousand-fleets/atlas";

export const atlasHref = (path: string): string => `${ATLAS_BASE}/${path}`;

export const atlasSystemHref = (systemId: string): string =>
  `${atlasHref("system")}?id=${encodeURIComponent(systemId)}`;

export const atlasBodyHref = (systemId: string, bodyId: string): string =>
  `${atlasHref("body")}?system=${encodeURIComponent(systemId)}&body=${encodeURIComponent(bodyId)}`;

export const tkfHref = (path: string): string => `${TKF_BASE}/${path}`;

export const rpgHref = (path: string): string => `${RPG_BASE}/${path}`;

export const builderHref = (unitId?: string): string =>
  unitId === undefined
    ? tkfHref("builder")
    : `${tkfHref("builder")}?unit=${encodeURIComponent(unitId)}`;

export const sheetHref = (unitId: string): string =>
  `${tkfHref("sheet")}?unit=${encodeURIComponent(unitId)}`;

export const playHref = (unitId?: string): string =>
  unitId === undefined
    ? tkfHref("play")
    : `${tkfHref("play")}?unit=${encodeURIComponent(unitId)}`;

export const printHref = (): string => tkfHref("print");

// The roleplaying game's own pages.
export const rpgCreateHref = (): string => rpgHref("create");

export const rpgCharactersHref = (): string => rpgHref("characters");

export const rpgSheetHref = (characterId: string): string =>
  `${rpgHref("sheet")}?id=${encodeURIComponent(characterId)}`;

export const rpgCampaignHref = (characterId?: string): string =>
  characterId === undefined
    ? rpgHref("campaign")
    : `${rpgHref("campaign")}?id=${encodeURIComponent(characterId)}`;

export const rpgBestiaryHref = (): string => rpgHref("bestiary");

export const rpgCodexHref = (): string => rpgHref("codex");

export const rpgRulesHref = (): string => rpgHref("rules");
