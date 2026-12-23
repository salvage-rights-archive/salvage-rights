// Heavy Metal Lite's ProtoMech file (.hml, "V2.00"): names, cost and values, the movement and armor, five weapon places (the main gun, an arm each and two in the torso) and
// the write-up. The weapons go on as the text of a MegaMek ProtoMech file (.blk) through that importer (../protomech/blk.ts), so their matching and ammunition are the same.
// The layout was worked out from 55 saved files and checked against MegaMek's own files of the 26 canon ProtoMechs among them; no code of the program is used. A weapon's
// number is the one Heavy Metal Pro gives it on a Clan 'Mech; the launchers only a ProtoMech has follow in numbers of their own.
import type { Catalog } from "../catalog";
import { fromProtoBlk } from "../protomech/blk";
import type { ProtoImport } from "../protomech/blk";
import { HMP_CLAN } from "./codes";
import { Bytes } from "./mech";

/** The launchers with a number of tubes no 'Mech launcher has: SRM from 230, LRM from 233, Streak SRM from 249. */
const TUBES: [first: number, word: string, label: string, sizes: number[]][] = [
  [230, "SRM", "SRM", [1, 3, 5]],
  [233, "LRM", "LRM", [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19]],
  [249, "StreakSRM", "Streak SRM", [1, 3, 5]],
];
const PLACES = ["Main Gun", "Right Arm", "Left Arm", "Torso", "Torso"] as const;
/** The program's three rules levels, the same as MegaMek's words. */
const LEVELS: Record<number, string> = { 1: "Clan Level 1", 2: "Clan Level 2", 3: "Clan Level 3" };

interface HmlWeapon {
  place: (typeof PLACES)[number];
  code: number;
  shots: number;
}
export interface HmlProto {
  tons: number;
  chassis: string;
  model: string;
  rulesLevel: number;
  walk: number;
  jump: number;
  heatSinks: number;
  /** Points in MegaMek's order: head, torso, right arm, left arm, legs, and the main gun's. */
  armor: number[];
  weapons: HmlWeapon[];
  /** The write-up's parts that say something. */
  overview: string;
  /** Where the design is from, in its maker's words. */
  comment: string;
}

export function readHml(data: Uint8Array): HmlProto {
  const r = new Bytes(data);
  r.skip(7);
  const tons = r.u16();
  const chassis = r.text().trim();
  const model = r.text().trim();
  const rulesLevel = r.u16();
  r.skip(8 + 4 + 20); // cost, battle value, five damage figures
  r.text(); // the BattleForce line
  r.skip(6); // two numbers we do not know, the engine rating
  const [walk, jump, heatSinks] = [r.u16(), r.u16(), r.u16()];
  const [gun, head, right, left, torso, legs] = [r.u16(), r.u16(), r.u16(), r.u16(), r.u16(), r.u16()];
  r.skip(2); // how many weapons
  const weapons: HmlWeapon[] = [];
  for (const place of PLACES) {
    const code = r.u16();
    r.skip(2);
    const shots = r.u16();
    if (code !== 0) weapons.push({ place, code, shots });
  }
  const texts = Array.from({ length: 6 }, () => r.text().trim());
  const comment = r.text().trim();
  if (r.at > r.length) throw new RangeError("the file ends too early");
  return { tons, chassis, model, rulesLevel, walk, jump, heatSinks, armor: [head, torso, right, left, legs, gun], weapons, overview: texts.filter((text) => text !== "" && text !== "None").join("\n\n"), comment };
}

