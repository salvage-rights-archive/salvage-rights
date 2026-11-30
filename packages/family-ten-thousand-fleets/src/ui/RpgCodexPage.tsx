// The codex: the setting as a player needs it, grouped the way a table asks for it — polities, worlds, houses,
// honours, institutions, customs, technology and ships. Each entry names its chapters, so a table can check the
// record instead of trusting the summary.
import { Link } from "react-router";
import { CATEGORY_LABELS, LORE, loreIn, type LoreCategory } from "../data/lore";
import { rpgBestiaryHref, rpgCampaignHref, rpgRulesHref } from "./routes";

const ORDER: readonly LoreCategory[] = [
  "polity",
  "world",
  "house",
  "honour",
  "institution",
  "custom",
  "technology",
  "ship",
];

export default function RpgCodexPage() {
  return (
    <div className="sr-page tkf">
      <h1>Codex</h1>
      <p className="tkf-lead">
        The setting as the captured chapters give it: who rules, where the story
        goes, which houses matter, what the Navy wears and how it counts, and
        what the machines are. {String(LORE.length)} entries, each with its
        chapters.
      </p>

      {ORDER.map((category) => {
        const entries = loreIn(category);
        if (entries.length === 0) return null;
        return (
          <section
            className="tkf-section"
            key={category}
            aria-labelledby={`rpg-codex-${category}`}
          >
            <h2 id={`rpg-codex-${category}`}>{CATEGORY_LABELS[category]}</h2>
            <dl className="tkf-list">
              {entries.map((entry) => (
                <div key={entry.id}>
                  <dt>
                    <strong>{entry.title}</strong>{" "}
                    <span className="tkf-hint">
                      chapters {entry.chapters.join(", ")}
                      {entry.canonical ? "" : " · our reading"}
                    </span>
                  </dt>
                  <dd>
                    {entry.summary}
                    {entry.inPlay === undefined ? null : (
                      <>
                        {" "}
                        <em className="tkf-hint">{entry.inPlay}</em>
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}

      <div className="tkf-actions tkf-noprint">
        <Link className="tkf-button" to={rpgBestiaryHref()}>
          The bestiary
        </Link>
        <Link className="tkf-button tkf-button--quiet" to={rpgCampaignHref()}>
          Play the campaign
        </Link>
        <Link className="tkf-button tkf-button--quiet" to={rpgRulesHref()}>
          Read the rules
        </Link>
      </div>
    </div>
  );
}
