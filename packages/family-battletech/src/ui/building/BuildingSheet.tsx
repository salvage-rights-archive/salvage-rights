// The printable building record sheet: SVG pages of 1700 by 2200 units (Letter proportions, the Classic sheet's own), our own drawing in the arrangement of the
// Structure Record Sheet of Tactical Operations: Advanced Rules (the Structure Data block, a map of the hexes the building covers with its doors, elevators and turrets,
// the weapons and equipment inventory with hex, level and turret marks, the armor and Construction Factor boxes), with the motive type "Static" and MP "NA" (p. 131). A mobile structure
// (TO:AUE pp. 75-86) shows its motive type, maximum MP, power system and fuel in the Structure Data block instead.
// No logo or art. A long inventory goes on further pages of the same size. Pure: it reads nothing but its props; the sheet is paper.
import { buildingClassOf, powerGeneratorOf } from "../../data/building";
import { mobileClassOf, mobileMotiveOf, mobilePowerOf } from "../../data/mobile-structure";
import type { BuildingRecord } from "../../rules/building/building";
import { buildingBv } from "../../rules/building/bv";
import { armorRate, armorTons, buildingTally, crewTally, hexCount, itemFacts } from "../../rules/building/construct";
import { buildingCost } from "../../rules/building/cost";
import { hexCentre, hexPoints, sameHex } from "../../rules/building/layout";
import { mobileSystems } from "../../rules/building/mobile";
import type { Catalog } from "../../rules/catalog";
import { tidy } from "../../rules/walk";
import Frame from "../sheet/Frame";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import { INK, squeeze } from "../sheet/text";

export const SHEET_WIDTH = 1700;
export const SHEET_HEIGHT = 2200;

export interface SheetLine {
  label: string;
  /** The hex (1 on) and level (1 on) the item is in, or "-" for an older emplacement's weapons. */
  hex: string;
  level: string;
  mark: string;
  damage: string;
  range: string[];
  tons: string;
}
const dash = (n: number | undefined) => (n === undefined || n === 0 ? "-" : String(n));

/** The weapons and equipment as the inventory prints them. The bins of one ammunition row, and identical items in one hex on one level, are one line with their count. */
export function sheetLines(record: BuildingRecord, catalog: Catalog): SheetLine[] {
  const out: SheetLine[] = [];
  const hexes = record.structure?.hexes ?? [];
  const merged = new Map<string, { line: SheetLine; count: number; each: number; name: string; ammo: boolean }>();
  for (const m of record.mounts) {
    const f = itemFacts(m, record, catalog);
    const at = m.location === "guns" ? -1 : hexes.findIndex((h) => sameHex(h, m.location));
    const hex = at < 0 ? "-" : String(at + 1);
    const level = m.level === undefined ? "-" : String(m.level + 1);
    const mark = m.turret === true ? "(T)" : m.pintle === true ? "(P)" : m.automated === true ? "(A)" : "";
    const tons = f.tons === null ? "?" : String(f.tons);
    let label: string;
    let line: SheetLine;
    if (f.generator) {
      label = `${powerGeneratorOf(m.generator)?.label ?? "Power"} generator`;
      line = { label, hex, level, mark, damage: "-", range: ["-", "-", "-", "-"], tons };
    } else if (m.special === "unspecified") {
      label = "Unspecified equipment";
      line = { label, hex, level, mark: "", damage: "-", range: ["-", "-", "-", "-"], tons: String(m.size ?? 0) };
    } else if (f.ammo) {
      label = m.name;
      line = { label, hex, level, mark: "", damage: "-", range: ["-", "-", "-", "-"], tons: "" };
    } else {
      const r = f.row;
      label = r?.name ?? m.name;
      line = { label, hex, level, mark, damage: r?.damage ?? "-", range: [dash(r?.range?.[0]), dash(r?.range?.[1]), dash(r?.range?.[2]), dash(r?.range?.[3])], tons };
    }
    const key = `${f.ammo ? "ammo" : "item"}|${f.row?.id ?? label}|${hex}|${level}|${mark}`;
    const kept = merged.get(key);
    if (kept) {
      kept.count += 1;
      continue;
    }
    merged.set(key, { line, count: 1, each: f.tons ?? 0, name: label, ammo: f.ammo });
    out.push(line);
  }
  for (const { line, count, each, name, ammo } of merged.values()) {
    if (ammo) {
      line.label = `${name} (ammo, ${String(count)} ${count === 1 ? "bin" : "bins"})`;
      line.tons = String(tidy(each * count));
    } else if (count > 1) {
      line.label = `${String(count)} x ${name}`;
      if (line.tons !== "?" && line.tons !== "") line.tons = String(tidy(Number(line.tons) * count));
    }
  }
  return out;
}

