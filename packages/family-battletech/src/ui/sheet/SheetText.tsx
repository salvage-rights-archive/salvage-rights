// The sheet's content as text, for a screen reader: the 'Mech data as a list of terms, the inventory as a table, and the
// armor and structure points of each location as a list. Visually hidden, and not printed.
import { fighterArc } from "../../data/lam-tables";
import { EMPTY_SLOT } from "../../data/sheet";
import { mapsheetsText } from "../../rules/catalog";
import { bracketed } from "./facts";
import type { SheetFacts } from "./facts";
import { armorText, structureText } from "./Diagrams";

/** `heading` names this copy when several sheets share a page (a force prints them all), so each landmark has its own name. */
export default function SheetText({ facts, record, marks = [], heading = "The record sheet as text" }: { facts: SheetFacts; record: { id: string }; marks?: [string, string][]; heading?: string }) {
  const id = `sheet-text-${record.id}`;
  const terms: [string, string][] = [
    ["Type", facts.title],
    ["Walking", bracketed(facts.walk, facts.walkBest)],
    ["Running", bracketed(facts.run, facts.runBest)],
    ["Jumping", facts.jump],
    ...(facts.lamMovement?.airMech === undefined ? [] : [["AirMech movement", facts.lamMovement.airMech] as [string, string]]),
    ...(facts.lamMovement === undefined ? [] : [["Fighter movement", facts.lamMovement.fighter] as [string, string]]),
    ...(facts.movementNote === undefined ? [] : [["Movement taken off", facts.movementNote] as [string, string]]),
    ["Tonnage", facts.tons],
    ...(facts.techBase === undefined ? [] : [["Tech base", facts.techBase] as [string, string]]),
    ...(facts.podSpace === undefined ? [] : [["Pod space", facts.podSpace] as [string, string]]),
    ["Rules edition", facts.edition],
    ...(facts.gothic ? [["Game", "BattleTech: Gothic"] as [string, string]] : []),
    ...(facts.level === undefined ? [] : [["Rules level", facts.level] as [string, string]]),
    ...(facts.frankenmech ? [["Build", "FrankenMech, built from donor parts"] as [string, string]] : []),
    ...(facts.year === undefined ? [] : [["Year", facts.year] as [string, string]]),
    ...(facts.engine === undefined ? [] : [["Engine", facts.engine] as [string, string]]),
    ...(facts.gothic ? ([["Frayed MechWarrior", "check box"], ...(facts.gothic.handler ? [["Handler", "check box"]] : []), ...(facts.gothic.searchlight ? [["Searchlight", "check box"]] : [])] as [string, string][]) : []),
    ["Heat sinks", facts.heatSinks.summary],
    ...(facts.engineHeatNote === undefined ? [] : [["Engine heat", facts.engineHeatNote] as [string, string]]),
    ...(facts.bvLabel === undefined || facts.battleValue === undefined ? [] : [[facts.bvLabel, `${facts.battleValue}${facts.battleValueDerived === undefined ? "" : ` (derived: ${facts.battleValueDerived})`} (${facts.battleValueFrom ?? ""})`] as [string, string]]),
    ...(facts.combat === undefined ? [] : [
      [facts.combat.label, facts.combat.value === "" ? "no figure typed" : facts.combat.value] as [string, string],
      ["Cost", `${facts.combat.cost} C-bills`] as [string, string],
    ]),
    ...(facts.battleValueBeside === undefined ? [] : [["Battle Value, older edition", facts.battleValueBeside] as [string, string]]),
    ...(facts.battleValueNote === undefined ? [] : [["Battle Value note", facts.battleValueNote.full] as [string, string]]),
    ...(facts.quirks === undefined ? [] : [["Quirks", facts.quirks.line] as [string, string]]),
    ...(facts.specialRules === undefined ? [] : [[facts.specialRules.title, facts.specialRules.lines.join(" ")] as [string, string]]),
    ...(facts.tier === undefined ? [] : [["Play tier", facts.tier] as [string, string]]),
    ...(facts.alternativeRules === undefined ? [] : [["Alternative rules", facts.alternativeRules.map((rule) => rule.full).join("; ")] as [string, string]]),
    ...marks,
  ];
  const slots = facts.layout.supported ? facts.layout.locations : [];
  return (
    <section className="sr-visually-hidden bt-sheet-text" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{heading}</h2>
      <dl>
        {terms.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <table>
        <caption>Weapons and equipment inventory</caption>
        <thead>
          <tr>
            {["Qty", "Type", "Loc", "Ht", "Dmg", "Min", "Sht", "Med", "Lng", ...(facts.lamSheet === undefined ? [] : ["Aero"])].map((heading) => (
              <th key={heading} scope="col">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {facts.inventory.map((line, index) => (
            <tr key={index}>
              <td>{line.sub ? "" : line.qty}</td>
              <td>{line.name}</td>
              <td>{line.location}</td>
              <td>{line.heat}</td>
              <td>{line.damage}</td>
              {line.mapsheets === undefined ? (
                <>
                  <td>{line.min}</td>
                  <td>{line.short}</td>
                  <td>{line.medium}</td>
                  <td>{line.long}</td>
                </>
              ) : (
                <td colSpan={4}>{mapsheetsText(line.mapsheets)}</td>
              )}
              {facts.lamSheet !== undefined && <td>{line.sub ? "" : fighterArc(line.location)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {facts.heatKey !== undefined && <p>{facts.heatKey}</p>}
      {facts.ammo && <p>{`Ammo: ${facts.ammo}`}</p>}
      <h3>Armor points</h3>
      <ul>
        {facts.points.map((p) => (
          <li key={p.code}>{armorText(p)}</li>
        ))}
      </ul>
      <h3>Structure points</h3>
      <ul>
        {facts.points.map((p) => (
          <li key={p.code}>{structureText(p)}</li>
        ))}
      </ul>
      {slots.length > 0 && (
        <>
          <h3>Critical slots</h3>
          <ul>
            {slots.map((code) => (
              <li key={code}>
                {`${facts.points.find((p) => p.code === code)?.name ?? code}: ${(facts.layout.slots[code] ?? []).map((cell) => (cell.kind === "empty" ? EMPTY_SLOT : ((cell.mountId === undefined ? undefined : facts.ammoSlots.get(cell.mountId)) ?? cell.label))).join(", ")}`}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
