// The record sheet of a battle armor unit under an edition whose book lists fixed suits (BattleTech Master Rules, Revised Edition, pp. 63-71; the book's Battle Armor Record Form is at the back of it):
// our own drawing in the arrangement of that form, 1700 by 2200 units like the other Classic sheets. One block for the unit with its type, skills, movement, weapon A and B lines, the salvo boxes of a
// suit that carries an SRM-2, and a strip for each trooper (the suit's armor points and the trooper's own point, the last box the trooper); the Battle Armor Attack and Missiles tables with the row 12
// the printed form leaves out, the leg, swarm and swarm hit location tables, and the suit's notes with their pages. Pure: it reads nothing but its props. Paper: white, black ink.
import { bvLabel } from "../../data/editions";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { battleValue, unitCost } from "../../rules/battlearmor/bv";
import type { BaRecord } from "../../rules/battlearmor/record";
import type { Catalog } from "../../rules/catalog";
import { suitEntryOf, suitMoveText, suitWeaponLines } from "../../rules/listed-units";
import { bandRows } from "../infantry/ListedInfantrySheet";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import SheetTable from "../sheet/SheetTable";
import { INK, squeeze } from "../sheet/text";

const W = 1700;
const H = 2200;
const money = (n: number): string => n.toLocaleString("en-US");
const BOX = 58;

/** The salvo boxes a suit's sheet carries: two for a suit with an SRM-2 launcher, which fires its two salvos of two missiles once each (p. 63). */
export const salvoBoxes = (weaponNames: readonly string[]): number => (weaponNames.some((n) => /SRM[- ]?2/.test(n)) ? 2 : 0);

/** The sheet's facts as lines of text, for the page below the sheet and the sheet's own description. */
export function listedBaFacts(record: BaRecord, catalog: Catalog): string[] {
  const found = suitEntryOf(record);
  if (!found) return ["No suit is chosen."];
  const { suit, option } = found;
  const cost = unitCost(record, catalog);
  const bv = battleValue(record, catalog);
  const lines = suitWeaponLines(suit, option, catalog, record.editionId);
  return [
    `${suit.name}, ${suit.techBase === "clan" ? "Clan" : "Inner Sphere"} technology, ${String(record.troopers)} of ${String(suit.troopers)} troopers`,
    `Movement ${suitMoveText(suit)}; armor ${String(suit.armor)} points and the trooper's own; Gunnery ${String(record.skills.gunnery)}`,
    lines.length === 0 ? "No weapon set is chosen." : `Weapons: ${lines.map((l) => `${l.count > 1 ? `${String(l.count)} x ` : ""}${l.name} (damage ${l.damage}${l.range === "" ? "" : `, range ${l.range}`})`).join("; ")}`,
    `Cost ${cost.unpriced.length > 0 ? "not printed" : `${money(cost.total)} C-bills`}; ${bvLabel(record.editionId, "battlearmor")} ${bv.unvalued.length > 0 ? "not printed" : String(bv.total)}`,
    ...suit.notes.map((n) => `${n.text} (p. ${String(n.page)})`),
  ];
}

