// The record sheet as data: each edition declares a layout of blocks, and `sheetModel` turns a built character into plain rows that one
// component draws as HTML (and prints). Nothing here draws; no book text, logo or art is involved.
import type { Built } from "./build";
import { LICENSED_NON_CANON, isReconstructed, itemStanding } from "./canon";

export type SheetBlock =
  | { kind: "identity"; fields: string[] }
  | { kind: "attributes"; columns: ("score" | "link" | "target" | "save" | "xp" | "min" | "max")[] }
  | { kind: "skills"; columns: string[]; order: "book" | "taken"; fixed?: string[]; split?: number }
  | { kind: "traits"; columns: string[]; /** The heading the book gives the list (MW2 calls them advantages). */ title?: string }
  | { kind: "derived"; ids: string[] }
  | { kind: "track"; id: string; label: string; boxes: string; rows?: number }
  /** Body locations, each a derived figure; a figure that counts for two (each arm) is listed twice, with its own label each time. */
  | { kind: "locations"; ids: (string | { id: string; label: string })[] }
  /** The carried weapons. A column reads the stat of its own name lowercased ("Range" reads "range"); `stats` names another key for a column. */
  | { kind: "weapons"; columns: string[]; stats?: Record<string, string> }
  | { kind: "vehicles" }
  | { kind: "spas" }
  | { kind: "xp"; pools: string[] }
  | { kind: "box"; id: string; label: string };

export interface SheetLayout { title: string; pages: { blocks: SheetBlock[] }[]; footer: string }

export interface SheetRow { cells: string[]; sub?: boolean }
export interface SheetBlockModel {
  kind: SheetBlock["kind"];
  title?: string;
  header?: string[];
  rows: SheetRow[];
  /** For a skills block: how many columns the book's sheet prints it in. */
  split?: number;
  /** For a track: how many boxes to draw, and in how many rows. */
  boxes?: number;
  trackRows?: number;
  text?: string;
}
export interface SheetModel { title: string; footer: string; pages: { blocks: SheetBlockModel[] }[] }

export function sheetModel(b: Built, layout: SheetLayout = b.module.sheet): SheetModel {
  const derived = (id: string) => b.derived.find((d) => d.id === id);
  const blockModel = (block: SheetBlock): SheetBlockModel => {
    switch (block.kind) {
      case "identity":
        return { kind: "identity", rows: block.fields.map((f) => ({ cells: [b.module.identity.find((i) => i.id === f)?.label ?? f, b.character.identity[f] ?? ""] })) };
      case "attributes":
        return {
          kind: "attributes",
          header: ["", ...block.columns],
          rows: b.module.attributes.map((def) => {
            const s = b.attributes[def.id];
            const cell = (c: (typeof block.columns)[number]): string => {
              if (!s) return "";
              if (c === "score") return String(s.score);
              if (c === "link") return s.link === undefined ? "" : String(s.link);
              if (c === "min") return String(s.min);
              if (c === "max") return String(s.max);
              if (c === "save") return String(derived(`save-${def.id}`)?.value ?? "");
              if (c === "target") return String(derived(`target-${def.id}`)?.value ?? "");
              return "";
            };
            return { cells: [def.label, ...block.columns.map(cell)] };
          }),
        };
      case "skills": {
        const rows: SheetRow[] = [];
        for (const def of b.module.skills) {
          const state = b.skills[def.id];
          if (block.order === "taken" && (state?.raw ?? 0) <= 0 && !(block.fixed ?? []).includes(def.id)) continue;
          const line = b.lines.find((l) => l.key === def.id);
          rows.push({ cells: [def.name, ...block.columns.map((c) => line?.columns[c] ?? "")], ...(def.parent !== undefined ? { sub: true } : {}) });
        }
        return { kind: "skills", header: ["Skill", ...block.columns], rows, ...(block.split !== undefined ? { split: block.split } : {}) };
      }
      case "traits":
        return { kind: "traits", ...(block.title ? { title: block.title } : {}), header: ["Trait", ...block.columns], rows: Object.values(b.traits).map((t) => ({ cells: [b.module.traits.find((d) => d.id === t.id)?.name ?? t.id, String(t.points), t.active ? "" : "cancelled"] })) };
      case "derived":
        // A figure the character does not have (a fighter, for a MechWarrior) has no line.
        return { kind: "derived", rows: block.ids.flatMap((id) => { const d = derived(id); return d ? [{ cells: [d.label, String(d.value)] }] : []; }) };
      case "track": {
        const v = derived(block.boxes)?.value;
        return { kind: "track", title: block.label, rows: [], boxes: typeof v === "number" ? v : Number(v ?? 0) || 0, ...(block.rows !== undefined ? { trackRows: block.rows } : {}) };
      }
      case "locations":
        return {
          kind: "locations",
          rows: block.ids.map((entry) => {
            const { id, label } = typeof entry === "string" ? { id: entry, label: undefined } : entry;
            return { cells: [label ?? derived(id)?.label ?? id, String(derived(id)?.value ?? "")] };
          }),
        };
      case "weapons":
        return {
          kind: "weapons",
          header: block.columns,
          rows: b.items.flatMap((item) => {
            const def = item.def;
            if (def?.category !== "weapon") return [];
            const notes = [item.count > 1 ? `x${String(item.count)}` : "", itemStanding(def, b.module.id) === "apocryphal" ? LICENSED_NON_CANON : "", isReconstructed(def) ? "figures completed from outside references" : ""].filter(Boolean).join("; ");
            const cell = (column: string): string => {
              if (column === "Weapon") return item.name;
              if (column === "Notes") return notes;
              const key = block.stats?.[column] ?? column.toLowerCase();
              const value = def.stats[key];
              return value !== undefined ? String(value) : (def.unprinted ?? []).includes(key) ? "not printed" : "";
            };
            return [{ cells: block.columns.map(cell) }];
          }),
        };
      case "vehicles":
        return { kind: "vehicles", rows: b.character.vehicles.map((v) => ({ cells: [v.name, v.weightClass ?? (v.tons === undefined ? "" : `${String(v.tons)} t`)] })) };
      case "spas":
        return { kind: "spas", rows: b.spas.map((s) => ({ cells: [s.id, s.choice ?? ""] })) };
      case "xp":
        return { kind: "xp", rows: block.pools.map((p) => ({ cells: [b.module.pools.find((d) => d.currency === p)?.name ?? p, String(b.pools[p] ?? 0)] })) };
      case "box":
        return { kind: "box", title: block.label, rows: [], text: b.character.boxes[block.id] ?? "" };
    }
  };
  return { title: layout.title, footer: layout.footer, pages: layout.pages.map((p) => ({ blocks: p.blocks.map(blockModel) })) };
}
