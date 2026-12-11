// The record sheet of a conventional platoon under an edition whose book lists fixed platoon types (BattleTech Master Rules, Revised Edition, p. 61; the book's sheet is at the back of it): our own
// drawing in the arrangement of the book's Infantry Record Sheet, 1700 by 2200 units like the other Classic sheets. One strip of 28 boxes with the damage the platoon deals at each number of troopers
// left (p. 62), the book's two marks for where a Clan platoon and an Inner Sphere jump platoon start, the boxes beyond the platoon's own count crossed out, the whole range row (the book's printed
// sheet truncates it), the leg and swarm tables and the swarm hit location table. Pure: it reads nothing but its props. Paper: white, black ink.
import { bookFormsOf } from "../../data/book-forms";
import { bvLabel } from "../../data/editions";
import { BV1_LEVEL_THREE } from "../../data/bv1";
import { asksLevels, listedLevel, listedUnits, rulesetOf } from "../../data/rulesets";
import { DEFAULT_LEVEL, levelRow } from "../../rules/levels";
import type { EditionUnits, PlatoonEntry } from "../../data/master-rules-units";
import type { Catalog } from "../../rules/catalog";
import { infantryBv, infantryCost } from "../../rules/infantry/platoon";
import type { InfantryRecord } from "../../rules/infantry/platoon";
import { costCiteText, damageColumnOf, listedInfantryBv1, listedPages, platoonDamage, platoonEntryOf, platoonMoveText, platoonName, startingTroopers } from "../../rules/listed-units";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import SheetTable from "../sheet/SheetTable";
import { INK, squeeze } from "../sheet/text";
import WrappedText from "../sheet/WrappedText";
import BookInfantryForm from "./BookInfantryForm";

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

/** The range row of the platoon's weapon: the Infantry Range Modifier Table's (p. 62), or the LRM row of Maximum Tech's (p. 40) for an LRM platoon. */
const rangeRow = (units: EditionUnits, weapon: PlatoonEntry["weapon"]): readonly (number | null)[] => (weapon === "lrm" ? (units.levelThree?.lrmRange ?? []) : units.platoons.range[weapon]);

