import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

type Doc = Record<string, unknown>;

const api = (await import(pathToFileURL(resolve(process.cwd(), "scripts/lib/heavymetal/index.mjs")).href)) as {
  writeHeavyMetal(doc: Doc, options?: { format?: string }): Buffer;
  readHeavyMetal(input: Uint8Array, options?: { format?: string; fileName?: string }): Doc;
  detectHeavyMetalFormat(input: Uint8Array): string;
  formatFromFileName(name: string): string | undefined;
  normalizeHeavyMetalFormat(value: string): string | undefined;
  HeavyMetalError: new (message?: string) => Error;
};

const field = <T,>(doc: Doc, key: string): T => doc[key] as T;
const zeroCrits = () => Array.from({ length: 12 }, () => 0);

function hmpFixture(): Doc {
  const criticals: Record<string, number[]> = {};
  for (const key of ["la", "lt", "ll", "ra", "rt", "rl", "hd", "ct"]) criticals[key] = zeroCrits();
  (criticals.hd as number[])[0] = 0x38;
  (criticals.hd as number[])[1] = 0x0c;
  return {
    kind: "hmp",
    version: "V5.00",
    name: "Test Mech",
    model: "TST-1",
    mass: 45,
    tech: "Inner Sphere",
    techCode: 0,
    year: 3050,
    rulesLevel: 2,
    cost: 1234567,
    bf2: "GL 2 0",
    chassisType: "Biped",
    chassisTypeCode: 0,
    structureType: "Standard",
    structureTypeCode: 0,
    engineRating: 180,
    engineType: "Fusion",
    engineTypeCode: 0,
    walkMP: 5,
    jumpMP: 0,
    jumpJetTypeCode: 0,
    heatSinks: 10,
    heatSinkType: "Single",
    heatSinkTypeCode: 0,
    armorType: "Standard",
    armorTypeCode: 0,
    armor: { la: 10, lt: 10, ll: 12, ra: 10, rt: 10, rl: 12, hd: 9, ct: 16, ltr: 3, rtr: 3, ctr: 5 },
    myomerType: "Standard",
    myomerTypeCode: 0,
    weapons: [{ count: 1, typeCode: 0x38, name: "Medium Laser", locationCode: 4, location: "Right Arm", ammo: 0, manufacturer: "Acme" }],
    criticals,
    fluff: ["Overview text", "Capabilities text", "Battle history text", "Variants text", "Famous pilots text", "Deployment text"],
    notes: ["", ""],
    imagePath: "[ none ]",
    componentManufacturers: ["Maker 1", "Maker 2", "Maker 3", "Maker 4", "Maker 5", "Maker 6", "Maker 7", "Maker 8"],
  };
}

function hmvFixture(): Doc {
  return {
    kind: "hmv",
    version: "V2.00",
    name: "Test Vee",
    model: "TV-1",
    mass: 20,
    tech: "Inner Sphere",
    techCode: 0,
    year: 3025,
    rulesLevel: 1,
    bf2: "GL 001",
    movementCode: 32,
    movement: "Hover",
    isOmni: false,
    structureCode: 0,
    structure: 1,
    engineRating: 60,
    engineType: "I.C.E.",
    engineTypeCode: 0,
    cruiseMP: 8,
    jumpMP: 0,
    heatSinkField: 0,
    armorType: "Standard",
    armorTypeCode: 0,
    armor: { turret: 5, front: 8, left: 6, right: 6, rear: 4 },
    caseValue: 0,
    targetingComputer: 0,
    artemis: 0,
    vtolOptions: 0,
    supercharger: 0,
    weapons: [{ count: 2, typeCode: 79, name: "Machine Gun", manufacturer: "Acme", locationCode: 0, location: "Turret", ammo: 100, extra: 0 }],
    bays: [{ sizeTons: 1, name: "Infantry Bay" }],
    fluff: ["One", "Two", "Three", "Four", "Five", "Six"],
    notes: "Notes",
    imagePath: "[ none ]",
    componentManufacturers: ["Maker 1", "Maker 2", "Maker 3", "Maker 4", "Maker 5", "Maker 6"],
  };
}

