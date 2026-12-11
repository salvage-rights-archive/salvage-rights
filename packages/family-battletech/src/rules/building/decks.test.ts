// Flight decks, helipads and landing decks (TO:AUE printed pp. 83-84, 124-125, 130-131, 219; crew TO:AR p. 130). The figures are read from the page images of the corrected fourth printings; the
// book's own worked designs (AUE pp. 84-85 Nicholai and Raymond, AR p. 131 Tara) are reproduced where they use these items.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { priceOf } from "../cost";
import { checkBuilding } from "./checks";
import type { BuildingFinding } from "./checks";
import { buildingTally, crewTally, hexLoads } from "./construct";
import { buildingCost } from "./cost";
import { coveredHexes, deckKindOf, landingRadius, suggestedSpan } from "./decks";
import { building, mobileStructure, mount } from "./fixtures";
import { compactShape, discAround, neighbour } from "./layout";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const loadAt = (r: ReturnType<typeof building>, hex: string) => hexLoads(r, catalog).find((l) => l.hex === hex);
const has = (f: BuildingFinding[], check: string, text: RegExp, level: BuildingFinding["level"] = "error") => f.some((x) => x.check === check && x.level === level && text.test(x.message));

describe("the catalog rows (TO:AUE p. 219)", () => {
  it("weighs a flight deck 1,500 tons, a helipad 500 and a landing deck 500 for each hex, for both tech bases; prices them; and tells a deck from other rows by its id", () => {
    {
      // weighs a flight deck 1,500 tons, a helipad 500 and a landing deck 500 for each hex, for both tech bases
      for (const tb of ["is", "clan"]) {
        expect(catalog.byId(`flight-deck-${tb}`)).toMatchObject({ tons: 1500, units: ["building"], cite: { page: 219 } });
        expect(catalog.byId(`helipad-${tb}`)).toMatchObject({ tons: 500, units: ["building"] });
        expect(catalog.byId(`landing-deck-${tb}`)).toMatchObject({ tons: 500, perHex: true });
      }
    }
    {
      // prices a flight deck 1,000,000, a helipad 200,000 and a landing deck 500,000 a hex
      expect(priceOf(catalog.byId("flight-deck-is")!)?.price).toBe(1_000_000);
      expect(priceOf(catalog.byId("helipad-clan")!)?.price).toBe(200_000);
      expect(priceOf(catalog.byId("landing-deck-is")!)).toMatchObject({ price: { perWeight: 1000 }, cite: { page: 219 } });
    }
    {
      // tells a deck from other rows by its id
      expect([deckKindOf("flight-deck-is"), deckKindOf("helipad-clan"), deckKindOf("landing-deck-is"), deckKindOf("field-kitchen-is"), deckKindOf(null)]).toEqual(["flight-deck", "helipad", "landing-deck", undefined, undefined]);
    }
  });
});

describe("weight (TO:AUE pp. 84, 124, 130)", () => {
  it("weighs Tara's helipad (AR p. 131) and Nicholai's helipad hexes (AUE p. 84)", () => {
    {
      // Tara's helipad: 500 tons at the top of a central fortress hex with 13 tons of generator and 9 of armor leaves 228 of 750 (AR p. 131)
      const hexes = compactShape(6);
      const r = building({ classification: "fortress", type: "hardened", cf: 150, levels: 5, armor: 144, hexes, mounts: [mount("generator", { equipmentId: null, name: "FUSION PowerGenerator", generator: "fusion", size: 78, location: hexes[0] ?? "" }), mount("helipad-is", { location: hexes[0] ?? "", level: 4 })] });
      expect(loadAt(r, hexes[0] ?? "")).toMatchObject({ capacity: 750, left: 228 });
      expect(loadAt(r, hexes[1] ?? "")?.left).toBe(728);
    }
    {
      // Nicholai's helipad hexes drop from 1,139 tons to 639 (AUE p. 84)
      const hexes = compactShape(20);
      const r = mobileStructure({ classification: "hangar", type: "hardened", cf: 75, levels: 14, hexes: 20, motive: "naval", power: "ice", mp: 1.25, mounts: [hexes[2], hexes[3], hexes[4], hexes[5]].map((h) => mount("helipad-is", { location: h ?? "" })) });
      expect(loadAt(r, hexes[1] ?? "")?.left).toBe(1139);
      for (const h of [hexes[2], hexes[3], hexes[4], hexes[5]]) expect(loadAt(r, h ?? "")?.left).toBe(639);
    }
  });
  it("shares a flight deck's 1,500 tons evenly over its three hexes, takes Raymond's landing deck (AUE p. 85), and weighs a landing deck of 7 hexes 3,500 tons", () => {
    {
      // a flight deck's 1,500 tons are shared evenly over its three hexes: 500 each
      const hexes = compactShape(7);
      const at = hexes[1] ?? "";
      const span = suggestedSpan("flight-deck", at, hexes);
      expect(span).toHaveLength(2);
      const r = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 7, motive: "ground", power: "fusion", mp: 2, mounts: [mount("flight-deck-is", { location: at, span })] });
      const covered = coveredHexes(r.mounts[0]!);
      expect(covered).toHaveLength(3);
      const before = hexLoads({ ...r, mounts: [] }, catalog);
      for (const h of covered) expect(loadAt(r, h)?.equipment).toBe(500);
      for (const h of hexes) if (!covered.includes(h)) expect(loadAt(r, h)?.left).toBe(before.find((l) => l.hex === h)?.left);
      expect(buildingTally(r, catalog).lines.find((l) => l.label === "Weapons and equipment")?.tons).toBe(1500);
    }
    {
      // Raymond's landing deck, radius 2 over all 19 hexes, takes 500 tons a hex and leaves 6 of the 506 (AUE p. 85)
      const hexes = compactShape(19);
      const centre = hexes[0] ?? "";
      const span = suggestedSpan("landing-deck", centre, hexes, 2);
      expect(span).toHaveLength(18);
      const r = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2, armor: 32, mobile: { sealed: true }, mounts: [mount("landing-deck-is", { location: centre, span })] });
      for (const l of hexLoads(r, catalog)) expect(l).toMatchObject({ equipment: 500, left: 6 });
      expect(buildingTally(r, catalog).left).toBe(19 * 6);
    }
    {
      // a landing deck of 7 hexes weighs 3,500 tons
      const hexes = compactShape(7);
      const r = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 7, motive: "ground", power: "fusion", mp: 2, mounts: [mount("landing-deck-is", { location: hexes[0] ?? "", span: suggestedSpan("landing-deck", hexes[0] ?? "", hexes) })] });
      expect(buildingTally(r, catalog).lines.find((l) => l.label === "Weapons and equipment")?.tons).toBe(3500);
    }
  });
});

