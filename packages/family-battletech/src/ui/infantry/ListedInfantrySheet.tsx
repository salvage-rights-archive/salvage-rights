// The record sheet of a conventional platoon under an edition whose book lists fixed platoon types (BattleTech Master Rules, Revised Edition, p. 61; the book's sheet is at the back of it): our own
// drawing in the arrangement of the book's Infantry Record Sheet, 1700 by 2200 units like the other Classic sheets. One strip of 28 boxes with the damage the platoon deals at each number of troopers
// left (p. 62), the book's two marks for where a Clan platoon and an Inner Sphere jump platoon start, the boxes beyond the platoon's own count crossed out, the whole range row (the book's printed
// sheet truncates it), the leg and swarm tables and the swarm hit location table. Pure: it reads nothing but its props. Paper: white, black ink.
import { bvLabel } from "../../data/editions";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import type { EditionUnits } from "../../data/master-rules-units";
import type { Catalog } from "../../rules/catalog";
import { infantryBv, infantryCost } from "../../rules/infantry/platoon";
import type { InfantryRecord } from "../../rules/infantry/platoon";
import { listedPages, platoonDamage, platoonEntryOf, platoonMoveText, platoonName, startingTroopers } from "../../rules/listed-units";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import SheetTable from "../sheet/SheetTable";
import { INK, squeeze } from "../sheet/text";
import WrappedText from "../sheet/WrappedText";

const W = 1700;
const H = 2200;
const BOXES = 28;
const BOX_W = 57;
const signed = (n: number | null): string => (n === null ? "-" : n > 0 ? `+${String(n)}` : n < 0 ? `-${String(Math.abs(n))}` : "0");

/** The rows of a leg or swarm table as the book prints them: the troopers a row covers (from the next row up to the last) and the base to-hit number, or no attack. */
export function bandRows(table: readonly (readonly [number, number | null])[], max: number): string[][] {
  return table.map(([from, toHit], i) => {
    const to = i === 0 ? max : (table[i - 1]?.[0] ?? max + 1) - 1;
    return [from === to ? String(from) : `${String(from)}-${String(to)}`, toHit === null ? "No attack" : String(toHit)];
  });
}

const money = (n: number): string => n.toLocaleString("en-US");

/** The sheet's facts as lines of text, for the page below the sheet and the sheet's own description. */
export function listedInfantryFacts(record: InfantryRecord, catalog: Catalog): string[] {
  const units = listedUnits(rulesetOf(record.editionId));
  const entry = platoonEntryOf(record);
  if (!units || !entry) return ["No platoon type is chosen."];
  const troopers = startingTroopers(entry, record.techBase);
  const cost = infantryCost(record, catalog);
  const bv = infantryBv(record, catalog);
  const row = units.platoons.range[entry.weapon];
  const pages = listedPages(rulesetOf(record.editionId));
  return [
    `${platoonName(entry)}, ${record.techBase === "clan" ? "Clan" : "Inner Sphere"} technology`,
    `${String(troopers)} troopers; movement ${platoonMoveText(entry)}`,
    `Damage ${String(platoonDamage(units, entry, troopers))} at full strength; Gunnery ${String(record.skills.gunnery)}; ${record.antiMech ? "trained against 'Mechs" : "not trained against 'Mechs"}`,
    `Range modifiers by hex from 0: ${row.map((m, hex) => `${String(hex)} ${m === null ? "out" : signed(m)}`).join(", ")}`,
    `Cost ${cost.unpriced.length > 0 ? "not printed" : `${money(cost.total)} C-bills (p. ${String(pages?.cost ?? 0)})`}; ${bvLabel(record.editionId, "infantry")} ${bv.bv === undefined ? "not printed" : `${String(bv.bv)} (p. ${String(pages?.bv ?? 0)})`}`,
    ...(bv.notes ?? []),
  ];
}

