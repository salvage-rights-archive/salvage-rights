// One record sheet, chosen by `?unit=`. The pilot block is editable here: base skills are always present, and the
// optional RPG layer sits on top of them. Printing uses the same sheet, so what is on screen is what goes on paper.
// The editor is keyed by the unit, so its unsaved pilot state lives and dies with that unit: opening another sheet
// starts from that unit's own pilot, and an edit can only ever be saved onto the unit it was typed on.
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  CYBERNETICS,
  FITNESS_BASELINE,
  PILOT_RACES,
  PSYCHIC_POWERS,
  SPACE_TRACK_MIN_G,
  blankPilot,
  effectiveSkills,
  gToleranceFor,
  meetsSpaceTrack,
  normalisePilot,
} from "../data/pilots";
import type {
  CyberneticId,
  Pilot,
  PilotRaceId,
  PsychicPowerId,
} from "../data/pilots";
import { NumberField, SelectField, TextField } from "./fields";
import { SheetView } from "./SheetView";
import { builderHref, playHref, tkfHref } from "./routes";
import type { SavedUnit, TkfStorage } from "./storage";
import { useLibrary } from "./useLibrary";

const UNSAVED_PILOT: Pilot = blankPilot("unsaved");

export default function SheetPage() {
  const { units, storage, problem } = useLibrary();
  const [params] = useSearchParams();
  const saved = units.find((unit) => unit.id === params.get("unit"));

  if (!saved) {
    return (
      <div className="sr-page tkf">
        <h1>Record sheet</h1>
        {problem !== "" && <p className="tkf-problem">{problem}</p>}
        {units.length === 0 ? (
          <p>
            No units saved yet. <Link to={builderHref()}>Build one first.</Link>
          </p>
        ) : (
          <ul className="tkf-list">
            {units.map((unit) => (
              <li key={unit.id} className="tkf-list__row">
                <Link
                  to={`${tkfHref("sheet")}?unit=${encodeURIComponent(unit.id)}`}
                >
                  {unit.design.name}
                </Link>
                <span className="tkf-hint">{unit.design.class}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // The key is the fix: a different unit remounts the editor, so no pilot state survives the switch.
  return (
    <SheetEditor
      key={saved.id}
      saved={saved}
      storage={storage}
      problem={problem}
    />
  );
}

function SheetEditor({
  saved,
  storage,
  problem,
}: {
  readonly saved: SavedUnit;
  readonly storage: TkfStorage | undefined;
  readonly problem: string;
}) {
  const [pilotEdit, setPilotEdit] = useState<Pilot>();
  const [status, setStatus] = useState("");
  const pilot = pilotEdit ?? saved.pilot ?? UNSAVED_PILOT;

  const updatePilot = (next: Pilot) => {
    const clean = normalisePilot(next);
    setPilotEdit(clean);
    if (storage) void storage.saveUnit(saved.design, clean);
  };

  const effective = effectiveSkills(pilot);

  return (
    <div className="sr-page tkf">
      <h1>Record sheet</h1>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}
      <div className="tkf-actions tkf-noprint">
        <button
          type="button"
          className="tkf-button"
          onClick={() => {
            window.print();
          }}
        >
          Print this sheet
        </button>
        <Link
          className="tkf-button tkf-button--quiet"
          to={builderHref(saved.design.id)}
        >
          Edit in builder
        </Link>
        <Link
          className="tkf-button tkf-button--quiet"
          to={playHref(saved.design.id)}
        >
          Track at the table
        </Link>
      </div>

      <SheetView saved={{ ...saved, pilot }} />

      <section
        className="tkf-section tkf-noprint"
        aria-labelledby="tkf-pilot-edit"
      >
        <h2 id="tkf-pilot-edit">Pilot record</h2>
        <div className="tkf-grid">
          <TextField
            label="Pilot name"
            value={pilot.name}
            onChange={(name) => {
              updatePilot({ ...pilot, name });
            }}
          />
          <SelectField
            label="Race"
            value={pilot.raceId}
            options={PILOT_RACES.map((race) => ({
              value: race.id,
              label: `${race.name}${race.provisional ? " (provisional)" : ""}`,
            }))}
            onChange={(raceId) => {
              updatePilot({ ...pilot, raceId: raceId as PilotRaceId });
            }}
            hint={PILOT_RACES.find((race) => race.id === pilot.raceId)?.notes}
          />
          <NumberField
            label="Gunnery"
            value={pilot.skills.gunnery}
            min={1}
            max={6}
            onChange={(gunnery) => {
              updatePilot({ ...pilot, skills: { ...pilot.skills, gunnery } });
            }}
          />
          <NumberField
            label="Piloting"
            value={pilot.skills.piloting}
            min={1}
            max={6}
            onChange={(piloting) => {
              updatePilot({ ...pilot, skills: { ...pilot.skills, piloting } });
            }}
          />
          <NumberField
            label="Fitness"
            value={pilot.fitness ?? FITNESS_BASELINE}
            min={1}
            max={9}
            onChange={(fitness) => {
              updatePilot({ ...pilot, fitness });
            }}
            hint={`Body stat. G-force tolerance ${gToleranceFor(pilot.fitness ?? FITNESS_BASELINE).toFixed(1)} g — ${meetsSpaceTrack(pilot.fitness ?? FITNESS_BASELINE) ? "cleared for the space track" : `under the ${String(SPACE_TRACK_MIN_G)} g gate`}`}
          />
          <SelectField
            label="Psychic"
            value={pilot.psychic ?? "none"}
            options={[
              { value: "none", label: "Not psychic" },
              ...PSYCHIC_POWERS.map((power) => ({
                value: power.id,
                label: power.name,
              })),
            ]}
            onChange={(value) => {
              updatePilot({
                ...pilot,
                psychic:
                  value === "none" ? undefined : (value as PsychicPowerId),
                cybernetics: undefined,
              });
            }}
            hint="A psychic has one power per game and cannot take cybernetics."
          />
          <SelectField
            label="Cybernetic"
            value={pilot.cybernetics?.[0] ?? "none"}
            options={[
              { value: "none", label: "None" },
              ...CYBERNETICS.map((entry) => ({
                value: entry.id,
                label: entry.name,
              })),
            ]}
            onChange={(value) => {
              updatePilot({
                ...pilot,
                cybernetics:
                  value === "none" ? undefined : [value as CyberneticId],
                psychic: undefined,
              });
            }}
            hint={
              pilot.psychic === undefined
                ? "One implant for now; each adds to a base skill."
                : "Not available to a psychic."
            }
          />
        </div>
        <p className="tkf-hint">
          Base skills stay as written; the table plays Gunnery{" "}
          {String(effective.gunnery)}, Piloting {String(effective.piloting)}{" "}
          once an implant is counted.
        </p>
        <div role="status">{status}</div>
        <button
          type="button"
          className="tkf-button tkf-button--quiet"
          onClick={() => {
            if (!storage) return;
            void storage.saveUnit(saved.design, pilot).then(() => {
              setStatus("Pilot saved.");
            });
          }}
        >
          Save pilot
        </button>
      </section>
    </div>
  );
}