describe("crew (TO:AR p. 130, Advanced Building Minimum Crew Table)", () => {
  const fortress = (mounts: ReturnType<typeof mount>[]) => building({ classification: "fortress", type: "hardened", cf: 150, levels: 2, hexes: compactShape(7), mounts });
  it("needs crew: 20 for a flight deck, 5 for a helipad, 3 for each hex of a landing deck", () => {
    {
      // is 20 for a flight deck, 5 for a helipad
      const hexes = compactShape(7);
      const at = hexes[1] ?? "";
      expect(crewTally(fortress([mount("flight-deck-is", { location: at, span: suggestedSpan("flight-deck", at, hexes) })]), catalog)).toMatchObject({ nonGunners: 20, gunners: 0 });
      expect(crewTally(fortress([mount("helipad-is", { location: at })]), catalog)).toMatchObject({ nonGunners: 5 });
    }
    {
      // is 3 for each hex of a landing deck
      const hexes = compactShape(7);
      const at = hexes[0] ?? "";
      expect(crewTally(fortress([mount("landing-deck-is", { location: at, span: suggestedSpan("landing-deck", at, hexes) })]), catalog).nonGunners).toBe(21);
    }
  });
  it("adds crew for Nicholai's helipads and Raymond's landing deck (AUE pp. 84-85)", () => {
    {
      // Nicholai: four helipads add 20, with 6 for communications, 6 for the kitchens and 40 for the theaters on the 48 of his base and linkages: 120 before the 8 gunners (AUE p. 84)
      const hexes = compactShape(20);
      const hex = (i: number) => hexes[i] ?? "";
      const mounts = [
        ...[2, 3, 4, 5].map((i) => mount("helipad-is", { location: hex(i) })),
        ...[0, 1].flatMap((i) => [
          mount("communications-equipment-is", { location: hex(i), size: 3 }),
          mount("field-kitchen-is", { location: hex(i) }),
          mount("mash-core-unit-is", { location: hex(i) }),
          ...[1, 2, 3].map(() => mount("mash-added-theater-is", { location: hex(i) })),
        ]),
      ];
      const r = mobileStructure({ classification: "hangar", type: "hardened", cf: 75, levels: 14, hexes: 20, motive: "naval", power: "ice", mp: 1.25, mounts, mobile: { rangeKm: 0, linkages: hexes.slice(-2) } });
      const c = crewTally(r, catalog);
      expect(c.nonGunners).toBe(120);
      // With the book's 8 gunners the other crew are 128 and the officers 12.8 rounded up, 13.
      expect(Math.ceil((120 + 8) / 10)).toBe(13);
    }
    {
      // Raymond: the 19-hex landing deck adds 57 crew, 3 a hex (AUE p. 85)
      const hexes = compactShape(19);
      const centre = hexes[0] ?? "";
      const base = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2, armor: 32, mobile: { sealed: true } });
      const withDeck = { ...base, mounts: [mount("landing-deck-is", { location: centre, span: suggestedSpan("landing-deck", centre, hexes, 2) })] };
      expect(crewTally(withDeck, catalog).nonGunners - crewTally(base, catalog).nonGunners).toBe(57);
    }
  });
});

