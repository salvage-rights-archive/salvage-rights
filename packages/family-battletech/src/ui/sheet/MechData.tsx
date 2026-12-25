// The 'Mech data block: type and movement, the weapons and equipment inventory, the ammunition and the Battle Value.
import { fighterArc } from "../../data/lam-tables";
import { mapsheetsText } from "../../rules/catalog";
import type { InventoryLine } from "../../rules/catalog";
import Frame from "./Frame";
import type { Rect } from "./Frame";
import { bracketed } from "./facts";
import type { SheetFacts } from "./facts";
import { FAINT, INK, MIN_SIZE, squeeze, wrap } from "./text";

/** The inventory's type sizes, largest first: the row pitch and type size in sheet units. The first size that holds every line
 * is used. The last is the smallest the sheet prints (6.6 pt at Letter width); past its room the table ends with a count. */
const SIZES: { pitch: number; size: number }[] = [
  { pitch: 27, size: 23 },
  { pitch: 25, size: 22 },
  { pitch: 23.5, size: 21 },
  { pitch: 22, size: 20 },
  { pitch: 20.5, size: MIN_SIZE },
];

/** What a mode line of a multi-mode launcher starts with: two no-break spaces, which an SVG text keeps. */
const SUB_INDENT = String.fromCodePoint(160).repeat(2);

/** Columns of the inventory: where each is, in units from the left edge of the frame, and how wide its text may be. */
const COLUMNS = {
  qty: { at: 36, anchor: "middle" as const },
  type: { at: 62, anchor: "start" as const, width: 195 },
  loc: { at: 284, anchor: "middle" as const },
  ht: { at: 328, anchor: "middle" as const },
  dmg: { at: 356, anchor: "start" as const, width: 82 },
  min: { at: 478, anchor: "middle" as const },
  sht: { at: 524, anchor: "middle" as const },
  med: { at: 570, anchor: "middle" as const },
  lng: { at: 616, anchor: "middle" as const },
};
/** Artillery that has no range bands prints its longest range in mapsheets across the four band columns: centred on them, as wide as they are. */
const MAPSHEETS_AT = (COLUMNS.min.at + COLUMNS.lng.at) / 2;
const MAPSHEETS_WIDTH = COLUMNS.lng.at - COLUMNS.min.at + 22;
const HEADINGS: [keyof typeof COLUMNS, string][] = [
  ["qty", "Qty"],
  ["type", "Type"],
  ["loc", "Loc"],
  ["ht", "Ht"],
  ["dmg", "Dmg"],
  ["min", "Min"],
  ["sht", "Sht"],
  ["med", "Med"],
  ["lng", "Lng"],
];

/** The size the inventory prints at for this many lines in this much height: the first size that holds them all, else the smallest. */
export function inventoryStep(count: number, room: number) {
  const step = SIZES.find((s) => count * s.pitch <= room) ?? SIZES[SIZES.length - 1]!;
  return { ...step, capacity: Math.floor(room / step.pitch) };
}

/** A Land-Air Mech's inventory under the current rules makes room for the sheet's Aero column. */
const LAM_COLUMNS = {
  ...COLUMNS,
  dmg: { at: 356, anchor: "start" as const, width: 66 },
  min: { at: 442, anchor: "middle" as const },
  sht: { at: 482, anchor: "middle" as const },
  med: { at: 522, anchor: "middle" as const },
  lng: { at: 562, anchor: "middle" as const },
  aero: { at: 603, anchor: "middle" as const },
};

/** A firing arc as the narrow column prints it: "LW" for the left wing, "LWA" for its aft arc. */
const shortArc = (arc: string): string => arc.replace("Left Wing", "LW").replace("Right Wing", "RW").replace(" (Aft)", "A");

