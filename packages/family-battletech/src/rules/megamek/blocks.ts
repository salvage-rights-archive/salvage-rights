// What the .blk readers and writers share (the combat vehicle's, ../vehicle/blk.ts, and the Support Vehicle's, ../support-vehicle/blk.ts): MegaMek's
// block format, one <Tag> ... </Tag> block per fact, and its cargo bay transporters.

/** Every <Tag> block, by its tag in lower case, as its lines (trimmed, the empty ones dropped). A tag written twice keeps its first block, as MegaMek's reader does. */
export function readBlocks(text: string): Map<string, string[]> {
  const blocks = new Map<string, string[]>();
  let open: string | undefined;
  let lines: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("#") && open === undefined) continue;
    const close = /^<\/(.+)>$/.exec(line);
    if (close && open !== undefined && close[1]?.toLowerCase() === open) {
      if (!blocks.has(open)) blocks.set(open, lines);
      open = undefined;
      continue;
    }
    const start = /^<([^/>][^>]*)>$/.exec(line);
    if (start && open === undefined) {
      open = (start[1] ?? "").toLowerCase();
      lines = [];
      continue;
    }
    if (open !== undefined && line !== "") lines.push(line);
  }
  return blocks;
}

/** MegaMek's cargo bay transporters: our row, and the cargo a ton of bay holds (TechManual p. 239). */
export const CARGO_BAYS: Record<string, { row: string; factor: number }> = {
  cargobay: { row: "Cargo, Standard", factor: 1 },
  liquidcargobay: { row: "Cargo, Liquid", factor: 0.91 },
  insulatedcargobay: { row: "Cargo, Insulated", factor: 0.87 },
  refrigeratedcargobay: { row: "Cargo, Refrigerated", factor: 0.87 },
  livestockcargobay: { row: "Cargo, Livestock", factor: 0.83 },
};

/** A figure as MegaMek writes tonnage: "20.0", "3.5", "0.075". */
export const decimal = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(Math.round(n * 1000) / 1000));
