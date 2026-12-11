// The record sheet of a battle armor unit under an edition whose book lists fixed suits (BattleTech Master Rules, Revised Edition, pp. 63-71; the book's Battle Armor Record Form is at the back of it):
// our own drawing in the arrangement of that form, 1700 by 2200 units like the other Classic sheets. One block for the unit with its type, skills, movement, the weapon A and B lines, the salvo or shot boxes of
// each weapon that runs out, and a strip for each trooper (the suit's armor points and the trooper's own point, the last box the trooper); the Battle Armor Attack and Missiles tables with the row 12 the
// printed form leaves out, the leg, swarm and swarm hit location tables for a suit that makes those attacks, and the suit's notes with their pages. Every field is its own text and every long text is wrapped
// into lines inside its column. Every page is read from the entry data. Pure: it reads nothing but its props. Paper: white, black ink.
import { bookFormsOf } from "../../data/book-forms";
import { bvLabel } from "../../data/editions";
import { BV1_LEVEL_THREE } from "../../data/bv1";
import { asksLevels, listedUnits, rulesetOf } from "../../data/rulesets";
import { DEFAULT_LEVEL, levelRow } from "../../rules/levels";
import { battleValue, unitCost } from "../../rules/battlearmor/bv";
import type { BaRecord } from "../../rules/battlearmor/record";
import type { Catalog } from "../../rules/catalog";
import { costCiteText, listedPages, listedSuitBv1, suitEntryOf, suitMoveText, suitWeaponLines } from "../../rules/listed-units";
import { bandRows } from "../infantry/ListedInfantrySheet";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import SheetTable, { tableHeight } from "../sheet/SheetTable";
import { INK, squeeze } from "../sheet/text";
import WrappedText, { wrappedLines } from "../sheet/WrappedText";
import BookBaForm from "./BookBaForm";

const W = 1700;
const H = 2200;
const money = (n: number): string => n.toLocaleString("en-US");
const BOX = 58;

/** The sheet's facts as lines of text, for the page below the sheet and the sheet's own description. */
export function listedBaFacts(record: BaRecord, catalog: Catalog): string[] {
  const found = suitEntryOf(record);
  if (!found) return ["No suit is chosen."];
  const { suit, option } = found;
  const pages = listedPages(rulesetOf(record.editionId));
  const cost = unitCost(record, catalog);
  const bv = battleValue(record, catalog);
  const lines = suitWeaponLines(suit, option, catalog, record.editionId, record.troopers, record.techBase);
  const ruleset = rulesetOf(record.editionId);
  const three = listedUnits(ruleset)?.levelThree;
  const held = three === undefined ? [] : three.options.filter((o) => record.listed?.options?.includes(o.id) === true && o.for.includes("suit"));
  const costAt = cost.cite === undefined ? `p. ${String(pages?.cost ?? 0)}` : costCiteText(cost.cite, cost.optionCite, ruleset.rules?.book);
  const listedBv = listedUnits(ruleset) === undefined ? undefined : listedSuitBv1(record, listedUnits(ruleset)!);
  const bvAt = listedBv?.cites.some((c) => c.book === three?.book) === true ? `${three?.book ?? ""}, p. ${String(BV1_LEVEL_THREE.units.page)}` : `p. ${String(pages?.bv ?? 0)}`;
  // This book prints no Battle Value of any kind, so the line is left out and no stand-in stands in for one (design s.5).
  const bvName = bvLabel(record.editionId, "battlearmor");
  return [
    `${suit.name}, ${record.techBase === "clan" ? "Clan" : "Inner Sphere"} technology, ${String(record.troopers)} of ${String(suit.troopers)} troopers`,
    `Movement ${suitMoveText(suit, record.editionId)}; armor ${String(suit.armor)} points and the trooper's own; Gunnery ${String(record.skills.gunnery)}`,
    lines.length === 0 ? "No weapon set is chosen." : `Weapons: ${lines.map((l) => `${l.count > 1 ? `${String(l.count)} x ` : ""}${l.name} (damage ${l.damage}${l.range === "" ? "" : `, range ${l.range}`})`).join("; ")}`,
    `Cost ${cost.unpriced.length > 0 ? "not printed" : `${money(cost.total)} C-bills (${costAt})`}${bvName === undefined ? "" : `; ${bvName} ${bv.unvalued.length > 0 ? "not printed" : `${String(bv.total)} (${bvAt})`}`}`,
    ...(bv.notes ?? []),
    ...(asksLevels(ruleset) && three !== undefined ? [`Rules level: ${levelRow(record.rulesLevel ?? DEFAULT_LEVEL, ruleset).label}.${held.length === 0 ? "" : ` Special equipment: ${held.map((o) => o.name).join(", ")}.`}`] : []),
    ...suit.notes.map((n) => `${n.text} (p. ${String(n.page)})`),
  ];
}

