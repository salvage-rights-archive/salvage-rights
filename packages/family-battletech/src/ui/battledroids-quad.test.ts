// The four-legged droid of the 1984 TCI Battledroids kit backs (owner, 2026-12-10). The Crabgunner box back prints one Goliath GOL-1H stat sheet and three
// lines of "Special Rules - Four Legged Walkers": arm hits and arm critical hits count as leg hits and leg criticals; a four-legged walker may do no jumping
// or punching; and it gets a bonus of -3 on the Falling and Standing Table. That is all the back prints: no construction rule for the body, no slot chart,
// no structure row. The edition builds a quad on the biped's own construction figures, cites the kit back (page 1, never the book) for the body and the
// three rules, and models nothing the back does not print. The Goliath's figures are read on the photograph (audit s. 4b).
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { BATTLEDROIDS_KIT_BACKS, BATTLEDROIDS_OTHER_DESIGNS, otherDesignId } from "../data/battledroids-units";
import { isPrintCorrection } from "../data/print-correction";
import { rulesetOf } from "../data/rulesets";
import { dollUnitFromRecord } from "./doll/layouts";
import RecordSheet from "./sheet/RecordSheet";
import { sheetFacts } from "./sheet/facts";
import { battledroidDesignOf } from "../rules/battledroids-extra";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { runChecks } from "../rules/checks";
import { copyToEdition } from "../rules/copy-edition";
import { bipedRecord, mount, quadRecord } from "../rules/fixtures";
import { officialState } from "../rules/official";
import { structurePoints, weights } from "../rules/mech";
import type { MechRecord } from "../rules/mech";

const EDITION = "battledroids";
const GOLIATH = otherDesignId("goliath-gol-1h");
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const crawler = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...quadRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RT", 0)],
  ...patch,
});
const messages = (record: MechRecord, check: string) => runChecks(record, catalog).filter((finding) => finding.check === check && finding.level === "error");

describe("the quad rules the kit back prints", () => {
  it("are three, cited to the kit back and not to the book", () => {
    const quad = rulesetOf(EDITION).rules?.quad;
    const { booklet, ...backs } = quad ?? { cite: undefined };
    expect(backs).toEqual({ cite: { book: BATTLEDROIDS_KIT_BACKS, page: 1 }, armsAsLegs: true, noJump: true, noPunch: true, fallingBonus: -3 });
    // The Set 1 booklet prints them again, more fully (no Death From Above or clubs, leg loss).
    expect(booklet?.cite).toEqual({ book: "TCI kit set booklets", page: 1 });
  });

  it("let the edition build a four-legged body, listed under the kit back and not the book", () => {
    const listed = (rulesetOf(EDITION).parts ?? new Map()).get("configuration:quad");
    expect(listed).toMatchObject({ book: BATTLEDROIDS_KIT_BACKS, page: 1 });
    expect((rulesetOf(EDITION).parts ?? new Map()).get("configuration:biped")).toMatchObject({ book: "Battledroids", page: 23 });
    // The back prints no tripod, no QuadVee and no Land-Air body.
    for (const key of ["configuration:tripod", "configuration:quadvee", "configuration:lam"]) expect((rulesetOf(EDITION).parts ?? new Map()).has(key)).toBe(false);
  });

  it("keep a four-legged droid from jumping: a jump jet is an error that names the back", () => {
    const jets = crawler({ mounts: [mount("jj", "jump-jet-is", "RT", 0)] });
    const found = messages(jets, "quad-rules");
    expect(found).toHaveLength(1);
    expect(found[0]?.cite).toEqual({ book: BATTLEDROIDS_KIT_BACKS, page: 1 });
    expect(found[0]?.message).toMatch(/jump/i);
    expect(messages(crawler(), "quad-rules")).toEqual([]);
  });

  it("leave a two-legged droid its jump jets", () => {
    const biped: MechRecord = { ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }), mounts: [mount("jj", "jump-jet-is", "LT", 0)] };
    expect(messages(biped, "quad-rules")).toEqual([]);
  });

  it("do not reach another edition's quad", () => {
    const later: MechRecord = { ...quadRecord(), mounts: [mount("jj", "jump-jet-is", "RT", 0)] };
    expect(messages(later, "quad-rules")).toEqual([]);
  });
});

