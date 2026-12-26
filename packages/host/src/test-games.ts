import type { PlacedGame } from "@salvage-rights/shared";

/** A made-up game for the tests. */
export function testGame(id: string, patch: Partial<PlacedGame> = {}): PlacedGame {
  return {
    format: 1, id, name: `Game ${id}`, blurb: `Blurb of ${id}.`, version: "1.2.0", base: `/${id}/`, bytes: 10_894_125, license: "Apache-2.0", pages: [],
    storage: { name: id, privateKeys: [] }, ...patch,
  };
}
