// Where the vehicle pages live: Classic's own routes.
export const VEHICLE_BASE = "/battletech/classic";
export const VEHICLE_HOME = `${VEHICLE_BASE}/home?type=vehicle`;
export const VEHICLE_EDITOR = `${VEHICLE_BASE}/vehicle-editor`;
export const VEHICLE_SHEET = `${VEHICLE_BASE}/vehicle-sheet`;
/** A configuration of an OmniVehicle chassis is named by `c` (a configuration id, or `base`); a plain vehicle has none. */
const at = (route: string, id: string, configuration?: string): string => `${route}?id=${encodeURIComponent(id)}${configuration === undefined ? "" : `&c=${encodeURIComponent(configuration)}`}`;
export const vehicleEditorHref = (id: string, configuration?: string): string => at(VEHICLE_EDITOR, id, configuration);
export const vehicleSheetHref = (id: string, configuration?: string): string => at(VEHICLE_SHEET, id, configuration);
