import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { layout, weights } from "../mech";
import { importOmniSet } from "../mordel";
import { BMI, HMP_PARTS } from "./codes";
import { DBM } from "./dbm-codes";
import { bmiFile, dbmFile, hmpFile, hstFile, mekFile, mepFile, SSW, SSW_OMNI, sswFile } from "./fixtures";
import type { DbmOptions, HmpOptions } from "./fixtures";
import { fromLibrary, LIBRARY } from "./heavy-metal-library";
import { builderKind, fromBuilderFile } from "./index";
import { mepName } from "./mep";

const catalog = await loadCatalog();
let id = 0;
const read = (data: Uint8Array) => fromBuilderFile(data, catalog, "total-warfare", "2026-12-19T00:00:00.000Z", () => `id-${String(++id)}`);
function opened(data: Uint8Array) {
  const result = read(data);
  if (!result?.ok) throw new Error(result ? result.message : "not a builder's file");
  return result;
}
/** Every item with its place, in a fixed order. */
const items = (data: Uint8Array) => opened(data).record.mounts.filter((m) => m.name !== "Heat Sink").map((m) => `${m.name} ${String(m.location)} ${String(m.slot)}${m.rear ? " rear" : ""}`).sort();
const WALKER = (rear: string) => ["LRM 5 Ammo LT 2", "LRM 5 LT 1", "Medium Laser LA 4", `Medium Laser LT 3${rear}`, "Medium Laser RA 4", "Medium Laser RT 2"];

