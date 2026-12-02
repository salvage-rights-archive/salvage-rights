// The RPG's rules page. Every table is built from the same data the creator uses, so a corrected modifier shows in
// both places; the formulas are printed as words because the numbers are on the character card.
import {
  BACKGROUNDS,
  CHARACTERISTICS,
  characteristicBase,
  DIFFICULTIES,
  EDGE_BONUS,
  EDGES,
  HUMAN_BASELINE,
  IMPLANTS,
  MAX_START_IMPLANTS,
  RACE_MODIFIERS,
  RANKS,
  SKILLS,
  SPECIALITIES,
  startingSkillPoints,
} from "../data/rpg";
import { ARCS } from "../data/campaign";
import { PILOT_RACES, PSYCHIC_POWERS } from "../data/pilots";
import {
  characteristicCost,
  EDGE_COST,
  MAX_CHARACTERISTIC,
  MAX_SKILL,
  skillCost,
} from "../rules/advancement";
import { COVERS } from "../rules/personal";
import { MORALE_BASE, moraleTarget } from "../rules/morale";

const signed = (value: number): string =>
  value > 0 ? `+${String(value)}` : value === 0 ? "—" : String(value);

export default function RpgRulesPage() {
  return (
    <div className="sr-page tkf">
      <h1>Roleplay rules</h1>
      <p className="tkf-lead">
        The roleplaying layer uses the same 2D6 as the tabletop game. A
        character is six characteristics, a background, skills, and the figures
        derived from them.
      </p>

      <section className="tkf-section" aria-labelledby="rpg-check">
        <h2 id="rpg-check">The check</h2>
        <p>
          Roll 2D6 and add the linked characteristic and the skill. The target
          is <strong>8 + difficulty</strong>. A natural 2 always fails; a
          natural 12 always succeeds.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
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
                  {difficulty.id === "extreme" &&
                    "Read a dead language in an hour"}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          Attack: roll Agility + Shooting against the target&apos;s Defence (8 +
          Agility). A success wounds; a failure means the shot is spent.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-fight">
        <h2 id="rpg-fight">A fight between people</h2>
        <p>
          A boarding corridor, a bridge, a back alley. Roll Agility + Shooting
          (or Fitness + Melee) against the defender&apos;s Defence plus cover. A
          hit does 2 Wounds, 3 on a margin of 3, and 4 on a margin of 5; a
          character is down at their Wounds. Composure is the nerve track and is
          checked separately: a failed nerve check costs one, and a bad failure
          two.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Cover</caption>
          <thead>
            <tr>
              <th scope="col">Cover</th>
              <th scope="col">Defence</th>
              <th scope="col">What it is</th>
            </tr>
          </thead>
          <tbody>
            {COVERS.map((cover) => (
              <tr key={cover.id}>
                <th scope="row">{cover.name}</th>
                <td>+{String(cover.defence)}</td>
                <td>{cover.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-baseline">
        <h2 id="rpg-baseline">The human baseline</h2>
        <p>
          Every characteristic starts at 3 for a human. That is the anchor: the
          other peoples are written as modifiers on this row, not as separate
          stat blocks.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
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
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-modifiers">
        <h2 id="rpg-modifiers">Racial modifiers</h2>
        <p>
          Each people shifts the human baseline. Toreans are quick and light,
          Alu&apos;kan are strong and heavy, LeShaii are aware and imposing;
          humans take no shift and start with an extra skill point.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>
            Modifiers to the human baseline, and the resulting starting values
          </caption>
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
                      {String(base[characteristic.id])} (
                      {signed(modifier[characteristic.id])})
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          Starting skill points: human {String(startingSkillPoints("human"))},
          every other people {String(startingSkillPoints("torean"))}.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-derived">
        <h2 id="rpg-derived">Derived figures</h2>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Computed from the characteristics; never typed in</caption>
          <thead>
            <tr>
              <th scope="col">Figure</th>
              <th scope="col">Formula</th>
              <th scope="col">Human</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Wounds</th>
              <td>6 + Fitness x 2</td>
              <td>12</td>
            </tr>
            <tr>
              <th scope="row">Composure</th>
              <td>4 + Resolve x 2</td>
              <td>10</td>
            </tr>
            <tr>
              <th scope="row">Initiative</th>
              <td>Agility + Perception</td>
              <td>6</td>
            </tr>
            <tr>
              <th scope="row">Move</th>
              <td>3 + Agility hexes</td>
              <td>6</td>
            </tr>
            <tr>
              <th scope="row">Defence</th>
              <td>8 + Agility</td>
              <td>11</td>
            </tr>
            <tr>
              <th scope="row">Load</th>
              <td>Fitness x 10 kg</td>
              <td>30</td>
            </tr>
            <tr>
              <th scope="row">Psi</th>
              <td>Presence + Resolve (LeShaii only)</td>
              <td>—</td>
            </tr>
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-skills">
        <h2 id="rpg-skills">Skills</h2>
        <p>
          A skill is rated 0 to 3 and adds to its characteristic. A starting
          character buys four points (five for a human), no skill above 2, and
          its background adds one level to its own skill for free.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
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
                <td>
                  {
                    CHARACTERISTICS.find(
                      (entry) => entry.id === skill.characteristic,
                    )?.name
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-backgrounds">
        <h2 id="rpg-backgrounds">Backgrounds</h2>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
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
                <td>
                  {
                    SKILLS.find((skill) => skill.id === background.skillId)
                      ?.name
                  }
                </td>
                <td>{background.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-psychics">
        <h2 id="rpg-psychics">Psychics</h2>
        <p>
          Every LeShaii is a psycher: the character has a Psi figure (Presence +
          Resolve) and one power per game. Humans have no psychic
          characteristic; a human Navigator is a scenario role, not a normal
          character.
        </p>
        <ul className="tkf-list">
          {PSYCHIC_POWERS.map((power) => (
            <li key={power.id}>
              <strong>{power.name}</strong> — {power.effect}
            </li>
          ))}
        </ul>
        <p className="tkf-hint">
          Proposal. Psi spends and power lists are the next thing to playtest.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-specialities">
        <h2 id="rpg-specialities">Specialities</h2>
        <p>
          The academy track. Each speciality leaves its own skill at 1 for free,
          on top of the bought points and the background, and names the role the
          character is qualified to lead in a lance.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Specialities</caption>
          <thead>
            <tr>
              <th scope="col">Speciality</th>
              <th scope="col">Free skill</th>
              <th scope="col">Lance role</th>
              <th scope="col">What it is</th>
            </tr>
          </thead>
          <tbody>
            {SPECIALITIES.map((speciality) => (
              <tr key={speciality.id}>
                <th scope="row">{speciality.name}</th>
                <td>
                  {SKILLS.find((skill) => skill.id === speciality.skillId)
                    ?.name ?? speciality.skillId}
                </td>
                <td>{speciality.role}</td>
                <td>{speciality.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          A background and a speciality may name the same skill; the levels
          stack, which is the point of choosing a track that matches the
          training.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-edges">
        <h2 id="rpg-edges">Edges and implants</h2>
        <p>
          An edge adds +{String(EDGE_BONUS)} to one skill&apos;s checks. An
          implant does the same and is the cybernetic route; a LeShaii takes
          psychic powers instead and never an implant. One edge, and{" "}
          {String(MAX_START_IMPLANTS)} implant, at the start.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Edges</caption>
          <thead>
            <tr>
              <th scope="col">Edge</th>
              <th scope="col">Skill</th>
              <th scope="col">Effect</th>
            </tr>
          </thead>
          <tbody>
            {EDGES.map((edge) => (
              <tr key={edge.id}>
                <th scope="row">{edge.name}</th>
                <td>
                  {SKILLS.find((skill) => skill.id === edge.skillId)?.name ??
                    edge.skillId}
                </td>
                <td>{edge.effect}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Implants</caption>
          <thead>
            <tr>
              <th scope="col">Implant</th>
              <th scope="col">Skill</th>
              <th scope="col">Effect</th>
            </tr>
          </thead>
          <tbody>
            {IMPLANTS.map((implant) => (
              <tr key={implant.id}>
                <th scope="row">{implant.name}</th>
                <td>
                  {SKILLS.find((skill) => skill.id === implant.skillId)?.name ??
                    implant.skillId}
                </td>
                <td>{implant.effect}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          Proposal. Edges and implants are ours, and the first thing to cut if
          playtest disagrees.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-ranks">
        <h2 id="rpg-ranks">Ranks</h2>
        <p>
          Experience is earned in the campaign and the rank follows it; a rank
          is never bought. The ladder is the career the serial follows: a volume
          per academy year, then a volume per rank.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>The career ladder</caption>
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Experience</th>
              <th scope="col">What it means</th>
            </tr>
          </thead>
          <tbody>
            {RANKS.map((rank) => (
              <tr key={rank.id}>
                <th scope="row">{rank.name}</th>
                <td>{String(rank.xp)}</td>
                <td>{rank.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-advance">
        <h2 id="rpg-advance">Advancement</h2>
        <p>
          Experience buys improvements, and the price rises with the value being
          bought. Characteristics cap at {String(MAX_CHARACTERISTIC)}, skills at{" "}
          {String(MAX_SKILL)}, and an edge costs {String(EDGE_COST)}. The
          derived figures move on their own, so nothing on the sheet is typed
          twice.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Costs</caption>
          <thead>
            <tr>
              <th scope="col">Improvement</th>
              <th scope="col">Cost</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Characteristic at 1-5</th>
              <td>{String(characteristicCost(5))} XP</td>
            </tr>
            <tr>
              <th scope="row">Characteristic at 6-7</th>
              <td>{String(characteristicCost(6))} XP</td>
            </tr>
            <tr>
              <th scope="row">Characteristic at 8</th>
              <td>{String(characteristicCost(8))} XP</td>
            </tr>
            <tr>
              <th scope="row">Skill at 0-2</th>
              <td>{String(skillCost(2))} XP</td>
            </tr>
            <tr>
              <th scope="row">Skill at 3</th>
              <td>{String(skillCost(3))} XP</td>
            </tr>
            <tr>
              <th scope="row">Skill at 4</th>
              <td>{String(skillCost(4))} XP</td>
            </tr>
            <tr>
              <th scope="row">A new edge</th>
              <td>{String(EDGE_COST)} XP</td>
            </tr>
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-encounters">
        <h2 id="rpg-encounters">Encounters and the wild</h2>
        <p>
          A fight against the life of a world is a scene of its own. The
          character acts first each round and everything still standing answers:
          roll the attack against the creature&apos;s Defence, deal 2 to 4
          Wounds by margin, and take its damage on the reply. A swarm uses one
          track, and small arms do it a single Wound whatever the margin — fire
          is the answer. The bestiary carries the stat lines and a d6 table for
          jungle, estuary, highlands and station.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-nerve">
        <h2 id="rpg-nerve">Reaction and morale</h2>
        <p>
          Before the first exchange, roll 2D6 + the creature&apos;s reaction
          modifier. A result of 3 or less is hostile: it attacks. On 4–5 it
          closes without striking; on 6–8 it watches; on 9–10 it withdraws; on
          11 or more it ignores the party. A watching, withdrawing or ignoring
          creature does not strike back until the player shoots, which settles
          the question. A withdrawing group can be let go, and the scene takes
          its success outcome without a fight.
        </p>
        <p>
          The first time one of a group drops, every survivor makes a morale
          check: 2D6 + its morale modifier against {String(MORALE_BASE)}, raised
          by 2 when half the group is already down. A failure by 1 or 2 leaves
          it shaken — it takes one less on its attacks — and a failure by 3 or
          more breaks it, and it runs. The encounter is won when nothing is left
          standing or willing to fight. The modifiers are printed on each
          bestiary entry, so a predator and a herd animal answer the same roll
          differently.
        </p>
        <p className="tkf-hint">
          Proposal. The capture gives behaviour, not numbers: the reaction and
          morale modifiers are ours, set so a spiked terror stands and a mole
          rat does not. Pressure {String(moraleTarget(1))} is a bad turn;{" "}
          {String(moraleTarget(2))} is half the group down.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-campaign">
        <h2 id="rpg-campaign">The campaign</h2>
        <p>
          Three arcs, nine missions, and a scene at a time. A scene is either
          story, which the table reads and moves on from, or a test: the player
          picks one of the approaches the scene offers and rolls the
          character&apos;s own check for it. Wounds and composure move on the
          outcome, and experience is banked at the end of a mission.
        </p>
        <ul className="tkf-list">
          {ARCS.map((arc) => (
            <li key={arc.id}>
              <strong>{arc.name}</strong> — {arc.premise} (
              {String(arc.missions.length)} missions)
            </li>
          ))}
        </ul>
        <p className="tkf-hint">
          Proposal. The arcs are written for this app and are not the serial:
          they use its places and titles, but the named characters are ours and
          no scene reproduces the story&apos;s prose.
        </p>
      </section>
    </div>
  );
}
