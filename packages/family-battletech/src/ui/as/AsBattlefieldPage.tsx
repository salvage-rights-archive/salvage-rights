import { Link } from "react-router";
import { AS_SCAS } from "../../data/as-abilities";
import { AS_AUGMENTATIONS, AS_COMPANION_OPTIONS, AS_QUIRKS } from "../../data/as-companion";
import type { CompanionNote } from "../../data/as-companion";
import { AS_SCA_INFO } from "../../data/as-sca-info";
import { offersOptional } from "../../rules/as-aids";
import { calculatorsFor } from "../../rules/as-battlefield";
import { CALC_GROUPS } from "../../rules/as-calc";
import { playLevel } from "../../rules/as-force";
import { PagePart, PageTabs } from "../frame/PageTabs";
import AsPlayFilter from "./AsPlayFilter";
import CalculatorCard from "./CalculatorCard";
import { usePlaySettings } from "./playSettings";

/** A closed list of rules that need no sum, each with its page in the Companion. */
function Notes({ title, list, extra }: { title: string; list: readonly CompanionNote[]; extra?: (note: CompanionNote) => string }) {
  return (
    <details>
      <summary>{title}</summary>
      <ul>
        {list.map((n) => (
          <li key={n.id}>
            <strong>{`${n.name}${extra ? extra(n) : ""}, p. ${String(n.page)}`}</strong>
            {`: ${n.text}`}
          </li>
        ))}
      </ul>
    </details>
  );
}

const QUIRK_COST = new Map(AS_QUIRKS.map((q) => [q.id, typeof q.cost === "number" && q.cost > 0 ? `+${String(q.cost)}` : String(q.cost)]));

/**
 * The Alpha Strike rules that need the table itself: terrain, buildings, artillery, aircraft and the operations around a battle. Each is a
 * calculator from rules/as-battlefield.ts. The play setting decides whether the optional ones show. Nothing here is saved.
 */
export default function AsBattlefieldPage() {
  const { filter } = usePlaySettings();
  const optional = offersOptional(playLevel(filter));
  const calculators = calculatorsFor(optional);
  return (
    <div className="sr-page">
      <h1>Alpha Strike battlefield rules</h1>
      <p>
        <Link to="/battletech/alpha-strike/home">Back to the Alpha Strike page</Link>
        {" | "}
        <Link to="/battletech/alpha-strike/aids">To-hit calculator and tables</Link>
      </p>
      <p>Open a rule, answer what it asks from your table, and read the result. The dice are yours to roll, or press Roll.</p>
      <section className="bt-section" aria-labelledby="as-battlefield-rules">
        <h2 id="as-battlefield-rules">Play setting</h2>
        <p className="bt-hint">{`The same setting as on the Alpha Strike page. ${optional ? "The optional rules show." : "The optional rules show from Advanced up."}`}</p>
        <AsPlayFilter rulesOnly />
      </section>
      <PageTabs label="Rules for">
        {CALC_GROUPS.flatMap((group) => {
          const list = calculators.filter((c) => c.group === group.id);
          return list.length === 0
            ? []
            : [
                <PagePart key={group.id} id={group.id} name={group.name}>
                  <section className="bt-section" aria-labelledby={`as-battlefield-${group.id}`}>
                    <h2 id={`as-battlefield-${group.id}`}>{group.name}</h2>
                    <p className="bt-hint">{group.about}</p>
                    {list.map((calc) => (
                      <CalculatorCard key={calc.id} calc={calc} />
                    ))}
                  </section>
                </PagePart>,
              ];
        })}
        {optional && (
          <PagePart id="quirks" name="Quirks and options">
            <section className="bt-section" aria-labelledby="as-battlefield-companion">
              <h2 id="as-battlefield-companion">Design quirks and other options</h2>
              <p className="bt-hint">From the Alpha Strike Companion, with its errata v1.6, in our words. Every unit of a model has the same quirks. Balance a good quirk with bad ones worth as many points or more. The quirks that change a roll are also under Attack options.</p>
              <Notes title="Good design quirks" list={AS_QUIRKS.filter((q) => q.bad !== true)} extra={(n) => ` (${QUIRK_COST.get(n.id) ?? ""})`} />
              <Notes title="Bad design quirks" list={AS_QUIRKS.filter((q) => q.bad === true)} extra={(n) => ` (${QUIRK_COST.get(n.id) ?? ""})`} />
              <Notes title="Augmented warriors" list={AS_AUGMENTATIONS} />
              <Notes title="Other options and unit types" list={AS_COMPANION_OPTIONS} />
            </section>
          </PagePart>
        )}
        <PagePart id="commands" name="Command abilities">
          <section className="bt-section" aria-labelledby="as-battlefield-commands">
            <h2 id="as-battlefield-commands">Special command abilities</h2>
            <p className="bt-hint">What each ability of a force does, in our words, with its page in the Commander's Edition. Choose them on the force's own page.</p>
            <details>
              <summary>Show the abilities</summary>
              <ul>
                {AS_SCAS.map((s) => (
                  <li key={s.id}>
                    <strong>{`${s.name}, p. ${String(s.page)}`}</strong>
                    {`: ${AS_SCA_INFO[s.id] ?? ""}`}
                  </li>
                ))}
              </ul>
            </details>
          </section>
        </PagePart>
      </PageTabs>
    </div>
  );
}
