// The aerospace readers and writer over MegaMek's own unit files. Opt-in: set MM_DATA to a checkout of mm-data (MM_DATA=C:/repo/mm-data);
// MM_REPORT=<file> writes the tally to "<file>.aero.txt". Nothing of mm-data is in this repository.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MEGAMEK_ALIASES, MEGAMEK_INTERNAL } from "../../data/megamek-names";
import type { AeroRecord } from "../aero";
import { fromAeroBlk, isAeroBlk, toAeroBlk } from "../aero-blk";
import { loadCatalog } from "../catalog";
import { readBlocks } from "./blocks";

const root = process.env["MM_DATA"];
const report = process.env["MM_REPORT"];
const FOLDERS = ["fighters", "convfighter", "smallcraft", "dropships", "jumpships", "warship", "spacestation"];

const filesUnder = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesUnder(join(dir, e.name)) : e.name.toLowerCase().endsWith(".blk") ? [join(dir, e.name)] : []));

/** The item names a file's equipment blocks write, marks, counts and sizes off, in lower case. */
const itemNames = (text: string): string[] =>
  [...readBlocks(text)]
    .filter(([tag]) => tag.endsWith(" equipment"))
    .flatMap(([, lines]) => lines)
    .map((l) => l.replace(/^(\((R|B)\)\s*)+/, "").replace(/:OMNI/i, "").replace(/:SIZE:[\d.]+/i, "").replace(/:\d+$/, "").trim().toLowerCase());

/** JSON with the keys of every object in order, so that only what they hold is compared. */
const stable = (v: unknown): string =>
  JSON.stringify(v, (_key, x: unknown) => (x !== null && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x));

/** What a round trip must keep: everything but the ids; the mounts and bays in any order. */
const shape = (r: AeroRecord): Record<string, string> => {
  const { id: _id, mounts, bays, armor, ...rest } = r;
  void _id;
  const sorted = (items: unknown[]) => JSON.stringify(items.map(stable).sort());
  // Bay ids are numbered as the file is read: what matters is which items share one.
  const groups = new Map<string, string[]>();
  for (const m of mounts) if (m.bay !== undefined) groups.set(m.bay, [...(groups.get(m.bay) ?? []), `${m.equipmentId ?? m.name}@${m.arc}`]);
  return {
    ...Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, stable(v)])),
    armor: JSON.stringify([armor.type, armor.tons, Object.entries(armor.points).sort(), armor.patchwork ?? null]),
    mounts: sorted(mounts.map(({ id: _i, bay: _b, ...m }) => (void _i, void _b, m))),
    weaponBays: JSON.stringify([...groups.values()].map((g) => g.sort().join("+")).sort()),
    bays: sorted(bays ?? []),
  };
};

describe.skipIf(!root)("MegaMek's aerospace files", () => {
  it("reads them and writes them back the same", async () => {
    const catalog = await loadCatalog();
    const texts = FOLDERS.flatMap((f) => filesUnder(join(root ?? "", "data", "mekfiles", f))).map((file) => ({ file, text: readFileSync(file, "utf8") })).filter((x) => isAeroBlk(x.text));
    const known = new Set([...Object.keys(MEGAMEK_ALIASES).map((k) => k.slice(k.indexOf("|") + 1).toLowerCase()), ...Object.values(MEGAMEK_INTERNAL).map((n) => n.toLowerCase()), ...texts.flatMap((x) => itemNames(x.text))]);
    const read = (text: string) => {
      let n = 0;
      return fromAeroBlk(text, catalog, "tw-tm-so", "2026-12-08T00:00:00.000Z", () => `id${String((n += 1))}`);
    };
    const types = new Map<string, { files: number; read: number; same: number; mounts: number; unmatched: number }>();
    const tally = () => ({ files: 0, read: 0, same: 0, mounts: 0, unmatched: 0 });
    const add = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) ?? 0) + 1);
    const failed = new Map<string, number>();
    const unmatched = new Map<string, number>();
    const notes = new Map<string, number>();
    const warnings = new Map<string, number>();
    const strangers = new Map<string, number>();
    const diffs = new Map<string, number>();
    const examples = new Map<string, string>();
    let writtenLines = 0;
    for (const { file, text } of texts) {
      const unitType = readBlocks(text).get("unittype")?.[0] ?? "";
      const t = types.get(unitType) ?? tally();
      types.set(unitType, t);
      t.files += 1;
      const made = read(text);
      if (!made.ok) {
        add(failed, made.message);
        continue;
      }
      t.read += 1;
      // Lifeboats and escape pods are counts in the file, not item lines.
      const items = made.record.mounts.filter((m) => !/^(lifeboat|escape-pod)-/.test(m.equipmentId ?? ""));
      t.mounts += items.length;
      for (const m of items) {
        if (m.equipmentId !== null) continue;
        t.unmatched += 1;
        add(unmatched, m.name);
      }
      for (const n of made.notes) add(notes, n.startsWith("Not in our") ? "Not in our equipment table" : n);
      const written = toAeroBlk(made.record, catalog);
      for (const w of written.warnings) add(warnings, w.replace(/:.*/, ""));
      for (const n of itemNames(written.text)) {
        writtenLines += 1;
        if (!known.has(n)) add(strangers, n);
      }
      const again = read(written.text);
      if (!again.ok) {
        add(failed, `written: ${again.message}`);
        continue;
      }
      const a = shape(made.record);
      const b = shape(again.record);
      const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
      if (keys.length === 0) t.same += 1;
      for (const k of keys) {
        add(diffs, `${unitType} ${k}`);
        if (!examples.has(`${unitType} ${k}`)) examples.set(`${unitType} ${k}`, `${file}\n    was ${String(a[k]).slice(0, 600)}\n    now ${String(b[k]).slice(0, 600)}`);
      }
    }
    const list = (map: Map<string, number>) => [...map].sort((x, y) => y[1] - x[1]).map(([k, n]) => `  ${String(n)}  ${k}`).join("\n");
    if (report) {
      writeFileSync(
        `${report}.aero.txt`,
        [
          ...[...types].map(([k, v]) => `${k}: ${String(v.read)} of ${String(v.files)} read, round trip ${String(v.same)} the same, ${String(v.unmatched)} of ${String(v.mounts)} mounts unmatched`),
          `written item lines unknown to MegaMek: ${String([...strangers.values()].reduce((s, n) => s + n, 0))} of ${String(writtenLines)}`,
          "failed:", list(failed), "unmatched:", list(unmatched), "unknown written:", list(strangers), "notes:", list(notes), "warnings:", list(warnings), "round-trip differences:", list(diffs),
          ...[...examples].map(([k, v]) => `${k}: ${v}`),
        ].join("\n"),
      );
    }
    const total = [...types.values()];
    expect(total.reduce((s, v) => s + v.files, 0)).toBeGreaterThan(900);
    expect(total.reduce((s, v) => s + v.read, 0)).toBe(total.reduce((s, v) => s + v.files, 0));
    expect(total.reduce((s, v) => s + v.same, 0)).toBe(total.reduce((s, v) => s + v.files, 0));
  }, 120000);
});