function hmaFixture(): Doc {
  return {
    kind: "hma",
    version: "V1.00",
    name: "Test Aero",
    mass: 250000,
    model: " ",
    tech: "Inner Sphere",
    techCode: 0,
    year: 3050,
    rulesLevel: 3,
    vesselTypeCode: 7,
    vesselType: "WarShip",
    bf2: "WS 0 0",
    heatSinks: 42,
    midFlag: 0,
    armorArcValues: [10, 12, 0, 12, 10, 12, 0, 12],
    armorReserved: 0,
    headerStrings: ["n.a.", "n.a.", "0", "0"],
    weapons: [{ count: 2, typeCode: 0x135, name: "NAC/10", manufacturer: "Acme", locationCode: 1, location: "Nose", ammo: 24, unknown: 0 }],
    narrativeTexts: ["This is a sample narrative long enough to be seen as fluff text in the HMA tail block."],
    componentManufacturers: ["Maker 1", "Maker 2", "Maker 3", "Maker 4", "Maker 5", "Maker 6", "Maker 7", "Maker 8"],
    imagePath: "[ none ]",
  };
}

function hmlFixture(): Doc {
  return {
    kind: "hml",
    version: "V2.00",
    headerFlag: 1,
    name: "Test Proto",
    model: "TP-1",
    mass: 5,
    tech: "Clan",
    typeCode: 2,
    numericFields: [1, 2, 3],
    floats: [1.5, 2.5, 3.5, 4.5, 5.5],
    profile: "P 5 0 4 4 1- 3 ",
    statsWords: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    slots: [
      { typeCode: 0x34, field1: 0, ordnance: 0 },
      { typeCode: 0x1af, field1: 0, ordnance: 1 },
      { typeCode: 0, field1: 0, ordnance: 0 },
      { typeCode: 0, field1: 0, ordnance: 0 },
      { typeCode: 0, field1: 0, ordnance: 0 },
    ],
    fluff: ["A", "B", "C", "D", "E", "F"],
    notes: "Notes",
    customDefinitions: [{ prefix: 4, name: "RL 2", ammo: "Ammo (RL 2)" }],
    year: 3060,
    reservedZero: 0,
    imagePath: "[ none ]",
  };
}

function hmbaFixture(): Doc {
  const body = Buffer.alloc(80);
  let offset = 10;
  for (const label of ["Flamer", "Laser"]) {
    body.writeUInt16LE(label.length, offset);
    body.write(label, offset + 2, "latin1");
    offset += 2 + label.length + 12;
  }
  return {
    kind: "hmba",
    version: "V1.00",
    name: "Test BattleArmor",
    model: "[Base]",
    configs: [
      {
        ib: "IB 2 0 \u0097 \u0097 \u0097\u0097 3Jmec, car4",
        statsHex: "26022602ffff0000ffffffff00000000",
        bodyBase64: body.toString("base64"),
      },
    ],
    narrativeTexts: ["This test narrative text is long enough to be read as the suit description in the fluff block."],
  };
}

const fixtureBytes = (doc: Doc) => api.writeHeavyMetal(doc);

