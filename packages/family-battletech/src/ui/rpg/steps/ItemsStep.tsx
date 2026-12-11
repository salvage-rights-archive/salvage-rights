// A step that buys things from one of the edition's lists, as many of each as the player likes: contacts, gear.
import Stepper from "../Stepper";
import { setItem } from "../picks";
import { citeText, priceText } from "./common";
import type { StepProps } from "./common";

export default function ItemsStep({ built, step, edit }: StepProps<"items">) {
  const items = (built.module.items ?? []).filter((i) => i.list === step.list);
  return (
    <ul className="rpg-options" aria-label={step.title}>
      {items.map((item) => {
        const pick = built.character.build.find((p) => p.kind === "item" && p.step === step.id && p.item === item.id);
        const count = pick?.kind === "item" ? pick.count : 0;
        const stats = Object.entries(item.stats).map(([k, v]) => `${k} ${String(v)}`);
        const hint = [item.cost !== undefined ? `${priceText(item.cost, item.currency ?? step.currency)} each.` : "", ...stats.map((s) => `Its ${s}.`), citeText(item.cite)].filter(Boolean).join(" ");
        return (
          <li key={item.id} className="rpg-option">
            <Stepper id={`field-item-${item.id}`} label={item.name} value={count} min={0} max={20} hint={hint} onChange={(next) => { edit((c) => { setItem(c, step.id, item.id, next); }, `item-${item.id}`); }} />
          </li>
        );
      })}
    </ul>
  );
}
