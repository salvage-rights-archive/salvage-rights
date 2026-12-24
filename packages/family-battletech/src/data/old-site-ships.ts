// The BattleSpace vessels of the Gauss Bear's site (abo.fi, gone from the web), read from the Wayback Machine's copies. Light index only: the figures, as the pages
// print them, and their stories are in the Dig Digests (rules/old-site-ships.ts). The pages follow the layout of BattleSpace (1993), so that is the edition they open in.
export const GAUSS_BEAR_SHIPS_DIGEST = "site/gauss-bear-ships";
export const gaussBearShipPage = (page: string): string => `https://web.archive.org/web/2001/http://www.abo.fi/~jivars/battlespace/${page}.htm`;

export type OldShipRow = readonly [id: string, name: string, designation: string, type: "Aerospace fighter" | "DropShip" | "JumpShip" | "WarShip" | "Space station", tons: number, page: string];
export const GAUSS_BEAR_SHIPS: readonly OldShipRow[] = [
  ["gaussbear-tyr-primary", "Tyr", "TR-3R Primary", "Aerospace fighter", 45, "tyr"],
  ["gaussbear-tyr-a", "Tyr", "TR-3R A", "Aerospace fighter", 45, "tyr"],
  ["gaussbear-tyr-b", "Tyr", "TR-3R B", "Aerospace fighter", 45, "tyr"],
  ["gaussbear-tyr-c", "Tyr", "TR-3R C", "Aerospace fighter", 45, "tyr"],
  ["gaussbear-hector", "Hector", "Assault DropShip", "DropShip", 4000, "bshector"],
  ["gaussbear-matador", "Matador", "Assault DropShip", "DropShip", 1750, "matador"],
  ["gaussbear-pachyderm", "Pachyderm", "JumpShip", "JumpShip", 148000, "bspaderm"],
  ["gaussbear-vincent-mk-43", "Vincent Mk 43", "Corvette", "WarShip", 412000, "vincent"],
  ["gaussbear-carmine-fury", "Carmine Fury", "Corvette", "WarShip", 196000, "carmfury"],
  ["gaussbear-tikonov", "Tikonov", "Infantry Transport", "WarShip", 440000, "tikonov"],
  ["gaussbear-turkinas-nest", "Turkina's Nest", "Fleet Replenishment Ship", "WarShip", 240000, "turknest"],
  ["gaussbear-crimson-gate", "Crimson Gate", "Jump Point Defence Station", "Space station", 128000, "crimson"],
];