export default function ListedBaSheet({ record, catalog }: { record: BaRecord; catalog: Catalog }) {
  const ruleset = rulesetOf(record.editionId);
  const units = listedUnits(ruleset);
  const found = suitEntryOf(record);
  const name = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed battle armor";
  const facts = listedBaFacts(record, catalog);
  const label = `Record sheet of ${name}. ${facts.join(". ")}`;
  if (!units || !found) {
    return (
      <svg className="bt-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif">
        <rect width={W} height={H} fill="#fff" />
        <text x={40} y={90} fontSize={64} fill={INK}>{name}</text>
        <text x={40} y={150} fontSize={30} fill={INK}>{facts[0]}</text>
      </svg>
    );
  }
  const { suit, option } = found;
  const lines = suitWeaponLines(suit, option, catalog, record.editionId);
  const salvos = salvoBoxes(lines.map((l) => l.name));
  const troopers = Math.max(1, Math.min(5, record.troopers));
  const boxes = suit.armor + 1;
  const left = 40;
  const stripTop = 700;
  const rowH = 78;
  const cost = unitCost(record, catalog);
  const bv = battleValue(record, catalog);
  const nameSize = Math.min(84, Math.floor(1020 / (Math.max(name.length, 1) * 0.62)));
  return (
    <svg className="bt-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif">
      <rect width={W} height={H} fill="#fff" />
      <text className="bt-sheet__head" x={40} y={30 + nameSize * 0.8} fontSize={nameSize} fill={INK} {...squeeze(name, nameSize, 1100)}>{name}</text>
      <text x={42} y={170} fontSize={34} fontWeight={700} fill={INK}>Battle armor record form</text>
      <text x={42} y={206} fontSize={22} fill={INK}>{`${ruleset.rules?.name ?? ""}: the suits are on pp. 63 to 71, the tables on p. 63, the leg and swarm attacks on pp. 72 and 73.`}</text>

      <rect x={30} y={250} width={1130} height={1840} rx={14} fill="none" stroke={INK} strokeWidth={4} />
      <text x={left} y={300} fontSize={30} fill={INK}>{`Type: ${suit.name} (${suit.techBase === "clan" ? "Clan Point" : "Inner Sphere squad"})`}</text>
      <text x={left} y={346} fontSize={28} fill={INK}>{`Gunnery skill: ${String(record.skills.gunnery)}      Troopers: ${String(record.troopers)} of ${String(suit.troopers)}`}</text>
      <text x={left} y={392} fontSize={28} fill={INK} {...squeeze(`Movement: ${suitMoveText(suit)}${suit.quad === true ? ", four-legged" : ""}`, 28, 1080)}>{`Movement: ${suitMoveText(suit)}${suit.quad === true ? ", four-legged" : ""}`}</text>
      <text x={left} y={438} fontSize={28} fill={INK}>{`${option === undefined ? "Weapon set: not chosen" : `Weapon set: ${option.name}`}`}</text>

      <text x={left} y={500} fontSize={26} fontWeight={700} fill={INK}>Weapon A and B</text>
      {[["Dmg", 620], ["Range S / M / L", 840]].map(([h, hx]) => (
        <text key={String(h)} x={Number(hx)} y={500} fontSize={22} fontWeight={700} fill={INK}>{String(h)}</text>
      ))}
      {lines.slice(0, 3).map((line, i) => {
        const text = `${line.count > 1 ? `${String(line.count)} x ` : ""}${line.name}`;
        return (
          <g key={`${line.name}-${String(i)}`}>
            <text x={left} y={540 + i * 40} fontSize={24} fill={INK} {...squeeze(text, 24, 560)}>{text}</text>
            <text x={620} y={540 + i * 40} fontSize={24} fill={INK} {...squeeze(line.damage, 24, 200)}>{line.damage}</text>
            <text x={840} y={540 + i * 40} fontSize={24} fill={INK} {...squeeze(line.range, 24, 300)}>{line.range}</text>
          </g>
        );
      })}
      {salvos > 0 &&
        Array.from({ length: salvos }, (_, s) => (
          <g key={s} data-salvo={s + 1}>
            <rect x={left + s * 220} y={652 - 20} width={34} height={34} fill="#fff" stroke={INK} strokeWidth={3} />
            <text x={left + s * 220 + 46} y={652 + 8} fontSize={24} fill={INK}>{`Salvo ${String(s + 1)}`}</text>
          </g>
        ))}

      {Array.from({ length: troopers }, (_, t) => {
        const y = stripTop + t * rowH;
        return (
          <g key={t} data-trooper={t + 1}>
            <text x={left} y={y + 40} fontSize={24} fill={INK}>{`Trooper ${String(t + 1)}`}</text>
            {Array.from({ length: boxes }, (_, b) => {
              // The armor points count down to 1 and the last box, 0, is the trooper's own point (our reading of the form's strip, p. 11).
              const n = boxes - 1 - b;
              return (
                <g key={b}>
                  <rect x={190 + b * BOX} y={y + 6} width={BOX - 4} height={52} fill={n === 0 ? "#ddd" : "#fff"} stroke={INK} strokeWidth={2} />
                  <text x={190 + b * BOX + (BOX - 4) / 2} y={y + 42} fontSize={20} textAnchor="middle" fill={INK}>{n === 0 ? "00" : String(n)}</text>
                </g>
              );
            })}
          </g>
        );
      })}
      <text x={left} y={stripTop + troopers * rowH + 40} fontSize={22} fill={INK}>{`Each strip is ${String(suit.armor)} armor points and the trooper's own, the grey box. Cross off a box for each point of damage.`}</text>

      <text x={left} y={1280} fontSize={28} fontWeight={700} fill={INK}>Notes</text>
      {suit.notes.map((note, i) => (
        <text key={note.text} x={left} y={1324 + i * 36} fontSize={22} fill={INK} {...squeeze(`${note.text} (p. ${String(note.page)})`, 22, 1090)}>{`${note.text} (p. ${String(note.page)})`}</text>
      ))}
      <text x={left} y={1324 + suit.notes.length * 36 + 20} fontSize={24} fill={INK}>{record.notes.unit ?? ""}</text>
      <text x={left} y={2040} fontSize={28} fill={INK}>{`Cost ${cost.unpriced.length > 0 ? "not printed" : `${money(cost.total)} C-bills`}      ${bvLabel(record.editionId, "battlearmor")} ${bv.unvalued.length > 0 ? "not printed" : String(bv.total)}`}</text>

      <SheetTable x={1190} y={250} w={480} title="Battle armor attack (p. 63)" head={["2D6", "1", "2", "3", "4", "5"]} rows={units.suits.attack.map((row, i) => [String(i + 2), ...row.map(String)])} rowH={30} font={22} />
      <SheetTable x={1190} y={670} w={480} title="Missiles hit (p. 63)" head={["2D6", "2", "4", "6", "8", "10"]} rows={units.suits.missiles.map((row, i) => [String(i + 2), ...row.map(String)])} rowH={30} font={22} />
      <SheetTable x={1190} y={1090} w={480} title="Leg attacks (p. 72)" head={["Active", "To-hit"]} rows={bandRows(units.antiMech.leg.suit, 5)} rowH={30} font={22} />
      <SheetTable x={1190} y={1290} w={480} title="Swarm attacks (p. 72)" head={["Active", "To-hit"]} rows={bandRows(units.antiMech.swarm.suit, 5)} rowH={30} font={22} />
      <SheetTable x={1190} y={1470} w={480} title="Swarm hit location (p. 73)" head={["2D6", "Location"]} rows={units.antiMech.swarmHits.map((loc, i) => [String(i + 2), loc])} rowH={30} font={22} />
      <text x={1190} y={1910} fontSize={20} fill={INK}>Active: the troopers still fighting.</text>
      <text x={1190} y={1936} fontSize={20} fill={INK}>{`Swarm: ${String(units.antiMech.swarm.proneOrImmobile)} against a prone or immobile 'Mech.`}</text>

      <text x={40} y={H - 40} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>{TRADEMARK_LINE}</text>
    </svg>
  );
}
