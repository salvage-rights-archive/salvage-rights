// Writing a 'Mech as a MegaMek/MegaMekLab .mtf file and reading it back, and the MegaMek spellings the reader takes. Made-up units only.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { runChecks } from "../checks";
import { layout, newRecord } from "../mech";
import type { MechRecord } from "../mech";
import { ARM, CENTER, HEAD, LEG, STRIDER, sections } from "../mordel-files.fixtures";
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
  it("writes MegaMek's header keys and words, and each location's lines (and 2 more checks, each labelled in the body)", () => {
    // writes MegaMek's header keys and words, and each location's lines
    {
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
    }
    // reads back as the same 'Mech
    {
      const first = read(STRIDER).record;
      expect(shape(read(toMtf(first, catalog).text).record)).toEqual(shape(first));
    }
    // writes a Clan engine as MegaMek does, and reads it back as the Clan one
    {
      const clan = STRIDER.replace("TechBase:Inner Sphere", "TechBase:Clan").replace("Engine:160 Fusion Engine(IS)", "Engine:160 XL (Clan) Engine");
      const record = read(clan).record;
      expect(record.chassis.engine.type).toBe("xl-clan");
      const { text } = toMtf(record, catalog);
      expect(text).toMatch(/^engine:160 XL \(Clan\) Engine$/m);
      expect(read(text).record.chassis.engine.type).toBe("xl-clan");
    }
  });
});

/** A made-up 'Mech file in MegaMek's shape: the header keys given, then each location's lines. */
const frame = (o: { config?: string; mass?: number; cockpit?: string; structure?: string; extra?: string; lists: Parameters<typeof sections>[0] }) => `chassis:Test Frame
model:TF-1

Config:${o.config ?? "Biped"}
TechBase:Inner Sphere
Era:3080
Rules Level:4

Mass:${String(o.mass ?? 40)}
Engine:160 Fusion Engine(IS)
Structure:${o.structure ?? "Standard"}
Myomer:Standard
${o.cockpit ? `cockpit:${o.cockpit}\n` : ""}${o.extra ?? ""}
Heat Sinks:10 Single
Walk MP:4
Jump MP:0

Armor:Standard(Inner Sphere)
LA Armor:6
RA Armor:6
LT Armor:8
RT Armor:8
CT Armor:12
HD Armor:9
LL Armor:8
RL Armor:8
RTL Armor:3
RTR Armor:3
RTC Armor:4

${sections(o.lists)}`;
const plainBody = { LA: ARM, RA: ARM, CT: CENTER, HD: HEAD, LL: LEG, RL: LEG };
const name = (id: string) => {
  const row = catalog.byId(id);
  if (!row) throw new Error(id);
  return megamekName(row);
};
const roundTrip = (text: string) => {
  const first = read(text).record;
  const written = toMtf(first, catalog).text;
  return { first, written, again: read(written).record };
};
const partsOf = (r: MechRecord) => r.mounts.map((m) => `${m.part ?? m.equipmentId ?? m.name}@${String(m.location)}:${String(m.slot)}${m.split ? `+${m.split.location}:${String(m.split.slot)}` : ""}${(m.spread ?? []).map((p) => `+${p.location}:${String(p.slot)}`).join("")}${m.amount === undefined ? "" : `x${String(m.amount)}`}`).sort();

