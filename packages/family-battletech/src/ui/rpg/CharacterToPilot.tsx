// MechWarrior RPG, Character to pilot: give the numbers the book's own character sheet has, see the Gunnery, Piloting and Alpha Strike Skill the
// wargame uses with the page of each, and put them on a saved Classic 'Mech or Alpha Strike unit. The rules are in rpg/. The book is the page's own
// (RpgBookPage.tsx), so there is no book to pick here.
import { useMemo, useState } from "react";
import { convertCharacter } from "../../rpg/convert";
import type { RpgEditionId } from "../../rpg/types";
import CharacterFields, { DEFAULTS, readValues } from "./CharacterFields";
import type { Values } from "./CharacterFields";
import Figures from "./Figures";
import UseAsPilot from "./UseAsPilot";
import "./rpg.scss";

export default function CharacterToPilot({ edition }: { edition: RpgEditionId }) {
  const [values, setValues] = useState<Values>(DEFAULTS);
  const read = useMemo(() => readValues(edition, values), [edition, values]);
  const conversion = useMemo(() => (read.input ? convertCharacter(read.input) : undefined), [read]);
  const problems = Object.keys(read.problems).length;

  return (
    <section className="bt-section" aria-labelledby="rpg-pilot">
      <h2 id="rpg-pilot">Character to pilot</h2>
      <p>
        Turn a character into the pilot the wargame needs: Gunnery and Piloting for Classic BattleTech, and a Skill for Alpha Strike. Each figure below says which page of the book it comes from.
      </p>

      <section className="bt-section" aria-labelledby="rpg-character">
        <h3 id="rpg-character">The character</h3>
        <fieldset className="rpg-fields">
          <legend>Numbers from the character sheet</legend>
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

      <UseAsPilot conversion={conversion} />
    </section>
  );
}
