// One character sheet, chosen by `?id=`. The record is computed from the saved character and every improvement is
// bought here: experience goes out, a characteristic or skill goes up, and the derived figures move on their own.
// Printing uses the same page, so what is on screen is what goes on paper.
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  CHARACTERISTICS,
  DIFFICULTIES,
  characterRank,
  characterSummary,
  characterXp,
  checkBonus,
  derivedStats,
  edgeById,
  edgesOf,
  implantById,
  implantsOf,
  powersOf,
  raceName,
  racialEdges,
  SKILLS,
  skillRating,
  specialityById,
  type Character,
  type CharacteristicId,
  type EdgeId,
  type SkillId,
} from "../data/rpg";
import { PSYCHIC_POWERS, psychicPowerById } from "../data/pilots";
import {
  advancementOptions,
  applyAdvancement,
  rankProgress,
  type AdvancementChoice,
  type AdvancementKind,
  type AdvancementOption,
} from "../rules/advancement";
import { rpgCampaignHref, rpgCharactersHref } from "./routes";
import { useCharacters } from "./useCharacters";

const KIND_LABEL: Readonly<Record<AdvancementKind, string>> = {
  characteristic: "Characteristic",
  skill: "Skill",
  edge: "Edge",
};

export default function RpgSheetPage() {
  const { storage, characters, problem, reload } = useCharacters();
  const [params] = useSearchParams();
  const saved = characters.find((entry) => entry.id === params.get("id"));
  const [edit, setEdit] = useState<Character>();
  const [status, setStatus] = useState("");
  const [saveProblem, setSaveProblem] = useState("");

  const character =
    edit !== undefined && edit.id === saved?.id ? edit : saved?.character;

  if (character === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Character sheet</h1>
        {problem !== "" && <p className="tkf-problem">{problem}</p>}
        {characters.length === 0 ? (
          <p>
            No characters saved yet.{" "}
            <Link to={rpgCharactersHref()}>Create one first.</Link>
          </p>
        ) : (
          <ul className="tkf-list">
            {characters.map((entry) => (
              <li key={entry.id} className="tkf-list__row">
                <Link to={`${rpgCharactersHref()}`}>
                  {entry.character.name.trim() === ""
                    ? "Unnamed character"
                    : entry.character.name}
                </Link>
                <span className="tkf-hint">
                  {characterRank(entry.character).name}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const derived = derivedStats(character);
  const rank = characterRank(character);
  const progress = rankProgress(character);
  const options = advancementOptions(character);
  const affordable = options.filter((option) => option.affordable);
  const speciality =
    character.specialityId === undefined
      ? undefined
      : specialityById(character.specialityId);

  const buy = (option: AdvancementOption) => {
    const choice: AdvancementChoice =
      option.kind === "characteristic"
        ? { kind: "characteristic", id: option.id as CharacteristicId }
        : option.kind === "skill"
          ? { kind: "skill", id: option.id as SkillId }
          : { kind: "edge", id: option.id as EdgeId };
    const result = applyAdvancement(character, choice);
    if (!result.ok) {
      setStatus(result.reason);
      return;
    }
    setEdit(result.character);
    setStatus("");
  };

  const save = async (): Promise<void> => {
    if (storage === undefined) return;
    setSaveProblem("");
    try {
      await storage.saveCharacter(character);
      await reload();
      setStatus("Character saved.");
    } catch {
      setSaveProblem("This browser did not let us save this character.");
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>
        {character.name.trim() === "" ? "Unnamed character" : character.name}
      </h1>
      <p className="tkf-lead">
        {speciality?.name ?? "No speciality"} · {rank.name} ·{" "}
        {String(characterXp(character))} XP · {raceName(character.raceId)}
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}

      <section className="tkf-section" aria-labelledby="rpg-sheet-facts">
        <h2 id="rpg-sheet-facts">Figures</h2>
        <dl className="tkf-facts">
          <div>
            <dt>Wounds</dt>
            <dd>{String(derived.wounds)}</dd>
          </div>
          <div>
            <dt>Composure</dt>
            <dd>{String(derived.composure)}</dd>
          </div>
          <div>
            <dt>Initiative</dt>
            <dd>{String(derived.initiative)}</dd>
          </div>
          <div>
            <dt>Move</dt>
            <dd>{String(derived.move)} hexes</dd>
          </div>
          <div>
            <dt>Defence</dt>
            <dd>{String(derived.defence)}</dd>
          </div>
          <div>
            <dt>Load</dt>
            <dd>{String(derived.load)} kg</dd>
          </div>
          {derived.psi !== undefined && (
            <div>
              <dt>Psi</dt>
              <dd>{String(derived.psi)}</dd>
            </div>
          )}
        </dl>
      </section>

      <section
        className="tkf-section"
        aria-labelledby="rpg-sheet-characteristics"
      >
        <h2 id="rpg-sheet-characteristics">Characteristics</h2>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Characteristics</caption>
          <thead>
            <tr>
              <th scope="col">Characteristic</th>
              <th scope="col">Value</th>
              <th scope="col">Covers</th>
            </tr>
          </thead>
          <tbody>
            {CHARACTERISTICS.map((entry) => (
              <tr key={entry.id}>
                <th scope="row">{entry.name}</th>
                <td>{String(character.characteristics[entry.id])}</td>
                <td>{entry.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-sheet-skills">
        <h2 id="rpg-sheet-skills">Skills</h2>
        <p className="tkf-hint">
          A check is 2D6 + characteristic + skill against 8 + difficulty. The
          target column is what the die must reach at each difficulty, before
          any edge or implant bonus.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Skills and target numbers</caption>
          <thead>
            <tr>
              <th scope="col">Skill</th>
              <th scope="col">Rating</th>
              <th scope="col">Bonus</th>
              {DIFFICULTIES.map((difficulty) => (
                <th scope="col" key={difficulty.id}>
                  {difficulty.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SKILLS.map((skill) => {
              const rating = skillRating(character, skill.id);
              return (
                <tr key={skill.id}>
                  <th scope="row">{skill.name}</th>
                  <td>{String(rating)}</td>
                  <td>{String(checkBonus(character, skill.id))}</td>
                  {DIFFICULTIES.map((difficulty) => (
                    <td key={difficulty.id}>
                      {String(
                        Math.max(
                          2,
                          Math.min(
                            12,
                            8 +
                              difficulty.modifier -
                              character.characteristics[skill.characteristic] -
                              rating,
                          ),
                        ),
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-sheet-talents">
        <h2 id="rpg-sheet-talents">Edges, implants and powers</h2>
        <ul className="tkf-list">
          {edgesOf(character).map((edge) => (
            <li key={edge}>
              <strong>{edgeById(edge)?.name ?? edge}</strong> —{" "}
              {edgeById(edge)?.effect ?? ""}
            </li>
          ))}
          {implantsOf(character).map((implant) => (
            <li key={implant}>
              <strong>{implantById(implant)?.name ?? implant}</strong> —{" "}
              {implantById(implant)?.effect ?? ""}
            </li>
          ))}
          {powersOf(character).map((power) => (
            <li key={power}>
              <strong>{psychicPowerById(power)?.name ?? power}</strong> —{" "}
              {psychicPowerById(power)?.effect ?? ""}
            </li>
          ))}
          {edgesOf(character).length === 0 &&
            implantsOf(character).length === 0 &&
            powersOf(character).length === 0 && (
              <li>No edges, implants or powers yet.</li>
            )}
        </ul>
        <p className="tkf-hint">
          Racial edges (proposal): {racialEdges(character.raceId).join("; ")}
        </p>
        {character.raceId === "leshii" && (
          <p className="tkf-hint">
            A LeShaii may hold one of{" "}
            {PSYCHIC_POWERS.map((power) => power.name).join(", ")} and never an
            implant.
          </p>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="rpg-sheet-advance">
        <h2 id="rpg-sheet-advance">Advancement</h2>
        <p className="tkf-hint">
          {String(characterXp(character))} XP to spend. {rank.name}
          {progress.next === undefined
            ? " is the top of the ladder."
            : ` — ${String((progress.needed ?? 0) - progress.into)} XP to ${progress.next.name}.`}
        </p>
        {affordable.length === 0 ? (
          <p>
            Nothing affordable yet. Bank experience from a mission, or finish
            the arc.
          </p>
        ) : (
          <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
            <caption>Ready to buy</caption>
            <thead>
              <tr>
                <th scope="col">Kind</th>
                <th scope="col">Improvement</th>
                <th scope="col">Cost</th>
                <th scope="col">Buy</th>
              </tr>
            </thead>
            <tbody>
              {affordable.map((option) => (
                <tr key={`${option.kind}-${option.id}`}>
                  <td>{KIND_LABEL[option.kind]}</td>
                  <th scope="row">{option.label}</th>
                  <td>{String(option.cost)}</td>
                  <td>
                    <button
                      type="button"
                      className="tkf-button tkf-button--quiet tkf-noprint"
                      onClick={() => {
                        buy(option);
                      }}
                    >
                      Buy
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <details className="tkf-noprint">
          <summary>Every improvement ({String(options.length)})</summary>
          <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
            <caption>What experience buys</caption>
            <thead>
              <tr>
                <th scope="col">Kind</th>
                <th scope="col">Improvement</th>
                <th scope="col">Cost</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {options.map((option) => (
                <tr key={`${option.kind}-${option.id}`}>
                  <td>{KIND_LABEL[option.kind]}</td>
                  <th scope="row">{option.label}</th>
                  <td>{String(option.cost)}</td>
                  <td>{option.blocked === "" ? "Ready" : option.blocked}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </details>
        <div role="status">{status}</div>
        {saveProblem !== "" && <p className="tkf-problem">{saveProblem}</p>}
      </section>

      <section className="tkf-section" aria-labelledby="rpg-sheet-card">
        <h2 id="rpg-sheet-card">Card</h2>
        <ul className="tkf-list">
          {characterSummary(character).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <div className="tkf-actions tkf-noprint">
        <button
          type="button"
          className="tkf-button"
          onClick={() => {
            void save();
          }}
          disabled={storage === undefined}
        >
          Save character
        </button>
        <button
          type="button"
          className="tkf-button tkf-button--quiet"
          onClick={() => {
            window.print();
          }}
        >
          Print this sheet
        </button>
        <Link
          className="tkf-button tkf-button--quiet"
          to={rpgCampaignHref(character.id)}
        >
          Play the campaign
        </Link>
        <Link className="tkf-button tkf-button--quiet" to={rpgCharactersHref()}>
          All characters
        </Link>
      </div>
    </div>
  );
}