describe("The files of the old 'Mech builders", () => {
  it.each([
    ["hmp", hmpFile(), "Heavy Metal Pro", " rear"],
    ["dbm", dbmFile(), "The Drawing Board", " rear"],
    ["bmi", bmiFile(), "the .bmi/.bmc 'Mech builder", " rear"],
    ["hmp", hmpFile({ old: true }), "Heavy Metal.", " rear"],
    ["mek", mekFile(), "MechWork", ""],
    ["mep", mepFile(), "MechEngineer Professional", " rear"],
    ["ssw", sswFile(), "Solaris Skunk Werks", " rear"],
  ] as const)("reads a .%s file whole", (kind, data, tool, rear) => {
    expect(builderKind(data)).toBe(kind);
    const { record, notes } = opened(data);
    expect(`${record.name.chassis} ${record.name.model}`.trim()).toBe("Test Walker TW-1");
    expect([record.tons, record.chassis.engine.rating, record.chassis.heatSinks.count, record.configuration]).toEqual([20, 100, 10, "biped"]);
    expect(record.armor).toMatchObject({ HD: { front: 9 }, CT: { front: 8, rear: 3 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 5 }, RA: { front: 5 }, LL: { front: 8 }, RL: { front: 8 } });
    expect(items(data)).toEqual(WALKER(rear));
    expect(weights(record, catalog.factsOf).total).toBe(20);
    const placed = layout(record, catalog.factsOf);
    expect([placed.conflicts, placed.unplaced, placed.overflow]).toEqual([[], [], []]);
    expect(notes[0]).toContain(`a file of ${tool}`);
    // It did not come from mordel.net, so nothing credits that site.
    expect(record.source).toBeUndefined();
    expect(notes.join(" ")).not.toMatch(/mordel/i);
  });

  it("keeps an item it cannot identify in its slot, under its number, and says so once", () => {
    const { record, notes } = opened(mekFile(499));
    expect(record.mounts.filter((m) => m.name === "Unknown item 499").map((m) => m.location).sort()).toEqual(["LA", "LT", "RA", "RT"]);
    expect(notes.filter((n) => n.includes("499"))).toHaveLength(1);
  });

  it("brings in a Drawing Board design's write-up, makes first, and names the file when it is missing", () => {
    const design = dbmFile({ history: ".\\\\TW-1 Test Walker.HST" });
    const of = (writeUp?: Uint8Array) => {
      const result = fromBuilderFile(design, catalog, "total-warfare", "2026-12-23T00:00:00.000Z", () => `id-${String(++id)}`, writeUp);
      if (!result?.ok) throw new Error("not read");
      return result;
    };
    const { record, notes } = of(hstFile());
    expect(record.name).toMatchObject({ chassis: "Test Walker", model: "TW-1" });
    expect(record.notes).toMatchObject({
      overview: "Manufacturer: Test Yards, Testburg. Chassis: TestFrame 20. Engine: GM. Armament: 2 Medium Laser (Test Optics). Communications: Neil 9000. Targeting and tracking: RCA Mark X. Der Läufer ist leicht.",
      capabilities: "Er schießt. It won once.",
      deployment: "Everywhere.",
    });
    expect(notes.join(" ")).not.toMatch(/write-up/);
    expect(of().notes.join(" ")).toMatch(/write-up is in a file of its own, TW-1 Test Walker\.HST/);
    expect(read(hstFile())).toEqual({ ok: false, message: expect.stringMatching(/together with the design's own file/) as string });
    expect(read(design)?.ok).toBe(true);
    expect(fromBuilderFile(design, catalog, "total-warfare", "", () => "x", hstFile().slice(0, 60))).toMatchObject({ ok: false });
  });

  it("takes a .mek file's double heat sinks from their own bit, not from one every file has", () => {
    const sinks = (flags: number) => opened(mekFile(94, { flags })).record.chassis.heatSinks.type;
    expect([sinks(0x827), sinks(0x10827)]).toEqual(["single", "double"]);
  });

  it("knows every item of the .mek builder's own list, and says what is not quite ours", () => {
    const laserAs = (code: number) => {
      const { record, notes } = opened(mekFile(code));
      return { mount: record.mounts.find((m) => !["Heat Sink", "LRM 5", "LRM 5 Ammo"].includes(m.name)), notes: notes.join(" ") };
    };
    expect(laserAs(148).mount?.name).toBe("Streak SRM 4");
    expect(laserAs(89).mount?.name).toBe("Bloodhound Active Probe");
    expect(laserAs(48).mount).toMatchObject({ name: "Cargo, Standard", amount: 0.5 });
    expect(laserAs(64)).toMatchObject({ mount: { name: "Ultra AC/20 Ammo" }, notes: expect.stringMatching(/half a ton of it, ours is a whole ton/) as string });
    expect(laserAs(158).notes).toMatch(/gives it 1\.5 tons, ours 2/);
    // The walker's own LRM 5 is Inner Sphere, so its ammunition stays so.
    expect(opened(mekFile(277)).record.mounts.find((m) => m.name === "LRM 5 Ammo")?.techBase).not.toBe("clan");
    expect(opened(mekFile(81)).record.chassis.armorType).toBe("reactive");
  });

  it("reads the base and every filled configuration of a .mek file's OmniMech", () => {
    const result = opened(mekFile(260, { omni: true }));
    if (!result.omni) throw new Error("no configurations");
    const { chassis } = importOmniSet(result.omni.base, result.omni.variants, () => `id-${String(++id)}`);
    const pods = chassis.configurations.map((c) => [c.code, c.mounts.filter((m) => m.name !== "Heat Sink").map((m) => `${m.name} ${String(m.location)}${m.rear ? " rear" : ""}`)]);
    expect(pods).toEqual([["Prime", ["ER PPC RT rear"]], ["B", ["Jump Jet LL", "Jump Jet RL"]]]);
    expect(result.omni.variants.map((v) => v.chassis.heatSinks.count)).toEqual([12, 10]);
  });

  it("reads the first Heavy Metal's OmniMech name and its half ton of machine gun ammunition", () => {
    const { record } = opened(hmpFile({ old: true, body: 10, name: ["Fire Walker P", " "], put: [["LT", 6, 351]] }));
    expect(record.name).toMatchObject({ chassis: "Fire Walker", model: "Prime" });
    expect(record.mounts.map((m) => m.name)).toContain("Machine Gun Ammo (Half Ton)");
  });

  it("reads the items a Heavy Metal Pro designer added by hand, and the Tactical Handbook's", () => {
    const customs: [string, number, number][] = [["C\u00b3 Slave Unit", 1, 1], ["Light ER PPC", 5, 2]];
    const { record, notes } = opened(hmpFile({ customs, put: [["HD", 3, 431], ["LA", 6, 432], ["LA", 7, 432], ["RA", 6, 283], ["RA", 7, 283], ["RA", 8, 283]] }));
    expect(record.mounts.map((m) => m.name)).toEqual(expect.arrayContaining(["C3 Computer (Slave)", "Light ER PPC", "Thunderbolt 15"]));
    expect(notes.join(" ")).toMatch(/Light ER PPC \(5 tons, 2 slots\) is an item the designer added/);
    expect(notes.join(" ")).not.toMatch(/Slave Unit|could not identify/);
  });

  it("knows the items of the custom weapons library that went around for Heavy Metal Pro", () => {
    const customs: [string, number, number][] = [["Ins ER Medium Laser", 1.5, 2], ["MML5 (SRM)", 3, 3], ["Heavy PPC", 6, 4], ["C\u00b3 Boosted Slave", 3, 2]];
    const { record, notes } = opened(hmpFile({ customs, put: [["LA", 6, 431], ["LA", 7, 431], ["LA", 8, 431], ["LA", 9, 431], ["RA", 6, 432], ["RA", 7, 432], ["RA", 8, 432], ["RT", 4, 832], ["LT", 6, 434], ["LT", 7, 434]] }));
    const names = record.mounts.map((m) => m.name);
    expect(names.filter((n) => n === "ER Medium Laser")).toHaveLength(2);
    expect(names.filter((n) => n === "Laser Insulator")).toHaveLength(2);
    expect(names).toEqual(expect.arrayContaining(["MML 5", "MML 5 SRM Ammo", "C3 Boosted Slave"]));
    expect(notes.join(" ")).not.toMatch(/designer added|could not/);
  });

  it("takes a hand-added item for the library's only at the library's weight", () => {
    expect(fromLibrary({ name: "Heavy PPC", tons: 6, slots: 4, heat: "15", damage: "15", long: 18 }, "inner-sphere")).toBeUndefined();
    expect(fromLibrary({ name: "Heavy PPC", tons: 10, slots: 4, heat: "15", damage: "15", long: 18 }, "clan")).toMatchObject({ tech: "inner-sphere", names: ["Heavy PPC"] });
    expect(fromLibrary({ name: "Rotary AC/5", tons: 10, slots: 8, heat: "1", damage: "15", long: 21 }, "inner-sphere")?.tech).toBe("clan");
    expect(fromLibrary({ name: "Actuator E S", tons: 1.5, slots: 3, heat: "0", damage: "0", long: 0 }, "inner-sphere", "LL")?.names).toEqual(["Actuator Enhancement System (Leg)"]);
  });

  it("has an item of ours, of the same weight and slots, for everything in the library", () => {
    const wrong: string[] = [];
    for (const tech of ["inner-sphere", "clan"] as const)
      for (const [name, item] of LIBRARY[tech]) {
        const own = item.tech ?? tech;
        const rows = item.parts.map(([ours]) => catalog.match(ours === "Actuator Enhancement System" ? `${ours} (Arm)` : ours, own));
        const tons = rows.map((r) => r?.tons);
        if (rows.some((r) => !r)) wrong.push(`${tech} ${name}: no such item`);
        else if (!item.anyWeight && tons.every((t) => typeof t === "number") && tons.reduce((a, b) => Number(a) + Number(b), 0) !== item.tons) wrong.push(`${tech} ${name}: ${tons.join("+")} tons, the library ${String(item.tons)}`);
        else if (rows.every((r) => typeof r?.slots === "number") && rows.reduce((a, r) => a + Number(r?.slots), 0) !== item.slots) wrong.push(`${tech} ${name}: ${rows.map((r) => r?.slots).join("+")} slots, the library ${String(item.slots)}`);
        if (item.ammo && !catalog.match(item.ammo, own)) wrong.push(`${tech} ${name}: no ${item.ammo}`);
      }
    expect(wrong).toEqual([]);
  });

  it("reads Heavy Metal Pro's capacitors, Blue Shield, plasma rifle and late Clan items", () => {
    const { record, notes } = opened(hmpFile({ tech: 2, put: [["LA", 6, 83], ["RA", 6, 89], ["HD", 3, 36], ["CT", 10, 36], ["RT", 5, 296], ["RT", 6, 296], ["LT", 6, 100], ["LT", 7, 247]] }));
    expect(record.mounts.map((m) => m.name)).toEqual(expect.arrayContaining(["PPC Capacitor", "Blue Shield Particle Field Damper", "Plasma Rifle", "Light Active Probe", "Cargo, Standard"]));
    expect(record.mounts.filter((m) => m.name === "Blue Shield Particle Field Damper")).toHaveLength(1);
    expect(notes.join(" ")).toMatch(/Check the Plasma Rifle: .*add a bin/);
    expect(notes.join(" ")).toMatch(/Blue Shield in the head/);
  });

  it("does not take the first Heavy Metal's list of a folder for a 'Mech", () => {
    expect(builderKind(new Uint8Array([...new TextEncoder().encode("V4.00"), 0xb5, 0, 6, 0]))).toBeUndefined();
  });

  it("reads a .mep file's cut names, split weapon, special ammunition, own item and spotlight", () => {
    const { record, notes } = opened(
      mepFile({
        listed: ["Anti-Missile System", "Arrow IV System", " Ammo SRM-6 (IF)", " Ammo SRM-6 (AP)", "(U)HQ Bunker"],
        slots: { RT06: "041Anti-Missile Syst", RA05: "042Arrow IV System", RA06: "042   ''", RT07: "042(C)Arrow IV Syste", RT08: "042   ''", LT06: "043 Ammo SRM-6 (IF)", LT07: "044 Ammo SRM-6 (AP)", LT08: "045(U)HQ Bunker", LT09: "046SpotLight" },
      }),
    );
    const names = record.mounts.map((m) => m.name);
    expect(names).toEqual(expect.arrayContaining(["Anti-Missile System", "Arrow IV", "Inferno SRM Ammo", "SRM 6 Ammo", "HQ Bunker"]));
    expect(names.join()).not.toMatch(/spotlight/i);
    expect(record.quirks?.map((q) => (typeof q === "string" ? q : q.id))).toContain("searchlight");
    expect(notes.join(" ")).toMatch(/special ammunition \(AP\)/);
  });

  it.each([
    ["CP 10-Z Cyclops", false, "Cyclops", "CP 10-Z"],
    ["Rifleman IIC Anti-Aircraft", false, "Rifleman IIC Anti-Aircraft", ""],
    ["(Night Gyr)-Primary", true, "Night Gyr", "Prime"],
    ["BHKU-0 Black Hawk-Ku-Prima", true, "Black Hawk-Ku", "BHKU-0 Prime"],
    ["AV1-0 Avatar-B", true, "Avatar", "AV1-0 B"],
  ])("reads the .mep name %s", (name, omni, chassis, model) => {
    expect(mepName(name, omni)).toEqual({ chassis, model });
  });

  it("knows the .bmi builder's lighter weapons, The Drawing Board's Rocket Launcher 20 and Heavy Metal Pro's Mining Drill", () => {
    const names = (codes: ReadonlyMap<number, { name: string }>, ...numbers: number[]) => numbers.map((n) => codes.get(n)?.name);
    expect(names(BMI, 200, 204, 207, 400, 406)).toEqual(["Autocannon/2", "LB 2-X AC", "LB 20-X AC", "SRM 2", "Streak SRM 2"]);
    expect(names(BMI, 153, 252, 351, 352, 650)).toEqual(["Small Pulse Laser", "LB 10-X AC", "LRM 10", "LRM 15", "Artemis IV"]);
    expect([...names(DBM, 502), ...names(HMP_PARTS, 305)]).toEqual(["Rocket Launcher 20", "Mining Drill"]);
  });
  it("reads the base and every filled configuration of a .bmi file's OmniMech", () => {
    const result = opened(bmiFile(true));
    if (!result.omni) throw new Error("no configurations");
    const { chassis } = importOmniSet(result.omni.base, result.omni.variants, () => `id-${String(++id)}`);
    const lasers = Array<string>(4).fill("Medium Laser");
    expect(chassis.configurations.map((c) => [c.code, c.mounts.map((m) => m.name).sort()])).toEqual([["A", ["LRM 5", "LRM 5 Ammo", ...lasers]], ["C", lasers]]);
    expect(chassis.base.mounts.filter((m) => m.name !== "Heat Sink")).toEqual([]);
    expect(result.record.chassis.heatSinks.count).toBe(10);
  });

  it("reads the base and every configuration of an .ssw file's OmniMech", () => {
    const result = opened(sswFile(SSW_OMNI));
    if (!result.omni) throw new Error("no configurations");
    const { chassis, notes } = importOmniSet(result.omni.base, result.omni.variants, () => `id-${String(++id)}`);
    expect(chassis.name.chassis).toBe("Test Walker");
    expect(chassis.configurations.map((c) => [c.code, c.year, c.mounts.map((m) => m.name)])).toEqual([
      ["TW-1 Prime", 3050, ["Flamer"]],
      ["TW-1 A", 3025, ["Small Laser"]],
    ]);
    // The CASE a configuration names again in the base's slot is the base's one.
    expect(chassis.base.mounts.filter((m) => m.name === "CASE")).toHaveLength(1);
    expect(result.notes.join(" ")).not.toContain("does not fit");
    expect(notes.filter((n) => !n.startsWith("Mordel leaves out"))).toEqual([]);
  });

  it("tells an OmniMech's pod from the base's like item by the slot, whatever their order", () => {
    const sink = (index: number) => `<equipment><name>(IS) Medium Laser</name><location index="${String(index)}">RT</location></equipment>`;
    const omni = SSW_OMNI.replace("  </baseloadout>", `${sink(9)}</baseloadout>`).replace("(IS) Flamer</name><location index=\"6\">RA", "(IS) Medium Laser</name><location index=\"4\">RT");
    const result = opened(sswFile(omni));
    if (!result.omni) throw new Error("no configurations");
    const { chassis } = importOmniSet(result.omni.base, result.omni.variants, () => `id-${String(++id)}`);
    expect(chassis.configurations[0]?.mounts.map((m) => [m.name, m.location, m.slot])).toEqual([["Medium Laser", "RT", 4]]);
  });

  it("reads what else an .ssw file says of a 'Mech: its parts, turrets, armored slots, quirks and write-up", () => {
    const put = (name: string, loc: string, index: number) => `<equipment><name>${name}</name><location index="${String(index)}">${loc}</location></equipment>`;
    const text = SSW.replace('tons="20"', 'tons="90"')
      .replace('<engine rating="100"', '<engine rating="450"')
      .replace('commandconsole="FALSE"', 'commandconsole="TRUE" fhes="FALSE"')
      .replace('solaris7id="0"', 'solaris7id="0" sswimage../Images/No_Image.png"')
      .replace(">Single Heat Sink<", ">Double Heat Sink<")
      .replace(/<location index="\d+">\w+<\/location>(?=.*<\/heatsinks>)/g, "")
      .replace("  </baseloadout>", `${put("(CL) 'Mech Mortar/8", "RT", 5)}<turret type="head" index="10"/><armored_locations><location index="2">HD</location></armored_locations></baseloadout>`)
      .replace("<fluff>", "<fluff><quirks><quirk><name>Command BattleMech</name></quirk></quirks><capabilities>Fast & loud.</capabilities>");
    const { record, notes } = opened(sswFile(text));
    expect(record.chassis.engine).toMatchObject({ type: "large", rating: 450 });
    const at = (name: string) => record.mounts.filter((m) => m.name.startsWith(name)).map((m) => [m.location, m.slot]);
    expect(at("'Mech Mortar/8")).toEqual([["RT", 5]]);
    expect(at("BattleMech Turret (Head)")).toEqual([["CT", 10]]);
    expect(at("Cockpit Command Console")).toEqual([["HD", 3]]);
    expect(at("Armored Component (Cockpit)")).toHaveLength(1);
    expect(record.quirks?.map((q) => (typeof q === "string" ? q : q.id))).toEqual(["command_mech"]);
    expect(JSON.stringify(record.notes)).toContain("Fast & loud.");
    expect(notes.join(" ")).not.toMatch(/not in our equipment table|does not fit/);
  });

  it("says what a vehicle or aerospace file is, and a cut file is damaged", () => {
    expect(read(new TextEncoder().encode("V2.00\x01 the rest of it"))).toMatchObject({ ok: false, message: expect.stringContaining("It holds a combat vehicle, not a 'Mech") as string });
    expect(read(new TextEncoder().encode("V1.00\x01 the rest of it"))).toMatchObject({ ok: false, message: expect.stringContaining("Heavy Metal Aero") as string });
    for (const whole of [hmpFile(), dbmFile(), bmiFile()]) expect(read(whole.slice(0, 200))).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
  });

  it("leaves every other file to the other importers", () => {
    for (const text of ["chassis:Test\nmass:20\n", "BMW is a car", "", "<BlockVersion>\n1\n</BlockVersion>"]) expect(read(new TextEncoder().encode(text))).toBeUndefined();
  });
});

describe("Heavy Metal Pro's numbers", () => {
  const hmp = (options: HmpOptions) => opened(hmpFile(options));
  const named = (options: HmpOptions) => items(hmpFile(options));

  it("names the weapons and the equipment the file numbers, by the tech base of the chassis", () => {
    const { record, notes } = hmp({ put: [["LA", 5, 71], ["LA", 6, 25], ["RA", 5, 23], ["RA", 6, 24], ["RA", 7, 11]] });
    expect(record.mounts.map((m) => m.name)).toEqual(expect.arrayContaining(["Gauss Rifle", "CASE", "MASC", "Artemis IV", "Jump Jet"]));
    expect(notes.join(" ")).not.toContain("Unknown item");
    // Number 52 is an ER Medium Laser on a Clan base and an ER PPC on an Inner Sphere one.
    expect(named({ tech: 1, put: [["LA", 5, 52]], weapons: [] })).toContain("ER Medium Laser LA 5");
    expect(named({ put: [["LA", 5, 52]], weapons: [] })).toContain("ER PPC LA 5");
  });

  it("reads a mixed-tech 'Mech's other-tech items by their shifted numbers", () => {
    // On a Clan base an Inner Sphere item is its number plus 80 (56 + 80 = 136, the Medium Laser); on an Inner Sphere base a Clan item is its number plus 116.
    const clanBase = hmp({ tech: 2, mixed: [1, 0, 0, 0, 0, 0, 0], put: [["LA", 5, 136]], weapons: [] });
    expect(clanBase.record.mounts.find((m) => m.location === "LA" && m.slot === 5)).toMatchObject({ name: "Medium Laser", techBase: "inner-sphere" });
    const innerSphereBase = hmp({ tech: 2, mixed: [0, 0, 0, 0, 0, 0, 0], put: [["LA", 5, 52 + 116]], weapons: [] });
    expect(innerSphereBase.record.mounts.find((m) => m.location === "LA" && m.slot === 5)).toMatchObject({ name: "ER Medium Laser", techBase: "clan" });
  });

  it("finds a weapon's ammunition 400 numbers above it, and says where the file is not clear", () => {
    const { record, notes } = hmp({ put: [["LA", 5, 77], ["LA", 6, 477], ["LA", 7, 79], ["LA", 8, 479, 0x800 + 100], ["RA", 5, 113], ["RA", 6, 513]] });
    expect(record.mounts.map((m) => m.name)).toEqual(expect.arrayContaining(["LB 10-X AC Ammo", "Machine Gun Ammo (Half Ton)", "Arrow IV (Non-Homing) Ammo"]));
    expect(notes.filter((n) => n.includes("slug or cluster"))).toHaveLength(1);
    expect(notes.filter((n) => n.includes("homing"))).toHaveLength(1);
    expect(notes.join(" ")).not.toContain("Unknown item");
  });

  it("keeps a number it cannot prove as an unknown item, even next to known ones", () => {
    const { record, notes } = hmp({ put: [["LA", 5, 9999]] });
    expect(record.mounts.filter((m) => m.name === "Unknown item 9999")).toHaveLength(1);
    expect(notes.filter((n) => n.includes("9999"))).toHaveLength(1);
  });

  it("reads a weapon that faces the rear from the slot's second number", () => {
    expect(named({ put: [["RA", 5, 56, 1]] })).toContain("Medium Laser RA 5 rear");
    expect(named({ put: [["RA", 5, 56, 0]] })).toContain("Medium Laser RA 5");
  });

  it("reads the kinds of engine, structure, armor, myomer, heat sink, gyro and cockpit", () => {
    const { record, notes } = hmp({ rulesLevel: 3, engine: 1, structure: 1, armor: 1, myomer: 1, sinks: 2, gyro: 1, cockpit: 2 });
    expect(record.chassis).toMatchObject({ engine: { type: "xl" }, structure: "endo-steel", armorType: "ferro-fibrous", myomer: "tsm", heatSinks: { type: "compact" }, gyro: "xl", cockpit: "small" });
    expect(notes.join(" ")).not.toMatch(/do not know/);
    expect(hmp({ rulesLevel: 3, gyro: 3, cockpit: 1, sinks: 3, armor: 8 }).record.chassis).toMatchObject({ gyro: "heavy-duty", cockpit: "torso-mounted", heatSinks: { type: "laser" }, armorType: "stealth" });
    // A file made for the basic rules has no gyro or cockpit number: both are standard.
    expect(hmp({ rulesLevel: 1 }).record.chassis).toMatchObject({ gyro: "standard", cockpit: "standard" });
  });

  it("names a jump jet by the type the file gives it", () => {
    expect(hmp({ jumpJets: 1, put: [["LA", 5, 11]] }).record.mounts.map((m) => m.name)).toContain("Improved Jump Jet");
    expect(hmp({ jumpJets: 0, put: [["LA", 5, 11]] }).record.mounts.map((m) => m.name)).toContain("Jump Jet");
  });

  it("says once, plainly, what it does not know instead of guessing", () => {
    const { notes } = hmp({ rulesLevel: 3, gyro: 9, cockpit: 9, engine: 9, structure: 9, sinks: 9, armor: 9, jumpJets: 3, body: 3 });
    for (const word of ["armor type (number 9)", "engine type (number 9)", "structure type (number 9)", "heat sink type (number 9)", "gyro type (number 9)", "cockpit type (number 9)", "jump jet type (number 3)", "no arms"]) expect(notes.filter((n) => n.includes(word))).toHaveLength(1);
  });

  it("gives each location of patchwork armor its own kind", () => {
    // The kinds go in the order left arm, left torso, left leg, right arm, right torso, right leg, head, center torso, then the three rear torsos.
    const { record } = hmp({ armor: 7, patchwork: [0, 1, 2, 3, 4, 8, 0, 0, 0, 0, 0] });
    expect(record.patchwork).toEqual({ LT: "ferro-fibrous", LL: "reactive", RA: "laser-reflective", RT: "hardened", RL: "stealth" });
  });

  it("reads the body and the tech base", () => {
    expect(hmp({ body: 1 }).record.configuration).toBe("quad");
    expect(hmp({ tech: 1 }).record.techBase).toBe("clan");
    expect(hmp({ tech: 2, mixed: [0, 1, 0, 0, 0, 0, 0] }).record.techBase).toBe("mixed");
  });
});

describe("The Drawing Board's numbers", () => {
  const NONE = 65535;
  const dbm = (options: DbmOptions, edition = "master-rules-revised") => {
    const result = fromBuilderFile(dbmFile(options), catalog, edition, "2026-12-23T00:00:00.000Z", () => `id-${String(++id)}`);
    if (!result?.ok) throw new Error(result ? result.message : "not a builder's file");
    return result;
  };

  it("reads the kinds of engine, armor, structure, heat sink and gyro", () => {
    expect(dbm({ header: { 7: 1, 10: 1, 11: 1, 12: 1 } }).record.chassis).toMatchObject({ engine: { type: "xl" }, armorType: "ferro-fibrous", structure: "endo-steel", heatSinks: { type: "double" } });
    const lam = dbm({ header: { 6: 2 } });
    expect(lam.record.configuration).toBe("lam");
    expect(lam.notes.join(" ")).toMatch(/landing gear and avionics/);
    expect(dbm({ header: { 7: 13, 10: 2, 11: 2, 13: 3 } }).record.chassis).toMatchObject({ engine: { type: "light" }, armorType: "light-ferro-fibrous", structure: "composite", gyro: "xl" });
    expect(dbm({ header: { 10: 6, 11: 3, 13: 2 } }).record.chassis).toMatchObject({ armorType: "hardened", structure: "reinforced", gyro: "heavy-duty" });
    const { notes } = dbm({ header: { 7: 77, 10: 77, 11: 77, 12: 77, 13: 77 } });
    for (const part of ["engine", "armor", "structure", "gyro"]) expect(notes.some((n) => n.includes(`${part} type (number 77)`))).toBe(true);
  });

  it("names items by the program's own list, special rounds and both ammunitions of an LB-X cannon with them", () => {
    const { record, notes } = dbm({ put: [["LA", 5, "", 84], ["LA", 6, "", 86], ["LA", 7, "", 97], ["LA", 8, "", 228], ["RA", 5, "", 493]], header: { 4: 3 } });
    expect(record.mounts.map((m) => m.name)).toEqual(expect.arrayContaining(["LB 10-X AC Cluster Ammo", "LB 10-X AC Ammo", "Swarm LRM Ammo", "Precision Autocannon Ammo"]));
    expect(notes.join(" ")).not.toMatch(/Unknown item|slug or cluster/);
  });

  it("splits a PPC with a capacitor into the two", () => {
    const { record } = dbm({ put: [5, 6, 7, 8].map((slot) => ["LA", slot, "", 214] as [string, number, string, number]) }, "total-warfare");
    expect(record.mounts.filter((m) => m.location === "LA" && m.slot !== null && m.slot > 4).map((m) => `${m.name} ${String(m.slot)}`)).toEqual(["PPC 5", "PPC Capacitor 8"]);
  });

  it("reads the gear the file only words, and armored parts", () => {
    const { record, notes } = dbm({ put: [["HD", 3, "Variable-Range Targeting", NONE], ["LT", 11, "Turret Mechanism", NONE], ["HD", 2, "Cockpit", NONE, true]] });
    expect(record.mounts.map((m) => m.name)).toEqual(expect.arrayContaining(["Variable-Range Targeting System", "BattleMech Turret (Shoulder)"]));
    expect(record.mounts.some((m) => /^Armored Component/.test(m.name))).toBe(true);
    expect(notes.join(" ")).not.toMatch(/not in our equipment table|\.mtf/);
  });

  it("says when an item has no match among ours, by the program's own name, and when the weights are fractions", () => {
    const { record, notes } = dbm({ engineTons: 3.25, put: [["LA", 5, "", 376]] });
    expect(record.mounts.find((m) => m.slot === 5 && m.location === "LA")?.name).toBe("Cowl");
    expect(notes.some((n) => n.includes('"Cowl"'))).toBe(true);
    expect(notes.some((n) => n.includes("fractional accounting"))).toBe(true);
  });
});
