// The wargame figures a conversion gives, each with the sum in words and the book and page it comes from.
import { useEffect, useState } from "react";
import type { Cite, Conversion, Figure } from "../../rpg/types";
import { num } from "../../rpg/types";

const citeText = (cites: readonly Cite[]): string => cites.map((c) => `${c.book}, ${c.page}`).join("; ");

/** The one line read out when the figures settle. */
export const headline = (c: Conversion): string => `Gunnery ${num(c.gunnery.value)}, Piloting ${num(c.piloting.value)}, Alpha Strike Skill ${num(c.alphaStrike.value)}.`;

function FigureRow({ name, figure }: { name: string; figure: Figure }) {
  return (
    <div className="rpg-figure" data-figure={name}>
      <dt>{name}</dt>
      <dd>
        <strong className="rpg-figure__value">{num(figure.value)}</strong>
        <span className="rpg-figure__working">{figure.working}</span>
        <span className="bt-hint rpg-figure__cite">{`Source: ${citeText(figure.cite)}.`}</span>
      </dd>
    </div>
  );
}

export default function Figures({ conversion }: { conversion: Conversion }) {
  // Read out once the figures have settled for a moment, not on every key.
  const summary = headline(conversion);
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnnounced(summary);
    }, 800);
    return () => {
      clearTimeout(timer);
    };
  }, [summary]);
  return (
    <>
      <p className="sr-visually-hidden" role="status">
        {announced}
      </p>
      <dl className="rpg-figures">
        <FigureRow name="Gunnery" figure={conversion.gunnery} />
        <FigureRow name="Piloting" figure={conversion.piloting} />
        <FigureRow name="Alpha Strike Skill" figure={conversion.alphaStrike} />
      </dl>
      {conversion.weapons !== undefined && (
        <>
          <h4 id="rpg-weapons">Gunnery for each weapon type</h4>
          <ul aria-labelledby="rpg-weapons" className="rpg-weapons">
            {conversion.weapons.map((w) => (
              <li key={w.id} data-weapon={w.id}>
                {`${w.label}: Gunnery ${num(w.figure.value)}${w.onSheet ? " (this one goes on the unit's sheet)" : ""}. ${w.figure.working}`}
              </li>
            ))}
          </ul>
        </>
      )}
      {conversion.notes.length > 0 && (
        <>
          <h4 id="rpg-notes">Notes</h4>
          <ul aria-labelledby="rpg-notes" className="rpg-notes">
            {conversion.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