describe("HeavyMetal format detection and round-trip", () => {
  it("detects all five formats from the header bytes", () => {
    expect(api.detectHeavyMetalFormat(fixtureBytes(hmpFixture()))).toBe("hmp");
    expect(api.detectHeavyMetalFormat(fixtureBytes(hmvFixture()))).toBe("hmv");
    expect(api.detectHeavyMetalFormat(fixtureBytes(hmaFixture()))).toBe("hma");
    expect(api.detectHeavyMetalFormat(fixtureBytes(hmbaFixture()))).toBe("hmba");
    expect(api.detectHeavyMetalFormat(fixtureBytes(hmlFixture()))).toBe("hml");
  });

  it("maps file extensions and format names", () => {
    expect(api.formatFromFileName("design.hmp")).toBe("hmp");
    expect(api.formatFromFileName("design.hmv")).toBe("hmv");
    expect(api.formatFromFileName("design.hma")).toBe("hma");
    expect(api.formatFromFileName("design.hmb")).toBe("hmba");
    expect(api.formatFromFileName("design.hmba")).toBe("hmba");
    expect(api.formatFromFileName("design.hml")).toBe("hml");
    expect(api.formatFromFileName("design.json")).toBeUndefined();
    expect(api.normalizeHeavyMetalFormat("hmb")).toBe("hmba");
    expect(api.normalizeHeavyMetalFormat(".HMP")).toBe("hmp");
  });

  it("reads, writes and preserves HeavyMetal Pro fields and critical slots", () => {
    const bytes = fixtureBytes(hmpFixture());
    const doc = api.readHeavyMetal(bytes);

    expect(field<string>(doc, "kind")).toBe("hmp");
    expect(field<string>(doc, "name")).toBe("Test Mech");
    expect(field<string>(doc, "model")).toBe("TST-1");
    expect(field<number>(doc, "mass")).toBe(45);
    expect(field<string>(doc, "tech")).toBe("Inner Sphere");
    expect(field<string>(doc, "engineType")).toBe("Fusion");

    const weapons = field<Array<Record<string, unknown>>>(doc, "weapons");
    expect(weapons[0]?.name).toBe("Medium Laser");
    expect(weapons[0]?.count).toBe(1);
    const names = field<Record<string, string[]>>(doc, "criticalNames");
    expect(names.hd?.slice(0, 3)).toEqual(["Medium Laser", "Life Support", "-Empty-"]);
    expect(field<string[]>(doc, "fluff")[0]).toBe("Overview text");

    expect(api.writeHeavyMetal(doc).equals(bytes)).toBe(true);

    const edited = { ...doc, name: "Renamed Mech", mass: 50, weapons: [{ ...weapons[0], count: 3, ammo: 20 }] };
    const changed = api.writeHeavyMetal(edited);
    expect(changed.equals(bytes)).toBe(false);
    const reread = api.readHeavyMetal(changed);
    expect(field<string>(reread, "name")).toBe("Renamed Mech");
    expect(field<number>(reread, "mass")).toBe(50);
    expect(field<Array<Record<string, unknown>>>(reread, "weapons")[0]?.count).toBe(3);
    expect(field<Array<Record<string, unknown>>>(reread, "weapons")[0]?.ammo).toBe(20);

    const retyped = api.readHeavyMetal(
      api.writeHeavyMetal({
        ...doc,
        tech: "Clan",
        chassisType: "Quad",
        structureType: "Endo Steel",
        engineType: "XL",
        heatSinkType: "Double",
        armorType: "Ferro-Fibrous",
        myomerType: "Triple-Strength",
      }),
    );
    expect(field<string>(retyped, "tech")).toBe("Clan");
    expect(field<number>(retyped, "techCode")).toBe(1);
    expect(field<string>(retyped, "chassisType")).toBe("Quad");
    expect(field<number>(retyped, "chassisTypeCode")).toBe(1);
    expect(field<string>(retyped, "structureType")).toBe("Endo Steel");
    expect(field<number>(retyped, "structureTypeCode")).toBe(1);
    expect(field<string>(retyped, "engineType")).toBe("XL");
    expect(field<number>(retyped, "engineTypeCode")).toBe(1);
    expect(field<string>(retyped, "heatSinkType")).toBe("Double");
    expect(field<number>(retyped, "heatSinkTypeCode")).toBe(1);
    expect(field<string>(retyped, "armorType")).toBe("Ferro-Fibrous");
    expect(field<number>(retyped, "armorTypeCode")).toBe(1);
    expect(field<string>(retyped, "myomerType")).toBe("Triple-Strength");
    expect(field<number>(retyped, "myomerTypeCode")).toBe(1);
  });

  it("reads, writes and edits HeavyMetal Vee fields, weapons, bays and equipment", () => {
    const bytes = fixtureBytes(hmvFixture());
    const doc = api.readHeavyMetal(bytes);

    expect(field<string>(doc, "kind")).toBe("hmv");
    expect(field<string>(doc, "name")).toBe("Test Vee");
    expect(field<string>(doc, "movement")).toBe("Hover");
    expect(field<Record<string, number>>(doc, "armor")).toEqual({ turret: 5, front: 8, left: 6, right: 6, rear: 4 });
    expect(field<Array<Record<string, unknown>>>(doc, "weapons")[0]?.name).toBe("Machine Gun");
    expect(field<Array<Record<string, unknown>>>(doc, "bays")[0]?.name).toBe("Infantry Bay");
    expect(field<string[]>(doc, "equipment")).toContain("Transport bay (1 ton): Infantry Bay");
    expect(field<number>(doc, "mass")).toBe(20);
    expect(field<string[]>(doc, "warnings")).toEqual([]);

    expect(api.writeHeavyMetal(doc).equals(bytes)).toBe(true);

    const edited = {
      ...doc,
      name: "Test Hover",
      mass: 35,
      cruiseMP: 10,
      armor: { ...field<Record<string, number>>(doc, "armor"), front: 12 },
      weapons: [{ ...field<Array<Record<string, unknown>>>(doc, "weapons")[0], count: 1, ammo: 50 }],
    };
    const changed = api.writeHeavyMetal(edited);
    const reread = api.readHeavyMetal(changed);
    expect(field<string>(reread, "name")).toBe("Test Hover");
    expect(field<number>(reread, "mass")).toBe(35);
    expect(field<number>(reread, "cruiseMP")).toBe(10);
    expect(field<Record<string, number>>(reread, "armor").front).toBe(12);
    expect(field<Array<Record<string, unknown>>>(reread, "weapons")[0]?.ammo).toBe(50);

    const retyped = api.readHeavyMetal(api.writeHeavyMetal({ ...doc, movement: "Tracked", engineType: "Fusion" }));
    expect(field<string>(retyped, "movement")).toBe("Tracked");
    expect(field<number>(retyped, "movementCode") & 1016).toBe(8);
    expect(field<string>(retyped, "engineType")).toBe("Fusion");
    expect(field<number>(retyped, "engineTypeCode")).toBe(1);
    expect(() => api.writeHeavyMetal({ ...doc, isOmni: true })).toThrow(/conflicts with bf2/i);

    // A tractor (4) with a minesweeper, a trailer hitch (64), a light engine and heavy ferro-fibrous armor.
    const tail = Buffer.alloc(26);
    tail.writeUInt16LE(4, 2);
    tail.writeUInt16LE(64, 4);
    const engineer = api.readHeavyMetal(api.writeHeavyMetal({ ...doc, engineType: "Light Fusion", armorType: "Heavy Ferro-Fibrous", raw: { ...field<Doc>(doc, "raw"), tailPrefixHex: tail.toString("hex") } }));
    expect([field<number>(engineer, "engineTypeCode"), field<number>(engineer, "armorTypeCode")]).toEqual([4, 5]);
    expect(field<string[]>(engineer, "equipment")).toEqual(expect.arrayContaining(["Tractor", "Minesweeper", "Trailer Hitch"]));
  });

  it("reads, writes and edits HeavyMetal Aero fields, armor arcs and weapons", () => {
    const bytes = fixtureBytes(hmaFixture());
    const doc = api.readHeavyMetal(bytes);

    expect(field<string>(doc, "kind")).toBe("hma");
    expect(field<string>(doc, "name")).toBe("Test Aero");
    expect(field<string>(doc, "vesselType")).toBe("WarShip");
    expect(field<number>(doc, "heatSinks")).toBe(42);
    expect(field<number[]>(doc, "armorArcValues")).toEqual([10, 12, 0, 12, 10, 12, 0, 12]);
    expect(field<Array<Record<string, unknown>>>(doc, "weapons")[0]?.name).toBe("NAC/10");
    expect(field<string[]>(doc, "narrativeTexts")[0]).toMatch(/sample narrative/i);
    expect(field<string[]>(doc, "warnings").join(" ")).toMatch(/raw bytes/i);
    expect(field<number>(doc, "mass")).toBe(250000);

    expect(api.writeHeavyMetal(doc).equals(bytes)).toBe(true);

    // The figures of the construction block, in a file of one tech base and in a mixed one, where the last ones sit 8 bytes further on.
    const figures = { mass: 310000, fuelTons: 1016.6667, structuralIntegrity: 60, dockingCollars: 2, engineCode: 0, safeThrust: 4, armorCode: 3, isOmni: true };
    for (const midFlag of [0, 2]) expect(api.readHeavyMetal(api.writeHeavyMetal({ ...hmaFixture(), midFlag, ...figures }))).toMatchObject({ midFlag, ...figures });

    // An empty OmniFighter base says 65535 weapons for none, and version 0.80 has six armor values.
    const empty = { ...hmaFixture(), weapons: [], raw: { noWeaponsMark: true } };
    const early = { ...hmaFixture(), version: "V0.80", armorArcValues: [10, 12, 0, 10, 12, 0] };
    for (const [whole, expected] of [[empty, { weapons: [] }], [early, { version: "V0.80", armorArcValues: [10, 12, 0, 10, 12, 0] }]] as const) {
      const written = api.writeHeavyMetal(whole);
      const again = api.readHeavyMetal(written);
      expect(again).toMatchObject(expected);
      expect(api.writeHeavyMetal(again).equals(written)).toBe(true);
    }

    const edited = {
      ...doc,
      name: "Test Aero II",
      heatSinks: 55,
      armorArcValues: [20, 22, 0, 22, 20, 22, 0, 22],
      weapons: [{ ...field<Array<Record<string, unknown>>>(doc, "weapons")[0], count: 4, ammo: 48 }],
    };
    const reread = api.readHeavyMetal(api.writeHeavyMetal(edited));
    expect(field<string>(reread, "name")).toBe("Test Aero II");
    expect(field<number>(reread, "heatSinks")).toBe(55);
    expect(field<number[]>(reread, "armorArcValues")[0]).toBe(20);
    expect(field<Array<Record<string, unknown>>>(reread, "weapons")[0]?.count).toBe(4);
    expect(field<Array<Record<string, unknown>>>(reread, "weapons")[0]?.ammo).toBe(48);

    const originalText = field<string[]>(doc, "narrativeTexts")[0] ?? "";
    const editedNarrative = originalText.replace("sample", "EDITED sample");
    const retyped = api.readHeavyMetal(
      api.writeHeavyMetal({ ...doc, tech: "Clan", vesselType: "DropShip", narrativeTexts: [editedNarrative] }),
    );
    expect(field<string>(retyped, "tech")).toBe("Clan");
    expect(field<number>(retyped, "techCode")).toBe(1);
    expect(field<string>(retyped, "vesselType")).toBe("DropShip");
    expect(field<number>(retyped, "vesselTypeCode")).toBe(4);
    expect(field<string[]>(retyped, "narrativeTexts")[0]).toMatch(/EDITED sample narrative/i);
    expect(() => api.writeHeavyMetal({ ...doc, narrativeTexts: [...field<string[]>(doc, "narrativeTexts"), "Extra narrative"] })).toThrow(
      /cannot replace with 2/i,
    );
  });

  it("reads, writes and edits HeavyMetal Lite mass, profile and custom slots", () => {
    const bytes = fixtureBytes(hmlFixture());
    const doc = api.readHeavyMetal(bytes);

    expect(field<string>(doc, "kind")).toBe("hml");
    expect(field<string>(doc, "name")).toBe("Test Proto");
    expect(field<number>(doc, "mass")).toBe(5);
    expect(field<string>(doc, "profile")).toBe("P 5 0 4 4 1- 3 ");
    const weapons = field<Array<Record<string, unknown>>>(doc, "weapons");
    expect(weapons.map((w) => w.name)).toEqual(["ER Medium Laser", "RL 2"]);
    expect(weapons[1]?.ordnanceKind).toBe("salvo");
    expect(field<Array<Record<string, unknown>>>(doc, "customDefinitions")[0]?.name).toBe("RL 2");

    expect(api.writeHeavyMetal(doc).equals(bytes)).toBe(true);

    const edited = {
      ...doc,
      mass: 8,
      profile: "P 8 0 5 5 2- 4 ",
      slots: [
        { typeCode: 0x35, field1: 0, ordnance: 0 },
        { typeCode: 0x1af, field1: 0, ordnance: 1 },
        { typeCode: 0x34, field1: 0, ordnance: 0 },
        { typeCode: 0, field1: 0, ordnance: 0 },
        { typeCode: 0, field1: 0, ordnance: 0 },
      ],
    };
    const reread = api.readHeavyMetal(api.writeHeavyMetal(edited));
    expect(field<number>(reread, "mass")).toBe(8);
    expect(field<string>(reread, "profile")).toBe("P 8 0 5 5 2- 4 ");
    expect(field<Array<Record<string, unknown>>>(reread, "weapons").map((w) => w.name)).toEqual(["ER Small Laser", "RL 2", "ER Medium Laser"]);
  });

  it("preserves the original HML profile byte (0x97 dash) on a raw round-trip", () => {
    const fixture = hmlFixture();
    fixture.profile = "P 5- 4 ";
    fixture.raw = { profileBase64: Buffer.from("P 5\u0097 4 ", "latin1").toString("base64") };
    const bytes = fixtureBytes(fixture);
    const doc = api.readHeavyMetal(bytes);
    expect(field<string>(doc, "profile")).toBe("P 5- 4 ");
    expect(api.writeHeavyMetal(doc).equals(bytes)).toBe(true);
    expect(bytes.includes(0x97)).toBe(true);
  });

  it("reads, writes and edits HeavyMetal BattleArmor raw configurations and labels", () => {
    const bytes = fixtureBytes(hmbaFixture());
    const doc = api.readHeavyMetal(bytes);

    expect(field<string>(doc, "kind")).toBe("hmba");
    expect(field<string>(doc, "name")).toBe("Test BattleArmor");
    expect(field<string>(doc, "model")).toBe("[Base]");
    const configs = field<Array<Record<string, unknown>>>(doc, "configs");
    expect(configs[0]?.ibDisplay).toBe("IB 2 0 - - -- 3Jmec, car4");
    expect(configs[0]?.labels).toEqual(["Flamer", "Laser"]);
    expect(configs[0]?.weapons).toEqual(["Flamer", "Laser"]);
    expect(field<string[]>(doc, "weapons")).toEqual(["Flamer", "Laser"]);
    expect(field<string[]>(doc, "narrativeTexts")[0]).toMatch(/test narrative/i);
    expect(field<string>(doc, "mass")).toBeNull();
    expect(field<string[]>(doc, "warnings").join(" ")).toMatch(/numeric codes/i);

    expect(api.writeHeavyMetal(doc).equals(bytes)).toBe(true);

    const changedBody = Buffer.alloc(32);
    changedBody.writeUInt16LE(11, 4);
    changedBody.write("Machine Gun", 6, "latin1");
    const editedConfig: Record<string, unknown> = { ...configs[0], ib: "IB 2 0 1 \u0097 \u0097\u0097 3Jmec, car4", bodyBase64: changedBody.toString("base64") };
    delete editedConfig.labels;
    delete editedConfig.weapons;
    delete editedConfig.equipment;
    const edited = { ...doc, name: "Renamed Armor", model: "[Variant]", configs: [editedConfig], weapons: ["Machine Gun"], equipment: [] };
    const reread = api.readHeavyMetal(api.writeHeavyMetal(edited));
    expect(field<string>(reread, "name")).toBe("Renamed Armor");
    expect(field<string>(reread, "model")).toBe("[Variant]");
    expect(field<Array<Record<string, unknown>>>(reread, "configs")[0]?.labels).toEqual(["Machine Gun"]);

    expect(() => api.writeHeavyMetal({ ...doc, configs: [{ ...configs[0], labels: ["Edited"] }] })).toThrow(/labels are derived/i);
    const longerNarrative = "This edited test narrative text is long enough to be read as the suit description in the fluff block.";
    const editedNarrative = api.readHeavyMetal(
      api.writeHeavyMetal({ ...doc, narrativeTexts: [longerNarrative], fluff: [longerNarrative] }),
    );
    expect(field<string[]>(editedNarrative, "narrativeTexts")[0]).toBe(longerNarrative);
  });

  it("reads and preserves HMP custom definitions and resolves custom weapon codes", () => {
    const block = Buffer.concat([
      Buffer.from([3, 0, 0, 0]),
      Buffer.from([8, 0]),
      Buffer.from("Test Gun", "latin1"),
      Buffer.from([9, 0]),
      Buffer.from("Ammo (TG)", "latin1"),
      Buffer.alloc(8),
    ]);
    const fixture = hmpFixture();
    fixture.weapons = [{ count: 1, typeCode: 0x1af, name: "Test Gun", locationCode: 4, ammo: 5, manufacturer: "Acme" }];
    fixture.customDefinitions = [{ name: "Test Gun", ammo: "Ammo (TG)" }];
    fixture.customCount = 1;
    fixture.raw = { customBlockBase64: block.toString("base64") };
    const bytes = fixtureBytes(fixture);
    const doc = api.readHeavyMetal(bytes);

    expect(field<Array<Record<string, unknown>>>(doc, "customDefinitions")[0]?.name).toBe("Test Gun");
    expect(field<Array<Record<string, unknown>>>(doc, "weapons")[0]?.name).toBe("Test Gun");
    expect(api.writeHeavyMetal(doc).equals(bytes)).toBe(true);

    const defs = field<Array<Record<string, unknown>>>(doc, "customDefinitions");
    expect(() => api.writeHeavyMetal({ ...doc, customDefinitions: [{ ...defs[0], name: "Edited Gun" }] })).toThrow(/customDefinitions edits/i);
    const hmv = hmvFixture();
    const section = Buffer.concat([
      Buffer.from([1, 0, 0, 0, 0, 0, 8, 0]),
      Buffer.from("Test Gun", "latin1"),
      Buffer.from([9, 0]),
      Buffer.from("Ammo (TG)", "latin1"),
      Buffer.alloc(4),
    ]);
    hmv.customCount = 1;
    hmv.customDefinitions = [{ name: "Test Gun", ammo: "Ammo (TG)" }];
    hmv.raw = { customSectionBase64: section.toString("base64") };
    expect(() => api.writeHeavyMetal({ ...hmv, customDefinitions: [{ name: "Edited Gun", ammo: "Ammo (TG)" }] })).toThrow(/customDefinitions edits/i);
  });

  it("round-trips through JSON without losing any bytes", () => {
    for (const fixture of [hmpFixture(), hmvFixture(), hmaFixture(), hmbaFixture(), hmlFixture()]) {
      const bytes = fixtureBytes(fixture);
      const doc = api.readHeavyMetal(bytes);
      const fromJson = JSON.parse(JSON.stringify(doc)) as Doc;
      const rebuilt = api.writeHeavyMetal(fromJson, { format: field<string>(doc, "kind") });
      expect(rebuilt.equals(bytes)).toBe(true);
    }
  });
});

