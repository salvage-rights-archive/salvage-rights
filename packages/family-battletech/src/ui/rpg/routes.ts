// Where the MechWarrior RPG pages are: /battletech/mechwarrior-rpg/home, and one page for each book at /battletech/mechwarrior-rpg/<rpg id>.
export const RPG_BASE = "/battletech/mechwarrior-rpg";
export const RPG_HOME = `${RPG_BASE}/home`;
export const rpgBookHref = (id: string): string => `${RPG_BASE}/${id}`;
