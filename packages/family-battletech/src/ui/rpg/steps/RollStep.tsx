// A step that is a roll on one of the book's tables: a modifier bought before the roll, the dice, and the row they land on.
import { diceText } from "../../../rpg/engine/dice";
import DiceEntry from "../DiceEntry";
import Stepper from "../Stepper";
import { setRoll, setValue } from "../picks";
import { citeText, errorOn } from "./common";
import type { StepProps } from "./common";

const signed = (n: number): string => (n > 0 ? `+${String(n)}` : String(n));

export default function RollStep({ built, step, edit }: StepProps<"roll">) {
  const table = built.module.tables[step.table];
  const pick = built.character.build.find((p) => p.kind === "roll" && p.step === step.id);
  const result = built.rolls.find((r) => r.step === step.id);
  const stat = step.modifierStat;
  const range = step.modifierRange ?? { min: -20, max: 20 };
  const designs = result?.row?.data?.designs;
  if (!table) return <p>This table is not in the app's data.</p>;
  return (
    <>
      {stat !== undefined && (
        <Stepper
          id={`field-${stat.replace(":", "-")}`}
          label={`${step.title}: modifier bought before the roll`}
          value={built.values[stat] ?? 0}
          min={range.min}
          max={range.max}
          hint={`From ${signed(range.min)} to ${signed(range.max)}.${step.baseModifier ? ` The roll starts at ${signed(step.baseModifier)}.` : ""}`}
          onChange={(next) => { edit((c) => { setValue(c, step.id, stat, next === 0 ? undefined : next); }, stat); }}
        />
      )}
      <DiceEntry id={`field-dice-${step.id}`} label={step.title} spec={table.dice} dice={pick?.kind === "roll" ? pick.dice : []} onChange={(dice) => { edit((c) => { setRoll(c, step.id, step.table, dice); }, step.id); }} />
      {errorOn(built, `step-${step.id}`) !== undefined && <p className="bt-problem">{errorOn(built, `step-${step.id}`)}</p>}
      <p role="status" className="rpg-result">
        {result
          ? `Rolled ${result.dice.join(" and ")}${result.modifier !== 0 ? `, modifier ${signed(result.modifier)}` : ""}: ${String(result.total)}. ${result.row?.result ?? "No row for that total."}${typeof designs === "string" && designs !== "" ? ` (for example ${designs})` : ""}`
          : `Not rolled yet. Roll ${diceText(table.dice)}.`}
      </p>
      <p className="bt-hint">{citeText(table.cite)}</p>
    </>
  );
}
