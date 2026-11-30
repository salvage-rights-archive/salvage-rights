// The roster. Every saved character, with the rank and the speciality the sheet prints, and a way in to the sheet or
// the campaign. Deleting asks first, because a character carries the experience a table has earned.
import { useState } from "react";
import { Link } from "react-router";
import {
  characterXp,
  characterRank,
  raceName,
  specialityById,
} from "../data/rpg";
import { rpgCampaignHref, rpgCreateHref, rpgSheetHref } from "./routes";
import { useCharacters } from "./useCharacters";

export default function RpgCharactersPage() {
  const { storage, characters, problem, reload } = useCharacters();
  const [confirming, setConfirming] = useState<string>("");
  const [saveProblem, setSaveProblem] = useState("");

  const remove = async (id: string): Promise<void> => {
    if (storage === undefined) return;
    setSaveProblem("");
    try {
      await storage.removeCharacter(id);
      await storage.removeCampaign(id);
      setConfirming("");
      await reload();
    } catch {
      setSaveProblem("This browser did not let us delete that character.");
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>Characters</h1>
      <p className="tkf-lead">
        A character is six characteristics, a background, a speciality, skills
        and the figures derived from them. Experience moves the rank and buys
        the improvements; the sheet keeps both.
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}
      {saveProblem !== "" && <p className="tkf-problem">{saveProblem}</p>}

      {characters.length === 0 ? (
        <p>
          No characters saved yet. <Link to={rpgCreateHref()}>Create one.</Link>
        </p>
      ) : (
        <section className="tkf-section" aria-labelledby="rpg-roster">
          <h2 id="rpg-roster">Saved characters</h2>
          <ul className="tkf-list">
            {characters.map((saved) => {
              const character = saved.character;
              const rank = characterRank(character);
              const speciality =
                character.specialityId === undefined
                  ? undefined
                  : specialityById(character.specialityId);
              return (
                <li key={saved.id} className="tkf-list__row">
                  <span>
                    <strong>
                      {character.name.trim() === ""
                        ? "Unnamed character"
                        : character.name}
                    </strong>{" "}
                    <span className="tkf-hint">
                      {rank.name} · {String(characterXp(character))} XP ·{" "}
                      {speciality?.name ?? "no speciality"} ·{" "}
                      {raceName(character.raceId)}
                    </span>
                  </span>
                  <span className="tkf-actions tkf-noprint">
                    <Link
                      className="tkf-button tkf-button--quiet"
                      to={rpgSheetHref(saved.id)}
                    >
                      Sheet
                    </Link>
                    <Link
                      className="tkf-button tkf-button--quiet"
                      to={rpgCampaignHref(saved.id)}
                    >
                      Campaign
                    </Link>
                    {confirming === saved.id ? (
                      <>
                        <button
                          type="button"
                          className="tkf-button"
                          onClick={() => {
                            void remove(saved.id);
                          }}
                        >
                          Delete for good
                        </button>
                        <button
                          type="button"
                          className="tkf-button tkf-button--quiet"
                          onClick={() => {
                            setConfirming("");
                          }}
                        >
                          Keep
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="tkf-button tkf-button--quiet"
                        onClick={() => {
                          setConfirming(saved.id);
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="tkf-actions tkf-noprint">
        <Link className="tkf-button" to={rpgCreateHref()}>
          Create a character
        </Link>
        <Link className="tkf-button tkf-button--quiet" to={rpgCampaignHref()}>
          Campaign
        </Link>
      </div>
    </div>
  );
}
