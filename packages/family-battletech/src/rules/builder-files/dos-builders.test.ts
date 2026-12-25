// The Mech Editor's libraries, MechEd's text and Mech Designer's files, read from made-up designs in the programs' own layouts.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { weights } from "../mech";
import type { MechRecord } from "../mech";
import { mechDesignerFile, mechEdFile, mechEditorDesign } from "./fixtures";
import type { DesignerPart, MechEditorDesign } from "./fixtures";
import { builderKind, fromBuilderFile } from "./index";
import { feeding } from "./plain";

const catalog = await loadCatalog();
let id = 0;
const [HD, CT, RT, LT, RA, LA, RL, LL] = [0, 1, 2, 3, 4, 5, 6, 7] as const;

const bytes = (data: Uint8Array | string | number[]): Uint8Array => (typeof data === "string" ? new TextEncoder().encode(data) : Uint8Array.from(data));
const open = (data: Uint8Array | string | number[]) => {
  const made = fromBuilderFile(bytes(data), catalog, "total-warfare", "2026-12-25T00:00:00.000Z", () => `id-${String(++id)}`);
  if (!made?.ok) throw new Error(made?.message ?? "not a builder's file");
  return made;
};
const at = (record: MechRecord, name: string) => record.mounts.filter((m) => m.name === name).map((m) => m.location);
const ids = (record: MechRecord) => record.mounts.map((m) => m.equipmentId);
const total = (record: MechRecord) => weights(record, catalog.factsOf).total;
const ARMOR = { HD: { front: 9 }, LT: { front: 17, rear: 6 }, RT: { front: 17, rear: 6 }, LL: { front: 22 }, RL: { front: 22 }, LA: { front: 15 }, RA: { front: 15 }, CT: { front: 17, rear: 6 } };

describe("one design in the three programs' files", () => {
  it.each([["The Mech Editor", mechEditorDesign(), 15], ["MechEd", mechEdFile(), 15], ["Mech Designer", mechDesignerFile(), 10]] as const)("%s: its name, armor, places and weight", (tool, data, sinks) => {
    const { record, notes, library } = open(data as Uint8Array | string | number[]);
    expect(library).toBeUndefined();
    expect([record.name.chassis, record.name.model, record.tons, record.chassis.engine.rating, record.techBase]).toEqual(["Test Walker", "TW-1", 50, 200, "inner-sphere"]);
    expect(record.armor).toMatchObject(ARMOR);
    expect([at(record, "Autocannon/20"), at(record, "Autocannon/20 Ammo"), at(record, "Medium Laser").sort()]).toEqual([["RT"], ["RT"], ["LA", "RA"]]);
    expect(total(record)).toBe(sinks === 15 ? 50 : 45);
    expect(notes[0]).toBe(`We read this from a file of ${tool}. It is not saved until you save it. The file does not name its designer.`);
  });
});