/** MegaMek's name of a weapon and of its ammunition, by the file's number; undefined for a number we do not know. */
function named(code: number): { weapon: string; ammo: string } | undefined {
  for (const [first, word, , sizes] of TUBES) {
    const tubes = sizes[code - first];
    if (tubes !== undefined) return { weapon: `CL${word}${String(tubes)}`, ammo: word === "StreakSRM" ? `Clan Streak SRM ${String(tubes)} Ammo` : `Clan Ammo ${word}-${String(tubes)}` };
  }
  const known = HMP_CLAN.get(code);
  if (!known) return undefined;
  const launcher = /^(SRM|LRM|Streak SRM) (\d+)$/.exec(known.name);
  if (launcher) {
    const streak = launcher[1] === "Streak SRM";
    return { weapon: `CL${streak ? "StreakSRM" : (launcher[1] ?? "")}${launcher[2] ?? ""}`, ammo: streak ? `Clan Streak SRM ${launcher[2] ?? ""} Ammo` : `Clan Ammo ${launcher[1] ?? ""}-${launcher[2] ?? ""}` };
  }
  return { weapon: `CL ${known.name}`, ammo: `CL ${known.name} Ammo` };
}

const DAMAGED = "This looks like a Heavy Metal Lite file (.hml), but we could not read it to the end. It may be damaged. Nothing was imported.";

/** A Heavy Metal Lite file as a ProtoMech record, unsaved, with notes for the player. */
export function fromHmlFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string): ProtoImport {
  try {
    const proto = readHml(data);
    if (!(proto.tons > 0) || proto.tons > 20 || proto.walk > 40 || proto.jump > 40) return { ok: false, message: DAMAGED };
    return fromHml(proto, catalog, editionId, now, newId);
  } catch {
    return { ok: false, message: DAMAGED };
  }
}

const block = (tag: string, lines: readonly (string | number)[]): string => `<${tag}>\n${lines.map(String).join("\n")}\n</${tag}>\n`;
const oneLine = (text: string): string => text.replace(/\s+/g, " ");

/** The design a file holds as a record. */
export function fromHml(proto: HmlProto, catalog: Catalog, editionId: string, now: string, newId: () => string): ProtoImport {
  const notes: string[] = [];
  const lines = new Map<string, string[]>();
  const put = (tag: string, line: string) => lines.set(tag, [...(lines.get(tag) ?? []), line]);
  for (const { place, code, shots } of proto.weapons) {
    const name = named(code);
    if (!name) notes.push(`The file holds an item we could not identify, number ${String(code)} in Heavy Metal Lite. It is kept as "Unknown item ${String(code)}"; choose the right item in the editor.`);
    put(place, name?.weapon ?? `Unknown item ${String(code)}`);
    if (name && shots > 0) put("Body", `${name.ammo} (${String(shots)})`);
  }
  const gun = proto.weapons.some((w) => w.place === "Main Gun") || (proto.armor[5] ?? 0) > 0;
  const text = [
    block("UnitType", ["ProtoMek"]),
    block("Name", [oneLine(proto.chassis)]),
    block("Model", [oneLine(proto.model)]),
    block("type", [LEVELS[proto.rulesLevel] ?? "Clan Level 2"]),
    block("motion_type", ["Biped"]),
    block("cruiseMP", [proto.walk]),
    block("jumpingMP", [proto.jump]),
    block("tonnage", [proto.tons]),
    block("armor", gun ? proto.armor : proto.armor.slice(0, 5)),
    ...[...lines].map(([tag, items]) => block(`${tag} Equipment`, items)),
  ].join("\n");
  const result = fromProtoBlk(text, catalog, editionId, now, newId);
  if (!result.ok) return result;
  const { record } = result;
  if (proto.heatSinks !== record.heatSinks) notes.push(`The file gives ${String(proto.heatSinks)} heat sinks; the energy weapons need ${String(record.heatSinks)}. The file's number is kept.`);
  record.heatSinks = proto.heatSinks;
  record.notes = { source: ["Imported from a Heavy Metal Lite ProtoMech file (.hml).", proto.comment].filter(Boolean).join("\n"), ...(proto.overview ? { overview: proto.overview } : {}) };
  return { ok: true, record, notes: ["We read this from a file of Heavy Metal Lite. The file gives no year.", ...notes, ...result.notes] };
}