describe("HeavyMetal malformed input and unsupported raw blocks", () => {
  it("rejects unknown headers and truncated files", () => {
    expect(() => api.detectHeavyMetalFormat(Buffer.from("not a HeavyMetal file"))).toThrow(api.HeavyMetalError);
    expect(() => api.readHeavyMetal(Buffer.alloc(0))).toThrow(api.HeavyMetalError);
    const bytes = fixtureBytes(hmpFixture());
    expect(() => api.readHeavyMetal(bytes.subarray(0, 40))).toThrow(api.HeavyMetalError);
    expect(() => api.readHeavyMetal(Buffer.from("V9.00 nope"))).toThrow(api.HeavyMetalError);
  });

  it("refuses to invent an HMP or HMV custom definition record without raw bytes", () => {
    const hmp = hmpFixture();
    hmp.customDefinitions = [{ name: "Custom Gun", ammo: "" }];
    expect(() => api.writeHeavyMetal(hmp)).toThrow(/customBlockBase64/);
    const hmv = hmvFixture();
    hmv.customDefinitions = [{ name: "Custom Gun", ammo: "" }];
    expect(() => api.writeHeavyMetal(hmv)).toThrow(/customSectionBase64/);
  });

  it("does not let a document be converted into a different HeavyMetal kind", () => {
    const doc = api.readHeavyMetal(fixtureBytes(hmpFixture()));
    expect(() => api.writeHeavyMetal(doc, { format: "hmv" })).toThrow(/cannot be written as hmv/);
  });
});

