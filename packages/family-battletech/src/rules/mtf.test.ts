import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import { mordelBiped, mordelWith } from "./fixtures";
import { battleValue } from "./bv";
import { unitCost } from "./cost";
import { fromMordel } from "./mordel";
import { lineMarks, megamekLink, parseMtfActuators } from "./mtf";

// Trimmed copies of Mordel's own .mtf exports (limb sections only), one per case.
const fixture = (name: string) => readFileSync(`packages/family-battletech/src/rules/mtf-fixtures/${name}`, "utf8");
const FULL = { lowerArm: true, hand: true };
const catalog = await loadCatalog();

describe("parseMtfActuators", () => {
  it("finds the missing right hand of a Vindicator VND-PE (and 3 more checks, each labelled in the body)", () => {
    // finds the missing right hand of a Vindicator VND-PE
    expect(parseMtfActuators(fixture("vindicator-vnd-pe.mtf"))?.arms).toEqual({ LA: FULL, RA: { lowerArm: true, hand: false } });
    // finds an arm with neither lower arm nor hand actuator, and reports no leg gaps
    {
      const found = parseMtfActuators(fixture("scarecrow-ucu-f4r.mtf"));
      expect(found?.arms).toEqual({ LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } });
      expect(found?.legsMissing).toEqual({});
    }
    // gives a quad no arms, even when the file lists arm sections
    {
      const quad = fixture("goliath-gol-3s.mtf");
      expect(parseMtfActuators(quad)?.arms).toEqual({});
      expect(parseMtfActuators(quad + "\nLeft Arm:\nShoulder\nUpper Arm Actuator\n")?.arms).toEqual({});
    }
    // reads a leg that lacks an actuator, and text that is no 'Mech file as nothing
    expect(parseMtfActuators("Right Leg:\nHip\nUpper Leg Actuator\nLower Leg Actuator\n")?.legsMissing).toEqual({ RL: ["Foot Actuator"] });
    expect(parseMtfActuators("not a unit file")).toBeUndefined();
    // No hand without a lower arm, whatever the file lists.
    expect(parseMtfActuators("Left Arm:\nShoulder\nUpper Arm Actuator\nHand Actuator\n")?.arms.LA).toEqual({ lowerArm: false, hand: false, handDropped: true });
  });
});

describe("armored lines in a .mtf file", () => {
  const ARMORED = [
    "Head:", "Life Support", "Sensors", "Cockpit (armored)", "",
    "Center Torso:", "Fusion Engine (armored)", "Fusion Engine (armored)", "Gyro", "Gyro (armored)", "",
    "Left Arm:", "Shoulder (armored)", "Upper Arm Actuator", "Lower Arm Actuator (armored)", "Hand Actuator (armored)", "",
    "Left Leg:", "Hip (armored)", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator", "",
  ].join("\n");

  it("still counts an armored actuator as present, and a leg with an armored hip as having its hip", () => {
    const found = parseMtfActuators(ARMORED);
    expect(found?.arms.LA).toEqual(FULL);
    expect(found?.legsMissing).toEqual({});
  });

  it("lists the armored slots of the fixed parts by location and part", () => {
    expect(parseMtfActuators(ARMORED)?.armored).toEqual([
      { location: "HD", part: "Cockpit", slots: 1 },
      { location: "CT", part: "Fusion Engine", slots: 2 },
      { location: "CT", part: "Gyro", slots: 1 },
      { location: "LA", part: "Shoulder", slots: 1 },
      { location: "LA", part: "Lower Arm Actuator", slots: 1 },
      { location: "LA", part: "Hand Actuator", slots: 1 },
      { location: "LL", part: "Hip", slots: 1 },
    ]);
  });

  it("makes an armored component of each armored fixed part in the Mordel import: half a ton a slot, a ton for the cockpit, 150,000 a slot, 5 defensive points a slot", () => {
    const mtf = parseMtfActuators(ARMORED);
    const result = fromMordel(mordelBiped(), catalog, "total-warfare", "2026-11-26T00:00:00Z", () => "id-1", "bm", mtf);
    if (!result.ok) throw new Error(result.message);
    const armor = result.record.mounts.filter((m) => m.equipmentId?.startsWith("armored-component"));
    expect(armor.map((m) => [m.location, m.amount, m.linkedTo])).toEqual([["HD", 1, undefined], ["CT", 2, undefined], ["CT", 1, undefined], ["LA", 1, undefined], ["LA", 1, undefined], ["LA", 1, undefined], ["LL", 1, undefined]]);
    expect(armor.map((m) => catalog.factsOf(m, result.record)?.tons)).toEqual([1, 1, 0.5, 0.5, 0.5, 0.5, 0.5]); // the cockpit takes a ton (TO:AUE p. 95)
    const plain = fromMordel(mordelBiped(), catalog, "total-warfare", "2026-11-26T00:00:00Z", () => "id-1", "bm", parseMtfActuators(ARMORED.replaceAll(" (armored)", "")));
    if (!plain.ok) throw new Error(plain.message);
    expect(unitCost(result.record, catalog).total - unitCost(plain.record, catalog).total).toBe(8 * 150_000 * 1.5); // a 50-ton frame: the final multiplier is 1.5
    const gyroBv = battleValue(plain.record, catalog).defensive.gyro; // the one armored gyro slot is 5 percent of the gyro BV; the other seven slots have no BV, 5 points each
    expect(battleValue(result.record, catalog).defensive.equipment - battleValue(plain.record, catalog).defensive.equipment).toBeCloseTo(7 * 5 + 0.05 * gyroBv, 6);
    expect(armor.map((m) => m.armors)).toEqual(["Cockpit", "Fusion Engine", "Gyro", "Shoulder", "Lower Arm Actuator", "Hand Actuator", "Hip"]);
  });
});

describe("the .mtf file in the Mordel import", () => {
  it("sets the arms from the file instead of guessing, and says what it left out (and 1 more checks, each labelled in the body)", () => {
    // sets the arms from the file instead of guessing, and says what it left out
    {
      const mtf = parseMtfActuators(fixture("vindicator-vnd-pe.mtf"));
      const result = fromMordel(mordelBiped(), catalog, "total-warfare", "2026-11-26T00:00:00Z", () => "id-1", "bm", mtf);
      if (!result.ok) throw new Error(result.message);
      expect(result.record.arms).toEqual({ RA: { lowerArm: true, hand: false } });
      expect(result.notes).toEqual(expect.arrayContaining([expect.stringMatching(/\.mtf file leaves out the hand actuator of the Right Arm/)]));
    }
    // finds the link to the file in the unit's files list
    {
      const withLink = mordelWith(mordelBiped(), { files: { megamek: "https://www.mordel.net/api/v1/units/bm/1/files/megamek" } });
      expect(megamekLink(withLink)).toBe("https://www.mordel.net/api/v1/units/bm/1/files/megamek");
      expect(megamekLink(mordelBiped())).toBeUndefined();
    }
  });
});

describe("lineMarks", () => {
  it("takes each mark off a slot line wherever MegaMek puts it", () => {
    expect(lineMarks("ISERMediumLaser (R) (OMNIPOD)")).toEqual({ name: "ISERMediumLaser", rear: true, turret: false, pod: true, armored: false });
    expect(lineMarks("Cargo (ARMORED):SIZE:1.5")).toEqual({ name: "Cargo", rear: false, turret: false, pod: false, armored: true, size: 1.5 });
    expect(lineMarks("IS PPC (T)")).toMatchObject({ name: "IS PPC", turret: true });
    expect(lineMarks("Heat Sink:SIZE:0")).not.toHaveProperty("size");
  });
});
