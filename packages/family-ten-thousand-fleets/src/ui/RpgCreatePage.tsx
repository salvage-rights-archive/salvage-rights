// Character creation. The record is held in this page's state while it is being built; the derived figures and the
// printed card are computed from it, never typed in. A character is saved to the device from here, and the sheet page
// is where experience is spent.
import { useState } from "react";
import { Link } from "react-router";
import {
  BACKGROUNDS,
  blankCharacter,
  CHARACTERISTICS,
  characterSummary,
  characteristicBase,
  characteristicPointsSpent,
  createCharacter,
  derivedStats,
  EDGES,
  IMPLANTS,
  MAX_START_CHARACTERISTIC,
  MAX_START_IMPLANTS,
  MAX_START_SKILL,
  powersOf,
  implantsOf,
  edgesOf,
  racialEdges,
  SKILLS,
  skillPointsSpent,
  SPECIALITIES,
  startingSkillPoints,
  STARTING_POINTS,
  validateCharacter,
  type Character,
  type CharacteristicId,
  type EdgeId,
  type ImplantId,
  type SpecialityId,
  type SkillId,
} from "../data/rpg";
import {
  PILOT_RACES,
  PSYCHIC_POWERS,
  type PsychicPowerId,
} from "../data/pilots";
import { NumberField, SelectField, TextField } from "./fields";
import { rpgCharactersHref, rpgRulesHref, rpgSheetHref } from "./routes";
import { openTkfStorage } from "./storage";

