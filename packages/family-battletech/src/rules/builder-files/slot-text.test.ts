// Lance Generator's and MechSheet's text files, read from made-up designs in the programs' own way of writing them.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { weights } from "../mech";
import type { MechRecord } from "../mech";
import { builderKind, fromBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const bytes = (text: string) => new TextEncoder().encode(text.replaceAll("\n", "\r\n"));
const open = (text: string) => {
  const made = fromBuilderFile(bytes(text), catalog, "total-warfare", "2026-12-24T00:00:00.000Z", () => `id-${String(++id)}`);
  if (!made?.ok) throw new Error(made?.message ?? "not a builder's file");
  return made;
};
const at = (record: MechRecord, name: string) => record.mounts.filter((m) => m.name === name).map((m) => m.location);

const slots = (size: number, ...items: string[]) => [...items, ...Array<string>(size - items.length).fill("-")].join("\n");
const ARM = ["Shoulder", "Upper Arm Actuator", "Lower Arm Actuator", "Hand Actuator"];
const LEG = ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
const lance = (o: { name?: string; technology?: string; arm?: string[]; ammo?: string } = {}) => `NAME=${o.name ?? "TW-1 Test Walker"}
TONNAGE=50
WALK=4
RUN=6
JUMP=2
TECHNOLOGY=${o.technology ?? "Inner Sphere 3050"}

${["H=9", "CT=20", "LA=14", "RA=14", "LT=15", "RT=15", "LL=18", "RL=18", "CTR=6", "LTR=5", "RTR=5"].map((line) => `ARMOR_${line}`).join("\n")}

WEAPON=1,Medium Laser,RA,3,5,-,3,6,9
HEATSINKS=10
DOUBLE=YES

CRITICAL_HEAD=
Life Support
Sensors
Cockpit
-
Sensors
Life Support

CRITICAL_CT=
${["Engine", "Engine", "Engine", "Gyro", "Gyro", "Gyro", "Gyro", "Engine", "Engine", "Engine", "Medium Laser(R)", "-"].join("\n")}

CRITICAL_LA=
${slots(12, ...ARM, "Autocannon 5", "Autocannon 5", "Autocannon 5", "Autocannon 5")}

CRITICAL_RA=
${slots(12, ...ARM, ...(o.arm ?? ["Medium Laser"]))}

CRITICAL_LT=
${slots(12, "XL Engine", "XL Engine", "XL Engine", o.ammo ?? "Ammo (AC 5) 20", "CASE")}

CRITICAL_RT=
${slots(12, "XL Engine", "XL Engine", "XL Engine")}

CRITICAL_LL=
${slots(6, ...LEG, "Jump Jet")}

CRITICAL_RL=
${slots(6, ...LEG, "Jump Jet")}

MULTICRITICAL=LA,5,8
`;

describe("Lance Generator's files", () => {
  it("are read slot for slot", () => {
    expect(builderKind(bytes(lance()))).toBe("lance");
    const { record, notes } = open(lance());
    expect(record.name).toEqual({ chassis: "Test Walker", model: "TW-1" });
    expect(record).toMatchObject({ tons: 50, techBase: "inner-sphere", chassis: { engine: { type: "xl", rating: 200 }, heatSinks: { type: "double", count: 10 } } });
    expect(record.armor).toMatchObject({ CT: { front: 20, rear: 6 }, LT: { front: 15, rear: 5 } });
    expect(at(record, "Autocannon/5")).toEqual(["LA"]);
    expect(at(record, "Medium Laser").sort()).toEqual(["CT", "RA"]);
    expect(at(record, "Autocannon/5 Ammo")).toEqual(["LT"]);
    expect(weights(record, catalog.factsOf).total).toBeGreaterThan(30);
    expect(notes[0]).toMatch(/file of Lance Generator/);
    expect(notes.join(" ")).not.toMatch(/Mordel|not in our equipment/);
  });
  it("tell a hundred rounds of a machine gun as half a ton", () => {
    expect(at(open(lance({ ammo: "Ammo (Machine Gun) 100" })).record, "Machine Gun Ammo (Half Ton)")).toEqual(["LT"]);
  });
  it("take a Clan design with a configuration for an OmniMech's", () => {
    const { record, notes } = open(lance({ name: "Test Cat A", technology: "Clan 3050", arm: ["ER PPC", "ER PPC"] }));
    expect(record.name).toEqual({ chassis: "Test Cat", model: "A" });
    expect(record.techBase).toBe("clan");
    expect(notes.join(" ")).toContain("does not say what is in a pod");
  });
  it("are told when the slots are missing", () => {
    expect(fromBuilderFile(bytes(lance().slice(0, 500)), catalog, "total-warfare", "", () => "x")).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
  });
});

const loc = (section: string, ...items: string[]) => `[CHT ${section}]\n${items.map((item, i) => `loc${String(i + 1).padStart(2, "0")} = ${item}`).join("\n")}\n`;
const SHEET = `; .MEK file for use with MechSheet V 0.92

[Mech Data]
MechName = TW-2 Test Walker
Tons = 35
CV = 0
Heatsinks = 10
HeatsinkType = Single
JumpJets = 0
Walk = 6

[Mech Armor]
Head = 9
CenterTorso = 16
RightTorso = 11
LeftTorso = 11
RightArm = 12
LeftArm = 12
RightLeg = 16
leftLeg = 16
CenterTorsoBack = 6
RightTorsoBack = 5
LeftTorsoBack = 5

${loc("Head", "")}
${loc("Center Torso", "Med. Laser", "Med. Laser (Rear)")}
${loc("Left Arm", ...ARM)}
${loc("Left Torso", "AC/5", "AC/5", "AC/5", "AC/5", "AC/5 Ammo")}
${loc("Left Leg", "Heat Sink", "")}
${loc("Right Arm", ...ARM.slice(0, 3), "Large Laser", "Large Laser")}
${loc("Right Torso", "")}
${loc("Right Leg", "", "")}
[Weapons]
loc01 = 1,Large Laser,RA,8,8,0,5,10,15,0
`;

describe("MechSheet's files", () => {
  it("are read with the parts every 'Mech has, which they leave out", () => {
    expect(builderKind(bytes(SHEET))).toBe("mechsheet");
    const { record, notes } = open(SHEET);
    expect(record.name).toEqual({ chassis: "Test Walker", model: "TW-2" });
    expect(record).toMatchObject({ tons: 35, chassis: { engine: { type: "standard", rating: 210 } }, armor: { LL: { front: 16 }, CT: { front: 16, rear: 6 } } });
    expect(at(record, "Medium Laser")).toEqual(["CT", "CT"]);
    expect(at(record, "Autocannon/5")).toEqual(["LT"]);
    expect(at(record, "Autocannon/5 Ammo")).toEqual(["LT"]);
    expect(at(record, "Large Laser")).toEqual(["RA"]);
    expect(notes.join(" ")).toContain("says nothing of whose technology");
  });
});
