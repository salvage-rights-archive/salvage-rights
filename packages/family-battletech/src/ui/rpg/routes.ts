// Where the MechWarrior RPG pages are: /battletech/mechwarrior-rpg/home, one page for each book at /battletech/mechwarrior-rpg/<rpg id>,
// and under a book the character builder and the character's record sheet, each naming the saved character with `id`.
export const RPG_BASE = "/battletech/mechwarrior-rpg";
export const RPG_HOME = `${RPG_BASE}/home`;
export const rpgBookHref = (id: string): string => `${RPG_BASE}/${id}`;
export const characterHref = (edition: string, id: string): string => `${rpgBookHref(edition)}/character?id=${encodeURIComponent(id)}`;
export const characterSheetHref = (edition: string, id: string): string => `${rpgBookHref(edition)}/character-sheet?id=${encodeURIComponent(id)}`;
/** The book page with a saved character already chosen under Character to pilot. */
export const characterPilotHref = (edition: string, id: string): string => `${rpgBookHref(edition)}?character=${encodeURIComponent(id)}`;