describe("a library of The Mech Editor", () => {
  const editor = (o?: MechEditorDesign) => open(mechEditorDesign(o));

  it("is told by its even length and its designs", () => {
    expect(builderKind(bytes(mechEditorDesign()))).toBe("mech-editor");
    expect(builderKind(bytes(mechEditorDesign().slice(0, -1)))).toBeUndefined();
    expect(builderKind(new Uint8Array(386))).toBeUndefined();
    expect(builderKind(bytes(mechEditorDesign({ items: [[3, 1, 9]] })))).toBeUndefined();
    expect(builderKind(bytes(mechEditorDesign({ tons: 50.5 })))).toBeUndefined();
  });

  it("reads the Clans' items by their own numbers, jump jets, and an ammunition item as its tons", () => {
    const { record } = editor({ name: "Test Cat", marks: { 0x1e: 1 }, items: [[3, 1, HD], [1, 0, LL], [1, 0, RL], [1, 0, CT], [25, 2, LT], [53, 2, LT], [42, 0.5, RT], [16, 0.25, RT]] });
    expect([record.name.chassis, record.techBase]).toEqual(["Test Cat", "clan"]);
    expect(ids(record)).toEqual(expect.arrayContaining(["er-medium-laser-clan", "streak-srm-4-clan", "machine-gun-clan"]));
    expect(at(record, "Jump Jet").sort()).toEqual(["CT", "LL", "RL"]);
    expect(at(record, "Streak SRM 4 Ammo")).toEqual(["LT", "LT"]);
    expect(at(record, "Machine Gun Ammo (Half Ton)")).toEqual(["RT"]);
  });

  it("reads the marks: double heat sinks, MASC, endo steel, an XL engine, ferro-fibrous, and arms without their lower half", () => {
    const { record, notes } = editor({ marks: { 0x21: 1, 0x22: 1, 0x25: 1, 0x38: 1, 0x39: 1, 0x17f: 0, 0x180: 0 }, sinks: 10, items: [[3, 1, RA]] });
    const text = JSON.stringify(record);
    for (const part of [/Endo Steel/, /Ferro-Fibrous/, /"xl/i]) expect(text).toMatch(part);
    expect(at(record, "MASC")).toHaveLength(1);
    expect(record.mounts.find((m) => m.name === "Medium Laser")).toMatchObject({ location: "RA", slot: 2 });
    expect(notes).toContain("The file does not say where the MASC is, so we chose. Move it as you like in the editor.");
  });

  it("takes its one mark for a Clan targeting computer or an Inner Sphere myomer", () => {
    expect(at(editor({ marks: { 0x1c: 1, 0x1e: 1 }, items: [[2, 4, RT]] }).record, "Targeting Computer")).toHaveLength(1);
    expect(JSON.stringify(editor({ marks: { 0x1c: 1 } }).record)).toMatch(/triple/i);
  });

  it("says which items it has no gear for", () => {
    const { notes, record } = editor({ items: [[55, 0, RT], [70, 3, RT], [3, 1, LA]] });
    expect(notes).toContain("The file has items we have no gear for (Cargo pod, number 70), left out here. Its program let players add their own.");
    expect(at(record, "Medium Laser")).toEqual(["LA"]);
  });

  it("opens every design and passes over the blank places", () => {
    const made = open([...mechEditorDesign(), ...Array<number>(386).fill(0), ...mechEditorDesign({ name: "SC-2 Second", tons: 55 })]);
    expect(made.library?.map((record) => [record.name.chassis, record.name.model, record.tons])).toEqual([["Test Walker", "TW-1", 50], ["Second", "SC-2", 55]]);
    expect(made.notes[0]).toBe("We read these from a file of The Mech Editor, which does not name their designers.");
  });
});

describe("the ammunition of Ultra, LB-X and Streak weapons, which these programs had as the plain gun's", () => {
  it("goes to the gun the design has, and stays the plain gun's where it has that one", () => {
    const load = (...names: string[]) => feeding(names.map((name) => ({ name, at: "RT" }))).at(-1)?.name;
    expect(load("LB 10-X AC", "Autocannon/10 Ammo")).toBe("LB 10-X AC Ammo");
    expect(load("Ultra AC/5", "Autocannon/5 Ammo")).toBe("Ultra AC/5 Ammo");
    expect(load("Streak SRM 2", "SRM 2 Ammo")).toBe("Streak SRM 2 Ammo");
    expect(load("Streak SRM 2", "SRM 2", "SRM 2 Ammo")).toBe("SRM 2 Ammo");
    expect(load("Medium Laser", "SRM 6 Ammo")).toBe("SRM 6 Ammo");
  });
});

describe("a MechEd file", () => {
  it("is told by its comment lines, with Windows' line ends too", () => {
    expect(builderKind(bytes(mechEdFile()))).toBe("meched");
    expect(builderKind(bytes(mechEdFile().replace(/\n/g, "\r\n")))).toBe("meched");
    expect(builderKind(bytes("# Mech name\nAtlas\n"))).toBeUndefined();
  });

  it("is refused in plain words when it breaks off", () => {
    const made = fromBuilderFile(bytes(mechEdFile().split("\n").slice(0, 14).join("\n")), catalog, "total-warfare", "x", () => "id");
    expect(made).toMatchObject({ ok: false, message: expect.stringContaining("could not read it to the end") as string });
  });

  it("keeps each side's own armor, right and left apart", () => {
    const { record } = open(mechEdFile({ points: [9, 21, 22, 13, 14, 20, 16, 15, 5, 4, 7] }));
    expect(record.armor).toMatchObject({ LL: { front: 21 }, RL: { front: 22 }, LA: { front: 13 }, RA: { front: 14 }, CT: { front: 20, rear: 7 }, RT: { front: 16, rear: 5 }, LT: { front: 15, rear: 4 } });
  });

  it("goes by the names of its lists, which say whose an item is", () => {
    const clan = open(mechEdFile({ structure: "Clan Endo Steel", engine: "Clan XL", sinkType: "Clan double", armor: "Ferro Fiberous Clan", items: ["RT ER medium C", "LT Streak 4 C", "HD Active Probe C"] })).record;
    expect(clan.techBase).toBe("clan");
    expect(ids(clan)).toEqual(expect.arrayContaining(["er-medium-laser-clan", "streak-srm-4-clan", "active-probe-clan"]));
    const mixed = open(mechEdFile({ items: ["RT IS ER PPC", "LT IS ER Large", "LA LRM-10 C"] })).record;
    expect(ids(mixed)).toEqual(expect.arrayContaining(["er-ppc-is", "er-large-laser-is", "lrm-10-clan"]));
  });

  it("says what the file names without a place, and the kinds it had for fun", () => {
    const { notes, record } = open(mechEdFile({ structure: "Jell-O", armor: "Glazed", flags: 56 + 128 + 1, items: ["RT LR DFM-10"] }));
    expect(at(record, "LRM 10")).toEqual(["RT"]);
    expect(at(record, "MASC")).toHaveLength(1);
    expect(notes).toEqual(expect.arrayContaining([
      "The file says the design has CASE but not where. Add it in the editor.",
      'The file has "Jell-O", which we read as the standard kind. Choose the right one in the editor.',
      'The file has "Glazed", which we read as the standard kind. Choose the right one in the editor.',
      "The file has dead-fire missiles. We read the usual kind; choose the special one in the editor.",
    ]));
  });
});

describe("a Mech Designer file", () => {
  it("is told by its records", () => {
    expect(builderKind(mechDesignerFile())).toBe("mech-designer");
    expect(builderKind(mechDesignerFile().slice(0, -1))).toBeUndefined();
    expect(builderKind(new Uint8Array(372 + 54 * 20))).toBeUndefined();
  });

  it("keeps every item in its own slot", () => {
    const { record, notes } = open(mechDesignerFile({ slots: { RT: [0, 36, ...Array<number>(10).fill(34)], LT: [0, 0, 35], CT: [37] } }));
    const slot = (name: string) => record.mounts.filter((m) => m.name === name).map((m) => [m.location, m.slot]);
    expect([slot("Autocannon/20"), slot("Autocannon/20 Ammo")]).toEqual([[["RT", 2]], [["LT", 2]]]);
    expect(slot("Medium Laser")).toEqual(expect.arrayContaining([["RT", 1], ["CT", 10]]));
    expect(notes).toContain("The file does not say whose technology it uses. By its parts it is Inner Sphere.");
  });

  it("tells a Clan design by its parts, and feeds a Streak launcher", () => {
    const parts: DesignerPart[] = [["Dbl Heat Sink", 3, 14, 12, 2], ["Streak SRM 6", 0, 32, 2, 3], ["SRM 6 Ammo (15) CASE", 1, 7, 15, 1], ["Endo Steel", 3, 16, 7, 0], ["Pulse Laser (Lg)", 0, 6, 2, 6]];
    const { record } = open(mechDesignerFile({ sinks: 10, parts, slots: { LT: [34, 34, 34, 34, 35, 35, 36], RT: [37, 37, 37, 37, 37, 37, 37], RA: [38, 38] } }));
    expect(record.techBase).toBe("clan");
    expect(ids(record)).toEqual(expect.arrayContaining(["streak-srm-6-clan", "large-pulse-laser-clan"]));
    expect(at(record, "Streak SRM 6 Ammo")).toEqual(["LT"]);
  });

  it("names a part it has no gear for, and says so of a four-legged design", () => {
    const { notes, record } = open(mechDesignerFile({ parts: [["Handheld Weapon", 0, 41, 1, 1], ["My Own Gun", 0, 60, 2, 3]], slots: { LT: [35, 35] }, legs: 12 }));
    expect(record.mounts.find((m) => m.name === "My Own Gun")).toMatchObject({ location: "LT", equipmentId: null });
    expect(notes).toEqual(expect.arrayContaining([expect.stringContaining("no gear for, My Own Gun"), "By its structure this is a four-legged 'Mech. We have not seen such a file from this program, so check it."]));
  });
});
