import { describe, expect, it } from "vitest";
import { sampleUnitById } from "../rules/data";
import {
  CONTACT_VERSION,
  contactMatches,
  parseContact,
  parseContactResult,
  type Contact,
  type ContactResult,
} from "./contract";

const tyro = sampleUnitById("t3-tyro")!;
const marine = sampleUnitById("marine-squad")!;

const contact: Contact = {
  version: CONTACT_VERSION,
  kind: "contact",
  battleId: "battle-1",
  scenarioId: "hold-the-line",
  turn: 3,
  hexKm: 1,
  contact: {
    hex: "D4",
    radiusKm: 0.4,
    environment: "ground",
    terrainId: "urban",
    starClass: "m",
    timeOfDay: "dusk",
  },
  blue: [
    {
      unitId: "marine-squad",
      design: marine,
      defence: marine.defence as Record<string, { rating: number; integrity: number }>,
      counters: { battery: 0, ammo: { "infantry-rifle": 1200 } },
      morale: "steady",
      troopers: 4,
    },
  ],
  red: [
    {
      unitId: "t3-tyro",
      design: tyro,
      defence: tyro.defence as Record<string, { rating: number; integrity: number }>,
      counters: { battery: 3, ammo: { "light-autocannon": 1200 } },
      morale: "steady",
      heading: 3,
    },
  ],
  objectives: [{ id: "hold", text: "Keep a blue unit in the block." }],
  seed: 918273,
};

const result: ContactResult = {
  version: CONTACT_VERSION,
  kind: "contact-result",
  battleId: "battle-1",
  hex: "D4",
  seed: 918273,
  durationSeconds: 214,
  casualties: [
    { unitId: "marine-squad", troopersLost: 2, troopersLeft: 2 },
  ],
  damage: [
    {
      unitId: "t3-tyro",
      arc: "front",
      rating: 4,
      integrity: 1,
      criticals: ["sensors"],
      destroyed: false,
    },
  ],
  ammo: [{ unitId: "marine-squad", weaponId: "infantry-rifle", rounds: 84 }],
  objectives: [{ id: "hold", held: true }],
  winner: "blue",
  notes: [],
};

describe("contact contract", () => {
  it("round-trips a contact and a result through JSON", () => {
    const read = parseContact(JSON.stringify(contact));
    expect(read?.battleId).toBe("battle-1");
    expect(read?.red[0]?.design.id).toBe("t3-tyro");

    const readResult = parseContactResult(JSON.stringify(result));
    expect(readResult?.damage[0]?.arc).toBe("front");
    expect(readResult?.objectives[0]?.held).toBe(true);
  });

  it("refuses an unknown version, a wrong kind and a broken damage list", () => {
    expect(parseContact(JSON.stringify({ ...contact, version: 2 }))).toBeUndefined();
    expect(parseContact(JSON.stringify({ ...contact, kind: "other" }))).toBeUndefined();
    expect(
      parseContactResult(JSON.stringify({ ...result, version: 0 })),
    ).toBeUndefined();
    expect(
      parseContactResult(
        JSON.stringify({ ...result, damage: [{ unitId: "t3-tyro" }] }),
      ),
    ).toBeUndefined();
    expect(
      parseContactResult(
        JSON.stringify({
          ...result,
          damage: [{ ...result.damage[0], criticals: ["sunburn"] }],
        }),
      ),
    ).toBeUndefined();
    expect(parseContact("{")).toBeUndefined();
  });

  it("accepts a result only for the battle and seed it answers", () => {
    expect(contactMatches(contact, result)).toBe(true);
    expect(contactMatches(contact, { ...result, seed: 1 })).toBe(false);
    expect(contactMatches(contact, { ...result, battleId: "other" })).toBe(false);
  });
});
