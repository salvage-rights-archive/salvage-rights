// The BattleSpace vessels of two sites that are gone from the web, the Gauss Bear's (abo.fi) and Marauder's (csc.calpoly.edu), read from the Wayback Machine's copies. Light index only: the figures, as the pages
// print them, and their stories are in the Dig Digests (rules/old-site-ships.ts). The pages follow the layout of BattleSpace (1993), so that is the edition they open in.
export const GAUSS_BEAR_SHIPS_DIGEST = "site/gauss-bear-ships";
export const MARAUDER = "Marauder";
export const MARAUDER_ID = "marauder";
export const MARAUDER_SHIPS_DIGEST = "site/marauder-ships";
export const MARAUDER_SHIPS_PAGE = "https://web.archive.org/web/20010111001500/http://www.csc.calpoly.edu/~jmoerdyk/Btech/Vanguard/navltech.html";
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
/** The Vanguard Naval Group of Clan Wolf; all on one page. */
export const MARAUDER_SHIPS: readonly OldShipRow[] = [
  ["marauder-arctic-wolf", "Arctic Wolf", "Modified Sovetskii Soyuz", "WarShip", 830000, "navltech"],
  ["marauder-victory", "Victory", "Nova Carrier", "DropShip", 8000, "navltech"],
  ["marauder-achillies-c", "Achillies-C", "Assault Ship", "DropShip", 4500, "navltech"],
];