describe("the MegaMek file's less common shapes, read and written back", () => {
  it("reads a FrankenMech of one structure type with its donors' tons, and writes it back (and 4 more checks, each labelled in the body)", () => {
    // reads a FrankenMech of one structure type with its donors' tons, and writes it back
    {
      const text = frame({ config: "Biped FrankenMek", extra: "LA structure:55\nRA structure:40\nCT structure:40\n", lists: plainBody });
      const { first, written, again } = roundTrip(text);
      expect(first.configuration).toBe("biped");
      expect(first.frankenmech?.donors).toEqual({ LA: 55 });
      expect(written).toMatch(/^Config:Biped FrankenMek$/m);
      expect(written).toMatch(/^LA structure:55$/m);
      expect(again.frankenmech).toEqual(first.frankenmech);
    }
    // reads a hybrid structure's types by location and the file's own structure slots, and writes them back
    {
      const text = frame({ config: "Biped FrankenMek", structure: "Hybrid", extra: "LA structure:IS Endo Steel:55\nRA structure:Standard:40\nLT structure:Standard:40\nRT structure:Standard:40\nCT structure:Standard:40\nHD structure:Standard:40\nLL structure:Standard:40\nRL structure:Standard:40\n", lists: { ...plainBody, LA: [...ARM, "IS Endo Steel", "IS Endo Steel"] } });
      const { first, written, again } = roundTrip(text);
      expect(first.chassis.structure).toBe("standard");
      expect(first.frankenmech?.structures?.LA).toBe("endo-steel");
      expect(first.mounts.filter((m) => m.part === "structure").map((m) => `${String(m.location)}:${String(m.slot)}`)).toEqual(["LA:4", "LA:5"]);
      expect(written).toMatch(/^structure:Hybrid$/m);
      expect(written).toMatch(/^LA structure:IS Endo Steel:55$/m);
      expect(partsOf(again)).toEqual(partsOf(first));
    }
    // reads MegaMek's Command Console cockpit as a standard cockpit and the console, armored slots and all
    {
      const text = frame({ cockpit: "Command Console", lists: { ...plainBody, HD: ["Life Support", "Sensors", "Cockpit (ARMORED)", "Cockpit (ARMORED)", "Sensors", "Life Support"] } });
      const { first, written, again } = roundTrip(text);
      expect(first.chassis.cockpit).toBe("standard");
      expect(first.mounts.find((m) => m.equipmentId?.startsWith("cockpit-command-console"))?.slot).toBe(3);
      expect(written).toMatch(/^cockpit:Command Console$/m);
      expect(written).toContain("Cockpit (ARMORED)\nCockpit (ARMORED)\n");
      expect(partsOf(again)).toEqual(partsOf(first));
    }
    // lays an item in a torso-mounted cockpit's head over the sensors, whose slots the book keeps (TO:AUE p.112)
    {
      const text = frame({ cockpit: "Torso-Mounted Cockpit", lists: { ...plainBody, CT: [...CENTER, "Cockpit", "Sensors"], LT: ["Life Support"], RT: ["Life Support"], HD: ["Sensors", "Sensors", "PPC", "PPC", "PPC", "ISTAG"] } });
      const { first, written, again } = roundTrip(text);
      const ppc = first.mounts.find((m) => m.equipmentId === "ppc-is");
      expect(`${String(ppc?.location)}:${String(ppc?.slot)}`).toBe("HD:0");
      const head = layout(first, catalog.factsOf).slots.HD?.map((c) => c.mountId === ppc?.id ? "PPC" : c.label);
      expect(head?.slice(0, 5)).toEqual(["PPC", "Sensors", "PPC", "PPC", "Sensors"]);
      expect(written).toContain(`Head:\n${name("ppc-is")}\nSensors\n${name("ppc-is")}\n${name("ppc-is")}\nSensors\n${name("tag-is")}\n`);
      expect(partsOf(again)).toEqual(partsOf(first));
    }
    // keeps a sized item's size (a mechanical jump booster's MP) both ways
    {
      const text = frame({ lists: { ...plainBody, LL: [...LEG, "MechanicalJumpBooster:SIZE:2.0", "MechanicalJumpBooster:SIZE:2.0"], RL: [...LEG, "MechanicalJumpBooster:SIZE:2.0", "MechanicalJumpBooster:SIZE:2.0"] } });
      const { first, written, again } = roundTrip(text);
      expect(first.mounts.filter((m) => m.equipmentId === "mechanical-jump-booster-is").map((m) => m.amount)).toEqual([2, 2]);
      expect(written).toContain(`${name("mechanical-jump-booster-is")}:SIZE:2.0`);
      expect(partsOf(again)).toEqual(partsOf(first));
    }
  });

  it("reads a superheavy's halved item slots and its two-item slots (\"A|B\"), and writes them back (and 2 more checks, each labelled in the body)", () => {
    // reads a superheavy's halved item slots and its two-item slots ("A|B"), and writes them back
    {
      const ammo = name("ammo-ac-5-is");
      const text = frame({ mass: 150, lists: { ...plainBody, LA: [...ARM, "Heavy PPC", "Heavy PPC", `${ammo}|${ammo}`] } });
      const { first, written, again } = roundTrip(text);
      const ppc = first.mounts.filter((m) => m.equipmentId === "heavy-ppc-is");
      expect(ppc.map((m) => `${String(m.location)}:${String(m.slot)}${m.split ? " split" : ""}`)).toEqual(["LA:4"]);
      expect(first.mounts.filter((m) => m.equipmentId === "ammo-ac-5-is").map((m) => `${String(m.location)}:${String(m.slot)}`)).toEqual(["LA:6", "LA:6"]);
      expect(written).toContain(`${ammo}|${ammo}`);
      expect(partsOf(again)).toEqual(partsOf(first));
    }
    // keeps an item MegaMek lays over three locations as one mount, which the split check names
    {
      const thumper = name("thumper-artillery-is");
      const text = frame({ lists: { ...plainBody, LT: Array<string>(7).fill(thumper), CT: [...CENTER, thumper], RT: Array<string>(7).fill(thumper) } });
      const { first, again } = roundTrip(text);
      const piece = first.mounts.filter((m) => m.equipmentId === "thumper-artillery-is");
      expect(piece).toHaveLength(1);
      expect([piece[0]?.location, piece[0]?.split?.location, ...(piece[0]?.spread ?? []).map((p) => p.location)].sort()).toEqual(["CT", "LT", "RT"]);
      expect(runChecks(first, catalog).some((f) => f.check === "split" && /laid over 3 locations/.test(f.message))).toBe(true);
      expect(partsOf(again)).toEqual(partsOf(first));
    }
    // reads MegaMek's chain drape cape, apron and poncho as one item whose groups face as the name says, and writes the name back
    {
      const facings = (r: MechRecord) => r.mounts.filter((m) => m.equipmentId === "chain-drape-is").map((m) => `${String(m.location)}${m.rear ? " rear" : ""}`).sort();
      for (const [mm, faced] of [["ChainDrapeCape", ["LT rear", "RT rear"]], ["ChainDrapeApron", ["LT", "RT"]], ["ChainDrapePoncho", ["LT", "RT rear"]]] as const) {
        const three = Array<string>(3).fill(mm);
        const { first, written, again } = roundTrip(frame({ lists: { ...plainBody, LT: three, RT: three } }));
        expect(facings(first)).toEqual(faced);
        expect(written).toContain(`Left Torso:\n${mm}\n${mm}\n${mm}\n`);
        expect(written).not.toContain(`${mm} (R)`);
        expect(facings(again)).toEqual(faced);
      }
      // 4 tons on a 40-ton 'Mech: a tenth, rounded up to the half ton, shared by the two groups.
      const record = read(frame({ lists: { ...plainBody, LT: Array<string>(3).fill("ChainDrapeCape"), RT: Array<string>(3).fill("ChainDrapeCape") } })).record;
      const tons = record.mounts.filter((m) => m.equipmentId === "chain-drape-is").reduce((sum, m) => sum + (catalog.factsOf(m, record)?.tons ?? 0), 0);
      expect(tons).toBe(4);
      // A four-legged 'Mech or a torso-mounted cockpit wears only the cape.
      const apron = Array<string>(3).fill("ChainDrapeApron");
      const torso = read(frame({ cockpit: "Torso-Mounted Cockpit", lists: { ...plainBody, CT: [...CENTER, "Cockpit", "Sensors"], LT: ["Life Support", ...apron], RT: ["Life Support", ...apron], HD: ["Sensors", "Sensors"] } })).record;
      expect(runChecks(torso, catalog).filter((f) => /Chain Drape must face the rear/.test(f.message))).toHaveLength(2);
      expect(runChecks(record, catalog).some((f) => /must face the rear/.test(f.message))).toBe(false);
    }
  });
});