describe("heavymetal-convert CLI", () => {
  let work: string | undefined;
  afterEach(() => {
    if (work) rmSync(work, { recursive: true, force: true });
    work = undefined;
  });

  it("converts HeavyMetal to JSON and back and validates the result", () => {
    work = mkdtempSync(join(tmpdir(), "heavymetal-test-"));
    const cli = resolve(process.cwd(), "scripts/heavymetal-convert.mjs");
    const input = join(work, "test mech.hmp");
    const jsonPath = join(work, "test mech.json");
    const output = join(work, "round trip.hmp");
    const validated = join(work, "validated.hmp");
    const bytes = fixtureBytes(hmpFixture());
    writeFileSync(input, bytes);

    const toJson = spawnSync(process.execPath, [cli, input, jsonPath], { cwd: process.cwd(), encoding: "utf8" });
    expect(toJson.status, String(toJson.stderr)).toBe(0);
    const parsed = JSON.parse(readFileSync(jsonPath, "utf8")) as Doc;
    expect(field<string>(parsed, "kind")).toBe("hmp");
    expect(field<string>(parsed, "name")).toBe("Test Mech");

    const toBinary = spawnSync(process.execPath, [cli, jsonPath, output], { cwd: process.cwd(), encoding: "utf8" });
    expect(toBinary.status, String(toBinary.stderr)).toBe(0);
    expect(readFileSync(output).equals(bytes)).toBe(true);

    const validate = spawnSync(process.execPath, [cli, "--validate", jsonPath, validated], { cwd: process.cwd(), encoding: "utf8" });
    expect(validate.status, String(validate.stderr)).toBe(0);
    expect(readFileSync(validated).equals(bytes)).toBe(true);

    const stdout = spawnSync(process.execPath, [cli, "--to", "json", input], { cwd: process.cwd(), encoding: "utf8" });
    expect(stdout.status, String(stdout.stderr)).toBe(0);
    expect(field<string>(JSON.parse(String(stdout.stdout)) as Doc, "kind")).toBe("hmp");
  });

  it("accepts a .hmb extension as BattleArmor and reports errors with a non-zero exit", () => {
    work = mkdtempSync(join(tmpdir(), "heavymetal-test-"));
    const cli = resolve(process.cwd(), "scripts/heavymetal-convert.mjs");
    const input = join(work, "suit.hmb");
    const jsonPath = join(work, "suit.json");
    writeFileSync(input, fixtureBytes(hmbaFixture()));

    const toJson = spawnSync(process.execPath, [cli, input, jsonPath], { cwd: process.cwd(), encoding: "utf8" });
    expect(toJson.status, String(toJson.stderr)).toBe(0);
    expect(field<string>(JSON.parse(readFileSync(jsonPath, "utf8")) as Doc, "kind")).toBe("hmba");

    const bad = spawnSync(process.execPath, [cli, join(work, "missing.hmp"), join(work, "out.json")], {
      cwd: process.cwd(),
      encoding: "utf8",
    });
    expect(bad.status).toBe(1);
    expect(String(bad.stderr)).toMatch(/^Error:/);

    const wrongKind = spawnSync(process.execPath, [cli, "--to", "hmv", input, join(work, "wrong.hmv")], {
      cwd: process.cwd(),
      encoding: "utf8",
    });
    expect(wrongKind.status).toBe(1);
    expect(String(wrongKind.stderr)).toMatch(/cannot be written as hmv/);
  });
});
