// Builds data/megamek-names.ts from a local checkout of MegaMek's equipment sources (megamek/src/megamek/common/weapons and
// .../equipment). Runs only where MM_SRC names that "common" folder: MM_SRC=<checkout>/megamek/src/megamek/common. Nothing of MegaMek's
// code is kept: only the names MegaMek gives each item (its internal name and lookup names), tied to our catalog row through the item's
// display name. Kept are the names our reader cannot already match, and, for writing files, the internal name of each row.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog, EquipmentRow } from "../catalog";
import type { TechBase } from "../mech";
import { matchSpelling, spellings } from "./names";

const src = process.env["MM_SRC"];

interface Entry {
  name: string;
  internal?: string;
  short?: string;
  lookups: string[];
  tech?: "IS" | "CLAN" | "ALL";
}

function javaFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? javaFiles(p) : n.endsWith(".java") ? [p] : [];
  });
}

/** Each item a source file declares: a `name = "..."` starts one; the internal name, lookups, short name and tech base that follow are its. */
function entriesOf(text: string): Entry[] {
  const out: Entry[] = [];
  let at: Entry | undefined;
  // setInternalName takes a literal, the item's own name (misc.name), or a constant (whose value is not in this file: skipped).
  const token = /(?:\b(?:this|misc|ammo|weapon|\w+)\.)?\bname\s*=\s*"([^"]*)"|setInternalName\(\s*(?:"([^"]*)"|((?:\w+\.)?name)\s*\))|addLookupName\(\s*"([^"]*)"\s*\)|shortName\s*=\s*"([^"]*)"|TechBase\.(IS|CLAN|ALL)\b/g;
  for (const m of text.matchAll(token)) {
    if (m[1] !== undefined) {
      at = { name: m[1], lookups: [] };
      out.push(at);
    } else if (!at) continue;
    else if (m[2] !== undefined) at.internal ??= m[2];
    else if (m[3] !== undefined) at.internal ??= at.name;
    else if (m[4] !== undefined) at.lookups.push(m[4]);
    else if (m[5] !== undefined) at.short ??= m[5];
    else if (m[6] !== undefined) at.tech ??= m[6] as Entry["tech"];
  }
  return out;
}

const techsOf = (e: Entry): TechBase[] => {
  if (e.tech === "IS") return ["inner-sphere"];
  if (e.tech === "CLAN") return ["clan"];
  if (/^(CL|Clan)/.test(e.internal ?? "")) return ["clan"];
  if (/^IS/.test(e.internal ?? "")) return ["inner-sphere"];
  return ["inner-sphere", "clan"];
};

function rowOf(e: Entry, tech: TechBase, catalog: Catalog): EquipmentRow | undefined {
  for (const n of [e.name, e.short, ...e.lookups, e.internal]) {
    if (!n) continue;
    const row = catalog.match(n, tech) ?? matchSpelling(n, tech, catalog);
    if (row) return row;
  }
  return undefined;
}

describe.runIf(src !== undefined)("MegaMek's equipment names", () => {
  it("writes data/megamek-names.ts", async () => {
    const catalog = await loadCatalog();
    const root = src ?? "";
    const files = [...javaFiles(join(root, "weapons")), ...javaFiles(join(root, "equipment"))];
    /** Names our reader does not match by itself, to the row they are. */
    const aliases = new Map<string, string>();
    /** The internal name MegaMek writes for a row, the first entry naming it. */
    const written = new Map<string, string>();
    let entries = 0;
    let tied = 0;
    /** Every name MegaMek has for a row: the one written is the one its unit files use most (MM_DATA), else the first internal name. */
    const candidates = new Map<string, string[]>();
    for (const file of files) {
      const ammoFile = /AmmoType\.java$/.test(file);
      for (const e of entriesOf(readFileSync(file, "utf8"))) {
        entries += 1;
        for (const tech of techsOf(e)) {
          const row = rowOf(e, tech, catalog);
          // An ammunition entry is an ammunition row and nothing else is ("iNarc Pods" is the launcher's ammunition, not the launcher).
          if (!row || (row.kind === "ammunition") !== ammoFile) continue;
          tied += 1;
          if (e.internal) candidates.set(row.id, [...(candidates.get(row.id) ?? []), e.internal, ...e.lookups]);
          for (const n of [e.internal, e.name, ...e.lookups]) {
            if (!n || matchSpelling(n, tech, catalog)?.id === row.id) continue;
            const key = `${tech}|${n}`;
            if (!aliases.has(key)) aliases.set(key, row.id);
          }
        }
      }
    }
    // How often each slot line appears in MegaMek's own unit files, marks taken off.
    const used = new Map<string, number>();
    const data = process.env["MM_DATA"];
    if (data) {
      const unitFiles = (dir: string): string[] =>
        readdirSync(dir).flatMap((n) => {
          const p = join(dir, n);
          return statSync(p).isDirectory() ? unitFiles(p) : /\.(mtf|blk)$/i.test(n) ? [p] : [];
        });
      for (const f of unitFiles(join(data, "data", "mekfiles"))) {
        for (const raw of readFileSync(f, "utf8").split(/\r?\n/)) {
          const line = raw.replace(/\s*\((?:R|T|OMNIPOD|ARMORED)\)/gi, "").replace(/:.*$/, "").trim();
          if (line) used.set(line, (used.get(line) ?? 0) + 1);
        }
      }
    }
    for (const [id, all] of candidates) {
      // A name that says the row's own tech base (ISxxx, CLxxx) reads back right on any unit; a bare one only where that base is the unit's.
      const tech = catalog.byId(id)?.techBase;
      const prefixed = all.filter((n) => spellings(n).tech === tech);
      const names = prefixed.length > 0 ? prefixed : all;
      const best = [...names].sort((a, b) => (used.get(b) ?? 0) - (used.get(a) ?? 0))[0];
      if (best) written.set(id, (used.get(best) ?? 0) > 0 ? best : (names[0] ?? best));
    }
    const q = (s: string) => JSON.stringify(s);
    const lines = [
      "// Generated by rules/megamek/generate-names.test.ts from MegaMek's equipment sources; do not edit by hand. MegaMek's names for items",
      "// (internal and lookup names) that our reader does not match by itself, and the internal name MegaMek writes for each of our rows.",
      `// ${String(entries)} items read, ${String(tied)} tied to a row.`,
      "",
      "/** `<tech>|<MegaMek name>` to our catalog id; tech is inner-sphere or clan. */",
      "export const MEGAMEK_ALIASES: Readonly<Record<string, string>> = {",
      ...[...aliases].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `  ${q(k)}: ${q(v)},`),
      "};",
      "",
      "/** Our catalog id to the internal name MegaMek writes in a unit file. */",
      "export const MEGAMEK_INTERNAL: Readonly<Record<string, string>> = {",
      ...[...written].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `  ${q(k)}: ${q(v)},`),
      "};",
      "",
    ];
    writeFileSync(join(__dirname, "..", "..", "data", "megamek-names.ts"), lines.join("\n"));
  }, 600_000);
});
