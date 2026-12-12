// Where the building pages live: Classic's own routes.
export const BUILDING_BASE = "/battletech/classic";
export const BUILDING_HOME = `${BUILDING_BASE}/home?type=building`;
export const BUILDING_EDITOR = `${BUILDING_BASE}/building-editor`;
export const BUILDING_SHEET = `${BUILDING_BASE}/building-sheet`;
export const buildingEditorHref = (id: string): string => `${BUILDING_EDITOR}?id=${encodeURIComponent(id)}`;
export const buildingSheetHref = (id: string): string => `${BUILDING_SHEET}?id=${encodeURIComponent(id)}`;
