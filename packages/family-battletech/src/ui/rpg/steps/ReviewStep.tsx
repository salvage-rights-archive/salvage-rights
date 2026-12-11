// The last step: what the choices add up to, where every point went, and the ways on (the record sheet, a unit's pilot).
import { Link } from "react-router";
import { characterPilotHref, characterSheetHref } from "../routes";
import { citeText } from "./common";
import type { StepProps } from "./common";

export default function ReviewStep({ built }: StepProps<"review">) {
  const { character } = built;
  const held = built.lines.filter((l) => (built.skills[l.key]?.raw ?? 0) > 0);
  return (
    <>
      <h3>Figures</h3>
      <dl className="rpg-derived">
        {built.derived
          .filter((d) => !d.id.startsWith("target-"))
          .map((d) => (
            <div key={d.id} data-derived={d.id}>
              <dt>{d.label}</dt>
              <dd>
                <strong>{d.value}</strong> <span className="bt-hint">{`${d.working} ${citeText(d.cite)}`}</span>
              </dd>
            </div>
          ))}
      </dl>
      <h3>Skills</h3>
      {held.length === 0 ? (
        <p>No skills yet.</p>
      ) : (
        <ul aria-label="Skills held">
          {held.map((l) => (
            <li key={l.key}>{`${l.label} ${l.rating}${l.resolution.kind === "target" ? `: roll ${String(l.resolution.target)}+` : ""}`}</li>
          ))}
        </ul>
      )}
      {built.budgets
        .filter((b) => b.lines.length > 0)
        .map((b) => (
          <div key={b.currency}>
            <h3>{`${b.name} spent`}</h3>
            <ul aria-label={`${b.name} spent`}>
              {b.lines.map((line, i) => (
                <li key={i}>{`${line.label}: ${String(line.amount)} ${line.currency}`}</li>
              ))}
            </ul>
          </div>
        ))}
      <p className="bt-actions">
        <Link className="bt-button" to={characterSheetHref(character.edition, character.id)}>
          View the record sheet
        </Link>
        <Link className="bt-button bt-button--secondary" to={characterPilotHref(character.edition, character.id)}>
          Use as a unit's pilot
        </Link>
      </p>
      <p className="bt-hint">The sheet and the pilot figures read the saved character: save first.</p>
    </>
  );
}
