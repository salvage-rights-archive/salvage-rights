// MechWarrior RPG, Character to pilot: give the numbers the book's own character sheet has, see the Gunnery, Piloting and Alpha Strike Skill the
// wargame uses with the page of each, and put them on a saved Classic 'Mech or Alpha Strike unit. The rules are in rpg/. The book is the page's own
// (RpgBookPage.tsx), so there is no book to pick here.
import { useId, useState } from "react";
import { useSearchParams } from "react-router";
import { RPG_EDITIONS, convertCharacter } from "../../rpg/convert";
import { build } from "../../rpg/engine/build";
import type { RpgEditionId } from "../../rpg/types";
import CharacterFields, { DEFAULTS, readValues, valuesFor } from "./CharacterFields";
import type { Values } from "./CharacterFields";
import Figures from "./Figures";
import UseAsPilot from "./UseAsPilot";
import { characterName } from "./storage";
import type { Characters } from "./useCharacters";
import "./rpg.scss";

export default function CharacterToPilot({ edition, characters }: { edition: RpgEditionId; /** The book's saved characters, where it has a character builder. */ characters?: Characters | undefined }) {
  const [typed, setTyped] = useState<Values>(DEFAULTS);
  const [params] = useSearchParams();
  // The character named in the address starts chosen; "" is none (the numbers are typed in).
  const [picked, setPicked] = useState<string>();
  const saved = (characters?.entries ?? []).flatMap((e) => (e.record ? [e.record] : []));
  const character = saved.find((c) => c.id === (picked ?? params.get("character")));
  const fromId = useId();
  const values = character ? { ...typed, ...valuesFor(build(character).pilot()) } : typed;
  const read = readValues(edition, values);
  const conversion = read.input ? convertCharacter(read.input) : undefined;
  const problems = Object.keys(read.problems).length;

  return (
    <section className="bt-section rpg-convert" aria-labelledby="rpg-pilot">
      <h2 id="rpg-pilot">Character to pilot</h2>
      <p>
        Turn a character into the pilot the wargame needs: Gunnery and Piloting for Classic BattleTech, and a Skill for Alpha Strike. Each figure below says which page of the book it comes from.
      </p>

      <section className="bt-section" aria-labelledby="rpg-character">
        <h3 id="rpg-character">The character</h3>
        {characters && saved.length > 0 && (
          <div className="bt-field">
            <label htmlFor={fromId}>From a saved character</label>
            <select
              id={fromId}
              value={character?.id ?? ""}
              onChange={(event) => {
                // Going back to typing keeps the numbers that were showing.
                setTyped(values);
                setPicked(event.target.value);
              }}
            >
              <option value="">Type the numbers in</option>
              {saved.map((c) => (
                <option key={c.id} value={c.id}>
                  {characterName(c)}
                </option>
              ))}
            </select>
          </div>
        )}
        <fieldset className="rpg-fields">
          <legend>Numbers from the character sheet</legend>
          <CharacterFields
            edition={edition}
            values={values}
            onChange={(key, next) => {
              // A changed number is no longer the saved character's.
              setTyped({ ...values, [key]: next });
              setPicked("");
            }}
          />
        </fieldset>
      </section>

      <section className="bt-section" aria-labelledby="rpg-result">
        <h3 id="rpg-result">What the wargame uses</h3>
        {conversion ? (
          <>
            <Figures conversion={conversion} />
            <p className="bt-hint">A unit's Gunnery and Piloting run from 0 to 8 (0 to 7 in the older books' Battle Value table), and an Alpha Strike Skill from 0 to 7. A figure outside that is held to the edge when you put it on a unit, and you are told.</p>
          </>
        ) : (
          <p className="bt-problem" role="status">{`${String(problems)} ${problems === 1 ? "box needs" : "boxes need"} mending above before the figures can be worked.`}</p>
        )}
      </section>

      <UseAsPilot conversion={conversion} character={character ? { id: character.id, name: character.identity.name.trim(), from: [character.identity.name.trim(), RPG_EDITIONS.find((e) => e.id === edition)?.short ?? edition].filter(Boolean).join(", ") } : undefined} />
    </section>
  );
}
