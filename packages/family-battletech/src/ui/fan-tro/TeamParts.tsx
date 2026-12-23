// What the Fan TROs tell of the team's own units: their figures, notes and sections.
import type { FanTroUnit } from "../../data/fan-tro";
import { Fields } from "./ArchaeologyEntries";
import "./fan-tro.scss";

export function TeamUnit({ unit }: { unit: FanTroUnit }) {
  return (
    <>
      <p>{unit.summary}</p>
      <Fields fields={unit.fields} />
      {unit.sections?.map((section) => (
        <section key={section.heading} className="ft-unit__section">
          <h2>{section.heading}</h2>
          <p>{section.text}</p>
        </section>
      ))}
      {unit.notes !== undefined && (
        <ul className="ft-notes">
          {unit.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </>
  );
}
