// Where the AeroTech pages live: the game's own routes.
export const AERO_BASE = "/battletech/aerotech";
export const AERO_HOME = `${AERO_BASE}/home`;
export const AERO_EDITOR = `${AERO_BASE}/editor`;
export const AERO_SHEET = `${AERO_BASE}/sheet`;
/** A configuration of an OmniFighter chassis is named by `c` (a configuration id, or `base`); a plain unit has none. */
const at = (route: string, id: string, configuration?: string): string => `${route}?id=${encodeURIComponent(id)}${configuration === undefined ? "" : `&c=${encodeURIComponent(configuration)}`}`;
export const editorHref = (id: string, configuration?: string): string => at(AERO_EDITOR, id, configuration);
export const sheetHref = (id: string, configuration?: string): string => at(AERO_SHEET, id, configuration);