/** The sheet's facts as lines of text, for the page below the sheet and the sheet's own description. */
export function listedInfantryFacts(record: InfantryRecord, catalog: Catalog): string[] {
  const units = listedUnits(rulesetOf(record.editionId));
  const entry = platoonEntryOf(record);
  if (!units || !entry) return ["No platoon type is chosen."];
  const troopers = startingTroopers(entry, record.techBase);
  const cost = infantryCost(record, catalog);
  const bv = infantryBv(record, catalog);
  const row = rangeRow(units, entry.weapon);
  const ruleset = rulesetOf(record.editionId);
  const pages = listedPages(ruleset);
  const listedBv = listedInfantryBv1(record, units);
  // This book prints no Battle Value of any kind, so the line is left out and no stand-in stands in for one (design s.5).
  const bvName = bvLabel(record.editionId, "infantry");
  const three = units.levelThree;
  const held = three === undefined ? [] : three.options.filter((o) => record.listed?.options?.includes(o.id) === true && o.for.includes(entry.motive));
  // Where a price or a Battle Value comes from Maximum Tech (a Level Three type or special equipment) its page is that book's, else the Master Rules book's.
  const costAt = cost.cite === undefined ? `p. ${String(pages?.cost ?? 0)}` : costCiteText(cost.cite, cost.optionCite, ruleset.rules?.book);
  const bvAt = listedBv.cites.some((c) => c.book === three?.book) ? `${three?.book ?? ""}, p. ${String(BV1_LEVEL_THREE.units.page)}` : `p. ${String(pages?.bv ?? 0)}`;
  return [
    `${platoonName(entry)}, ${record.techBase === "clan" ? "Clan" : "Inner Sphere"} technology`,
    `${String(troopers)} troopers; movement ${platoonMoveText(entry)}`,
    `Damage ${String(platoonDamage(units, entry, troopers))} at full strength; Gunnery ${String(record.skills.gunnery)}; ${record.antiMech ? "trained against 'Mechs" : "not trained against 'Mechs"}`,
    `Range modifiers by hex from 0: ${row.map((m, hex) => `${String(hex)} ${m === null ? "out" : signed(m)}`).join(", ")}`,
        // A book that prints no price balances the platoon by its cost/tonnage, and the sheet prints that figure in its place.
    entry.costTonnage === undefined
      ? `Cost ${cost.unpriced.length > 0 ? "not printed" : `${money(cost.total)} C-bills (${costAt})`}${bvName === undefined ? "" : `; ${bvName} ${bv.bv === undefined ? "not printed" : `${String(bv.bv)} (${bvAt})`}`}`
      : `Cost/tonnage ${String(entry.costTonnage)}: the book's balance figure (${units.citeBook === undefined ? "" : `${units.citeBook}, `}p. ${String(units.platoons.unitsPage)})`,
    ...(bv.notes ?? []),
    // The level the unit is built at and the special equipment of Maximum Tech it carries (pp. 38-42), where the edition has levels.
    ...(asksLevels(ruleset) && three !== undefined ? [`Rules level: ${levelRow(record.rulesLevel ?? DEFAULT_LEVEL, ruleset).label}.${held.length === 0 ? "" : ` Special equipment: ${held.map((o) => (o.id === "narc" ? `${o.name} (${String(record.listed?.narc ?? 1)})` : o.id === "field-gun" ? `${o.name} (${String(record.fieldGun.count)})` : o.name)).join(", ")}.`}`] : []),
    ...(held.some((o) => o.id === "heavy-armor") ? [`Heavy armor: each trooper has two boxes; cross off both for one trooper (p. ${String(held.find((o) => o.id === "heavy-armor")?.page ?? 0)}), and the armor adds 1 to the platoon's own to-hit numbers; it makes no swarm or leg attacks.`] : []),
    ...(listedBv.perSquad === undefined ? [] : [`A squad is worth ${String(listedBv.perSquad.bv)}: the platoon's figure over its ${String(listedBv.perSquad.squads)} squads, up (${three?.book ?? ""}, p. ${String(BV1_LEVEL_THREE.units.page)}).`]),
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
  // The Manual and the Compendium print an Infantry Record Form of their own: those editions draw it, from the same entry and facts.
  const forms = bookFormsOf(record.editionId);
  if (forms !== undefined) {
    return (
      <BookInfantryForm
        form={forms.infantry} title={title} facts={facts} column={damageColumnOf(entry.weapon)} start={startingTroopers(entry, record.techBase)} notes={record.notes ?? ""}
        source={`${forms.book}: the form is on PDF page ${String(forms.infantry.page)}, the platoon types on p. ${String(units.platoons.unitsPage)}.`}
        aria={`Record sheet of ${title}. ${facts.join(". ")}.`}
      />
    );
  }
  const start = startingTroopers(entry, record.techBase);
  const [legPage = 0, hitPage = 0] = units.antiMech.pages;
  const x0 = 40;
  // A note on how the figure is read takes up to two lines under the facts, so the strip starts lower then.
  const noteLines = Math.ceil(facts.slice(5).join(" ").length / 115);
  const stripTop = facts.length > 5 ? 520 + Math.max(0, noteLines - 2) * 26 : 470;
  const rows = rangeRow(units, entry.weapon);
  const heavy = record.listed?.options?.includes("heavy-armor") === true;
  const tablesTop = 760;
  return (
    <svg className="bt-sheet bt-infantry-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} role="img" aria-label={`Record sheet of ${title}. ${facts.join(". ")}.`} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif">
      <rect x={0} y={0} width={W} height={H} fill="#fff" />
      <text className="bt-sheet__head" x={40} y={90} fontSize={64} fill={INK}>{title}</text>
      <text x={40} y={140} fontSize={30} fill={INK}>{facts[0]}</text>
      <text x={40} y={185} fontSize={28} fill={INK}>{facts[1]}</text>
      <text x={40} y={230} fontSize={28} fill={INK}>{facts[2]}</text>
      <text x={40} y={275} fontSize={28} fill={INK}>{facts[4]}</text>
      <text x={40} y={320} fontSize={24} fill={INK}>{`${units.citeBook ?? ruleset.rules?.name ?? ""}: the platoon types are on p. ${String(units.platoons.unitsPage)}, the damage table on p. ${String(units.platoons.damagePage ?? units.platoons.tablesPage)}, the to-hit numbers on p. ${String(units.platoons.rangePage ?? units.platoons.tablesPage)}.`}</text>
      {facts.length > 5 && <WrappedText x={40} y={356} size={22} max={1620} lineHeight={26} text={facts.slice(5).join(" ")} />}

      <text x={x0} y={stripTop - 62} fontSize={28} fontWeight={700} fill={INK}>Troopers left, and the damage the platoon deals</text>
      {/* The two marks the book's sheet prints: where a Clan platoon starts and where an Inner Sphere jump platoon starts. */}
      {[[units.platoons.clanStart, "Clan platoons start here"], [21, "IS jump platoons start here"]].filter(([count]) => count !== undefined).map(([count, text]) => {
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
      {/* Heavy armor (Maximum Tech p. 39): a second box under each trooper's; both are crossed off for one trooper before the next. */}
      {heavy && Array.from({ length: start }, (_, i) => (
        <rect key={i} data-armor-box={i + 1} x={x0 + i * BOX_W} y={stripTop + 124} width={BOX_W - 3} height={30} fill="#fff" stroke={INK} strokeWidth={2} />
      ))}
      <text x={x0} y={stripTop + (heavy ? 190 : 160)} fontSize={22} fill={INK}>{`Cross off one box for each trooper lost, from the right. Boxes beyond ${String(start)} are crossed out for this platoon.`}</text>

      <SheetTable x={x0} y={tablesTop} w={700} title={`To-hit modifier by range in hexes (${entry.weapon === "lrm" && units.levelThree !== undefined ? `${units.levelThree.book}, p. ${String(listedLevel("part", `platoon:${entry.id}`, ruleset)?.page ?? 0)}` : `${units.citeBook === undefined ? "" : `${units.citeBook}, `}p. ${String(units.platoons.tablesPage)}`})`} head={["Hex", ...rows.map((_, hex) => String(hex))]} rows={[["Mod", ...rows.map(signed)]]} />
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