export default function RpgCreatePage() {
  const [character, setCharacter] = useState<Character>(() => blankCharacter());
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const derived = derivedStats(character);
  const findings = validateCharacter(character);
  const spent = characteristicPointsSpent(character);
  const skillsSpent = skillPointsSpent(character);
  const skillBudget = startingSkillPoints(character.raceId);
  const isPsychic = character.raceId === "leshii";
  const edge = edgesOf(character)[0] ?? "none";
  const implant = implantsOf(character)[0] ?? "none";
  const power = powersOf(character)[0] ?? "none";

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
      skills: {
        ...current.skills,
        [id]: Math.max(0, Math.min(MAX_START_SKILL, value)),
      },
    }));
  };

  const save = async (): Promise<void> => {
    setProblem("");
    try {
      const storage = await openTkfStorage();
      await storage.saveCharacter(character);
      setStatus("Character saved. The sheet is where experience is spent.");
    } catch {
      setProblem("This browser did not let us save this character.");
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>Create a character</h1>
      <p className="tkf-lead">
        Six characteristics on a human baseline of 3. Pick a people, a
        background, a speciality and one edge, spend {String(STARTING_POINTS)}{" "}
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
            options={PILOT_RACES.map((race) => ({
              value: race.id,
              label: race.name,
            }))}
            onChange={(raceId) => {
              setCharacter((current) => ({
                ...current,
                raceId,
                characteristics: characteristicBase(raceId),
                skills: {},
                // Psychics never take cybernetics; the record is corrected here rather than reported later.
                implants: raceId === "leshii" ? [] : implantsOf(current),
                powers: raceId === "leshii" ? [] : [],
              }));
            }}
            hint={
              PILOT_RACES.find((race) => race.id === character.raceId)?.notes
            }
          />
          <SelectField
            label="Background"
            value={character.backgroundId}
            options={BACKGROUNDS.map((background) => ({
              value: background.id,
              label: background.name,
            }))}
            onChange={(backgroundId) => {
              setCharacter((current) => ({ ...current, backgroundId }));
            }}
            hint={
              BACKGROUNDS.find(
                (background) => background.id === character.backgroundId,
              )?.blurb
            }
          />
          <SelectField<SpecialityId | "none">
            label="Speciality"
            value={character.specialityId ?? "none"}
            options={[
              { value: "none", label: "No speciality yet" },
              ...SPECIALITIES.map((speciality) => ({
                value: speciality.id,
                label: speciality.name,
              })),
            ]}
            onChange={(value) => {
              setCharacter((current) => {
                if (value === "none") {
                  const next = { ...current };
                  delete (next as { specialityId?: SpecialityId }).specialityId;
                  return next;
                }
                return { ...current, specialityId: value };
              });
            }}
            hint={
              character.specialityId === undefined
                ? "The academy track; it adds one free level to its own skill."
                : SPECIALITIES.find(
                    (entry) => entry.id === character.specialityId,
                  )?.blurb
            }
          />
        </div>
        <p className="tkf-hint">
          Changing people resets the characteristics to that people&apos;s base
          and clears the bought skill points.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-characteristics">
        <h2 id="rpg-characteristics">Characteristics</h2>
        <p className="tkf-hint">
          {String(Math.max(0, STARTING_POINTS - spent))} of{" "}
          {String(STARTING_POINTS)} points left. A value may not go below the
          people&apos;s base or above {String(MAX_START_CHARACTERISTIC)}.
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
          {String(Math.max(0, skillBudget - skillsSpent))} of{" "}
          {String(skillBudget)} points left. A skill may start at{" "}
          {String(MAX_START_SKILL)}; the background and the speciality each add
          one more level to their own skill for free, so a skill's total can be
          higher than the number in its box.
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
            />
          ))}
        </div>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-talents">
        <h2 id="rpg-talents">Edges and augmentation</h2>
        <p className="tkf-hint">
          One edge, and{" "}
          {isPsychic
            ? "one psychic power"
            : `up to ${String(MAX_START_IMPLANTS)} implant`}
          . Psychics take powers and never cybernetics; everyone else takes
          implants and no powers.
        </p>
        <div className="tkf-grid">
          <SelectField<EdgeId | "none">
            label="Edge"
            value={edge}
            options={[
              { value: "none", label: "No edge" },
              ...EDGES.map((entry) => ({
                value: entry.id,
                label: `${entry.name} — ${entry.effect}`,
              })),
            ]}
            onChange={(value) => {
              setCharacter((current) => ({
                ...current,
                edges: value === "none" ? [] : [value],
              }));
            }}
            hint={
              edge === "none"
                ? undefined
                : EDGES.find((entry) => entry.id === edge)?.effect
            }
          />
          {isPsychic ? (
            <SelectField<PsychicPowerId | "none">
              label="Psychic power"
              value={power}
              options={[
                { value: "none", label: "No power chosen" },
                ...PSYCHIC_POWERS.map((entry) => ({
                  value: entry.id,
                  label: `${entry.name} — ${entry.effect}`,
                })),
              ]}
              onChange={(value) => {
                setCharacter((current) => ({
                  ...current,
                  powers: value === "none" ? [] : [value],
                }));
              }}
              hint={
                power === "none"
                  ? undefined
                  : PSYCHIC_POWERS.find((entry) => entry.id === power)?.effect
              }
            />
          ) : (
            <SelectField<ImplantId | "none">
              label="Implant"
              value={implant}
              options={[
                { value: "none", label: "No implant" },
                ...IMPLANTS.map((entry) => ({
                  value: entry.id,
                  label: `${entry.name} — ${entry.effect}`,
                })),
              ]}
              onChange={(value) => {
                setCharacter((current) => ({
                  ...current,
                  implants: value === "none" ? [] : [value],
                }));
              }}
              hint={
                implant === "none"
                  ? undefined
                  : IMPLANTS.find((entry) => entry.id === implant)?.effect
              }
            />
          )}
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
              <li key={`${finding.code}-${finding.message}`}>
                {finding.message}
              </li>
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
          {racialEdges(character.raceId).map((entry) => (
            <li key={entry}>{entry}</li>
          ))}
        </ul>
        <div className="tkf-actions tkf-noprint">
          <button
            type="button"
            className="tkf-button"
            onClick={() => {
              void save();
            }}
          >
            Save this character
          </button>
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            onClick={() => {
              setCharacter(
                createCharacter({
                  name: "",
                  raceId: "human",
                  backgroundId: "cadet",
                }),
              );
              setStatus("");
            }}
          >
            Start again
          </button>
          <Link
            className="tkf-button tkf-button--quiet"
            to={rpgSheetHref(character.id)}
          >
            Open the sheet
          </Link>
          <Link
            className="tkf-button tkf-button--quiet"
            to={rpgCharactersHref()}
          >
            All characters
          </Link>
          <Link className="tkf-button tkf-button--quiet" to={rpgRulesHref()}>
            Read the rules
          </Link>
        </div>
        <div role="status">{status}</div>
        {problem !== "" && <p className="tkf-problem">{problem}</p>}
      </section>
    </div>
  );
}