describe("special munitions, one row of ours for every launcher, named by the launcher in MegaMek's files", () => {
  const lrm = (lines: string[], extra: string[] = []) => frame({ lists: { ...plainBody, LT: lines, RT: [...extra] } });
  it("reads the launcher a bin is loaded for, keeps it, and writes the same name back (and 1 more checks, each labelled in the body)", () => {
    // reads the launcher a bin is loaded for, keeps it, and writes the same name back
    {
      const cases: [line: string, id: string, as: string][] = [
        ["IS Ammo LRM-15 Artemis-capable", "ammo-artemis-capable-is", "ammo-lrm-15-is"],
        ["IS Ammo MML-7 SRM Artemis-capable", "ammo-artemis-capable-is", "ammo-mml-7-srm-is"],
        ["IS Ammo SRM-6 Narc-capable", "ammo-narc-capable-is", "ammo-srm-6-is"],
        ["IS Ammo LRTorpedo-15 Artemis-capable", "ammo-artemis-capable-is", "ammo-lrt-15-is"],
      ];
      for (const [line, id, as] of cases) {
        const { first, written, again } = roundTrip(lrm([line]));
        const bin = first.mounts.find((m) => m.equipmentId === id);
        expect([line, bin?.loadedAs]).toEqual([line, as]);
        expect(written).toContain(`Left Torso:\n${line}\n`);
        expect(again.mounts.find((m) => m.equipmentId === id)?.loadedAs).toBe(as);
      }
    }
    // names a Clan bin as MegaMek does, with its "(Clan)" tag for the missile munitions and none for the ATM's
    {
      const clan = (text: string) => text.replace("TechBase:Inner Sphere", "TechBase:Clan").replace("Engine:160 Fusion Engine(IS)", "Engine:160 XL (Clan) Engine");
      for (const line of ["Clan Ammo LRM-20 (Clan) Artemis V-capable", "Clan Ammo ATM-12 ER", "Clan Ammo ATM-3 HE", "Clan Ammo SC Mortar-8"]) {
        const { first, written } = roundTrip(clan(lrm([line])));
        expect([line, first.mounts.some((m) => m.loadedAs !== undefined)]).toEqual([line, true]);
        expect(written).toContain(`\n${line}\n`);
      }
    }
  });

  it("gives a bin the shots a ton of the ammunition it is loaded as (Total Warfare p. 140)", async () => {
    const { ammoLines } = await import("../catalog");
    const record = read(lrm(["IS Ammo LRM-15 Artemis-capable"])).record;
    expect(ammoLines(record, catalog).find((l) => /Artemis/.test(l.name))?.shots).toBe(8);
  });

  it("names a bin the editor added by the one launcher on the unit it fits", () => {
    const record = read(frame({ lists: { ...plainBody, LT: ["IS LRM 10", "IS LRM 10"], RT: [name("ammo-lrm-10-is")] } })).record;
    const bin = record.mounts.find((m) => m.equipmentId === "ammo-lrm-10-is");
    if (!bin) throw new Error("no bin");
    bin.equipmentId = "ammo-artemis-capable-is";
    expect(toMtf(record, catalog).text).toContain("IS Ammo LRM-10 Artemis-capable");
  });
});

