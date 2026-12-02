import { describe, expect, it } from "vitest";
import {
  fixedWeapons,
  massOf,
  podSpaceTons,
  podWeapons,
  validateUnit,
  withPodLoad,
} from "./construction";
import { sampleUnitById } from "./data";

const kestrel = () => {
  const found = sampleUnitById("fs3-kestrel");
  if (!found) throw new Error("missing sample unit fs3-kestrel");
  return found;
};

const janissary = () => {
  const found = sampleUnitById("f3-janissary");
  if (!found) throw new Error("missing sample unit f3-janissary");
  return found;
};

describe("fixed equipment and pod space", () => {
  it("keeps the Kestrel's integrated lasers as chassis, and its racks as pod", () => {
    const fixed = fixedWeapons(kestrel()).map((mounted) => mounted.weaponId);
    const pod = podWeapons(kestrel()).map((mounted) => mounted.weaponId);
    expect(fixed).toEqual(["heavy-laser"]);
    expect(pod).toContain("short-range-missiles");
    expect(pod).toContain("anti-missile");
  });

  it("counts a 'Mech's pod load as open tonnage", () => {
    const mech = janissary();
    expect(podSpaceTons(mech)).toBeGreaterThan(0);
    // Every sample 'Mech starts inside its budget, so pod space is at least the pod weapons' own mass.
    expect(podSpaceTons(mech)).toBeGreaterThanOrEqual(
      Math.max(0, mech.mass - massOf(mech)),
    );
  });

  it("reloads the pod and leaves the fixed equipment alone", () => {
    const reloaded = withPodLoad(kestrel(), [
      { weaponId: "short-range-missiles", count: 1 },
    ]);
    expect(fixedWeapons(reloaded).map((mounted) => mounted.weaponId)).toEqual([
      "heavy-laser",
    ]);
    expect(podWeapons(reloaded).map((mounted) => mounted.weaponId)).toEqual([
      "short-range-missiles",
    ]);
    expect(validateUnit(reloaded).filter((f) => f.code === "mass")).toEqual([]);
  });

  it("does not silently trim an overloaded pod load", () => {
    const overloaded = withPodLoad(janissary(), [
      { weaponId: "war-club", count: 6 },
    ]);
    expect(validateUnit(overloaded).some((f) => f.code === "mass")).toBe(true);
  });
});
