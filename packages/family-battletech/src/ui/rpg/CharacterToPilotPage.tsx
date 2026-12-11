// MechWarrior RPG, Character to pilot: pick the book a character is from, give the numbers the book's own sheet has, see the Gunnery, Piloting and
// Alpha Strike Skill the wargame uses with the page of each, and put them on a saved Classic 'Mech or Alpha Strike unit. The rules are in rpg/.
import { useMemo, useState } from "react";
import { convertCharacter, RPG_EDITIONS } from "../../rpg/convert";
import type { RpgEditionId } from "../../rpg/types";
import GamePicture from "../GamePicture";
import CharacterFields, { DEFAULTS, readValues } from "./CharacterFields";
import type { Values } from "./CharacterFields";
import Figures from "./Figures";
import UseAsPilot from "./UseAsPilot";
import "./rpg.scss";

export default function CharacterToPilotPage() {
  const [edition, setEdition] = useState<RpgEditionId>("mw1");
  const [values, setValues] = useState<Values>(DEFAULTS);
  const read = useMemo(() => readValues(edition, values), [edition, values]);
  const conversion = useMemo(() => (read.input ? convertCharacter(read.input) : undefined), [read]);
  const problems = Object.keys(read.problems).length;
  const info = RPG_EDITIONS.find((e) => e.id === edition);

  return (
    <div className="sr-page rpg-pilot">
      <h1>Character to pilot</h1>
      <p>
        Turn a MechWarrior RPG character into the pilot the wargame needs: Gunnery and Piloting for Classic BattleTech, and a Skill for Alpha Strike. Each book has its own rule, and each figure below says which page it comes from.
      </p>
      <GamePicture game="mechwarrior-rpg" />

      <section className="bt-section" aria-labelledby="rpg-character">
        <h2 id="rpg-character">The character</h2>
        <div className="bt-field">
          <label htmlFor="rpg-edition">Which book is the character from?</label>
          <select
            id="rpg-edition"
            value={edition}
            onChange={(event) => {
              setEdition(event.target.value as RpgEditionId);
            }}
          >
            {RPG_EDITIONS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="rpg-fields">
          <legend>{`Numbers from the ${info?.short ?? "book"} character sheet`}</legend>
          <CharacterFields
            edition={edition}
            values={values}
            onChange={(key, next) => {
              setValues((v) => ({ ...v, [key]: next }));
            }}
          />
        </fieldset>
      </section>

      <section className="bt-section" aria-labelledby="rpg-result">
        <h2 id="rpg-result">What the wargame uses</h2>
        {conversion ? (
          <>
            <Figures conversion={conversion} />
            <p className="bt-hint">A unit's Gunnery and Piloting run from 0 to 8 (0 to 7 in the older books' Battle Value table), and an Alpha Strike Skill from 0 to 7. A figure outside that is held to the edge when you put it on a unit, and you are told.</p>
          </>
        ) : (
          <p className="bt-problem" role="status">{`${String(problems)} ${problems === 1 ? "box needs" : "boxes need"} mending above before the figures can be worked.`}</p>
        )}
      </section>

      <UseAsPilot conversion={conversion} />
    </div>
  );
}