describe("MegaMek's spellings", () => {
  it("reads MegaMek's artillery pieces and repeating TSEMP as theirs, not the cannons a record sheet's name gives (and 3 more checks, each labelled in the body)", () => {
    // reads MegaMek's artillery pieces and repeating TSEMP as theirs, not the cannons a record sheet's name gives
    expect(megamekRow("ISThumper", "inner-sphere", catalog)?.id).toBe("thumper-artillery-is");
    expect(megamekRow("ISThumperCannon", "inner-sphere", catalog)?.id).toBe("thumper-cannon-is");
    expect(megamekRow("ISSniper", "inner-sphere", catalog)?.id).toBe("sniper-artillery-is");
    expect(megamekRow("TSEMP Repeating Cannon", "inner-sphere", catalog)?.id).toBe("risc-repeating-tsemp-cannon-is");
    // writes a 'Mech weapon by its 'Mech name, never a battle armor one
    expect(name("medium-laser-is")).not.toMatch(/BA/);
    expect(megamekRow(name("medium-laser-is"), "inner-sphere", catalog)?.id).toBe("medium-laser-is");
    // reads an OmniMek file's pods, MegaMek's gyro words and its internal names
    {
      const omni = STRIDER.replace("Config:Biped", "Config:Biped OmniMek").replace("Left Arm:\nShoulder\nUpper Arm Actuator\nLower Arm Actuator\nMedium Laser", "Left Arm:\nShoulder\nUpper Arm Actuator\nLower Arm Actuator\nMedium Laser (OMNIPOD)").replace("Heat Sinks:10 Single", "Heat Sinks:10 Single\nGyro:XL Gyro");
      const made = read(omni);
      expect(made.record.configuration).toBe("biped");
      expect(made.record.chassis.gyro).toBe("xl");
      const pod = made.record.mounts.find((m) => m.location === "LA" && m.equipmentId === "medium-laser-is");
      expect(made.fixedIds).toBeDefined();
      expect(made.fixedIds).not.toContain(pod?.id);
    }
    // finds a row by MegaMek's internal name, and names a row as MegaMek writes it
    {
      expect(megamekRow("ISC3SlaveUnit", "inner-sphere", catalog)?.name).toMatch(/C3/);
      expect(megamekRow("ISLBXAC10", "inner-sphere", catalog)?.id).toBe("lb-10-x-ac-is");
      const laser = catalog.byId("er-medium-laser-is");
      if (laser) expect(megamekName(laser)).toBe("ISERMediumLaser");
    }
  });
});

