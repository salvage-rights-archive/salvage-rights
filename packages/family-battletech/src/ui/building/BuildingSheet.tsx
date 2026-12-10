// The printable gun emplacement record sheet: one SVG of 1700 by 2200 units (Letter proportions, the Classic sheet's own), our own drawing in the arrangement of the
// Structure Record Sheet of Tactical Operations: Advanced Rules (the Structure Data block, the weapons and equipment inventory with hex and turret marks, the armor
// and Construction Factor boxes), with the motive type "Static" and MP "NA" (p. 131). No logo or art. Pure: it reads nothing but its props; the sheet is paper.
import { buildingClassOf, powerGeneratorOf } from "../../data/building";
import type { BuildingRecord } from "../../rules/building/building";
import { buildingBv } from "../../rules/building/bv";
import { armorRate, armorTons, buildingTally, crewTally, itemFacts } from "../../rules/building/construct";
import { buildingCost } from "../../rules/building/cost";
import type { Catalog } from "../../rules/catalog";
import { tidy } from "../../rules/walk";
import Frame from "../sheet/Frame";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import { INK, squeeze } from "../sheet/text";

export const SHEET_WIDTH = 1700;
export const SHEET_HEIGHT = 2200;

export interface SheetLine {
  label: string;
  where: string;
  mark: string;
  damage: string;
  range: string[];
  tons: string;
}
const dash = (n: number | undefined) => (n === undefined || n === 0 ? "-" : String(n));

/** The weapons and equipment as the inventory prints them; the bins of one ammunition row are one line with their count. */
export function sheetLines(record: BuildingRecord, catalog: Catalog): SheetLine[] {
  const out: SheetLine[] = [];
  const bins = new Map<string, { line: SheetLine; count: number; each: number; name: string }>();
  for (const m of record.mounts) {
    const f = itemFacts(m, record, catalog);
    const where = m.level === undefined ? "guns" : `hex 0, level ${String(m.level + 1)}`;
    const mark = m.turret === true ? "(T)" : m.pintle === true ? "(P)" : "";
    if (f.generator) {
      out.push({ label: `${powerGeneratorOf(m.generator)?.label ?? "Power"} generator`, where, mark, damage: "-", range: ["-", "-", "-", "-"], tons: f.tons === null ? "?" : String(f.tons) });
      continue;
    }
    const r = f.row;
    if (f.ammo) {
      const key = r?.id ?? m.name;
      const kept = bins.get(key);
      if (kept) kept.count += 1;
      else {
        const line: SheetLine = { label: m.name, where, mark: "", damage: "-", range: ["-", "-", "-", "-"], tons: "" };
        bins.set(key, { line, count: 1, each: f.tons ?? 0, name: m.name });
        out.push(line);
      }
      continue;
    }
    out.push({ label: r?.name ?? m.name, where, mark, damage: r?.damage ?? "-", range: [dash(r?.range?.[0]), dash(r?.range?.[1]), dash(r?.range?.[2]), dash(r?.range?.[3])], tons: f.tons === null ? "?" : String(f.tons) });
  }
  for (const { line, count, each, name } of bins.values()) {
    line.label = `${name} (ammo, ${String(count)} ${count === 1 ? "bin" : "bins"})`;
    line.tons = String(tidy(each * count));
  }
  return out;
}