function Inventory({ x, top, bottom, lines, lam = false }: { x: number; top: number; bottom: number; lines: InventoryLine[]; /** A Land-Air Mech under the current rules: the Aero column (our reading: the fighter firing arc, IO:AE p. 106). */ lam?: boolean }) {
  const cols: Record<string, { at: number; anchor: "start" | "middle"; width?: number }> = lam ? LAM_COLUMNS : COLUMNS;
  const step = inventoryStep(lines.length, bottom - top);
  const shown = lines.length > step.capacity ? lines.slice(0, step.capacity - 1) : lines;
  const hidden = lines.length - shown.length;
  const baseline = (index: number) => top + step.pitch * index + step.size * 0.35;
  return (
    <g>
      {[...HEADINGS, ...(lam ? ([["aero", "Aero"]] as [string, string][]) : [])].map(([key, text]) => (
        <text key={key} x={x + cols[key]!.at} y={top - 28} fontSize={20} fontWeight={700} textAnchor={cols[key]!.anchor} fill={INK}>
          {text}
        </text>
      ))}
      <line x1={x + 12} x2={x + 628} y1={top - 20} y2={top - 20} stroke={INK} strokeWidth={2} />
      {shown.map((line, index) => {
        const cell = (key: string, text: string) => {
          const column = cols[key]!;
          const fit = column.width !== undefined ? squeeze(text, step.size, column.width) : {};
          return (
            <text key={key} x={x + column.at} y={baseline(index)} fontSize={step.size} textAnchor={column.anchor} fill={text === "—" ? FAINT : INK} {...fit}>
              {text}
            </text>
          );
        };
        return (
          <g key={index} data-line="">
            {!line.sub && cell("qty", String(line.qty))}
            {cell("type", line.sub ? `${SUB_INDENT}${line.name}` : line.name)}
            {!line.sub && cell("loc", line.location)}
            {line.heat !== "" && cell("ht", line.heat)}
            {line.damage !== "" && cell("dmg", line.damage)}
            {line.mapsheets !== undefined && (
              <text x={x + MAPSHEETS_AT} y={baseline(index)} fontSize={step.size} textAnchor="middle" fill={INK} {...squeeze(mapsheetsText(line.mapsheets), step.size, MAPSHEETS_WIDTH)}>
                {mapsheetsText(line.mapsheets)}
              </text>
            )}
            {line.min !== "" && cell("min", line.min)}
            {line.short !== "" && cell("sht", line.short)}
            {line.medium !== "" && cell("med", line.medium)}
            {line.long !== "" && cell("lng", line.long)}
            {lam && !line.sub && fighterArc(line.location) !== "" && cell("aero", shortArc(fighterArc(line.location)))}
          </g>
        );
      })}
      {hidden > 0 && (
        <text x={x + cols.type!.at} y={baseline(shown.length)} fontSize={step.size} fontStyle="italic" fill={INK}>
          {`and ${String(hidden)} more (see the editor)`}
        </text>
      )}
    </g>
  );
}

