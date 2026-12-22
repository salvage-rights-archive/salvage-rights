// A step that buys things from one of the edition's lists, as many of each as the player likes: contacts, gear. An item printed outside the
// edition's own book is shown only where the canon table carries it (rpg/engine/canon.ts), with Licensed non-canon marked where it is not canon.
// Players' own gear (Fan-made) is off until the player turns it on here.
// One the character already took stays shown even where the book does not carry it (hide, do not mark); the rules check reports it.
import { catalogFor, findItem } from "../../../rpg/engine/catalog";
import type { CatalogEntry } from "../../../rpg/engine/catalog";
import { FAN_GEAR, isReconstructed, itemStanding, standingWords } from "../../../rpg/engine/canon";
import type { GearCategory } from "../../../rpg/engine/module";
import Stepper from "../Stepper";
import { setBook, setItem } from "../picks";
import { citeText, priceText } from "./common";
import type { StepProps } from "./common";

const HEADINGS: Record<GearCategory, string> = { weapon: "Weapons", armor: "Armor", gear: "Gear" };
const label = (key: string): string => key.replace(/-/g, " ");

export default function ItemsStep({ built, step, edit }: StepProps<"items">) {
  const { module } = built;
  const fan = built.character.books.includes(FAN_GEAR);
  // The switch stands only at the list that has Fan-made gear to show.
  const hasFan = catalogFor(module, step.list, undefined, true).some((e) => e.standing === "fan-made");
  const taken = built.character.build.flatMap((p) => (p.kind === "item" && p.step === step.id ? [p] : []));
  const entries: CatalogEntry[] = catalogFor(module, step.list, undefined, fan);
  for (const pick of taken) {
    if (entries.some((e) => e.def.id === pick.item)) continue;
    const def = findItem(module, pick.item);
    if (def?.list === step.list) entries.push({ def, standing: itemStanding(def, module.id) ?? "apocryphal" });
  }
  const groups: { heading?: string; entries: CatalogEntry[] }[] = [{ entries: entries.filter((e) => e.def.category === undefined) }];
  for (const category of Object.keys(HEADINGS) as GearCategory[]) groups.push({ heading: HEADINGS[category], entries: entries.filter((e) => e.def.category === category) });
  return (
    <>
      {hasFan && (
        <>
          <label className="bt-check">
            <input
              type="checkbox"
              checked={fan}
              onChange={(event) => {
                const on = event.target.checked;
                edit((c) => { setBook(c, FAN_GEAR, on); }, `book-${FAN_GEAR}`);
              }}
            />
            Show Fan-made gear
          </label>
          <p className="bt-hint">Weapons, armor and gear that players made for themselves on the old Solaris7 site. None of it is official. The figures are the makers&apos; own, so check with your gamemaster.</p>
        </>
      )}
      {groups
        .filter((g) => g.entries.length > 0)
        .map((group) => (
          <div key={group.heading ?? "plain"}>
            {group.heading !== undefined && <h3>{group.heading}</h3>}
            <ul className="rpg-options" aria-label={group.heading ?? step.title}>
              {group.entries.map(({ def: item, standing }) => {
                const count = taken.find((p) => p.item === item.id)?.count ?? 0;
                const stats = Object.entries(item.stats).map(([k, v]) => `${label(k)} ${String(v)}`);
                const marks = [standing === "canon" ? "" : `${standingWords(standing)}.`, item.note ?? "", item.slip ?? "", isReconstructed(item) ? "Some figures were completed from the rules and outside references; they are not printed in the source." : "", (item.unprinted ?? []).filter((k) => item.completed?.[k] === undefined).length > 0 ? `Not printed in the source: ${(item.unprinted ?? []).map(label).join(", ")}.` : ""];
                const hint = [item.cost !== undefined ? `${priceText(item.cost, item.currency ?? step.currency)} each.` : "", stats.length > 0 ? `${isReconstructed(item) ? "Figures" : "Printed figures"}: ${stats.join(", ")}.` : "", ...marks, citeText(item.cite)].filter(Boolean).join(" ");
                return (
                  <li key={item.id} className="rpg-option">
                    <Stepper id={`field-item-${item.id}`} label={item.name} value={count} min={0} max={20} hint={hint} onChange={(next) => { edit((c) => { setItem(c, step.id, item.id, next); }, `item-${item.id}`); }} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
    </>
  );
}
