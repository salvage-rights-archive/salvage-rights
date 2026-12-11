// The boxes for one edition's character, labelled with the book's own names, and the reading of them into the converter's input. Every number is
// checked against the range the book gives; a box that is empty or out of range names its problem and no figures are worked until it is mended.
import { useId } from "react";
import { ATOW_LEVEL, ATOW_UNITS } from "../../rpg/atow/convert";
import type { AtowUnitId } from "../../rpg/atow/convert";
import type { RpgInput } from "../../rpg/convert";
import { DESTINY_RATING, DESTINY_RFL } from "../../rpg/destiny/convert";
import { MW1_ATTRIBUTE, MW1_LEVEL } from "../../rpg/mw1/convert";
import { MW2_ATTRIBUTE, MW2_LEVEL, MW2_TARGET } from "../../rpg/mw2/convert";
import { SKILL_BONUS, WEAPON_TYPES } from "../../rpg/mw3/convert";
import type { Bonus } from "../../rpg/mw3/convert";
import type { RpgEditionId } from "../../rpg/types";

/** Everything typed, by key ("mw1.dex"): strings, so a half-typed number is not lost. */
export type Values = Record<string, string>;

export const DEFAULTS: Values = {
  "mw1.dex": "6",
  "mw1.lrn": "6",
  "mw1.gunnery": "1",
  "mw1.piloting": "1",
  "mw2.mode": "targets",
  "mw2.gunneryTarget": "4",
  "mw2.pilotingTarget": "5",
  "mw2.reflexes": "5",
  "mw2.intuition": "5",
  "mw2.gunneryLevel": "4",
  "mw2.pilotingLevel": "3",
  "mw3.piloting": "2",
  "mw3.laser": "2",
  "mw3.ballistic": "u",
  "mw3.missile": "u",
  "atow.unit": "mech",
  "atow.gunnery": "4",
  "atow.piloting": "3",
  "destiny.rfl": "3",
  "destiny.gunnery": "3",
  "destiny.piloting": "3",
};

interface Box {
  key: string;
  label: string;
  hint?: string;
  min: number;
  max: number;
}

const MW1_BOXES: Box[] = [
  { key: "mw1.dex", label: "DEX (Dexterity)", hint: "The attribute score, 2 to 12.", ...MW1_ATTRIBUTE },
  { key: "mw1.lrn", label: "LRN (Learning Ability)", hint: "The attribute score, 2 to 12.", ...MW1_ATTRIBUTE },
  { key: "mw1.gunnery", label: "Gunnery/Mech skill level", hint: "The level bought, 0 to 8. A MechWarrior gets level 1 free.", ...MW1_LEVEL },
  { key: "mw1.piloting", label: "Piloting/Mech skill level", hint: "The level bought, 0 to 8. A MechWarrior gets level 1 free.", ...MW1_LEVEL },
];

const MW2_TARGET_BOXES: Box[] = [
  { key: "mw2.gunneryTarget", label: "Gunnery/BattleMech skill target", hint: "The number in brackets on the sheet: Gunnery/'Mech 4 (4+) is a target of 4.", ...MW2_TARGET },
  { key: "mw2.pilotingTarget", label: "Piloting/BattleMech skill target", hint: "The number in brackets on the sheet.", ...MW2_TARGET },
];
const MW2_LEVEL_BOXES: Box[] = [
  { key: "mw2.reflexes", label: "REF (Reflexes)", hint: "The final attribute value. A human's scale is 1 to 6; Clan warriors can go higher.", ...MW2_ATTRIBUTE },
  { key: "mw2.intuition", label: "INT (Intuition)", hint: "The final value, which is half the points put into it.", ...MW2_ATTRIBUTE },
  { key: "mw2.gunneryLevel", label: "Gunnery/BattleMech skill level", ...MW2_LEVEL },
  { key: "mw2.pilotingLevel", label: "Piloting/BattleMech skill level", ...MW2_LEVEL },
];