describe("what MegaMekLab read differently from the file it came from", () => {
  const cargo = (r: MechRecord) => r.mounts.filter((m) => m.equipmentId?.startsWith("cargo-")).map((m) => `${String(m.equipmentId)}@${String(m.location)}:${String(m.slot)}x${String(m.amount)}`).sort();

  it("reads each line of one-ton cargo as its own ton, and a bigger bay's lines as one bay (and 3 more checks, each labelled in the body)", () => {
    // reads each line of one-ton cargo as its own ton, and a bigger bay's lines as one bay
    {
      const text = frame({ lists: { ...plainBody, LT: ["Cargo:SIZE:1.0", "Cargo:SIZE:1.0", "Cargo:SIZE:1.0"], RT: ["Cargo:SIZE:2.5", "Cargo:SIZE:2.5", "Cargo:SIZE:2.5", "Liquid Storage", "Liquid Storage"] } });
      const { first, again } = roundTrip(text);
      expect(cargo(first)).toEqual(["cargo-liquid-is@RT:3x1", "cargo-liquid-is@RT:4x1", "cargo-standard-is@LT:0x1", "cargo-standard-is@LT:1x1", "cargo-standard-is@LT:2x1", "cargo-standard-is@RT:0x2.5"]);
      expect(cargo(again)).toEqual(cargo(first));
    }
    // keeps a mixed 'Mech's chassis base, and takes a Clan internal structure to mean a Clan chassis where the record has none
    {
      for (const base of ["Clan", "IS"]) {
        const { first, written } = roundTrip(frame({ lists: plainBody }).replace("TechBase:Inner Sphere", `TechBase:Mixed (${base} Chassis)`));
        expect(first.techBase).toBe("mixed");
        expect(written).toContain(`techbase:Mixed (${base} Chassis)\n`);
      }
      const built = read(frame({ lists: plainBody })).record;
      built.techBase = "mixed";
      expect(toMtf(built, catalog).text).toContain("techbase:Mixed (IS Chassis)\n");
      built.chassis.structureTech = "clan";
      expect(toMtf(built, catalog).text).toContain("techbase:Mixed (Clan Chassis)\n");
    }
    // writes an IndustrialMech's standard armor by the book's name for it, Heavy Industrial
    {
      const { first, written, again } = roundTrip(frame({ cockpit: "Industrial Cockpit", structure: "IS Industrial", lists: plainBody }));
      expect(first.chassis.armorType).toBe("standard");
      expect(written).toMatch(/^armor:Heavy Industrial\(Inner Sphere\)$/m);
      expect(again.chassis.armorType).toBe("standard");
    }
    // names a machine gun array by the machine guns it fires
    for (const [gun, array] of [["light-machine-gun-is", "ISLMGA"], ["machine-gun-is", "ISMGA"], ["heavy-machine-gun-is", "ISHMGA"]] as const) {
      const { written } = roundTrip(frame({ lists: { ...plainBody, LT: [name(gun), name(gun), "ISMGA"] } }));
      expect(written).toContain(`Left Torso:\n${name(gun)}\n${name(gun)}\n${array}\n`);
    }
  });
});