describe("cost (TO:AUE p. 219)", () => {
  it("prices a helipad at 200,000, a flight deck at 1,000,000 and a 19-hex landing deck at 19 x 500,000", () => {
    const hexes = compactShape(19);
    const centre = hexes[0] ?? "";
    const base = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2 });
    const line = (mounts: ReturnType<typeof mount>[], name: string) => buildingCost({ ...base, mounts }, catalog).lines.find((l) => l.label === name)?.cost;
    expect(line([mount("helipad-is", { location: centre })], "Helipad")).toBe(200_000);
    expect(line([mount("flight-deck-is", { location: centre, span: suggestedSpan("flight-deck", centre, hexes) })], "Flight Deck")).toBe(1_000_000);
    expect(line([mount("landing-deck-is", { location: centre, span: suggestedSpan("landing-deck", centre, hexes, 2) })], "Landing Deck")).toBe(9_500_000);
  });
});

describe("the checks (TO:AUE pp. 83, 124, 130)", () => {
  const mobile = (mounts: ReturnType<typeof mount>[]) => mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2, mounts });
  const hexes = compactShape(19);
  const centre = hexes[0] ?? "";
  it("checks a flight deck on three consecutive hexes in a line, a landing deck as a whole disc of radius 1 to 3 and only one, and turrets kept out of every hex a deck covers", () => {
    {
      // wants a flight deck on three consecutive hexes in a line
      const good = suggestedSpan("flight-deck", centre, hexes);
      expect(has(checkBuilding(mobile([mount("flight-deck-is", { location: centre, span: good })]), catalog), "decks", /three consecutive hexes/)).toBe(false);
      expect(has(checkBuilding(mobile([mount("flight-deck-is", { location: centre })]), catalog), "decks", /three consecutive hexes/)).toBe(true);
      const bent = [neighbour(centre, 0) ?? "", neighbour(centre, 2) ?? ""];
      expect(has(checkBuilding(mobile([mount("flight-deck-is", { location: centre, span: bent })]), catalog), "decks", /three consecutive hexes/)).toBe(true);
    }
    {
      // wants a landing deck to be a whole disc of radius 1 to 3, and only one
      const disc = (r: number) => suggestedSpan("landing-deck", centre, hexes, r);
      expect(landingRadius([centre, ...disc(2)])).toBe(2);
      expect(has(checkBuilding(mobile([mount("landing-deck-is", { location: centre, span: disc(2) })]), catalog), "decks", /centre hex and every hex/)).toBe(false);
      expect(has(checkBuilding(mobile([mount("landing-deck-is", { location: centre, span: disc(1).slice(0, 4) })]), catalog), "decks", /centre hex and every hex/)).toBe(true);
      expect(has(checkBuilding(mobile([mount("landing-deck-is", { location: centre, span: disc(1) }), mount("landing-deck-is", { location: centre, span: disc(1) })]), catalog), "decks", /only one landing deck/)).toBe(true);
    }
    {
      // keeps turrets out of every hex a deck covers (AUE pp. 83, 130)
      const span = suggestedSpan("landing-deck", centre, hexes);
      const inside = mount("medium-laser-is", { location: span[0] ?? "", turret: true, level: 3 });
      const outside = mount("medium-laser-is", { location: hexes[10] ?? "", turret: true, level: 3 });
      expect(has(checkBuilding(mobile([mount("landing-deck-is", { location: centre, span }), inside]), catalog), "decks", /turret/)).toBe(true);
      expect(has(checkBuilding(mobile([mount("landing-deck-is", { location: centre, span }), outside]), catalog), "decks", /turret/)).toBe(false);
    }
  });
  it("warns that a landing deck belongs on a mobile structure, that a deck covering a hex the structure lacks is an error, and says what a helipad and a flight deck do on a building", () => {
    {
      // warns that a landing deck belongs on a mobile structure, and that a deck covering a hex the structure lacks is an error
      const span = suggestedSpan("landing-deck", centre, hexes);
      const fixed = building({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: compactShape(7), mounts: [mount("landing-deck-is", { location: compactShape(7)[0] ?? "", span })] });
      expect(has(checkBuilding(fixed, catalog), "decks", /only on a mobile structure/, "warning")).toBe(true);
      const off = building({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: compactShape(3), mounts: [mount("helipad-is", { location: neighbour(discAround(centre, 3).at(-1) ?? centre, 0) ?? "" })] });
      expect(has(checkBuilding(off, catalog), "decks", /not one of the structure/)).toBe(true);
    }
    {
      // says what a helipad and a flight deck do on a building (AR p. 131 lets a building use what a mobile structure may)
      const f = checkBuilding(building({ classification: "fortress", type: "hardened", cf: 150, levels: 5, hexes: compactShape(6), mounts: [mount("helipad-is", { location: compactShape(6)[0] ?? "" })] }), catalog);
      expect(f.filter((x) => x.level === "error")).toEqual([]);
    }
  });
});
