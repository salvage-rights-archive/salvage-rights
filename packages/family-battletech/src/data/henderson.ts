// Henderson Armaments, a site of about 2004 that is gone. Its Champ is a Land-Air 'Mech, which Mordel does not take, so it is here; what else was found of it is on Mordel.
import type { LiveMechRow, LiveMechSite } from "./live-mechs";

export const HENDERSON: LiveMechSite = { id: "henderson", maker: "Henderson Armaments", gone: true };
/** The stories its pages tell, by unit id. */
export const HENDERSON_DIGEST = "site/henderson";

export const HENDERSON_MECHS: readonly LiveMechRow[] = [
  [
    "henderson-chp-3x-lam", "Champ", "CHP-3X-LAM", 50, HENDERSON, "https://web.archive.org/web/2004/http://www.geocities.com/cjm_rcng/HAI/champ_chp-3x-lam.htm", "CJ_Keys",
    "Its page prints a Battle Value of 1,476 and we count 1,093. It fits the rules of its day. Today's rules (Interstellar Operations: Alternate Eras, p. 108) do not let a Land-Air 'Mech have its XL engine or its Endo Steel, so under those books it is not legal. Our Alpha Strike conversion reads today's rules, so it has no ready card.",
  ],
];

/** The Alpha Strike conversion takes no Land-Air 'Mech of an older edition. */
export const HENDERSON_WITHOUT_CARD: ReadonlySet<string> = new Set(["henderson-chp-3x-lam"]);