// The unit block's columns: the weapon's name, its damage and its range, each wrapped into its own width.
const COLS = { name: { x: 40, max: 410 }, damage: { x: 470, max: 390 }, range: { x: 890, max: 260 } } as const;
const LINE = 30;

/** Blocks one under another from `start`, each as tall as `height` says: where each begins and where the stack ends. */
function stack<T>(items: readonly T[], start: number, height: (item: T) => number): { rows: { item: T; at: number }[]; end: number } {
  const rows: { item: T; at: number }[] = [];
  let at = start;
  for (const item of items) {
    rows.push({ item, at });
    at += height(item);
  }
  return { rows, end: at };
}

export default function ListedBaSheet({ record, catalog }: { record: BaRecord; catalog: Catalog }) {
  const ruleset = rulesetOf(record.editionId);
  const units = listedUnits(ruleset);
  const pages = listedPages(ruleset);
  const found = suitEntryOf(record);
  const name = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed battle armor";
  const facts = listedBaFacts(record, catalog);
  const label = `Record sheet of ${name}. ${facts.join(". ")}`;
  if (!units || !pages || !found || units.suits === undefined) {
    return (
      <svg className="bt-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif">
        <rect width={W} height={H} fill="#fff" />
        <text x={40} y={90} fontSize={64} fill={INK}>{name}</text>
        <text x={40} y={150} fontSize={30} fill={INK}>{facts[0]}</text>
      </svg>
    );
  }
  // The Compendium prints BattleArmor Record Sheets of its own (PDF page 145): that edition draws them, from the same suit data and facts. The Manual prints none and lists no suit.
  const forms = bookFormsOf(record.editionId);
  if (forms?.battleArmor !== undefined) {
    return (
      <BookBaForm
        form={forms.battleArmor} title={name} facts={facts} troopers={record.troopers} missiles={units.suits.missiles} direct={units.suits.attack} notes={record.notes.unit ?? ""}
        source={`${forms.book}: the sheets are on PDF page ${String(forms.battleArmor.page)}, the rules on pp. ${String(pages.suitsFrom)} to ${String(pages.antiMech.at(-1) ?? pages.suitsTo)}.`}
        aria={label}
      />
    );
  }
  const { suit, option } = found;
  const lines = suitWeaponLines(suit, option, catalog, record.editionId, record.troopers, record.techBase);
  const troopers = Math.max(1, Math.min(5, record.troopers));
  const boxes = suit.armor + 1;
  const left = 40;
  const rowH = 78;
  const cost = unitCost(record, catalog);
  const bv = battleValue(record, catalog);
  const bvShown = bvLabel(record.editionId, "battlearmor");
  const nameSize = Math.min(84, Math.floor(1020 / (Math.max(name.length, 1) * 0.62)));

  // Weapon rows: each takes as many lines as its longest column needs.
  const weapons = stack(
    lines.slice(0, 3).map((line, i) => {
      const text = `${line.count > 1 ? `${String(line.count)} x ` : ""}${line.name}`;
      return { line, text, i, n: Math.max(wrappedLines(text, 24, COLS.name.max).length, wrappedLines(line.damage, 24, COLS.damage.max).length, wrappedLines(line.range, 24, COLS.range.max).length) };
    }),
    540,
    (row) => row.n * LINE + 10,
  );
  // Salvo or shot boxes: one row for each weapon that runs out.
  const groups = lines.filter((l) => l.boxes > 0);
  const groupTop = weapons.end + 12;
  const stripTop = Math.max(700, groupTop + groups.length * 50 + 30);
  const stripEnd = stripTop + troopers * rowH + 40;

  // The notes: the suit's own, then how the Battle Value is read, then the player's.
  const noteTexts = [...suit.notes.map((n) => `${n.text} (p. ${String(n.page)})`), ...(bv.notes ?? [])];
  const noteTop = Math.max(1280, stripEnd + 60);
  const notes = stack(noteTexts, noteTop + 44, (text) => wrappedLines(text, 22, 1090).length * 28 + 8);
  const playerNote = record.notes.unit ?? "";

  // The right-hand tables: the attack and missile tables always, the leg and swarm tables for a suit that makes those attacks (the Undine the leg table alone).
  const leg = suit.antiMech || suit.legInWater === true;
  const swarm = suit.antiMech;
  const legAt = 1090;
  const swarmAt = legAt + (leg ? tableHeight(units.antiMech.leg.suit.length, 30) + 20 : 0);
  const hitAt = swarmAt + (swarm ? tableHeight(units.antiMech.swarm.suit.length, 30) + 20 : 0);
  const tableY = hitAt + (swarm ? tableHeight(units.antiMech.swarmHits.length, 30) + 20 : 0);
  const [legPage = 0, swarmPage = 0] = pages.antiMech;
  // The suits' pages: one page where the book prints them on one (The BattleTech Compendium, p. 46), a range where it spreads them.
  const suitsAt = pages.suitsFrom === pages.suitsTo ? `p. ${String(pages.suitsFrom)}` : `pp. ${String(pages.suitsFrom)} to ${String(pages.suitsTo)}`;

  return (
    <svg className="bt-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif">
      <rect width={W} height={H} fill="#fff" />
      <text className="bt-sheet__head" x={40} y={30 + nameSize * 0.8} fontSize={nameSize} fill={INK} {...squeeze(name, nameSize, 1100)}>{name}</text>
      <text x={42} y={170} fontSize={34} fontWeight={700} fill={INK}>Battle armor record form</text>
      <text x={42} y={206} fontSize={22} fill={INK}>{`${ruleset.rules?.name ?? ""}: the suits are on ${suitsAt}, the tables on p. ${String(units.suits!.tablesPage)}, the leg and swarm attacks on pp. ${String(legPage)} and ${String(swarmPage)}.`}</text>

      <rect x={30} y={250} width={1130} height={1840} rx={14} fill="none" stroke={INK} strokeWidth={4} />
      <text x={left} y={300} fontSize={30} fill={INK}>{`Type: ${suit.name} (${record.techBase === "clan" ? "Clan Point" : "Inner Sphere squad"})`}</text>
      <text x={left} y={346} fontSize={28} fill={INK}>{`Gunnery skill: ${String(record.skills.gunnery)}`}</text>
      <text x={left + 330} y={346} fontSize={28} fill={INK}>{`Troopers: ${String(record.troopers)} of ${String(suit.troopers)}`}</text>
      <text x={left} y={392} fontSize={28} fill={INK} {...squeeze(`Movement: ${suitMoveText(suit, record.editionId)}${suit.quad === true ? ", four-legged" : ""}`, 28, 1080)}>{`Movement: ${suitMoveText(suit, record.editionId)}${suit.quad === true ? ", four-legged" : ""}`}</text>
      <text x={left} y={438} fontSize={28} fill={INK}>{`${option === undefined ? "Weapon set: not chosen" : `Weapon set: ${option.name}`}`}</text>

      <text x={COLS.name.x} y={500} fontSize={26} fontWeight={700} fill={INK}>Weapon A and B</text>
      <text x={COLS.damage.x} y={500} fontSize={22} fontWeight={700} fill={INK}>Damage</text>
      <text x={COLS.range.x} y={500} fontSize={22} fontWeight={700} fill={INK}>Range S / M / L</text>
      {weapons.rows.map(({ item: { line, text, i }, at }) => (
        <g key={`${line.name}-${String(i)}`} data-weapon={i + 1}>
          <WrappedText x={COLS.name.x} y={at} size={24} max={COLS.name.max} lineHeight={LINE} text={text} />
          <WrappedText x={COLS.damage.x} y={at} size={24} max={COLS.damage.max} lineHeight={LINE} text={line.damage} data-col="damage" />
          <WrappedText x={COLS.range.x} y={at} size={24} max={COLS.range.max} lineHeight={LINE} text={line.range} data-col="range" />
        </g>
      ))}
      {groups.map((group, g) => {
        const gy = groupTop + g * 50;
        return (
          <g key={group.name} data-salvo-group={group.name}>
            <text x={left} y={gy + 24} fontSize={22} fill={INK} {...squeeze(group.name, 22, 480)}>{group.name}</text>
            {Array.from({ length: group.boxes }, (_, s) => (
              <rect key={s} data-salvo={s + 1} x={left + 520 + s * 48} y={gy} width={34} height={34} fill="#fff" stroke={INK} strokeWidth={3} />
            ))}
          </g>
        );
      })}

      {Array.from({ length: troopers }, (_, t) => {
        const ty = stripTop + t * rowH;
        return (
          <g key={t} data-trooper={t + 1}>
            <text x={left} y={ty + 40} fontSize={24} fill={INK}>{`Trooper ${String(t + 1)}`}</text>
            {Array.from({ length: boxes }, (_, b) => {
              // The armor points count down to 1 and the last box, 0, is the trooper's own point (our reading of the form's strip).
              const n = boxes - 1 - b;
              return (
                <g key={b}>
                  <rect x={190 + b * BOX} y={ty + 6} width={BOX - 4} height={52} fill={n === 0 ? "#ddd" : "#fff"} stroke={INK} strokeWidth={2} />
                  <text x={190 + b * BOX + (BOX - 4) / 2} y={ty + 42} fontSize={20} textAnchor="middle" fill={INK}>{String(n)}</text>
                </g>
              );
            })}
          </g>
        );
      })}
      <WrappedText x={left} y={stripEnd - 20} size={22} max={1090} lineHeight={26} text={`Each strip is ${String(suit.armor)} armor points and the trooper's own, the grey box numbered 0. Cross off a box for each point of damage.`} />

      <text x={left} y={noteTop} fontSize={28} fontWeight={700} fill={INK}>Notes</text>
      {notes.rows.map(({ item: text, at }) => (
        <WrappedText key={text} x={left} y={at} size={22} max={1090} lineHeight={28} text={text} />
      ))}
      {playerNote !== "" && <WrappedText x={left} y={notes.end + 20} size={24} max={1090} lineHeight={30} text={playerNote} />}
      <text x={left} y={2040} fontSize={28} fill={INK}>{cost.unpriced.length > 0 ? "Cost not printed" : `Cost ${money(cost.total)} C-bills (p. ${String(pages.cost)})`}</text>
      {bvShown !== undefined && <text x={left + 620} y={2040} fontSize={28} fill={INK}>{bv.unvalued.length > 0 ? `${bvShown} not printed` : `${bvShown} ${String(bv.total)} (p. ${String(pages.bv)})`}</text>}

      <SheetTable x={1190} y={250} w={480} title={`Battle armor attack (p. ${String(units.suits!.tablesPage)})`} head={["2D6", "1", "2", "3", "4", "5"]} rows={units.suits!.attack.map((row, i) => [String(i + 2), ...row.map(String)])} rowH={30} font={22} />
      <SheetTable x={1190} y={670} w={480} title={`Missiles hit (p. ${String(units.suits!.tablesPage)})`} head={["2D6", "2", "4", "6", "8", "10"]} rows={units.suits!.missiles.map((row, i) => [String(i + 2), ...row.map(String)])} rowH={30} font={22} />
      {leg && <SheetTable x={1190} y={legAt} w={480} title={`Leg attacks (p. ${String(legPage)})`} head={["Active", "To-hit"]} rows={bandRows(units.antiMech.leg.suit, 5)} rowH={30} font={22} />}
      {swarm && <SheetTable x={1190} y={swarmAt} w={480} title={`Swarm attacks (p. ${String(legPage)})`} head={["Active", "To-hit"]} rows={bandRows(units.antiMech.swarm.suit, 5)} rowH={30} font={22} />}
      {swarm && <SheetTable x={1190} y={hitAt} w={480} title={`Swarm hit location (p. ${String(swarmPage)})`} head={["2D6", "Location"]} rows={units.antiMech.swarmHits.map((loc, i) => [String(i + 2), loc])} rowH={30} font={22} />}
      {leg && <text x={1190} y={tableY + 14} fontSize={20} fill={INK}>Active: the troopers still fighting.</text>}
      {swarm && units.antiMech.swarm.proneOrImmobile !== undefined && <text x={1190} y={tableY + 40} fontSize={20} fill={INK}>{`Swarm: ${String(units.antiMech.swarm.proneOrImmobile)} against a prone or immobile 'Mech.`}</text>}
      {suit.legInWater === true && !swarm && <WrappedText x={1190} y={tableY + 40} size={20} max={480} lineHeight={26} text="Leg attacks only against a target in deep water." />}

      <text x={40} y={H - 40} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>{TRADEMARK_LINE}</text>
    </svg>
  );
}
