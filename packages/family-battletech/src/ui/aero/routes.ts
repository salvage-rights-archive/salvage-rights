// Where the AeroTech pages live: the game's own routes.
export const AERO_BASE = "/battletech/aerotech";
export const AERO_HOME = `${AERO_BASE}/home`;
export const AERO_EDITOR = `${AERO_BASE}/editor`;
export const AERO_SHEET = `${AERO_BASE}/sheet`;
/** The Rules of Warfare's simplified fighter builder (data/aero-fighter-editions.ts). */
export const AERO_FIGHTER = `${AERO_BASE}/fighter`;
/** A configuration of an OmniFighter chassis is named by `c` (a configuration id, or `base`); a plain unit has none. */
const at = (route: string, id: string, configuration?: string): string => `${route}?id=${encodeURIComponent(id)}${configuration === undefined ? "" : `&c=${encodeURIComponent(configuration)}`}`;
export const editorHref = (id: string, configuration?: string): string => at(AERO_EDITOR, id, configuration);
export const sheetHref = (id: string, configuration?: string): string => at(AERO_SHEET, id, configuration);
/** The ready-made DropShips: the edition whose book prints them (The BattleTech Manual, 1987), the sheet page and its address. */
export const DROPSHIP_EDITION = "manual-1987";
export const AERO_DROPSHIP = `${AERO_BASE}/dropship`;
export const dropShipHref = (id: string): string => `${AERO_DROPSHIP}?id=${encodeURIComponent(id)}`;
/** The fighter page, of a saved fighter where one is named. */
export const fighterHref = (id?: string): string => (id === undefined ? AERO_FIGHTER : `${AERO_FIGHTER}?id=${encodeURIComponent(id)}`);
