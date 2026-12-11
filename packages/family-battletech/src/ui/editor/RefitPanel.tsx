// The refit panel: what the changes since the last save would be if they were made to a built 'Mech, in the book's classes A to F (rules/refit.ts).
// It shows the class of the whole job, the time multiplier and skill modifier the book gives, the quality loss and the time, with and without a
// refit kit, then each piece of work with its class and page. Where the book gives no rule it says so and does not guess.
import { useDeferredValue, useMemo } from "react";
import type { Catalog } from "../../rules/catalog";
import type { MechRecord } from "../../rules/mech";
import { REFIT_KIT, classifyRefit, refitSubjectOf, type RefitReport } from "../../rules/refit";
import { citation } from "./FindingsPanel";

const number = (n: number): string => n.toLocaleString("en-US");
const signed = (n: number): string => (n > 0 ? `+${String(n)}` : n < 0 ? `−${String(-n)}` : "0");
/** Minutes with the hours and days they come to, to the minute. */
export function minutesText(minutes: number): string {
  const whole = Math.round(minutes);
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;
  const text = hours === 0 ? `${String(rest)} min` : `${number(hours)} h${rest === 0 ? "" : ` ${String(rest)} min`}`;
  return `${number(whole)} minutes (${text})`;
}

const qualityText = (r: RefitReport): string => (r.qualityDrop === 1 ? "Loses one level at once" : "None at once");

export default function RefitPanel({ before, after, catalog }: { before: MechRecord; after: MechRecord; catalog: Catalog }) {
  const deferred = useDeferredValue(after);
  const reports = useMemo(() => {
    const was = refitSubjectOf(before, catalog);
    const is = refitSubjectOf(deferred, catalog);
    return { plain: classifyRefit(was, is), kit: classifyRefit(was, is, { kit: true }) };
  }, [before, deferred, catalog]);
  const { plain, kit } = reports;
  if (!plain.changed && plain.leftToPlayers.length === 0) return null;
  const rows: { head: string; value: (r: RefitReport) => string }[] = [
    { head: "Class", value: (r) => `${r.cls ?? ""}, ${r.type?.toLowerCase() ?? ""} work` },
    { head: "Time multiplier", value: (r) => `×${String(r.multiplier ?? "")}` },
    { head: "Skill check modifier", value: (r) => signed(r.modifier ?? 0) },
    { head: "Quality rating", value: qualityText },
    { head: "Replacement time", value: (r) => minutesText(r.baseMinutes) },
    { head: "Time to refit", value: (r) => minutesText(r.minutes ?? 0) },
    { head: "Time if the check fails", value: (r) => minutesText(r.minutesOnFailure ?? 0) },
  ];
  const first = plain.cls;
  return (
    <section className="bt-panel bt-refit" aria-labelledby="bt-refit-heading">
      <h2 id="bt-refit-heading">Refit class</h2>
      {plain.changed ? (
        <>
          <p role="status">{`If these changes were made to a built 'Mech, the refit is Class ${first ?? ""}, the highest class of any change (${citation({ book: "Campaign Operations", page: 211 })}).`}</p>
          <div className="bt-compare__scroll" tabIndex={0} role="region" aria-label="Refit class, with and without a refit kit">
            <table>
              <caption className="sr-visually-hidden">The refit class, modifiers and time, with and without a refit kit</caption>
              <thead>
                <tr>
                  <td />
                  <th scope="col">No kit</th>
                  <th scope="col">With a refit kit</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.head}>
                    <th scope="row">{row.head}</th>
                    <td>{row.value(plain)}</td>
                    <td>{row.value(kit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="bt-hint">
            {`The skill check also takes the modifiers of the Maintenance, Repair and Salvage table (Campaign Operations, pp. 192-194). A kit halves the multiplier, takes ${String(-REFIT_KIT.modifier)} off the check, spares the quality loss and lowers engine work from E to D; it costs its parts plus 10 percent (${citation({ book: "Campaign Operations", page: 212 })}). The book gives no other price for a refit. Extra time and rush jobs are the players' choice.`}
          </p>
          <h3>Each change, in the book's classes</h3>
          <ul className="bt-list bt-refit__works">
            {plain.works.map((work, index) => (
              <li key={`${work.id}-${String(index)}`}>
                <span>{`Class ${work.cls}: ${work.label}`}</span> <span className="bt-finding__cite">{citation(work.cite)}</span>
                {work.minutes > 0 && <span className="bt-hint">{` ${number(work.minutes)} min`}</span>}
                {work.reading && <span className="bt-hint">{` ${work.reading}`}</span>}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p role="status">Nothing the book counts as a refit differs from the saved 'Mech.</p>
      )}
      {plain.notes.length > 0 && (
        <ul className="bt-list">
          {plain.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {plain.leftToPlayers.length > 0 && (
        <>
          <h3>The book leaves this to the players</h3>
          <ul className="bt-list">
            {plain.leftToPlayers.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