const FIRST_PAGE_ROWS = 12;
const LATER_PAGE_ROWS = 40;
const cols = [60, 610, 700, 800, 900, 1010, 1120, 1230, 1340];
const HEADS = ["Item", "Hex", "Level", "Mark", "Dmg", "Min", "Sht", "Med", "Lng"];

/** The rows split into the pages of the sheet: the first page has room for few, the others for many. */
export function sheetPages<T>(rows: readonly T[]): T[][] {
  const pages: T[][] = [rows.slice(0, FIRST_PAGE_ROWS)];
  for (let at = FIRST_PAGE_ROWS; at < rows.length; at += LATER_PAGE_ROWS) pages.push(rows.slice(at, at + LATER_PAGE_ROWS));
  return pages;
}

function Inventory({ lines, top, bottom }: { lines: SheetLine[]; top: number; bottom: number }) {
  const rowY = (i: number) => top + 80 + i * 44;
  return (
    <Frame rect={{ x: 30, y: top, w: 1640, h: bottom - top }} title="WEAPONS AND EQUIPMENT INVENTORY">
      {[...HEADS, "Tons"].map((h, i) => (
        <text key={h} x={i === 9 ? 1500 : (cols[i] ?? 0)} y={rowY(0) - 40 + 4} fontSize={24} fontWeight={700} fill={INK}>{h}</text>
      ))}
      {lines.length === 0 && <text x={60} y={rowY(0)} fontSize={24} fill={INK}>Nothing mounted.</text>}
      {lines.map((l, i) => (
        <g key={`${l.label}-${String(i)}`}>
          <text x={cols[0]} y={rowY(i)} fontSize={26} fill={INK} {...squeeze(l.label, 26, 540)}>{l.label}</text>
          <text x={cols[1]} y={rowY(i)} fontSize={24} fill={INK}>{l.hex}</text>
          <text x={cols[2]} y={rowY(i)} fontSize={24} fill={INK}>{l.level}</text>
          <text x={cols[3]} y={rowY(i)} fontSize={24} fill={INK}>{l.mark}</text>
          <text x={cols[4]} y={rowY(i)} fontSize={24} fill={INK}>{l.damage}</text>
          {l.range.map((v, c) => (
            <text key={c} x={cols[5 + c]} y={rowY(i)} fontSize={24} fill={INK}>{v}</text>
          ))}
          <text x={1500} y={rowY(i)} fontSize={24} fill={INK}>{l.tons}</text>
        </g>
      ))}
    </Frame>
  );
}

