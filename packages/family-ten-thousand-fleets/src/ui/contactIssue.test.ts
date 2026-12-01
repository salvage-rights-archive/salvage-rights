import { describe, expect, it } from "vitest";
import { contactMatches, isContact, isContactResult } from "../contact/contract";
import { advance, createMission, NO_INTENT, resultOf, seededRng } from "../contact/mission";
import { playUnitFor } from "../data/counters";
import { sampleUnitById } from "../rules/data";
import type { PlayState } from "./storage";
import {
  CONTACT_RADIUS_KM,
  contactForBattle,
  contactPrompt,
  missionForContact,
} from "./contactIssue";

const marine = sampleUnitById("marine-squad")!;
const tyro = sampleUnitById("t3-tyro")!;

const designs = (unitId: string) =>
  unitId === "marine-squad" ? marine : unitId === "t3-tyro" ? tyro : undefined;

const play: PlayState = {
  turn: 2,
  phase: "movement",
  terrainId: "urban",
  starClass: "k",
  scenarioId: "first-contact",
  units: {
    "marine-squad": { ...playUnitFor(marine), position: { col: 3, row: 2 } },
    "t3-tyro": playUnitFor(tyro),
  },
  sides: { "marine-squad": "blue", "t3-tyro": "red" },
  objectivesDone: {},
  log: [],
  minefields: [],
};

const issue = () =>
  contactForBattle(play, {
    battleId: "battle-7",
    hex: "C3",
    seed: 4242,
    designs,
    timeOfDay: "dusk",
  });

describe("issuing a contact from a battle", () => {
  it("puts each unit on its own side and keeps the battle's identity", () => {
    const contact = issue();

    expect(contact).toBeDefined();
    expect(isContact(contact)).toBe(true);
    expect(contact?.battleId).toBe("battle-7");
    expect(contact?.seed).toBe(4242);
    expect(contact?.contact.hex).toBe("C3");
    expect(contact?.contact.timeOfDay).toBe("dusk");
    expect(contact?.contact.radiusKm).toBe(CONTACT_RADIUS_KM);
    expect(contact?.blue.map((stand) => stand.unitId)).toEqual(["marine-squad"]);
    expect(contact?.red.map((stand) => stand.unitId)).toEqual(["t3-tyro"]);
    expect(contact?.turn).toBe(2);
  });

  it("takes the map's own scale and environment from the scenario", () => {
    const contact = issue();

    expect(contact?.hexKm).toBeGreaterThan(0);
    expect(contact?.contact.environment).toBe("ground");
    expect(contact?.contact.terrainId).toBe("urban");
    expect(contact?.contact.starClass).toBe("k");
  });

  it("drops a unit with no sheet, and refuses an empty record", () => {
    const withGhost: PlayState = {
      ...play,
      units: { ...play.units, ghost: playUnitFor(marine) },
    };
    expect(
      contactForBattle(withGhost, {
        battleId: "b",
        hex: "A1",
        seed: 1,
        designs,
      })?.blue.map((stand) => stand.unitId),
    ).not.toContain("ghost");

    expect(
      contactForBattle(
        { ...play, units: {} },
        { battleId: "b", hex: "A1", seed: 1, designs },
      ),
    ).toBeUndefined();
  });
});

describe("playing a received contact", () => {
  it("carries the seed, the hex and each stand's own counters into the yard", () => {
    const contact = issue()!;
    const received = missionForContact(contact);

    expect(received.battleId).toBe("battle-7");
    expect(received.hex).toBe("C3");
    expect(received.seed).toBe(4242);
    expect(received.setup.blue?.unitId).toBe("marine-squad");
    expect(received.setup.red?.unitId).toBe("t3-tyro");
    expect(received.setup.blue?.troopers).toBeGreaterThan(0);
    expect(received.setup.red?.troopers).toBeGreaterThan(0);
    expect(received.setup.blue?.weaponId).toBe(
      Object.keys(contact.blue[0]!.counters.ammo)[0],
    );
  });

  it("starts the mission with the contacted stands, not with the demo four", () => {
    const contact = issue()!;
    const received = missionForContact(contact);
    const mission = createMission(received.seed, received.setup);

    expect(mission.seed).toBe(4242);
    expect(mission.blue.design.id).toBe("marine-squad");
    expect(mission.red.design.id).toBe("t3-tyro");
    expect(mission.blue.troopers).toBe(received.setup.blue?.troopers);
    expect(mission.blue.startTroopers).toBe(received.setup.blue?.troopers);
    expect(mission.blue.startRounds).toBe(received.setup.blue?.rounds);
    expect(mission.blue.rounds).toBe(received.setup.blue?.rounds);
  });

  it("answers the contact it came from, so the table accepts the result", () => {
    const contact = issue()!;
    const received = missionForContact(contact);
    let mission = createMission(received.seed, received.setup);
    const rng = seededRng(received.seed);
    for (let tick = 0; tick < 40; tick += 1) {
      mission = advance(mission, { moveX: 0, moveZ: -1, fire: true }, 0.1, rng);
    }
    // The mission has to end for a result to exist, so run it out on the clock.
    for (let tick = 0; tick < 2600 && !mission.over; tick += 1) {
      mission = advance(mission, NO_INTENT, 0.1, rng);
    }

    const result = resultOf(mission, { battleId: received.battleId, hex: received.hex });

    expect(isContactResult(result)).toBe(true);
    expect(contactMatches(contact, result)).toBe(true);
    expect(result.casualties.map((casualty) => casualty.unitId)).toContain("marine-squad");
    expect(result.seed).toBe(contact.seed);
  });

  it("refuses a result that answers a different fight", () => {
    const contact = issue()!;
    const received = missionForContact(contact);
    const result = resultOf(createMission(received.seed, received.setup), {
      battleId: "some-other-battle",
      hex: received.hex,
    });

    expect(contactMatches(contact, result)).toBe(false);
  });
});

describe("the contact prompt", () => {
  const adjacent: PlayState = {
    ...play,
    activeUnitId: "marine-squad",
    units: {
      ...play.units,
      "marine-squad": { ...play.units["marine-squad"]!, position: { col: 3, row: 2 } },
      "t3-tyro": { ...play.units["t3-tyro"]!, position: { col: 4, row: 2 } },
    },
  };

  it("fires when an enemy is a hex away, and names the hex", () => {
    expect(contactPrompt(adjacent)).toEqual({
      attackerId: "marine-squad",
      enemyId: "t3-tyro",
      hex: "E3",
    });
  });

  it("stays quiet at two hexes, or for a lancemate", () => {
    const far: PlayState = {
      ...adjacent,
      units: {
        ...adjacent.units,
        "t3-tyro": { ...adjacent.units["t3-tyro"]!, position: { col: 6, row: 2 } },
      },
    };
    expect(contactPrompt(far)).toBeUndefined();
    const friend: PlayState = {
      ...adjacent,
      sides: { ...adjacent.sides, "t3-tyro": "blue" },
    };
    expect(contactPrompt(friend)).toBeUndefined();
    expect(contactPrompt({ ...adjacent, activeUnitId: undefined })).toBeUndefined();
  });
});
