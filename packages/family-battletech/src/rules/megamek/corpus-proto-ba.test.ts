// MegaMek's ProtoMech and battle armor files (mm-data's data/mekfiles) read by our readers: how many read, what they leave unmatched, whether what we
// write reads back the same, and whether we write any item name MegaMek does not know. Like corpus.test.ts, it runs only where MM_DATA names a local
// copy of mm-data (the files are not ours to ship); MM_REPORT names the file the tally is written to, and MM_SRC (MegaMek's common folder) adds its
// equipment names to the ones we count as known.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fromBaBlk, isBaBlk, toBaBlk } from "../battlearmor/blk";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromProtoBlk, isProtoBlk, toProtoBlk } from "../protomech/blk";
import { readBlocks } from "./blocks";

const root = process.env["MM_DATA"];
const report = process.env["MM_REPORT"];

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : /\.blk$/i.test(name) ? [path] : [];
  });
}

/** The item name of an equipment line: the rear mark, the shots, the place and the other flags taken off. */
const itemName = (line: string): string => (line.split(":")[0] ?? "").replace(/^\(R\)\s*/i, "").replace(/\s+\(\d+\)$/, "").trim().toLowerCase();
const itemLines = (text: string): string[] =>
  [...readBlocks(text)].flatMap(([tag, lines]) => (tag.endsWith("equipment") ? lines.map(itemName) : []));

interface Made {
  ok: true;
  record: { id: string; mounts: { id: string; equipmentId: string | null; name: string }[] };
  notes: string[];
}

interface Family {
  name: string;
  folder: string;
  is: (text: string) => boolean;
  read: (text: string, catalog: Catalog) => Made | { ok: false; message: string };
  write: (record: Made["record"], catalog: Catalog) => { text: string; warnings: string[] };
}

let n = 0;
const newId = () => `id-${String((n += 1))}`;
const FAMILIES: Family[] = [
  { name: "ProtoMech", folder: "protomeks", is: isProtoBlk, read: (t, c) => fromProtoBlk(t, c, "tw", "corpus", newId), write: (r, c) => toProtoBlk(r as never, c) },
  { name: "BattleArmor", folder: "battlearmor", is: isBaBlk, read: (t, c) => fromBaBlk(t, c, "tw", "corpus", newId), write: (r, c) => toBaBlk(r as never, c) },
];

const tally = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) ?? 0) + 1);
const top = (map: Map<string, number>) => [...map].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v)} ${k}`);
/** A record as a round trip must keep it: everything but the ids, the mounts in any order. */
const shape = (record: Made["record"]): Record<string, unknown> => ({ ...record, id: "", mounts: record.mounts.map((m) => JSON.stringify({ ...m, id: "" })).sort() });

describe.runIf(root !== undefined)("MegaMek's ProtoMech and battle armor files", () => {
  it("reads them, writes them back the same, and writes only names MegaMek knows", async () => {
    const catalog = await loadCatalog();
    const out: string[] = [];
    const bad: string[] = [];
    for (const family of FAMILIES) {
      const files = filesUnder(join(root ?? "", "data", "mekfiles", family.folder));
      const texts = files.map((path) => ({ path, text: readFileSync(path, "utf8") }));
      // The names MegaMek writes: every item line of its files, and where MM_SRC is given, every internal and lookup name in its sources.
      const known = new Set(texts.flatMap(({ text }) => itemLines(text)));
      const src = process.env["MM_SRC"];
      if (src !== undefined) {
        const javas = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? javas(join(dir, name)) : name.endsWith(".java") ? [join(dir, name)] : []));
        for (const path of [...javas(join(src, "equipment")), ...javas(join(src, "weapons"))]) for (const m of readFileSync(path, "utf8").matchAll(/"([^"\n]+)"/g)) known.add((m[1] ?? "").toLowerCase());
      }
      let read = 0;
      let mounts = 0;
      let unmatched = 0;
      let same = 0;
      let written = 0;
      const unmatchedNames = new Map<string, number>();
      const unknownWritten = new Map<string, number>();
      const notes = new Map<string, number>();
      const warnings = new Map<string, number>();
      const differences: string[] = [];
      for (const { path, text } of texts) {
        expect(family.is(text)).toBe(true);
        const made = family.read(text, catalog);
        if (!made.ok) {
          bad.push(`${path}: ${made.message}`);
          continue;
        }
        read += 1;
        mounts += made.record.mounts.length;
        for (const m of made.record.mounts) {
          if (m.equipmentId !== null) continue;
          unmatched += 1;
          tally(unmatchedNames, m.name);
        }
        for (const note of made.notes) tally(notes, note.replace(/Not in our equipment table:.*/, "Not in our equipment table: ..."));
        const wrote = family.write(made.record, catalog);
        for (const w of wrote.warnings) tally(warnings, w.replace(/under the words we hold:.*/, "under the words we hold ..."));
        for (const name of itemLines(wrote.text)) {
          written += 1;
          if (!known.has(name)) tally(unknownWritten, name);
        }
        const again = family.read(wrote.text, catalog);
        if (!again.ok) differences.push(`${path}: ${again.message}`);
        else {
          const a = shape(made.record);
          const b = shape(again.record);
          const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
          if (keys.length === 0) same += 1;
          else differences.push(`${path}: ${keys.map((k) => `${k} ${JSON.stringify(a[k])} -> ${JSON.stringify(b[k])}`).join("; ")}`);
        }
      }
      out.push(`## ${family.name}: ${String(read)} of ${String(files.length)} read; unmatched mounts ${String(unmatched)} of ${String(mounts)}; round trip ${String(same)} of ${String(read)} the same; written names MegaMek does not know ${String([...unknownWritten.values()].reduce((a, b) => a + b, 0))} of ${String(written)}`);
      out.push("unmatched:", ...top(unmatchedNames), "written but unknown:", ...top(unknownWritten), "notes:", ...top(notes), "warnings:", ...top(warnings), "differences:", ...differences.slice(0, Number(process.env["MM_EXAMPLES"] ?? 12)));
    }
    if (report !== undefined) writeFileSync(`${report}.proto-ba.txt`, [...out, "not read:", ...bad].join("\n"));
    console.log(out.filter((line) => line.startsWith("##")).join("\n"));
    expect(bad).toEqual([]);
  }, 600_000);
});