describe("the Goliath GOL-1H of the Crabgunner box back", () => {
  const spec = () => BATTLEDROIDS_OTHER_DESIGNS.find((one) => one.id === GOLIATH);

  it("is read figure for figure: 80 tons, Pitban 320 at 22.5, 4/6/0, 13 sinks, armor 293 (296 printed, head corrected)", () => {
    const goliath = spec();
    expect(goliath).toMatchObject({ chassis: "Goliath", model: "GOL-1H", tons: 80, walk: 4, jump: 0, heatSinks: 13, book: BATTLEDROIDS_KIT_BACKS, page: 1, official: false });
    expect(goliath?.engine).toEqual({ maker: "Pitban", rating: 320, tons: 22.5 });
    // The sheet prints a factor of 296 with a head of 12; the head is corrected to the 9 it can hold, so the stored factor is the 293 the boxes add to.
    expect(goliath?.armor.factor).toBe(293);
    expect(goliath?.armor.boxes).toEqual({
      HD: { front: 9 }, CT: { front: 50, rear: 40 }, LT: { front: 30, rear: 27 }, RT: { front: 30, rear: 27 },
      FLL: { front: 20 }, FRL: { front: 20 }, RLL: { front: 20 }, RRL: { front: 20 },
    });
  });

  it("is a record of the quad body, never marked OFFICIAL, with no price and no year", () => {
    const record = battledroidDesignOf(GOLIATH, catalog);
    expect(record.configuration).toBe("quad");
    expect(record.editionId).toBe(EDITION);
    expect(officialState(record).official).toBe(false);
    expect(record.year).toBeNull();
    expect(record.source).toMatchObject({ kind: "book", cite: { book: BATTLEDROIDS_KIT_BACKS, page: 1 } });
    expect(record.chassis.engine).toEqual({ type: "standard", rating: 320 });
    expect(Object.values(record.armor).reduce((sum, one) => sum + (one?.front ?? 0) + (one?.rear ?? 0), 0)).toBe(293);
  });

  it("carries the printed weapons: a PPC in the center torso, an LRM 10 in each side torso, two tons of rounds, two machine guns and their ton", () => {
    const record = battledroidDesignOf(GOLIATH, catalog);
    const at = (id: string, location: string) => record.mounts.filter((one) => one.equipmentId === id && one.location === location).length;
    expect(at("ppc-is", "CT")).toBe(1);
    expect(at("lrm-10-is", "RT")).toBe(1);
    expect(at("lrm-10-is", "LT")).toBe(1);
    expect(at("ammo-lrm-10-is", "CT")).toBe(2);
    expect(at("machine-gun-is", "CT")).toBe(2);
    expect(at("ammo-machine-gun-is", "CT")).toBe(1);
    expect(record.mounts.filter((one) => one.equipmentId === "heat-sink-is")).toHaveLength(13);
  });

  it("adds up to its 80 tons, so its weight is no slip", () => {
    const record = battledroidDesignOf(GOLIATH, catalog);
    expect(weights(record, catalog.factsOf).total).toBe(80);
    expect(messages(record, "weight")).toEqual([]);
  });

  it("corrects the head of 12 armor to the 9 a head holds (with the note), and keeps the eight equipment boxes in a center torso with two open as an undetermined slip", () => {
    const goliath = spec();
    expect(goliath?.slips).toHaveLength(2);
    expect(goliath?.slips?.[0]).toMatch(/^Corrected from the original print: .*head 12 armor points.*296/);
    expect(goliath?.slips?.[1]).toMatch(/center torso/);
    expect(isPrintCorrection(goliath?.slips?.[1] ?? "")).toBe(false);
    const record = battledroidDesignOf(GOLIATH, catalog);
    expect(structurePoints(record).HD).toBe(3);
    expect(record.armor.HD).toEqual({ front: 9 });
    // No armor finding is left: the head is at its 9, and the four legs hold what the back prints.
    expect(messages(record, "armor")).toEqual([]);
    expect(messages(record, "slots").length).toBeGreaterThan(0);
    expect(messages(record, "quad-rules")).toEqual([]);
  });

  it("is offered with the other designs of the edition", () => {
    expect(rulesetOf(EDITION).rules?.otherDesigns?.some((design) => design.id === GOLIATH && design.book === BATTLEDROIDS_KIT_BACKS && design.official === false)).toBe(true);
  });
});

