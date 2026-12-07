// Writing a 'Mech as a MegaMek/MegaMekLab .mtf file and reading it back, and the MegaMek spellings the reader takes. Made-up units only.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { MechRecord } from "../mech";
import { STRIDER } from "../mordel-files.fixtures";
import { fromMtf } from "../mordel-files";
import { megamekName, megamekRow } from "./names";
import { toMtf } from "./mtf-write";

const catalog = await loadCatalog();
const read = (text: string) => {
  const made = fromMtf(text, catalog, "total-warfare", "2026-12-06T00:00:00.000Z", () => "id");
  if (!made.ok) throw new Error(made.message);
  return made;
};
const shape = (r: MechRecord) => ({ name: r.name, tons: r.tons, techBase: r.techBase, configuration: r.configuration, chassis: r.chassis, armor: r.armor, mounts: r.mounts.map((m) => `${m.part ?? m.equipmentId ?? m.name}@${String(m.location)}:${String(m.slot)}${m.rear ? "R" : ""}`).sort() });

describe("toMtf", () => {
  it("writes MegaMek's header keys and words, and each location's lines", () => {
    const { fileName, text } = toMtf(read(STRIDER).record, catalog);
    expect(fileName).toBe("Test Strider TS-1.mtf");
    expect(text).toContain("chassis:Test Strider\nmodel:TS-1\n");
    expect(text).toMatch(/^Config:Biped$/m);
    expect(text).toMatch(/^engine:160 Fusion Engine\(IS\)$/m);
    expect(text).toMatch(/^heat sinks:10 Single$/m);
    expect(text).toMatch(/^walk mp:4$/m);
    expect(text).toMatch(/^armor:Standard\(Inner Sphere\)$/m);
    expect(text).toMatch(/^RTC armor:4$/m);
    const ac5 = catalog.byId("ac-5-is");
    const ac = ac5 ? megamekName(ac5) : "";
    expect(text).toContain(`Right Torso:\n${ac}\n${ac}\n${ac}\n${ac}\n`);
    expect(text).toContain("Center Torso:\nFusion Engine\nFusion Engine\nFusion Engine\nGyro\n");
  });

  it("reads back as the same 'Mech", () => {
    const first = read(STRIDER).record;
    expect(shape(read(toMtf(first, catalog).text).record)).toEqual(shape(first));
  });

  it("writes a Clan engine as MegaMek does, and reads it back as the Clan one", () => {
    const clan = STRIDER.replace("TechBase:Inner Sphere", "TechBase:Clan").replace("Engine:160 Fusion Engine(IS)", "Engine:160 XL (Clan) Engine");
    const record = read(clan).record;
    expect(record.chassis.engine.type).toBe("xl-clan");
    const { text } = toMtf(record, catalog);
    expect(text).toMatch(/^engine:160 XL \(Clan\) Engine$/m);
    expect(read(text).record.chassis.engine.type).toBe("xl-clan");
  });
});

describe("MegaMek's spellings", () => {
  it("reads an OmniMek file's pods, MegaMek's gyro words and its internal names", () => {
    const omni = STRIDER.replace("Config:Biped", "Config:Biped OmniMek").replace("Left Arm:\nShoulder\nUpper Arm Actuator\nLower Arm Actuator\nMedium Laser", "Left Arm:\nShoulder\nUpper Arm Actuator\nLower Arm Actuator\nMedium Laser (OMNIPOD)").replace("Heat Sinks:10 Single", "Heat Sinks:10 Single\nGyro:XL Gyro");
    const made = read(omni);
    expect(made.record.configuration).toBe("biped");
    expect(made.record.chassis.gyro).toBe("xl");
    const pod = made.record.mounts.find((m) => m.location === "LA" && m.equipmentId === "medium-laser-is");
    expect(made.fixedIds).toBeDefined();
    expect(made.fixedIds).not.toContain(pod?.id);
  });

  it("finds a row by MegaMek's internal name, and names a row as MegaMek writes it", () => {
    expect(megamekRow("ISC3SlaveUnit", "inner-sphere", catalog)?.name).toMatch(/C3/);
    expect(megamekRow("ISLBXAC10", "inner-sphere", catalog)?.id).toBe("lb-10-x-ac-is");
    const laser = catalog.byId("er-medium-laser-is");
    if (laser) expect(megamekName(laser)).toBe("ISERMediumLaser");
  });
});
