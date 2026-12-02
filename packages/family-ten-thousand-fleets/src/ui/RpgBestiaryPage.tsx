// The bestiary: the life of the worlds the serial visits, with a stat line a character fight can use and a d6 table
// for each kind of ground. Everything here is read from data/bestiary, so a corrected number or a new creature is one
// data edit and shows up here, in the campaign and in the encounter rules at once.
import {
  ENCOUNTER_TABLES,
  LIFEFORMS,
  lifeformById,
  type Habitat,
  type LifeKind,
  type Lifeform,
} from "../data/bestiary";
import { rpgCampaignHref, rpgCodexHref, rpgRulesHref } from "./routes";
import { Link } from "react-router";

const KIND_LABELS: Readonly<Record<LifeKind, string>> = {
  flora: "Flora",
  fauna: "Fauna",
  xeno: "Xeno and hazard",
  people: "People",
};

const HABITAT_LABELS: Readonly<Record<Habitat, string>> = {
  jungle: "Jungle",
  estuary: "Estuary",
  highlands: "Highlands",
  station: "Station",
  city: "City",
  void: "Void",
};

const KINDS: readonly LifeKind[] = ["flora", "fauna", "xeno", "people"];

const signed = (value: number): string =>
  value > 0 ? `+${String(value)}` : String(value);

// Grouped once at load: the page used to filter the whole list again on every render.
const FORMS_BY_KIND: Readonly<Record<LifeKind, readonly Lifeform[]>> = {
  flora: LIFEFORMS.filter((form) => form.kind === "flora"),
  fauna: LIFEFORMS.filter((form) => form.kind === "fauna"),
  xeno: LIFEFORMS.filter((form) => form.kind === "xeno"),
  people: LIFEFORMS.filter((form) => form.kind === "people"),
};

export default function RpgBestiaryPage() {
  return (
    <div className="sr-page tkf">
      <h1>Bestiary</h1>
      <p className="tkf-lead">
        The life of Vidako, the stations, and the streets of San Teodoro: the
        death root of the Snarl, the tree cat in the canopy, the spiked terror
        and the flies that follow it, the herds and the named beast of the
        estuary, and the people a character meets in the city — Calle
        Infierno&apos;s gangers and rival cadets. Stat lines use the same Wounds
        and Defence a character sheet prints, so a fight in the campaign needs
        no second vocabulary.
      </p>

      <section className="tkf-section" aria-labelledby="rpg-bestiary-stat">
        <h2 id="rpg-bestiary-stat">How to read an entry</h2>
        <p>
          <strong>Wounds</strong> is what one creature or colony can take;{" "}
          <strong>Defence</strong> is what an attack must beat;{" "}
          <strong>Attack</strong> is what it does to a character, and the damage
          is Wounds. <strong>Reaction</strong> modifies the 2D6 that says how it
          opens, and <strong>morale</strong> modifies the check its survivors
          make at the first casualty. A swarm uses one track for the whole
          swarm, and small arms do it one Wound whatever the margin — bring
          fire.
        </p>
        <p className="tkf-hint">
          Entries marked provisional carry our numbers; the behaviour and the
          names are the capture&apos;s. Each entry cites the chapters it comes
          from.
        </p>
      </section>

      {KINDS.map((kind) => {
        const forms = FORMS_BY_KIND[kind];
        if (forms.length === 0) return null;
        return (
          <section
            className="tkf-section"
            key={kind}
            aria-labelledby={`rpg-bestiary-${kind}`}
          >
            <h2 id={`rpg-bestiary-${kind}`}>{KIND_LABELS[kind]}</h2>
            <div>
              <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table" aria-label={KIND_LABELS[kind]}>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Wounds</th>
                    <th scope="col">Defence</th>
                    <th scope="col">Attack</th>
                  </tr>
                </thead>
                <tbody>
                  {forms.map((form) => (
                    <tr key={form.id}>
                      <th scope="row">{form.name}</th>
                      <td>{String(form.wounds)}</td>
                      <td>{String(form.defence)}</td>
                      <td>
                        {form.attack === undefined ? "—" : form.attack.name}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>

            {forms.map((form) => (
              <details key={form.id} className="tkf-details">
                <summary>
                  <strong>{form.name}</strong> — {HABITAT_LABELS[form.habitat]},{" "}
                  {form.size} · {form.threat} threat · {form.encounter}
                  {form.provisional ? " (provisional)" : ""}
                </summary>
                <p>{form.notes}</p>
                <ul className="tkf-list">
                  {form.traits.map((trait) => (
                    <li key={trait.id}>
                      <strong>{trait.name}</strong> — {trait.effect}
                    </li>
                  ))}
                </ul>
                <p className="tkf-hint">
                  Chapters {form.chapters.join(", ")}. Initiative{" "}
                  {String(form.initiative)}. Reaction {signed(form.reaction)},
                  morale {signed(form.morale)}.
                  {form.attack === undefined
                    ? " It has no attack."
                    : ` ${form.attack.name}, ${form.attack.reach}.`}
                </p>
              </details>
            ))}
          </section>
        );
      })}

      <section className="tkf-section" aria-labelledby="rpg-bestiary-tables">
        <h2 id="rpg-bestiary-tables">Encounter tables</h2>
        <p>
          Roll a d6 for the ground the party is standing on. The count is what a
          table meets, not what it must fight: a herd is a herd until something
          spooks it.
        </p>
        {ENCOUNTER_TABLES.map((table) => (
          <div key={`${table.id}-wrap`}>
            <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table" key={table.id}>
              <caption>{table.name}</caption>
              <thead>
                <tr>
                  <th scope="col">d6</th>
                  <th scope="col">Result</th>
                  <th scope="col">Number</th>
                  <th scope="col">What it looks like</th>
                </tr>
              </thead>
              <tbody>
                {table.entries.map((entry) => (
                  <tr key={`${table.id}-${String(entry.roll)}`}>
                    <th scope="row">{String(entry.roll)}</th>
                    <td>{lifeformById(entry.lifeId)?.name ?? entry.lifeId}</td>
                    <td>{entry.count}</td>
                    <td>{entry.note}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        ))}
      </section>

      <div className="tkf-actions tkf-noprint">
        <Link className="tkf-button" to={rpgCampaignHref()}>
          Play the campaign
        </Link>
        <Link className="tkf-button tkf-button--quiet" to={rpgCodexHref()}>
          The codex
        </Link>
        <Link className="tkf-button tkf-button--quiet" to={rpgRulesHref()}>
          Read the rules
        </Link>
      </div>
    </div>
  );
}