describe("the four-legged droid's sheet", () => {
  it("prints the three special rules, in our words, under the kit back's name, and none on a biped", () => {
    const facts = sheetFacts(battledroidDesignOf(GOLIATH, catalog), catalog);
    expect(facts.specialRules?.title).toBe(`Four-legged walkers (${BATTLEDROIDS_KIT_BACKS}, p. 1)`);
    expect(facts.specialRules?.lines.slice(0, 3)).toEqual([
      "Arm hits and arm critical hits count as leg hits and leg critical hits.",
      "It may not jump or punch.",
      "It takes a bonus of -3 on the Falling and Standing Table.",
    ]);
    expect(facts.specialRules?.lines.slice(3).join(" ")).toContain("Death From Above");
    const biped: MechRecord = { ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }) };
    expect(sheetFacts(biped, catalog).specialRules).toBeUndefined();
    const text = render(createElement(RecordSheet, { record: battledroidDesignOf(GOLIATH, catalog), catalog })).container.textContent ?? "";
    expect(text).toContain("Four-legged walkers");
    expect(text).toContain("Falling and Standing Table");
  });

  it("draws the quad's armor diagram with its three rear torsos as large as the front ones, and a structure diagram with none", () => {
    const record = battledroidDesignOf(GOLIATH, catalog);
    const unit = dollUnitFromRecord(record);
    expect(unit?.layoutId).toBe("quad");
    expect(unit?.variant.fullRear).toBe(true);
    // The Goliath's rear center torso holds 40 of the 62 a front does at 80 tons, and its side torsos 27 of 42.
    expect(unit?.armor("ctr")).toBe(40);
    expect(unit?.armor("ltr")).toBe(27);
    expect(unit?.armor("fll")).toBe(20);
    const container = render(createElement(RecordSheet, { record, catalog })).container;
    expect(container.querySelectorAll('[data-diagram="armor"] [data-loc$="r"]').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('[data-diagram="structure"] [data-loc$="r"]')).toHaveLength(0);
    expect(container.querySelectorAll("[data-sink-box]")).toHaveLength(30);
    for (const loc of ["FLL", "FRL", "RLL", "RRL"]) expect(container.querySelector(`[data-location="${loc}"]`)).not.toBeNull();
  });
});

describe("a four-legged droid copied", () => {
  it("into Battledroids keeps its body; a later edition's quad with jump jets is told it may not jump", () => {
    const source: MechRecord = { ...quadRecord(), editionId: "total-warfare", mounts: [mount("jj", "jump-jet-is", "RT", 0)] };
    const copy = copyToEdition(source, EDITION, catalog);
    expect(copy.record.configuration).toBe("quad");
    expect(copy.lacks.map((lack) => lack.what)).not.toContain("Quad body");
    expect(messages(copy.record, "quad-rules")).toHaveLength(1);
  });

  it("out of Battledroids into an edition with no four-legged body names the body once; into the Second Edition and the 1987 Manual it does", () => {
    const goliath = battledroidDesignOf(GOLIATH, catalog);
    expect(copyToEdition(goliath, "second-edition", catalog).lacks.map((lack) => lack.what)).toContain("Quad body");
    expect(copyToEdition(goliath, "total-warfare", catalog).lacks.map((lack) => lack.what)).not.toContain("Quad body");
  });
});
