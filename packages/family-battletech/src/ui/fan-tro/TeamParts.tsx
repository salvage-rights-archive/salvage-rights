// What the Fan TROs tell of the team's own units: their figures, notes and sections.
import type { FanTroIdea, FanTroUnit } from "../../data/fan-tro";
import { Fields } from "./ArchaeologyEntries";
import "./fan-tro.scss";

function Idea({ idea }: { idea: FanTroIdea }) {
  return (
    <section className="ft-unit__section">
      <h2>Whose idea it was, and how we used it</h2>
      <p>{`This is our own version of the ${idea.original} by ${idea.designer}. The idea is theirs; the finished unit is ours, not the original.`}</p>
      <p>
        <strong>Why we built it:</strong> {idea.why}
      </p>
      <p>
        <strong>What we kept:</strong> {idea.kept}
      </p>
      <p>
        <strong>What is ours:</strong> {idea.ours}
      </p>
      <p>If this began as your design and you still have the sheet, tell us. We will gladly put the real one in its place.</p>
    </section>
  );
}

export function TeamUnit({ unit }: { unit: FanTroUnit }) {
  return (
    <>
      <p>{unit.summary}</p>
      {unit.idea !== undefined && <Idea idea={unit.idea} />}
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
