// The RPG's rules page. Every table is built from the same data the creator uses, so a corrected modifier shows in
// both places; the formulas are printed as words because the numbers are on the character card.
import {
  BACKGROUNDS,
  CHARACTERISTICS,
  characteristicBase,
  DIFFICULTIES,
  HUMAN_BASELINE,
  RACE_MODIFIERS,
  SKILLS,
  startingSkillPoints,
} from "../data/rpg";
import { PILOT_RACES, PSYCHIC_POWERS } from "../data/pilots";

const signed = (value: number): string => (value > 0 ? `+${String(value)}` : value === 0 ? "—" : String(value));

export default function RpgRulesPage() {
  return (
    <div className="sr-page tkf">
      <h1>Roleplay rules</h1>
      <p className="tkf-lead">
        The roleplaying layer uses the same 2D6 as the tabletop game. A character is six characteristics, a
        background, skills, and the figures derived from them.
      </p>

      <section className="tkf-section" aria-labelledby="rpg-check">
        <h2 id="rpg-check">The check</h2>
        <p>
          Roll 2D6 and add the linked characteristic and the skill. The target is <strong>8 + difficulty</strong>. A
          natural 2 always fails; a natural 12 always succeeds.
        </p>
        <table className="tkf-table">
          <caption>Difficulty</caption>
          <thead>
            <tr>
              <th scope="col">Difficulty</th>
              <th scope="col">Target</th>
              <th scope="col">Example</th>
            </tr>
          </thead>
          <tbody>
            {DIFFICULTIES.map((difficulty) => (
              <tr key={difficulty.id}>
                <th scope="row">{difficulty.name}</th>
                <td>{String(8 + difficulty.modifier)}</td>
                <td>
                  {difficulty.id === "routine" && "Climb a ladder in kit"}
                  {difficulty.id === "demanding" && "Patch a mech under fire"}
                  {difficulty.id === "hard" && "Land a damaged bird"}
                  {difficulty.id === "extreme" && "Read a dead language in an hour"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="tkf-hint">
          Attack: roll Agility + Shooting against the target&apos;s Defence (8 + Agility). A success wounds; a failure
          means the shot is spent.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-baseline">
        <h2 id="rpg-baseline">The human baseline</h2>
        <p>
          Every characteristic starts at 3 for a human. That is the anchor: the other peoples are written as
          modifiers on this row, not as separate stat blocks.
        </p>
        <table className="tkf-table">
          <caption>Human baseline</caption>
          <thead>
            <tr>
              <th scope="col">Characteristic</th>
              <th scope="col">Human</th>
              <th scope="col">Covers</th>
            </tr>
          </thead>
          <tbody>
            {CHARACTERISTICS.map((characteristic) => (
              <tr key={characteristic.id}>
                <th scope="row">{characteristic.name}</th>
                <td>{String(HUMAN_BASELINE[characteristic.id])}</td>
                <td>{characteristic.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-modifiers">
        <h2 id="rpg-modifiers">Racial modifiers</h2>
        <p>
          Each people shifts the human baseline. Toreans are quick and light, Alu&apos;kan are strong and heavy,
          LeShaii are aware and imposing; humans take no shift and start with an extra skill point.
        </p>
        <table className="tkf-table">
          <caption>Modifiers to the human baseline, and the resulting starting values</caption>
          <thead>
            <tr>
              <th scope="col">People</th>
              {CHARACTERISTICS.map((characteristic) => (
                <th scope="col" key={characteristic.id}>
                  {characteristic.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PILOT_RACES.map((race) => {
              const base = characteristicBase(race.id);
              const modifier = RACE_MODIFIERS[race.id];
              return (
                <tr key={race.id}>
                  <th scope="row">{race.name}</th>
                  {CHARACTERISTICS.map((characteristic) => (
                    <td key={characteristic.id}>
                      {String(base[characteristic.id])} ({signed(modifier[characteristic.id])})
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="tkf-hint">
          Starting skill points: human {String(startingSkillPoints("human"))}, every other people{" "}
          {String(startingSkillPoints("torean"))}.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-derived">
        <h2 id="rpg-derived">Derived figures</h2>
        <table className="tkf-table">
          <caption>Computed from the characteristics; never typed in</caption>
          <thead>
            <tr>
              <th scope="col">Figure</th>
              <th scope="col">Formula</th>
              <th scope="col">Human</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Wounds</th><td>6 + Fitness x 2</td><td>12</td></tr>
            <tr><th scope="row">Composure</th><td>4 + Resolve x 2</td><td>10</td></tr>
            <tr><th scope="row">Initiative</th><td>Agility + Perception</td><td>6</td></tr>
            <tr><th scope="row">Move</th><td>3 + Agility hexes</td><td>6</td></tr>
            <tr><th scope="row">Defence</th><td>8 + Agility</td><td>11</td></tr>
            <tr><th scope="row">Load</th><td>Fitness x 10 kg</td><td>30</td></tr>
            <tr><th scope="row">Psi</th><td>Presence + Resolve (LeShaii only)</td><td>—</td></tr>
          </tbody>
        </table>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-skills">
        <h2 id="rpg-skills">Skills</h2>
        <p>
          A skill is rated 0 to 3 and adds to its characteristic. A starting character buys four points (five for a
          human), no skill above 2, and its background adds one level to its own skill for free.
        </p>
        <table className="tkf-table">
          <caption>Skills and their characteristics</caption>
          <thead>
            <tr>
              <th scope="col">Skill</th>
              <th scope="col">Characteristic</th>
            </tr>
          </thead>
          <tbody>
            {SKILLS.map((skill) => (
              <tr key={skill.id}>
                <th scope="row">{skill.name}</th>
                <td>{CHARACTERISTICS.find((entry) => entry.id === skill.characteristic)?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-backgrounds">
        <h2 id="rpg-backgrounds">Backgrounds</h2>
        <table className="tkf-table">
          <caption>Each background grants its skill at 1</caption>
          <thead>
            <tr>
              <th scope="col">Background</th>
              <th scope="col">Skill</th>
              <th scope="col">What it means</th>
            </tr>
          </thead>
          <tbody>
            {BACKGROUNDS.map((background) => (
              <tr key={background.id}>
                <th scope="row">{background.name}</th>
                <td>{SKILLS.find((skill) => skill.id === background.skillId)?.name}</td>
                <td>{background.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-psychics">
        <h2 id="rpg-psychics">Psychics</h2>
        <p>
          Every LeShaii is a psycher: the character has a Psi figure (Presence + Resolve) and one power per game.
          Humans have no psychic characteristic; a human Navigator is a scenario role, not a normal character.
        </p>
        <ul className="tkf-list">
          {PSYCHIC_POWERS.map((power) => (
            <li key={power.id}>
              <strong>{power.name}</strong> — {power.effect}
            </li>
          ))}
        </ul>
        <p className="tkf-hint">Proposal. Psi spends and power lists are the next thing to playtest.</p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-advance">
        <h2 id="rpg-advance">Advancement</h2>
        <p>
          Not built yet. The intended shape is a handful of points at the end of a session, spent on a skill or a
          characteristic, with the derived figures moving on their own.
        </p>
      </section>
    </div>
  );
}
