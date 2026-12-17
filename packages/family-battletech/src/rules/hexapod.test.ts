// The fan-made hexapod (Thunder's six-legged 'Mech, data/hexapod.ts): built, checked, offered in every edition and converted to Alpha
// Strike and Aces with the HEX special. Its Classic board rules are tested in maps/hexapod.test.ts.
import { describe, expect, it } from "vitest";
import { ALL_EDITIONS } from "../data/editions";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { HEXAPOD_CLASSIC_RULES, HEXAPOD_CREDIT, HEXAPOD_LEGS } from "../data/hexapod";
import { threadOf } from "../data/solaris7-threads";
import { RULESETS, rulesetOf } from "../data/rulesets";
import { convertClassicMech } from "./as-convert-all";
import { applyCrit, hullDownCost } from "./as-play";
import { configurationAvailable } from "./availability";
import { createCatalog, expand, locationsFor, mountsRequired } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount, quadRecord } from "./fixtures";
import { layout, maxArmor, structurePoints, type MechRecord } from "./mech";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER]));

/** The 60-ton quad fixture on six legs: the same leg armor in all, spread over six legs, at the Fan-made level. */
const hexapod = (patch: Partial<MechRecord> = {}): MechRecord =>
  quadRecord({
    configuration: "hexapod",
    rulesLevel: "fan-made",
    armor: {
      HD: { front: 9 },
      CT: { front: 20, rear: 8 },
      LT: { front: 14, rear: 4 },
      RT: { front: 14, rear: 4 },
      FLL: { front: 12 },
      FRL: { front: 12 },
      MLL: { front: 12 },
      MRL: { front: 12 },
      RLL: { front: 12 },
      RRL: { front: 12 },
    },
    mounts: [mount("laser", "medium-laser-is", "LT", 1), mount("ac", "ac-10-is", "RT", 0), mount("hs-1", "heat-sink-is", "RRL", 5)],
    ...patch,
  });

describe("the hexapod's construction (rules E and N)", () => {
  it("has six legs of 6 slots, each with the hip and three leg actuators", () => {
    const l = layout(hexapod(), catalog.factsOf);
    expect(l.supported).toBe(true);
    for (const leg of HEXAPOD_LEGS) {
      expect(l.slots[leg]?.length, leg).toBe(6);
      expect(l.slots[leg]?.slice(0, 4).map((cell) => cell.label)).toEqual(["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"]);
    }
  });

  it("gives every leg the structure of an arm, and twice that as its armor limit", () => {
    const points = structurePoints(hexapod());
    const quad = structurePoints(quadRecord());
    const biped = structurePoints(bipedRecord({ tons: 60 }));
    for (const leg of HEXAPOD_LEGS) expect(points[leg], leg).toBe(biped.LA);
    expect(quad.FLL).toBe(biped.LL); // a quad's legs keep a leg's points
    expect(maxArmor(hexapod()).MLL).toBe(2 * (biped.LA ?? 0));
  });

  it("is legal at the Fan-made level: no error, and its weight is checked like any body's", () => {
    const findings = runChecks(hexapod(), catalog);
    expect(findings.filter((f) => f.level === "error")).toEqual([]);
    expect(findings.some((f) => f.check === "weight" && f.message.includes("not checked"))).toBe(false);
  });

  it("asks for the Fan-made level", () => {
    const level = runChecks(hexapod({ rulesLevel: "standard" }), catalog).filter((f) => f.check === "level" && f.level === "error");
    expect(level.map((f) => f.message).join(" ")).toContain("Hexapod (six-legged)");
  });

  it("mounts leg equipment as a quad does, in all six legs", () => {
    const jump = catalog.byId("jump-jet-is");
    expect(jump && locationsFor(jump, "hexapod")).toEqual(expect.arrayContaining(["FLL", "FRL", "MLL", "MRL", "RLL", "RRL"]));
    const tracks = catalog.byId("tracks-is");
    expect(tracks && mountsRequired(tracks, "hexapod")).toBe(6);
  });
});

describe("the hexapod is offered in every edition as Custom (Fan-made)", () => {
  const classic = ALL_EDITIONS.filter((edition) => edition.game === "classic" && rulesetOf(edition.id).levels.includes("fan-made"));
  it.each(classic.map((edition) => [edition.id]))("%s offers it at Fan-made and not at Standard", (editionId) => {
    const subject = { techBase: "inner-sphere", year: null, era: undefined, unitType: "mech", editionId } as const;
    expect(configurationAvailable("hexapod", { ...subject, rulesLevel: "fan-made" })).toBe(true);
    expect(configurationAvailable("hexapod", { ...subject, rulesLevel: "standard" })).toBe(false);
  });
  it("covers every Classic edition but Gothic's own game", () => {
    expect(classic.length).toBeGreaterThan(2);
    expect(RULESETS.gothic).toBeDefined();
  });
});

describe("the hexapod in Alpha Strike and Aces", () => {
  const card = () => convertClassicMech(hexapod(), catalog).unit.card;

  it("converts with the HEX special", () => {
    expect((card().specials ?? []).map((s) => s.code)).toContain("HEX");
    expect((convertClassicMech(quadRecord({ mounts: [] }), catalog).unit.card.specials ?? []).map((s) => s.code)).not.toContain("HEX");
  });

  it("shrugs off its first MP critical hit, and pays 2 inches to go hull down", () => {
    const full = card() as Parameters<typeof applyCrit>[1];
    const start = { armor: 5, structure: 5, heat: 0, crits: { engine: 0, fireControl: 0, weapon: 0 }, moveHits: [], stunned: false, moved: null, staged: [], shutdown: false, destroyed: false, escaped: false } as Parameters<typeof applyCrit>[0];
    const once = applyCrit(start, full, "mp").state;
    expect(once.moveHits).toEqual([]);
    expect(once.hexLegsSpent).toBe(true);
    expect(applyCrit(once, full, "mp").state.moveHits).toEqual(["mp"]);
    expect(hullDownCost(full)).toBe(2);
  });
});

describe("the bay entry and the credit", () => {
  it("keeps Thunder's thread in full, and credits the idea to Thunder", () => {
    const thread = threadOf("Thunder", "6-legged-mechs") ?? [];
    expect(thread.map((post) => post.author)).toEqual(["Thunder", "Prince", "Thunder", "Prince"]);
    expect(thread[0]?.text).toContain("I: must lose 2 legs to loose that bonus, like a quad losing 1 leg.");
    expect(HEXAPOD_CREDIT).toMatch(/Thunder's idea.*We only write the rules out/);
    expect(HEXAPOD_CLASSIC_RULES.map((rule) => rule.letter).join(" ")).toMatch(/A.*C.*B.*D.*F.*G.*M.*H, I.*J.*K/);
  });
});
