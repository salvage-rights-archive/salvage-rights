// The record sheet of a building under one of the older editions: the fields the book's own Installation Record Sheet carries (construction factor, hexes, levels, power plant, power
// amplifier, framework, heat sinks, armor, turret, turret armor, and a weapons list), laid out as our own plain form with no artwork. CityTech prints no sheet, so its form holds the
// building's type, CF, movement cost and modifiers and its weapons. Sits inside the page of BuildingSheetPage, which supplies the bar and the print button.
import { Link } from "react-router";
import type { Catalog } from "../../../rules/catalog";
import type { BuildingRecord } from "../../../rules/building/building";
import { checkLegacyBuilding, designOf, legacyTally, turretArmorPoints, typeFacts } from "../../../rules/building/legacy";
import { BUILDING_HOME, buildingEditorHref } from "../routes";

const number = (x: number) => (x + 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
const signed = (x: number) => (x > 0 ? `+${String(x)}` : String(x));
const ENGINE = { fusion: "Fusion", ice: "Internal combustion" } as const;

export default function LegacyBuildingSheet({ record, catalog }: { record: BuildingRecord; catalog: Catalog }) {
  const facts = typeFacts(record);
  const tally = legacyTally(record, catalog);
  const errors = checkLegacyBuilding(record, catalog).filter((f) => f.level === "error").length;
  const s = record.structure;
  const design = designOf(record);
  const title = `${record.name.chassis} ${record.name.model}`.trim() || (s?.classification === "gun-emplacement" ? "Unnamed gun emplacement" : "Unnamed building");
  const book = facts?.book;
  const c = book?.construction;
  const field = (label: string, value: string): [string, string] => [label, value];
  const rows: [string, string][] = [
    field("Edition", book?.label ?? record.editionId),
    field("Kind", s?.classification === "gun-emplacement" ? "Gun emplacement" : "Building"),
    field("Type", facts?.row.label ?? "unknown"),
    field("Construction Factor", String(s?.cf ?? 0)),
    field("Movement points to enter", String(facts?.row.mp ?? 0)),
    field("Piloting Skill Roll modifier", signed(facts?.row.piloting ?? 0)),
    field("Fire starting modifier", signed(facts?.row.fire ?? 0)),
    field("Levels", String(s?.levels ?? 1)),
    ...(c === undefined ? [] : [field("Number of hexes", String(s?.hexes.length ?? 1)), field("Basement levels", String(design.basement ?? 0))]),
    ...(tally === undefined
      ? design.engine === undefined
        ? []
        : [field("Energy source", design.engine === "fusion" ? "Fusion reactor" : "Gas engine with power amplifiers")]
      : [
          field("Power plant", tally.plant === undefined ? "None" : `${ENGINE[tally.plant.engine]}, rating ${String(tally.plant.rating)}, ${number(tally.plant.tons)} t`),
          field("Power amplifiers", `${number(tally.amplifierTons)} t`),
          field("Framework (internal structure)", `${number(tally.structureTons)} t`),
          field("Heat sinks", `${String(tally.sinks)} (${String(tally.heat)} heat points to cover)`),
          field("Armor (walls)", `${number(tally.wallTons)} t`),
          field("Turret", `${number(tally.turretTons)} t`),
          field("Turret armor", `${number(tally.turretArmorTons)} t, ${String(turretArmorPoints(record))} points`),
          field("Tons used", `${number(tally.total)} of ${number(tally.capacity)}`),
        ]),
  ];
  return (
    <div className="sr-page bt-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${title} record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={BUILDING_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs and buildings
          </Link>
          <Link className="bt-button bt-button--secondary" to={buildingEditorHref(record.id)}>
            Edit
          </Link>
          <button type="button" className="bt-button" onClick={() => { window.print(); }}>
            Print
          </button>
        </div>
        <p className="bt-hint">Print on Letter paper at actual size.</p>
        {errors > 0 && <p role="status">{`This building has ${String(errors)} rules ${errors === 1 ? "error" : "errors"}. The sheet shows it as saved.`}</p>}
      </div>
      <section className="bt-legacy-sheet" aria-label={`${title} record sheet`}>
        <table className="bt-sheet-text">
          <caption>{`${title}: building`}</caption>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
        <table className="bt-sheet-text">
          <caption>{`${title}: weapons and ammunition`}</caption>
          <thead>
            <tr><th scope="col">Item</th><th scope="col">Where</th><th scope="col">Tons</th></tr>
          </thead>
          <tbody>
            {record.mounts.length === 0 ? <tr><td colSpan={3}>Nothing mounted.</td></tr> : record.mounts.map((m) => {
              const arc = design.arcs?.[m.id];
              const where = m.turret === true ? "Turret" : arc === undefined ? "Fixed" : `Fixed, ${arc} arc`;
              const row = m.equipmentId === null ? undefined : (catalog.rowFor(m.equipmentId, record.editionId) ?? catalog.byId(m.equipmentId));
              const tons = typeof row?.tons === "number" ? number(row.tons) : "";
              return (
                <tr key={m.id}><td>{m.name}</td><td>{row?.kind === "weapon" ? where : ""}</td><td>{tons}</td></tr>
              );
            })}
          </tbody>
        </table>
        <p className="bt-hint">{`${book?.label ?? ""}: ${book === undefined ? "" : `${book.typesCite.book} p. ${String(book.typesCite.page)} gives the types and modifiers.`}`}</p>
      </section>
    </div>
  );
}