/** The hexes of the building drawn to fit a frame, numbered, with a bar on each hexside that has a large door, E where an elevator is and T where a turret is. */
function HexMap({ record, rect }: { record: BuildingRecord; rect: { x: number; y: number; w: number; h: number } }) {
  const s = record.structure;
  const hexes = s?.hexes ?? [];
  const at1 = hexes.map((h) => hexCentre(h, 1));
  const minX = Math.min(...at1.map((p) => p.x)) - 1;
  const maxX = Math.max(...at1.map((p) => p.x)) + 1;
  const minY = Math.min(...at1.map((p) => p.y)) - 0.87;
  const maxY = Math.max(...at1.map((p) => p.y)) + 0.87;
  const size = Math.min(70, (rect.h - 60) / (maxY - minY), (rect.w - 60) / (maxX - minX));
  const ox = rect.x + rect.w / 2 - ((minX + maxX) / 2) * size;
  const oy = rect.y + rect.h / 2 - ((minY + maxY) / 2) * size;
  return (
    <g>
      {hexes.map((hex, i) => {
        const c = hexCentre(hex, size);
        const cx = ox + c.x;
        const cy = oy + c.y;
        const turret = record.mounts.some((m) => m.turret === true && sameHex(m.location, hex));
        const lift = (s?.elevators ?? []).some((e) => sameHex(e.hex, hex));
        const corner = (k: number) => [cx + size * Math.cos((Math.PI / 3) * (k % 6)), cy + size * Math.sin((Math.PI / 3) * (k % 6))] as const;
        return (
          <g key={hex}>
            <polygon points={hexPoints(cx, cy, size)} fill="#fff" stroke={INK} strokeWidth={3} />
            <text x={cx} y={cy + 10} textAnchor="middle" fontSize={Math.max(18, size * 0.45)} fontWeight={700} fill={INK}>{String(i + 1)}</text>
            {(turret || lift) && (
              <text x={cx} y={cy + size * 0.65} textAnchor="middle" fontSize={Math.max(14, size * 0.28)} fill={INK}>{`${turret ? "T" : ""}${lift ? " E" : ""}`.trim()}</text>
            )}
            {(s?.doors ?? []).filter((d) => sameHex(d.hex, hex)).map((d) => {
              const [x1, y1] = corner(4 + d.side);
              const [x2, y2] = corner(5 + d.side);
              return <line key={d.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={10} />;
            })}
          </g>
        );
      })}
    </g>
  );
}

export default function BuildingSheet({ record, catalog }: { record: BuildingRecord; catalog: Catalog }) {
  const name = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed building";
  const s = record.structure;
  const cls = s?.classification ? buildingClassOf(s.classification) : undefined;
  const lines = sheetLines(record, catalog);
  const pages = sheetPages(lines);
  const tally = buildingTally(record, catalog);
  const crew = crewTally(record, catalog);
  const bv = buildingBv(record, catalog);
  const cost = buildingCost(record, catalog);
  const nameSize = name.length > 40 ? 56 : 80;
  const armorPoints = s?.armor ?? 0;
  const cf = s?.cf ?? 0;
  const count = hexCount(record);
  const pips = (n: number, top: number, left: number) =>
    Array.from({ length: n }, (_, i) => <rect key={i} x={left + (i % 30) * 34} y={top + Math.floor(i / 30) * 34} width={26} height={26} fill="#fff" stroke={INK} strokeWidth={2} />);
  const options = (s?.options ?? []).join(", ");
  const mobile = s?.mobile;
  const sys = mobileSystems(record);
  const motive = mobileMotiveOf(mobile?.motive);
  const power = mobilePowerOf(mobile?.power);
  const typeName = mobile === undefined ? cls?.label : mobileClassOf(s?.classification)?.label;
  const priceNote = `Cost ${cost.total.toLocaleString("en-US")} C-bills${cost.unpriced.length > 0 ? " (without some items)" : ""}`;
  const money = mobile === undefined ? `Battle Value ${String(bv.total)} (not printed for a building: the mobile structure method at 0 MP, TO:AUE p. 191, Fixed Structure 0.25, p. 193)      ${priceNote}` : `Battle Value ${String(bv.total)} (TO:AUE p. 191)      ${priceNote}`;
  const powerLine = mobile === undefined || sys === undefined ? "" : `Power: ${power?.label ?? mobile.power}, ${String(sys.powerTons)} t      Motive system: ${String(sys.motiveTons)} t      ${sys.fuelTons > 0 ? `Fuel: ${String(sys.fuelTons)} t for ${String(mobile.rangeKm ?? 0)} km` : "Fuel: none, unlimited range"}${mobile.sealed === true ? "      Sealed" : ""}${(mobile.linkages ?? []).length > 0 ? `      Linkages: ${String(mobile.linkages?.length ?? 0)}` : ""}`;
  const weightLine = `Weight used: ${String(tally.total)} of ${String(tally.capacity)} tons      Minimum crew: ${String(crew.minimum)}`;
  const label = (n: number) => `${name} record sheet${pages.length > 1 ? `, page ${String(n + 1)} of ${String(pages.length)}` : ""}`;
  return (
    <>
      {pages.map((rows, n) => (
        <svg key={n} className="bt-sheet" viewBox={`0 0 ${String(SHEET_WIDTH)} ${String(SHEET_HEIGHT)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label(n)}>
          <rect width={SHEET_WIDTH} height={SHEET_HEIGHT} fill="#fff" />
          <text className="bt-sheet__head" x={40} y={30 + nameSize * 0.8} fontSize={nameSize} fill={INK} {...squeeze(name, nameSize, 1100)}>
            {name}
          </text>
          <text x={42} y={170} fontSize={34} fontWeight={700} fill={INK}>{n === 0 ? "Structure record sheet" : `Structure record sheet, page ${String(n + 1)}`}</text>
          <text className="bt-sheet__head" x={1670} y={170} fontSize={24} textAnchor="end" letterSpacing={3} fill={INK}>SALVAGE RIGHTS</text>

          {n === 0 && (
            <>
              <Frame rect={{ x: 30, y: 240, w: 1640, h: 360 }} title="STRUCTURE DATA">
                <text x={60} y={320} fontSize={28} fill={INK}>{`${mobile === undefined ? "Classification" : "Mobile structure"}: ${typeName ?? "unknown"}${s?.type ? `, ${s.type[0]?.toUpperCase() ?? ""}${s.type.slice(1)}` : ""}${record.complex ? `      Complex: ${record.complex}` : ""}`}</text>
                <text x={60} y={368} fontSize={28} fill={INK}>{`Technology base: ${record.techBase === "clan" ? "Clan" : record.techBase === "mixed" ? "Mixed" : "Inner Sphere"}      Year: ${record.year === null ? "-" : String(record.year)}`}</text>
                <text x={60} y={416} fontSize={28} fill={INK}>{`Motive type: ${mobile === undefined ? "Static" : (motive?.label ?? mobile.motive)}      MP: ${mobile === undefined ? "NA" : `${String(mobile.mp)} (maximum; no cruising or flanking)`}      Size: ${String(count)} hex${count === 1 ? "" : "es"}, ${String(s?.levels ?? 1)} level${(s?.levels ?? 1) === 1 ? "" : "s"}`}</text>
                <text x={60} y={464} fontSize={28} fill={INK} {...squeeze(`CF: ${String(cf)}      Armor: ${String(armorPoints)} points a hex (${String(armorTons(record))} tons at ${String(armorRate(record))} a ton)${options ? `      Options: ${options}` : ""}`, 28, 1560)}>
                  {`CF: ${String(cf)}      Armor: ${String(armorPoints)} points a hex (${String(armorTons(record))} tons at ${String(armorRate(record))} a ton)${options ? `      Options: ${options}` : ""}`}
                </text>
                {mobile === undefined ? (
                  <>
                    <text x={60} y={512} fontSize={28} fill={INK}>{weightLine}</text>
                    <text x={60} y={560} fontSize={24} fill={INK} {...squeeze(money, 24, 1560)}>{money}</text>
                  </>
                ) : (
                  <>
                    <text x={60} y={512} fontSize={26} fill={INK} {...squeeze(powerLine, 26, 1560)}>{powerLine}</text>
                    <text x={60} y={560} fontSize={24} fill={INK} {...squeeze(`${weightLine}      ${money}`, 24, 1560)}>{`${weightLine}      ${money}`}</text>
                  </>
                )}
              </Frame>
              <Frame rect={{ x: 30, y: 650, w: 1640, h: 400 }} title="HEXES">
                <HexMap record={record} rect={{ x: 30, y: 680, w: 1640, h: 360 }} />
                <text x={60} y={1030} fontSize={22} fill={INK}>Heavy bar: a large door. T: a turret. E: an elevator. Hexes are numbered as the inventory counts them.</text>
              </Frame>
              <Inventory lines={rows} top={1100} bottom={1720} />
              <Frame rect={{ x: 30, y: 1760, w: 1640, h: 400 }} title="ARMOR AND CONSTRUCTION FACTOR">
                <text x={60} y={1840} fontSize={26} fontWeight={700} fill={INK}>{`Armor factor: ${String(armorPoints)} in each hex`}</text>
                {pips(Math.min(armorPoints, 120), 1860, 60)}
                <text x={60} y={2030} fontSize={26} fontWeight={700} fill={INK}>{`Construction Factor: ${String(cf)} in each hex`}</text>
                {pips(Math.min(cf, 120), 2050, 60)}
              </Frame>
            </>
          )}
          {n > 0 && <Inventory lines={rows} top={260} bottom={SHEET_HEIGHT - 80} />}

          <text x={40} y={SHEET_HEIGHT - 40} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>
            {TRADEMARK_LINE}
          </text>
        </svg>
      ))}
    </>
  );
}