export default function MechData({ rect, facts }: { rect: Rect; facts: SheetFacts }) {
  const { x, y } = rect;
  const pair = (label: string, value: string, px: number, py: number, size: number, max: number) => (
    <text x={px} y={py} fontSize={size} fill={INK}>
      <tspan fontWeight={700}>{`${label} `}</tspan>
      <tspan {...squeeze(value, size, max)}>{value}</tspan>
    </text>
  );
  // An edition that marks no rules level has no line for it, and what is below moves up into its place.
  const up = facts.level === undefined && !facts.frankenmech ? 26 : 0;
  // The book's sheet prints a Pod Space line above its AMMO fields (The BattleTech Compendium, p. 140).
  const lines = [...(facts.specialRules === undefined ? [] : [`${facts.specialRules.title}:`, ...facts.specialRules.lines.flatMap((line) => wrap(line, 22, 590))]), ...(facts.podSpace === undefined ? [] : [`Pod Space: ${facts.podSpace}`]), ...(facts.ammo === undefined ? [] : wrap(`Ammo: ${facts.ammo}`, 22, 590))];
  const linesTop = y + rect.h - 84 - lines.length * 26;
  return (
    <Frame rect={rect} title="'MECH DATA">
      {/* The type keeps its line's room shorter where the engine maker takes the far end of it (Fourth Edition r.p41): the longest maker and rating,
          "Engine: Core Tek 400", is 260 units at this size, so 320 leaves the two apart. */}
      {pair("Type:", facts.title, x + 24, y + 74, 28, facts.engine === undefined ? 480 : 320)}
      {facts.engine !== undefined && (
        <text x={x + rect.w - 24} y={y + 74} fontSize={24} textAnchor="end" fill={INK} data-engine="" {...squeeze(`Engine: ${facts.engine}`, 24, 200)}>
          <tspan fontWeight={700}>Engine: </tspan>
          {facts.engine}
        </text>
      )}
      <text x={x + 24} y={y + 122} fontSize={24} fontWeight={700} fill={INK}>
        Movement Points:
      </text>
      {facts.movementNote !== undefined && (
        <text x={x + 262} y={y + 122} fontSize={MIN_SIZE} fontStyle="italic" fill={INK} {...squeeze(facts.movementNote, MIN_SIZE, 366)}>
          {facts.movementNote}
        </text>
      )}
      {facts.lamMovement !== undefined && (
        <g data-lam-movement="">
          {facts.lamMovement.airMech !== undefined && (
            <text x={x + 262} y={y + 108} fontSize={MIN_SIZE} fill={INK} {...squeeze(`AirMech ${facts.lamMovement.airMech}`, MIN_SIZE, 366)}>
              {`AirMech ${facts.lamMovement.airMech}`}
            </text>
          )}
          <text x={x + 262} y={y + 130} fontSize={MIN_SIZE} fill={INK} {...squeeze(`Fighter ${facts.lamMovement.fighter}`, MIN_SIZE, 366)}>
            {`Fighter ${facts.lamMovement.fighter}`}
          </text>
        </g>
      )}
      {pair("Walking:", bracketed(facts.walk, facts.walkBest), x + 40, y + 156, 25, 200)}
      {pair("Running:", bracketed(facts.run, facts.runBest), x + 40, y + 188, 25, 200)}
      {pair("Jumping:", facts.jump, x + 40, y + 220, 25, 200)}
      {pair("Tonnage:", facts.tons, x + 330, y + 156, 25, 160)}
      {facts.techBase !== undefined && pair("Tech Base:", facts.techBase, x + 330, y + 188, 25, 160)}
      {facts.year !== undefined && pair("Year:", facts.year, x + 330, y + 220, 25, 160)}
      {pair("Rules edition:", facts.edition, x + 24, y + 254, 24, 400)}
      {facts.level !== undefined && pair("Rules level:", facts.level, x + 24, y + 280, 24, facts.frankenmech ? 290 : 400)}
      {facts.frankenmech && (
        <text x={x + rect.w - 24} y={y + 280} fontSize={24} fontWeight={700} fontStyle="italic" textAnchor="end" fill={INK} {...squeeze("FrankenMech: donor parts", 24, 200)}>
          FrankenMech: donor parts
        </text>
      )}
      <line x1={x + 12} x2={x + rect.w - 12} y1={y + 292 - up} y2={y + 292 - up} stroke={INK} strokeWidth={2} />
      <text x={x + 24} y={y + 322 - up} fontSize={26} fontWeight={700} fill={INK}>
        Weapons &amp; Equipment Inventory
      </text>
      <text x={x + rect.w - 24} y={y + 322 - up} fontSize={MIN_SIZE} textAnchor="end" fill={INK}>
        (hexes)
      </text>
      <Inventory x={x} top={y + 372 - up} bottom={linesTop - 22 - (facts.heatKey === undefined ? 0 : 24)} lines={facts.inventory} lam={facts.lamSheet !== undefined} />
      {facts.heatKey !== undefined && (
        <text x={x + 24} y={linesTop - 28} fontSize={MIN_SIZE} fontStyle="italic" fill={INK}>
          {facts.heatKey}
        </text>
      )}
      {lines.map((line, index) => (
        <text key={index} x={x + 24} y={linesTop + index * 26} fontSize={22} fill={INK}>
          {line}
        </text>
      ))}
      <line x1={x + 12} x2={x + rect.w - 12} y1={y + rect.h - 66} y2={y + rect.h - 66} stroke={INK} strokeWidth={2} />
      {/* A book that prints no Battle Value (the Fourth Edition) leaves the line out: no label, no figure, no stand-in. */}
      {facts.bvLabel !== undefined && facts.battleValue !== undefined && (
        <text x={x + 24} y={y + rect.h - 22} fontSize={32} fill={INK}>
          <tspan fontWeight={700}>{`${facts.bvLabel}:`}</tspan>
          {` ${facts.battleValue} `}
          {facts.battleValueDerived !== undefined && <tspan fontSize={MIN_SIZE}>{`(derived: ${facts.battleValueDerived}) `}</tspan>}
          <tspan fontSize={MIN_SIZE}>{`(${facts.battleValueFrom ?? ""})`}</tspan>
        </text>
      )}
      {facts.battleValueBeside !== undefined && (
        <text x={x + rect.w - 24} y={y + rect.h - 40} fontSize={MIN_SIZE} textAnchor="end" fill={INK} data-testid="sheet-bv-beside">
          {facts.battleValueBeside}
        </text>
      )}
      {facts.battleValueNote !== undefined && (
        <text x={x + rect.w - 24} y={y + rect.h - 22} fontSize={MIN_SIZE} fontStyle="italic" textAnchor="end" fill={INK} data-testid="sheet-bv-note" {...squeeze(`${facts.battleValueNote.short} (the book's tables)`, MIN_SIZE, 232)}>
          {`${facts.battleValueNote.short} (the book's tables)`}
        </text>
      )}
      {facts.gothic?.searchlight === true && (
        <g data-searchlight="">
          <text x={x + rect.w - 188} y={y + rect.h - 24} fontSize={22} fontWeight={700} fill={INK}>
            Searchlight
          </text>
          <rect x={x + rect.w - 50} y={y + rect.h - 48} width={30} height={30} fill="#fff" stroke={INK} strokeWidth={2} />
        </g>
      )}
    </Frame>
  );
}