export default function ListedInfantrySheet({ record, catalog }: { record: InfantryRecord; catalog: Catalog }) {
  const ruleset = rulesetOf(record.editionId);
  const units: EditionUnits | undefined = listedUnits(ruleset);
  const entry = platoonEntryOf(record);
  const title = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed platoon";
  const facts = listedInfantryFacts(record, catalog);
  if (!units || !entry) {
    return (
      <svg className="bt-sheet bt-infantry-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} role="img" aria-label={`Record sheet of ${title}. ${facts.join(". ")}`} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif">
        <rect width={W} height={H} fill="#fff" />
        <text x={40} y={90} fontSize={64} fill={INK}>{title}</text>
        <text x={40} y={150} fontSize={30} fill={INK}>{facts[0]}</text>
      </svg>
    );
  }
  const start = startingTroopers(entry, record.techBase);
  const [legPage = 0, hitPage = 0] = units.antiMech.pages;
  const x0 = 40;
  // A note on how the figure is read takes up to two lines under the facts, so the strip starts lower then.
  const stripTop = facts.length > 5 ? 520 : 470;
  const rows = units.platoons.range[entry.weapon];
  const tablesTop = 760;
  return (
    <svg className="bt-sheet bt-infantry-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} role="img" aria-label={`Record sheet of ${title}. ${facts.join(". ")}.`} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif">
      <rect x={0} y={0} width={W} height={H} fill="#fff" />
      <text className="bt-sheet__head" x={40} y={90} fontSize={64} fill={INK}>{title}</text>
      <text x={40} y={140} fontSize={30} fill={INK}>{facts[0]}</text>
      <text x={40} y={185} fontSize={28} fill={INK}>{facts[1]}</text>
      <text x={40} y={230} fontSize={28} fill={INK}>{facts[2]}</text>
      <text x={40} y={275} fontSize={28} fill={INK}>{facts[4]}</text>
      <text x={40} y={320} fontSize={24} fill={INK}>{`${ruleset.rules?.name ?? ""}: the platoon types are on p. ${String(units.platoons.unitsPage)}, the damage and range tables on p. ${String(units.platoons.tablesPage)}.`}</text>
      {facts.length > 5 && <WrappedText x={40} y={356} size={22} max={1620} lineHeight={26} text={facts.slice(5).join(" ")} />}

      <text x={x0} y={stripTop - 62} fontSize={28} fontWeight={700} fill={INK}>Troopers left, and the damage the platoon deals</text>
      {/* The two marks the book's sheet prints: where a Clan platoon starts and where an Inner Sphere jump platoon starts. */}
      {[[25, "Clan platoons start here"], [21, "IS jump platoons start here"]].map(([count, text]) => {
        const cx = x0 + (Number(count) - 1) * BOX_W + BOX_W / 2;
        return (
          <g key={String(count)} data-mark={String(count)}>
            <line x1={cx} y1={stripTop - 30} x2={cx} y2={stripTop - 2} stroke={INK} strokeWidth={3} />
            <text x={cx} y={stripTop - 36} fontSize={20} textAnchor={Number(count) === 25 ? "start" : "end"} fill={INK}>{String(text)}</text>
          </g>
        );
      })}
      {Array.from({ length: BOXES }, (_, i) => {
        const count = i + 1;
        const live = count <= start;
        const bx = x0 + i * BOX_W;
        return (
          <g key={count} data-box={count} data-live={live}>
            <rect x={bx} y={stripTop} width={BOX_W - 3} height={120} fill={live ? "#fff" : "#ddd"} stroke={INK} strokeWidth={2} />
            <text x={bx + (BOX_W - 3) / 2} y={stripTop + 34} fontSize={22} textAnchor="middle" fill={INK}>{String(count)}</text>
            {live ? (
              <text x={bx + (BOX_W - 3) / 2} y={stripTop + 96} fontSize={30} fontWeight={700} textAnchor="middle" fill={INK}>{String(platoonDamage(units, entry, count))}</text>
            ) : (
              <>
                <line x1={bx + 4} y1={stripTop + 4} x2={bx + BOX_W - 7} y2={stripTop + 116} stroke={INK} strokeWidth={2} />
                <line x1={bx + BOX_W - 7} y1={stripTop + 4} x2={bx + 4} y2={stripTop + 116} stroke={INK} strokeWidth={2} />
              </>
            )}
          </g>
        );
      })}
      <text x={x0} y={stripTop + 160} fontSize={22} fill={INK}>{`Cross off one box for each trooper lost, from the right. Boxes beyond ${String(start)} are crossed out for this platoon.`}</text>

      <SheetTable x={x0} y={tablesTop} w={700} title={`To-hit modifier by range in hexes (p. ${String(units.platoons.tablesPage)})`} head={["Hex", ...rows.map((_, hex) => String(hex))]} rows={[["Mod", ...rows.map(signed)]]} />
      <text x={x0} y={tablesTop + 160} fontSize={22} fill={INK}>A dash is out of range.</text>

      <SheetTable x={x0} y={tablesTop + 220} w={500} title={`Leg attacks (p. ${String(legPage)})`} head={["Troopers", "Base to-hit"]} rows={bandRows(units.antiMech.leg.platoon, 28)} />
      <SheetTable x={620} y={tablesTop + 220} w={500} title={`Swarm attacks (p. ${String(legPage)})`} head={["Troopers", "Base to-hit"]} rows={bandRows(units.antiMech.swarm.platoon, 28)} />
      <text x={x0} y={tablesTop + 500} fontSize={22} fill={INK}>{`Only a platoon trained against 'Mechs may attack by leg or swarm. Against a prone or immobile 'Mech a swarm attack takes ${String(units.antiMech.swarm.proneOrImmobile)}.`}</text>
      <SheetTable x={1200} y={tablesTop} w={440} title={`Swarm hit location (p. ${String(hitPage)})`} head={["2D6", "Location"]} rows={units.antiMech.swarmHits.map((loc, i) => [String(i + 2), loc])} />

      <text x={x0} y={tablesTop + 560} fontSize={28} fontWeight={700} fill={INK}>Notes</text>
      <g data-notes="true">
        <WrappedText x={x0} y={tablesTop + 604} size={24} max={1620} lineHeight={32} text={record.notes ?? ""} />
      </g>
      <text x={40} y={H - 30} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>{TRADEMARK_LINE}</text>
    </svg>
  );
}