export default function BuildingSheet({ record, catalog }: { record: BuildingRecord; catalog: Catalog }) {
  const name = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed gun emplacement";
  const s = record.structure;
  const cls = s?.classification ? buildingClassOf(s.classification) : undefined;
  const lines = sheetLines(record, catalog);
  const tally = buildingTally(record, catalog);
  const crew = crewTally(record, catalog);
  const bv = buildingBv(record, catalog);
  const cost = buildingCost(record, catalog);
  const nameSize = name.length > 40 ? 56 : 80;
  const armorPoints = s?.armor ?? 0;
  const cf = s?.cf ?? 0;
  const pips = (count: number, top: number, left: number) =>
    Array.from({ length: count }, (_, i) => <rect key={i} x={left + (i % 30) * 34} y={top + Math.floor(i / 30) * 34} width={26} height={26} fill="#fff" stroke={INK} strokeWidth={2} />);
  const options = (s?.options ?? []).join(", ");
  const rowY = (i: number) => 700 + i * 44;
  const cols = [60, 610, 840, 980, 1100, 1190, 1280, 1370];
  return (
    <svg className="bt-sheet" viewBox={`0 0 ${String(SHEET_WIDTH)} ${String(SHEET_HEIGHT)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${name} record sheet`}>
      <rect width={SHEET_WIDTH} height={SHEET_HEIGHT} fill="#fff" />
      <text className="bt-sheet__head" x={40} y={30 + nameSize * 0.8} fontSize={nameSize} fill={INK} {...squeeze(name, nameSize, 1100)}>
        {name}
      </text>
      <text x={42} y={170} fontSize={34} fontWeight={700} fill={INK}>Structure record sheet</text>
      <text className="bt-sheet__head" x={1670} y={170} fontSize={24} textAnchor="end" letterSpacing={3} fill={INK}>SALVAGE RIGHTS</text>

      <Frame rect={{ x: 30, y: 240, w: 1640, h: 360 }} title="STRUCTURE DATA">
        <text x={60} y={320} fontSize={28} fill={INK}>{`Classification: ${cls?.label ?? "unknown"}${s?.type ? `, ${s.type[0]?.toUpperCase() ?? ""}${s.type.slice(1)}` : ""}`}</text>
        <text x={60} y={368} fontSize={28} fill={INK}>{`Technology base: ${record.techBase === "clan" ? "Clan" : record.techBase === "mixed" ? "Mixed" : "Inner Sphere"}      Year: ${record.year === null ? "-" : String(record.year)}`}</text>
        <text x={60} y={416} fontSize={28} fill={INK}>{`Motive type: Static      MP: NA      Size: ${String(s?.hexes.length ?? 1)} hex, ${String(s?.levels ?? 1)} level`}</text>
        <text x={60} y={464} fontSize={28} fill={INK}>{`CF: ${String(cf)}      Armor: ${String(armorPoints)} points (${String(armorTons(record))} tons at ${String(armorRate(record))} a ton)${options ? `      Options: ${options}` : ""}`}</text>
        <text x={60} y={512} fontSize={28} fill={INK}>{`Weight used: ${String(tally.total)} of ${String(tally.capacity)} tons      Minimum crew: ${String(crew.minimum)}`}</text>
        <text x={60} y={560} fontSize={24} fill={INK} {...squeeze(`Battle Value ${String(bv.total)} (not printed for a building: the mobile structure method at 0 MP, TO:AUE p. 191, Fixed Structure 0.25, p. 193)      Cost ${cost.total.toLocaleString("en-US")} C-bills${cost.unpriced.length > 0 ? " (without some items)" : ""}`, 24, 1560)}>
          {`Battle Value ${String(bv.total)} (not printed for a building: the mobile structure method at 0 MP, TO:AUE p. 191, Fixed Structure 0.25, p. 193)      Cost ${cost.total.toLocaleString("en-US")} C-bills${cost.unpriced.length > 0 ? " (without some items)" : ""}`}
        </text>
      </Frame>

      <Frame rect={{ x: 30, y: 650, w: 1640, h: 70 + Math.max(1, lines.length) * 44 + 40 }} title="WEAPONS AND EQUIPMENT INVENTORY">
        {["Item", "Where", "Mark", "Dmg", "Min", "Sht", "Med", "Lng", "Tons"].map((h, i) => (
          <text key={h} x={i === 8 ? 1470 : (cols[i] ?? 0)} y={rowY(0) + 4} fontSize={24} fontWeight={700} fill={INK}>{h}</text>
        ))}
        {lines.map((l, i) => (
          <g key={`${l.label}-${String(i)}`}>
            <text x={cols[0]} y={rowY(i + 1)} fontSize={26} fill={INK} {...squeeze(l.label, 26, 540)}>{l.label}</text>
            <text x={cols[1]} y={rowY(i + 1)} fontSize={24} fill={INK}>{l.where === "guns" ? "-" : "0"}</text>
            <text x={cols[2]} y={rowY(i + 1)} fontSize={24} fill={INK}>{l.mark}</text>
            <text x={cols[3]} y={rowY(i + 1)} fontSize={24} fill={INK}>{l.damage}</text>
            {l.range.map((v, c) => (
              <text key={c} x={cols[4 + c]} y={rowY(i + 1)} fontSize={24} fill={INK}>{v}</text>
            ))}
            <text x={1470} y={rowY(i + 1)} fontSize={24} fill={INK}>{l.tons}</text>
          </g>
        ))}
      </Frame>

      <Frame rect={{ x: 30, y: 1500, w: 1640, h: 460 }} title="ARMOR AND CONSTRUCTION FACTOR">
        <text x={60} y={1580} fontSize={26} fontWeight={700} fill={INK}>{`Armor factor: ${String(armorPoints)}`}</text>
        {pips(Math.min(armorPoints, 150), 1600, 60)}
        <text x={60} y={1800} fontSize={26} fontWeight={700} fill={INK}>{`Construction Factor: ${String(cf)}`}</text>
        {pips(Math.min(cf, 150), 1820, 60)}
      </Frame>

      <text x={40} y={SHEET_HEIGHT - 40} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>
        {TRADEMARK_LINE}
      </text>
    </svg>
  );
}
