// The Support Vehicles of the Solaris7 forum: each weighs what its thread prints, line by line.
import { describe, expect, it } from "vitest";
import { SOLARIS7_SUPPORT } from "../data/solaris7-support";
import { loadCatalog } from "./catalog";
import { solaris7SupportOf } from "./solaris7-support";
import { checkSv } from "./support-vehicle/checks";
import { armorLocations, crewTally, engineTons, playFlank, structurePoints, structureTons, svTally } from "./support-vehicle/sv";
import type { SupportVehicleRecord } from "./support-vehicle/sv";

const catalog = await loadCatalog();
const open = (id: string): SupportVehicleRecord => {
  const record = solaris7SupportOf(id, catalog);
  if (record === undefined) throw new Error(id);
  return record;
};

describe("the support vehicles of the Solaris7 forum", () => {
  it("weigh what they should, and the checks find no error in them", () => {
    for (const { row, breaks = [] } of SOLARIS7_SUPPORT) {
      const record = open(row[0]);
      expect([row[0], svTally(record, catalog).total, checkSv(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([row[0], row[3], breaks]);
    }
  });
  it("have the chassis, the engine, the speed and the crew their threads print", () => {
    const scorpion = open("solaris7-bay-support-scorpion-mgs");
    expect([structureTons(scorpion), engineTons(scorpion), playFlank(scorpion), crewTally(scorpion, catalog).crew]).toEqual([10.5, 17.5, 8, 5]);
    const scooter = open("solaris7-bay-support-scooter");
    expect([structureTons(scooter), engineTons(scooter), playFlank(scooter), crewTally(scooter, catalog).crew]).toEqual([0.004, 0.002, 2, 1]);
    const merkava = open("solaris7-bay-support-merkava");
    expect([structureTons(merkava), engineTons(merkava), playFlank(merkava), crewTally(merkava, catalog).crew]).toEqual([19.5, 25.5, 5, 9]);
    const octopus = open("solaris7-bay-support-octopus");
    expect([structureTons(octopus), engineTons(octopus), playFlank(octopus), crewTally(octopus, catalog).crew]).toEqual([12.5, 17, 14, 5]);
  });
  it("the airships weigh as their posts print them, line by line", () => {
    const tons = (id: string) => svTally(open(id), catalog).lines.map((line) => line.tons);
    // chassis, engine, heat sinks, armor, fire control, the rest
    expect(tons("solaris7-bay-support-autobot-warden")).toEqual([48.5, 9.5, 24, 4.5, 15.5, 191]);
    expect(tons("solaris7-bay-support-airship-trap")).toEqual([39, 22, 0.5, 73.5]);
    // with its fuel and power amplifiers; 33 lasers share one targeting computer of 9 tons
    expect(tons("solaris7-bay-support-airship-pulse")).toEqual([75, 54, 23, 66, 3, 3.5, 3.5, 72]);
    expect(tons("solaris7-bay-support-airship-cargo")).toEqual([198, 24.5, 2.5, 775]);
    expect(tons("solaris7-bay-support-airship-laser")).toEqual([198, 37.5, 528, 6.5, 18, 212]);
  });
  it("the Akula weighs as its thread prints it: two turrets of 3 tons each, 41 points of structure in each location", () => {
    const akula = open("solaris7-bay-support-akula");
    expect(svTally(akula, catalog).lines.map((line) => line.tons)).toEqual([8583.5, 5940, 66.5, 6, 126, 7278]);
    expect([structurePoints(akula), playFlank(akula), armorLocations(akula)]).toEqual([41, 9, ["f", "fl", "fr", "bl", "br", "b", "t", "t2"]]);
  });
  it("are no other id's", () => {
    expect(solaris7SupportOf("solaris7-vehicle-1", catalog)).toBeUndefined();
  });
});
