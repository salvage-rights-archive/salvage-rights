// Every link is built from one base, so moving the family or renaming the game is a one-line change here.
export const TKF_BASE = "/ten-thousand-fleets/tacticalis";

// The roleplaying game is a second game in the same family, so it gets its own base beside Tacticalis.
export const RPG_BASE = "/ten-thousand-fleets/rpg";

export const tkfHref = (path: string): string => `${TKF_BASE}/${path}`;

export const rpgHref = (path: string): string => `${RPG_BASE}/${path}`;

export const builderHref = (unitId?: string): string =>
  unitId === undefined ? tkfHref("builder") : `${tkfHref("builder")}?unit=${encodeURIComponent(unitId)}`;

export const sheetHref = (unitId: string): string => `${tkfHref("sheet")}?unit=${encodeURIComponent(unitId)}`;

export const playHref = (unitId?: string): string =>
  unitId === undefined ? tkfHref("play") : `${tkfHref("play")}?unit=${encodeURIComponent(unitId)}`;

export const printHref = (): string => tkfHref("print");
