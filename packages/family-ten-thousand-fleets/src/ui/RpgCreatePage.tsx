// Character creation. The record is held in this page's state while it is being built; the derived figures and the
// printed card are computed from it, never typed in. The tile is a beginning: it builds and prints a character, and
// saving a roster is the next step.
import { useState } from "react";
import { Link } from "react-router";
import {
  BACKGROUNDS,
  CHARACTERISTICS,
  characterSummary,
  characteristicBase,
  characteristicPointsSpent,
  createCharacter,
  derivedStats,
  MAX_START_CHARACTERISTIC,
  MAX_START_SKILL,
  racialEdges,
  SKILLS,
  skillPointsSpent,
  skillRating,
  startingSkillPoints,
  STARTING_POINTS,
  validateCharacter,
  type Character,
  type CharacteristicId,
  type SkillId,
} from "../data/rpg";
import { PILOT_RACES } from "../data/pilots";
import { NumberField, SelectField, TextField } from "./fields";
import { rpgHref } from "./routes";

const START: Character = createCharacter({ id: "draft", name: "", raceId: "human", backgroundId: "cadet" });

export default function RpgCreatePage() {
  const [character, setCharacter] = useState<Character>(START);
  const derived = derivedStats(character);
  const findings = validateCharacter(character);
  const spent = characteristicPointsSpent(character);
  const skillsSpent = skillPointsSpent(character);
  const skillBudget = startingSkillPoints(character.raceId);

  const setCharacteristic = (id: CharacteristicId, value: number) => {
    const base = characteristicBase(character.raceId)[id];
    setCharacter((current) => ({
      ...current,
      characteristics: {
        ...current.characteristics,
        [id]: Math.max(base, Math.min(MAX_START_CHARACTERISTIC, value)),
      },
    }));
  };

  const setSkill = (id: SkillId, value: number) => {
    setCharacter((current) => ({
      ...current,
      skills: { ...current.skills, [id]: Math.max(0, Math.min(MAX_START_SKILL, value)) },
    }));
  };

  return (
    <div className="sr-page tkf">
      <h1>Create a character</h1>
      <p className="tkf-lead">
        Six characteristics on a human baseline of 3. Pick a people and a background, spend {String(STARTING_POINTS)}{" "}
        points, and the card below fills itself in.
      </p>

      <section className="tkf-section" aria-labelledby="rpg-who">
        <h2 id="rpg-who">Who they are</h2>
        <div className="tkf-grid">
          <TextField
            label="Name"
            value={character.name}
            onChange={(name) => {
              setCharacter((current) => ({ ...current, name }));
            }}
            placeholder="Unnamed character"
          />
          <SelectField
            label="People"
            value={character.raceId}
            options={PILOT_RACES.map((race) => ({ value: race.id, label: race.name }))}
            onChange={(raceId) => {
              setCharacter((current) => ({
                ...current,
                raceId,
                characteristics: characteristicBase(raceId),
                skills: {},
              }));
            }}
            hint={PILOT_RACES.find((race) => race.id === character.raceId)?.notes}
          />
          <SelectField
            label="Background"
            value={character.backgroundId}
            options={BACKGROUNDS.map((background) => ({ value: background.id, label: background.name }))}
            onChange={(backgroundId) => {
              setCharacter((current) => ({ ...current, backgroundId }));
            }}
            hint={BACKGROUNDS.find((background) => background.id === character.backgroundId)?.blurb}
          />
        </div>
        <p className="tkf-hint">
          Changing people resets the characteristics to that people&apos;s base and clears the bought skill points.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-characteristics">
        <h2 id="rpg-characteristics">Characteristics</h2>
        <p className="tkf-hint">
          {String(Math.max(0, STARTING_POINTS - spent))} of {String(STARTING_POINTS)} points left. A value may not go
          below the people&apos;s base or above {String(MAX_START_CHARACTERISTIC)}.
        </p>
        <div className="tkf-grid">
          {CHARACTERISTICS.map((characteristic) => (
            <NumberField
              key={characteristic.id}
              label={characteristic.name}
              value={character.characteristics[characteristic.id]}
              min={characteristicBase(character.raceId)[characteristic.id]}
              max={MAX_START_CHARACTERISTIC}
              onChange={(value) => {
                setCharacteristic(characteristic.id, value);
              }}
              hint={characteristic.blurb}
            />
          ))}
        </div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-skills">
        <h2 id="rpg-skills">Skills</h2>
        <p className="tkf-hint">
          {String(Math.max(0, skillBudget - skillsSpent))} of {String(skillBudget)} points left. A skill may start at{" "}
          {String(MAX_START_SKILL)}; the background adds one more level to its own skill for free.
        </p>
        <div className="tkf-grid">
          {SKILLS.map((skill) => (
            <NumberField
              key={skill.id}
              label={`${skill.name} (${CHARACTERISTICS.find((entry) => entry.id === skill.characteristic)?.name ?? ""})`}
              value={character.skills[skill.id] ?? 0}
              min={0}
              max={MAX_START_SKILL}
              onChange={(value) => {
                setSkill(skill.id, value);
              }}
              hint={skillRating(character, skill.id) > (character.skills[skill.id] ?? 0) ? "Background level included" : undefined}
            />
          ))}
        </div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-derived">
        <h2 id="rpg-derived">Derived figures</h2>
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
        {findings.length > 0 && (
          <ul className="tkf-findings">
            {findings.map((finding) => (
              <li key={`${finding.code}-${finding.message}`}>{finding.message}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="rpg-card">
        <h2 id="rpg-card">Character card</h2>
        <ul className="tkf-list">
          {characterSummary(character).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="tkf-hint">Racial edges (proposal):</p>
        <ul className="tkf-list">
          {racialEdges(character.raceId).map((edge) => (
            <li key={edge}>{edge}</li>
          ))}
        </ul>
        <div className="tkf-actions tkf-noprint">
          <button type="button" className="tkf-button" onClick={() => { window.print(); }}>
            Print this character
          </button>
          <Link className="tkf-button tkf-button--quiet" to={rpgHref("rules")}>
            Read the rules
          </Link>
        </div>
      </section>
    </div>
  );
}