const ATOW_BOXES = (unit: AtowUnitId): Box[] => {
  const u = ATOW_UNITS.find((x) => x.id === unit) ?? ATOW_UNITS[0];
  return [
    { key: "atow.gunnery", label: `${u.gunnery} skill level`, hint: "The Skill Level, 0 to 10.", ...ATOW_LEVEL },
    { key: "atow.piloting", label: `${u.piloting} skill level`, hint: "The Skill Level, 0 to 10.", ...ATOW_LEVEL },
  ];
};

const DESTINY_BOXES: Box[] = [
  { key: "destiny.rfl", label: "RFL (Reflexes)", hint: "The attribute rating.", ...DESTINY_RFL },
  { key: "destiny.gunnery", label: "Gunnery skill rating", hint: "The rating of the Gunnery skill for the unit's kind: BattleMech, combat vehicle or aerospace fighter.", ...DESTINY_RATING },
  { key: "destiny.piloting", label: "Piloting skill rating", hint: "The rating of the Piloting skill.", ...DESTINY_RATING },
];

function NumberBox({ box, value, problem, onChange }: { box: Box; value: string; problem: string | undefined; onChange: (next: string) => void }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const problemId = `${id}-problem`;
  const describedBy = [box.hint === undefined ? undefined : hintId, problem === undefined ? undefined : problemId].filter((x): x is string => x !== undefined).join(" ");
  return (
    <div className="bt-field">
      <label htmlFor={id}>{box.label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={box.min}
        max={box.max}
        step={1}
        value={value}
        aria-invalid={problem === undefined ? undefined : true}
        {...(describedBy === "" ? {} : { "aria-describedby": describedBy })}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
      {box.hint !== undefined && (
        <span id={hintId} className="bt-hint rpg-note">
          {box.hint}
        </span>
      )}
      {problem !== undefined && (
        <span id={problemId} className="bt-problem rpg-note">
          {problem}
        </span>
      )}
    </div>
  );
}

function BonusSelect({ label, hint, value, onChange }: { label: string; hint?: string; value: string; onChange: (next: string) => void }) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="bt-field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        {...(hint === undefined ? {} : { "aria-describedby": hintId })}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        <option value="u">Unskilled (no such skill)</option>
        {Array.from({ length: SKILL_BONUS.max - SKILL_BONUS.min + 1 }, (_, i) => i + SKILL_BONUS.min).map((n) => (
          <option key={n} value={String(n)}>{`+${String(n)}`}</option>
        ))}
      </select>
      {hint !== undefined && (
        <span id={hintId} className="bt-hint rpg-note">
          {hint}
        </span>
      )}
    </div>
  );
}

/** The boxes filled from a saved character's own figures: the converter's input written back as what would be typed. Only the
 * editions with a character builder are here. */
export function valuesFor(input: RpgInput): Values {
  if (input.edition === "mw2" && input.kind === "levels") {
    return { "mw2.mode": "levels", "mw2.reflexes": String(input.reflexes), "mw2.intuition": String(input.intuition), "mw2.gunneryLevel": String(input.gunneryLevel), "mw2.pilotingLevel": String(input.pilotingLevel) };
  }
  if (input.edition !== "mw1") return {};
  return { "mw1.dex": String(input.dex), "mw1.lrn": String(input.lrn), "mw1.gunnery": String(input.gunneryLevel), "mw1.piloting": String(input.pilotingLevel) };
}

/** What each edition's boxes are, and their problems, for the form and for the reading of it. */
function boxesOf(edition: RpgEditionId, values: Values): Box[] {
  switch (edition) {
    case "mw1":
      return MW1_BOXES;
    case "mw2":
      return values["mw2.mode"] === "levels" ? MW2_LEVEL_BOXES : MW2_TARGET_BOXES;
    case "atow":
      return ATOW_BOXES((values["atow.unit"] as AtowUnitId | undefined) ?? "mech");
    case "destiny":
      return DESTINY_BOXES;
    default:
      return [];
  }
}

const problemOf = (box: Box, text: string | undefined): string | undefined => {
  const raw = (text ?? "").trim();
  const n = Number(raw);
  if (raw !== "" && Number.isInteger(n) && n >= box.min && n <= box.max) return undefined;
  return `${box.label} is a whole number from ${String(box.min)} to ${String(box.max)}.`;
};

