import { describe, expect, it } from "vitest";
import { sampleUnitById } from "../rules/data";
import {
  aimAssistDegrees,
  burstFor,
  coneRadiusM,
  dispersionMrad,
  fireBurst,
  inCone,
} from "./aim";

describe("bursts", () => {
  it("counts a trigger pull as one tabletop attack", () => {
    expect(burstFor("medium-laser")).toBe(1);
    expect(burstFor("heavy-machine-gun")).toBe(8);
    expect(burstFor("infantry-rifle")).toBe(3);
    expect(burstFor("not-a-weapon")).toBe(1);
  });
});

describe("dispersion", () => {
  it("widens with the range band", () => {
    expect(dispersionMrad("infantry-rifle", 0.05, "ground")).toBeCloseTo(1.1);
    expect(dispersionMrad("infantry-rifle", 5, "ground")).toBeCloseTo(5.5);
  });

  it("widens by half again per recoil step", () => {
    expect(dispersionMrad("infantry-rifle", 5, "ground", 2)).toBeCloseTo(11);
    expect(dispersionMrad("infantry-rifle", 5, "ground", -2)).toBeCloseTo(5.5);
  });

  it("turns into a radius in metres and a yes or no", () => {
    expect(coneRadiusM(1.1, 100)).toBeCloseTo(0.11);
    expect(coneRadiusM(5.5, 1000)).toBeCloseTo(5.5);
    expect(inCone(1, 1.1)).toBe(true);
    expect(inCone(1.2, 1.1)).toBe(false);
    expect(inCone(-1.05, 1.1)).toBe(true);
  });
});

describe("touch aim assist", () => {
  it("falls off with range and disappears past 200 m", () => {
    expect(aimAssistDegrees(30, "standard")).toBe(2.5);
    expect(aimAssistDegrees(120, "standard")).toBe(1.5);
    expect(aimAssistDegrees(120, "light")).toBe(0.8);
    expect(aimAssistDegrees(250, "standard")).toBe(0);
    expect(aimAssistDegrees(30, "off")).toBe(0);
  });
});

describe("firing a burst", () => {
  const tyro = sampleUnitById("t3-tyro")!;

  it("spends the burst and resolves through the table", () => {
    const shot = fireBurst({
      weaponId: "light-laser",
      attackerGunnery: 4,
      distanceKm: 0.3,
      environment: "ground",
      target: tyro,
      facing: "front",
    });
    expect(shot.rounds).toBe(1);
    expect(shot.result?.weapon?.id).toBe("light-laser");
    expect(shot.result?.band).toBe("close");
    expect(shot.result?.targetNumber).toBe(8 + 1 - 4);
  });

  it("cannot resolve an arc the record does not carry", () => {
    const shot = fireBurst({
      weaponId: "light-laser",
      attackerGunnery: 4,
      distanceKm: 0.3,
      environment: "ground",
      target: { ...tyro, defence: {} },
      facing: "front",
    });
    expect(shot.result).toBeUndefined();
  });

  it("reports a burst of rifle fire against a Tyro's front as stress, not damage", () => {
    const shot = fireBurst({
      weaponId: "infantry-rifle",
      attackerGunnery: 5,
      distanceKm: 0.05,
      environment: "ground",
      // Front AV 5 against a rifle's AP 2: it can never penetrate, whatever the dice do. A natural 12 is a hit.
      target: tyro,
      facing: "front",
      rng: () => 0.999,
    });
    expect(shot.rounds).toBe(3);
    expect(shot.result?.hit).toBe(true);
    expect(shot.result?.penetrated).toBe(false);
    expect(shot.result?.defenceAfter.av).toBeCloseTo(4.9, 5);
  });
});