describe("the header lines that say more than the slot lists", () => {
  const ids = (r: MechRecord) => r.mounts.flatMap((m) => (m.equipmentId ? [`${m.equipmentId}@${String(m.location)}`] : []));

  it("reads industrial structure with no industrial cockpit as an IndustrialMech with advanced fire control, written as MegaMek's standard cockpit (and 3 more checks, each labelled in the body)", () => {
    // reads industrial structure with no industrial cockpit as an IndustrialMech with advanced fire control, written as MegaMek's standard cockpit
    for (const cockpit of [undefined, "Standard Cockpit"]) {
      const { first, written, again } = roundTrip(frame({ ...(cockpit ? { cockpit } : {}), structure: "IS Industrial", lists: plainBody }));
      expect([first.unitType, first.chassis.cockpit]).toEqual(["industrialmech", "industrial-afc"]);
      expect(written).toMatch(/^cockpit:Standard Cockpit$/m);
      expect([again.unitType, again.chassis.cockpit]).toEqual(["industrialmech", "industrial-afc"]);
    }
    // keeps the ejection system and the heat sink override kit, which take no slot
    {
      const { first, written, again } = roundTrip(frame({ extra: "ejection:Full Head Ejection System\nheat sink kit:RISC Heat Sink Override Kit\n", lists: plainBody }));
      const wanted = ["full-head-ejection-system-is@HD", "risc-heat-sink-override-kit-is@null"];
      expect(ids(first)).toEqual(expect.arrayContaining(wanted));
      expect(written).toMatch(/^ejection:Full Head Ejection System$/m);
      expect(written).toMatch(/^heat sink kit:RISC Heat Sink Override Kit$/m);
      expect(ids(again)).toEqual(expect.arrayContaining(wanted));
    }
    // keeps a Land-Air 'Mech's kind
    for (const [kind, id] of [["Standard", "lam"], ["Bimodal", "bimodal-lam"]] as const) {
      const { first, written, again } = roundTrip(frame({ config: "LAM", extra: `lam:${kind}\n`, lists: plainBody }));
      expect(first.configuration).toBe(id);
      expect(written).toContain(`lam:${kind}\n`);
      expect(again.configuration).toBe(id);
    }
    // says whether a QuadVee runs on tracks or wheels
    for (const [line, motive] of [["QuadVee Wheels", "Wheel"], ["Tracks", "Track"]] as const) {
      const legs = [...LEG, "Conversion Gear", line];
      const quad = ["Front Left Leg", "Front Right Leg", "Rear Left Leg", "Rear Right Leg"].map((leg) => `${leg}:\n${legs.join("\n")}\n`).join("\n");
      const text = `${frame({ config: "QuadVee", lists: { CT: CENTER, HD: HEAD } })}\n${quad}`;
      expect(roundTrip(text).written).toContain(`motive:${motive}\n`);
    }
  });
});