/** The converter's input for what is typed, or undefined while a box has a problem; `problems` names each by its box key. */
export function readValues(edition: RpgEditionId, values: Values): { input?: RpgInput; problems: Record<string, string> } {
  const problems: Record<string, string> = {};
  for (const box of boxesOf(edition, values)) {
    const problem = problemOf(box, values[box.key]);
    if (problem !== undefined) problems[box.key] = problem;
  }
  if (Object.keys(problems).length > 0) return { problems };
  const n = (key: string) => Number(values[key]);
  const bonus = (key: string): Bonus => (values[key] === "u" ? null : Number(values[key]));
  switch (edition) {
    case "mw1":
      return { problems, input: { edition, dex: n("mw1.dex"), lrn: n("mw1.lrn"), gunneryLevel: n("mw1.gunnery"), pilotingLevel: n("mw1.piloting") } };
    case "mw2":
      return {
        problems,
        input:
          values["mw2.mode"] === "levels"
            ? { edition, kind: "levels", reflexes: n("mw2.reflexes"), intuition: n("mw2.intuition"), gunneryLevel: n("mw2.gunneryLevel"), pilotingLevel: n("mw2.pilotingLevel") }
            : { edition, kind: "targets", gunneryTarget: n("mw2.gunneryTarget"), pilotingTarget: n("mw2.pilotingTarget") },
      };
    case "mw3":
    case "classic-rpg":
      return { problems, input: { edition, pilotingBonus: bonus("mw3.piloting"), gunnery: { laser: bonus("mw3.laser"), ballistic: bonus("mw3.ballistic"), missile: bonus("mw3.missile") } } };
    case "atow":
      return { problems, input: { edition, unit: (values["atow.unit"] as AtowUnitId | undefined) ?? "mech", gunneryLevel: n("atow.gunnery"), pilotingLevel: n("atow.piloting") } };
    case "destiny":
      return { problems, input: { edition, rfl: n("destiny.rfl"), gunnery: n("destiny.gunnery"), piloting: n("destiny.piloting") } };
  }
}

export default function CharacterFields({ edition, values, onChange }: { edition: RpgEditionId; values: Values; onChange: (key: string, next: string) => void }) {
  const modeId = useId();
  const unitId = useId();
  const { problems } = readValues(edition, values);
  const boxes = boxesOf(edition, values).map((box) => <NumberBox key={box.key} box={box} value={values[box.key] ?? ""} problem={problems[box.key]} onChange={(next) => { onChange(box.key, next); }} />);
  if (edition === "mw2") {
    return (
      <>
        <div className="bt-field">
          <label htmlFor={modeId}>What you have from the sheet</label>
          <select id={modeId} value={values["mw2.mode"] ?? "targets"} onChange={(event) => { onChange("mw2.mode", event.target.value); }}>
            <option value="targets">The skill targets, such as Gunnery/'Mech 4 (4+)</option>
            <option value="levels">The attributes and the skill levels</option>
          </select>
        </div>
        {boxes}
      </>
    );
  }
  if (edition === "mw3" || edition === "classic-rpg") {
    return (
      <>
        <BonusSelect label="Piloting/BattleMech skill bonus" hint="Use the Piloting skill that fits the unit; for another vehicle, its own Piloting skill." value={values["mw3.piloting"] ?? "u"} onChange={(next) => { onChange("mw3.piloting", next); }} />
        {WEAPON_TYPES.map(([id, label]) => (
          <BonusSelect
            key={id}
            label={`Gunnery/${label}/Humanoid skill bonus`}
            {...(id === "laser" ? { hint: "Humanoid is the mount of a 'Mech and of battle armor. Leave a weapon type Unskilled if the character has none." } : {})}
            value={values[`mw3.${id}`] ?? "u"}
            onChange={(next) => { onChange(`mw3.${id}`, next); }}
          />
        ))}
      </>
    );
  }
  if (edition === "atow") {
    return (
      <>
        <div className="bt-field">
          <label htmlFor={unitId}>Kind of unit</label>
          <select id={unitId} value={values["atow.unit"] ?? "mech"} onChange={(event) => { onChange("atow.unit", event.target.value); }}>
            {ATOW_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        {boxes}
      </>
    );
  }
  return <>{boxes}</>;
}
