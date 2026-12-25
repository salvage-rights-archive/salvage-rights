// The issues of the magazines other than BattleTechnology that print BattleTech designs. A leaf module, so the book table, the edition lists and the designs can name an issue without importing one another.
//
// Stardate and its follower StarDrive (Reluctant Publishing, Ltd.) count as BattleTechnology does (owner ruling 16, 2026-12-11): canon in the FASA-era books printed in or after the issue's year,
// apocryphal in the later ones. Sarna files White Wolf Magazine's designs as Not Canon, so they are Licensed non-canon in every edition (owner ruling 2026-12-25).

/** id, the year of the copyright line, the in-universe year a dated edition gives a design (the articles describe 3025 and print no masthead year), the title the issue is cited under, and its publisher. */
export const OTHER_MAGAZINE_ISSUES = [
  { id: "SD3-2", year: 1987, inUniverse: 3025, title: "Stardate Vol. 3 No. 2", publisher: "Reluctant Publishing, Ltd." },
  { id: "SD3-3", year: 1987, inUniverse: 3025, title: "Stardate Vol. 3 No. 3", publisher: "Reluctant Publishing, Ltd." },
  { id: "SD3-4", year: 1987, inUniverse: 3025, title: "Stardate Vol. 3 No. 4", publisher: "Reluctant Publishing, Ltd." },
  { id: "SD3-5", year: 1987, inUniverse: 3025, title: "Stardate Vol. 3 No. 5", publisher: "Reluctant Publishing, Ltd." },
  { id: "SD3-6", year: 1987, inUniverse: 3025, title: "Stardate Vol. 3 No. 6", publisher: "Reluctant Publishing, Ltd." },
  { id: "SDR1-1", year: 1988, inUniverse: 3025, title: "StarDrive Vol. 1 No. 1", publisher: "Reluctant Publishing, Ltd." },
  // The issue prints no date; the year is the one its own contents point to.
  { id: "WW9", year: 1988, inUniverse: 3025, title: "White Wolf Magazine 9", publisher: "White Wolf Publishing" },
] as const;

export const otherMagazineIssue = (id: string): (typeof OTHER_MAGAZINE_ISSUES)[number] | undefined => OTHER_MAGAZINE_ISSUES.find((one) => one.id === id);

/** The book table's rows (data/editions.ts spreads these in). The months are placeholders. */
export const OTHER_MAGAZINE_BOOKS: Record<string, { printing: string; printed: string; approx: true }> = Object.fromEntries(
  OTHER_MAGAZINE_ISSUES.map((issue) => [issue.title, { printing: `${issue.publisher.replace(", Ltd.", "")}, ${String(issue.year)}`, printed: `${String(issue.year)}-06`, approx: true as const }]),
);

/** What Stardate prints that the FASA-era books lack: the Hedgehog's body and its smoke projectors (Vol. 3 No. 5), the coolant backpack (No. 2), the blowout magazine (No. 4) and the metallic smoke rounds (No. 6). The books of 1987 and after list both as their own. */
export const STARDATE_PARTS: readonly (readonly [part: string, page: number, book: string])[] = [["configuration:armless-tripod", 324, "Stardate Vol. 3 No. 5"]];
export const STARDATE_ITEMS: readonly (readonly [id: string, page: number, book: string])[] = [["smoke-projector-is", 324, "Stardate Vol. 3 No. 5"], ["coolant-pack-is", 86, "Stardate Vol. 3 No. 2"], ["blowout-magazine-is", 252, "Stardate Vol. 3 No. 4"], ["ammo-metallic-smoke-srm-is", 474, "Stardate Vol. 3 No. 6"], ["ammo-metallic-smoke-lrm-is", 474, "Stardate Vol. 3 No. 6"], ["ammo-metallic-smoke-ac-is", 474, "Stardate Vol. 3 No. 6"]];

/** The equipment White Wolf 9 prints, as the FASA-era books of 1988 and after list it: at Licensed non-canon, never as the book's own. */
export const OTHER_MAGAZINE_ITEMS: readonly (readonly [id: string, page: number, book: string, level: "licensed-noncanon"])[] = [
  ["housing-frame-is", 42, "White Wolf Magazine 9", "licensed-noncanon"],
  ["sonic-cannon-is", 44, "White Wolf Magazine 9", "licensed-noncanon"],
];