describe("design quirks in a .mtf file", () => {
  const laser = name("medium-laser-is");
  const lines = ["quirk:easy_maintain", "quirk:obsolete:2950", "quirk:directional_torso_mount:RT", "quirk:not_a_real_quirk", `weaponquirk:imp_cooling:RA:4:${laser}`];
  const file = (more: string[]) => frame({ extra: `${more.join("\n")}\n`, lists: { ...plainBody, RA: [...ARM, laser] } });

  it("reads unit and weapon quirks, unknown codes included, and writes them back as they came (and 4 more checks, each labelled in the body)", () => {
    // reads unit and weapon quirks, unknown codes included, and writes them back as they came
    {
      const { first, written, again } = roundTrip(file(lines));
      expect(first.quirks).toEqual([{ id: "easy_maintain" }, { id: "obsolete", detail: "2950" }, { id: "directional_torso_mount", detail: "RT" }, { id: "not_a_real_quirk" }]);
      const mount = first.mounts.find((m) => m.equipmentId === "medium-laser-is");
      expect(mount?.quirks).toEqual(["imp_cooling"]);
      for (const line of lines) expect(written.split("\n")).toContain(line);
      expect(written.indexOf("quirk:easy_maintain")).toBeLessThan(written.indexOf("\nmass:"));
      expect(again.quirks).toEqual(first.quirks);
      expect(again.mounts.find((m) => m.equipmentId === "medium-laser-is")?.quirks).toEqual(["imp_cooling"]);
      // only a file Mordel wrote keeps what it said to compare with, and credits that site
      expect(first.source).toBeUndefined();
      expect(roundTrip(`generator:Mordel.Net Code Release 2.26.30\n${file(lines)}`).first.source?.baseline?.quirks).toEqual(first.quirks);
    }
    // leaves out, and says so, a weapon quirk that names no weapon of the file
    {
      const made = read(file([`weaponquirk:imp_cooling:RA:6:${laser}`, `weaponquirk:accurate:RA:4:Autocannon/20`]));
      expect(made.record.mounts.some((m) => m.quirks)).toBe(false);
      expect(made.notes).toContain(`A weapon quirk (imp_cooling) names ${laser} in RA slot 6, where the file has no such weapon; it is left out.`);
      expect(made.notes).toContain("A weapon quirk (accurate) names Autocannon/20 in RA slot 4, where the file has no such weapon; it is left out.");
    }
    // names a split weapon by the part whose firing arc it uses, as MegaMek does
    {
      const record = read(file([])).record;
      const mount = record.mounts.find((m) => m.equipmentId === "medium-laser-is");
      if (!mount) throw new Error("no laser");
      mount.quirks = ["accurate"];
      mount.split = { location: "RT", slot: 3, slots: 1 };
      expect(toMtf(record, catalog).text).toMatch(/^weaponquirk:accurate:RT:3:/m);
    }
    // warns about the quirks of a weapon that is not placed, which the file cannot name
    {
      const record = read(file([])).record;
      const mount = record.mounts.find((m) => m.equipmentId === "medium-laser-is");
      if (!mount) throw new Error("no laser");
      mount.quirks = ["accurate"];
      mount.slot = null;
      const { text, warnings } = toMtf(record, catalog);
      expect(text).not.toContain("weaponquirk:");
      expect(warnings).toContain(`Accurate Weapon on ${mount.name} is not in the file: the weapon is not placed.`);
      mount.location = null;
      expect(toMtf(record, catalog).warnings).toContain(`Accurate Weapon on ${mount.name} is not in the file: the weapon is not placed.`);
    }
    // writes no line for a quirk MegaMek has no code for, and warns
    {
      const record = read(file([])).record;
      record.quirks = [{ id: "slow_traverse" }];
      const { text, warnings } = toMtf(record, catalog);
      expect(text).not.toContain("slow_traverse");
      expect(warnings).toContain("Slow Traverse has no MegaMek code, so it is not in the file.");
    }
  });
});

describe("a superheavy 'Mech's file", () => {
  it("has the superheavy table's structure slots, endo steel 7 and endo composite 4 (IO:AE p.155), and half a Clan endo steel's 7, where the file puts them", () => {
    for (const [structure, slots] of [["endo-steel", 7], ["endo-composite", 4], ["endo-steel-clan", 4]] as const) {
      const made = newRecord({ chassis: "Colossus", model: "C-1", tons: 150, walk: 2, techBase: structure === "endo-steel-clan" ? "clan" : "inner-sphere", configuration: "tripod", year: 3140, rulesLevel: "advanced", unitType: "mech" }, "total-warfare", "colossus");
      made.chassis.structure = structure;
      for (let i = 0; i < slots; i += 1) made.mounts.push({ id: `structure-${String(i + 1)}`, equipmentId: null, part: "structure", name: structure, techBase: "inner-sphere", location: i < 4 ? "LT" : "RT", slot: 11 - (i % 4) });
      let n = 0;
      const back = fromMtf(toMtf(made, catalog).text, catalog, "total-warfare", "2026-12-22T00:00:00Z", () => `id-${String((n += 1))}`);
      if (!back.ok) throw new Error(back.message);
      const at = (r: MechRecord) => r.mounts.filter((m) => m.part === "structure").map((m) => `${String(m.location)}${String(m.slot)}`).sort();
      expect(at(back.record)).toEqual(at(made));
      expect(back.notes.join(" ")).not.toMatch(/do not add up/);
    }
  });
});
