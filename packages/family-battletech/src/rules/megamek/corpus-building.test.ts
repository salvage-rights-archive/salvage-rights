// MegaMek's gun emplacement and building files (mm-data's data/mekfiles/ge and advancedbuildings) read by our reader: how many read, what they leave
// unmatched, whether what we write reads back the same, and whether we write any item name MegaMek does not know. Like corpus.test.ts, it runs only
// where MM_DATA names a local copy of mm-data (the files are not ours to ship); MM_REPORT names the file the tally is written to.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fromBuildingBlk, isBuildingBlk, toBuildingBlk } from "../building/blk";
import type { BuildingRecord } from "../building/building";
import { loadCatalog } from "../catalog";

const root = process.env["MM_DATA"];
const report = process.env["MM_REPORT"];

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : /\.blk$/i.test(name) ? [path] : [];
  });
}

/** The item names of a file's equipment lines, marks and flags taken off, in lower case. */
function itemLines(text: string): string[] {
  const out: string[] = [];
  let inEquipment = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^<\/.+ equipment>$/i.test(line)) inEquipment = false;
    else if (/^<.+ equipment>$/i.test(line)) inEquipment = true;
    else if (inEquipment && line !== "")
      out.push(
        (line.split(":")[0] ?? "")
          .replace(/^\(R\)\s+/i, "")
          .replace(/\s*\((PT|ST)\)$/i, "")
          .replace(/\s*\((PT|ST)\)$/i, "")
          .replace(/\s*\((F|FR|RR|R|RL|FL)\)$/i, "")
          .trim()
          .toLowerCase(),
      );
  }
  return out;
}

const tally = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) ?? 0) + 1);
const top = (map: Map<string, number>) => [...map].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${String(v)} ${k}`);
/** A record as a round trip must keep it: everything but the ids. */
const shape = (record: BuildingRecord): Record<string, unknown> => ({ ...record, id: "", mounts: record.mounts.map((m) => ({ ...m, id: "" })) });

let n = 0;
const newId = () => `id-${String((n += 1))}`;

describe.runIf(root !== undefined)("MegaMek's gun emplacement and building files", () => {
  it("reads them, writes them back the same, and writes only names MegaMek knows", async () => {
    const catalog = await loadCatalog();
    const out: string[] = [];
    const bad: string[] = [];
    // The names MegaMek writes: every item line of its .blk files, and where MM_SRC (MegaMek's common folder) is given, every name in its sources.
    const known = new Set(filesUnder(join(root ?? "", "data", "mekfiles")).flatMap((path) => itemLines(readFileSync(path, "utf8"))));
    const src = process.env["MM_SRC"];
    if (src !== undefined) {
      const javas = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? javas(join(dir, name)) : name.endsWith(".java") ? [join(dir, name)] : []));
      for (const path of [...javas(join(src, "equipment")), ...javas(join(src, "weapons"))]) for (const m of readFileSync(path, "utf8").matchAll(/"([^"\n]+)"/g)) known.add((m[1] ?? "").toLowerCase());
    }
    for (const folder of ["ge", "advancedbuildings"]) {
      const files = filesUnder(join(root ?? "", "data", "mekfiles", folder));
      const texts = files.map((path) => ({ path, text: readFileSync(path, "utf8") }));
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
        expect(isBuildingBlk(text)).toBe(true);
        const made = fromBuildingBlk(text, catalog, "total-warfare", "corpus", newId);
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
        const wrote = toBuildingBlk(made.record, catalog);
        for (const w of wrote.warnings) tally(warnings, w);
        for (const name of itemLines(wrote.text)) {
          written += 1;
          if (!known.has(name)) tally(unknownWritten, name);
        }
        const again = fromBuildingBlk(wrote.text, catalog, "total-warfare", "corpus", newId);
        if (!again.ok) differences.push(`${path}: ${again.message}`);
        else {
          const a = shape(made.record);
          const b = shape(again.record);
          const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
          // For the mounts, only the ones that differ.
          const said = (k: string, x: unknown, y: unknown): string => {
            if (k !== "mounts" || !Array.isArray(x) || !Array.isArray(y)) return `${k} ${JSON.stringify(x)} -> ${JSON.stringify(y)}`;
            const length = Math.max(x.length, y.length);
            const pairs: string[] = [];
            for (let i = 0; i < length; i += 1) if (JSON.stringify(x[i]) !== JSON.stringify(y[i])) pairs.push(`#${String(i)} ${JSON.stringify(x[i])} -> ${JSON.stringify(y[i])}`);
            return `mounts ${pairs.join(", ")}`;
          };
          if (keys.length === 0) same += 1;
          else differences.push(`${path}: ${keys.map((k) => said(k, a[k], b[k])).join("; ")}`);
        }
      }
      out.push(`## ${folder}: ${String(read)} of ${String(files.length)} read; unmatched mounts ${String(unmatched)} of ${String(mounts)}; round trip ${String(same)} of ${String(read)} the same; written names MegaMek does not know ${String([...unknownWritten.values()].reduce((a, b) => a + b, 0))} of ${String(written)}`);
      out.push("unmatched:", ...top(unmatchedNames), "written but unknown:", ...top(unknownWritten), "notes:", ...top(notes), "warnings:", ...top(warnings), "differences:", ...differences.slice(0, Number(process.env["MM_EXAMPLES"] ?? 12)));
    }
    if (report !== undefined) writeFileSync(`${report}.building.txt`, [...out, "not read:", ...bad].join("\n"));
    console.log(out.filter((line) => line.startsWith("##")).join("\n"));
    expect(bad).toEqual([]);
  }, 600_000);
});
