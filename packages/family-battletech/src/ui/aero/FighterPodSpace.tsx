// What an OmniFighter chassis adds to the AeroTech editor beyond the shared tab bar (ui/editor/OmniBar.tsx): the pod space readout of a configuration (the tons and the weapon slots
// of each arc against what the base leaves), and the rows of the side-by-side table. The base's own pod space is said where its Battle Value would be (the figures panel), since the
// base is not a unit and has none.
import { useId, useMemo } from "react";
import { omniFighterCite } from "../../data/aero";
import { aeroLocationName, fighterArcs, fighterHeat, heatByArc } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import { aeroBattleValue, aeroCost } from "../../rules/aero-bv";
import { fighterOmni, fighterPodSpace, omniWeights } from "../../rules/aero-omni";
import type { FighterChassis } from "../../rules/aero-omni";
import type { Catalog } from "../../rules/catalog";
import { BASE } from "../../rules/omni-core";
import { tidy } from "../../rules/walk";
import type { CompareColumn } from "../editor/OmniBar";
import { aeroBvName } from "./AeroBvPanel";

const number = (x: number) => (x + 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const tons = (x: number) => `${number(x)} ${x === 1 ? "ton" : "tons"}`;
const slots = (n: number) => `${number(n)} weapon ${n === 1 ? "slot" : "slots"}`;

/** The base's pod space as a sentence: the tons, and the open weapon slots of each arc. */
export function podSpaceText(space: { tons: number; arcs: Record<string, number> }): string {
  return `Pod space: ${tons(space.tons)}; open weapon slots: ${Object.entries(space.arcs).map(([arc, open]) => `${aeroLocationName(arc)} ${number(open)}`).join(", ")}`;
}

// The pod space of a chassis is worked out once for every row of its table.
const spaceCache = new WeakMap<object, ReturnType<typeof fighterPodSpace>>();
const spaceOf = (chassis: FighterChassis, catalog: Catalog) => {
  let found = spaceCache.get(chassis);
  if (found === undefined) {
    found = fighterPodSpace(chassis, catalog);
    spaceCache.set(chassis, found);
  }
  return found;
};
const atLeast = (incomplete: boolean, x: number) => `${incomplete ? "at least " : ""}${number(x)}`;

/** The items each arc holds against its limit, in the record's own arcs. */
const arcItems = (record: AeroRecord, catalog: Catalog): string => fighterArcs(record, catalog).map((a) => `${aeroLocationName(a.arc)} ${number(a.items)} of ${number(a.limit)}`).join(", ");

/** The fighter's rows of the side-by-side table: Battle Value, cost, pod tons, heat and the items in each arc. */
export const FIGHTER_COMPARE: readonly CompareColumn<AeroRecord, FighterChassis>[] = [
  { label: (e) => aeroBvName(e), value: (record, catalog) => { const bv = aeroBattleValue(record, catalog); return bv === null ? "none" : atLeast(bv.unvalued.length > 0, bv.total); } },
  { label: "Cost (C-bills)", short: "cost", value: (record, catalog) => { const cost = aeroCost(record, catalog); return cost === null ? "none" : atLeast(cost.unpriced.length > 0, cost.total); } },
  {
    label: "Pod tons used",
    short: "pod tons",
    value: (record, catalog, chassis) => {
      const used = omniWeights(record, catalog)?.podTons;
      return used === undefined ? "unknown" : `${number(used)} of ${number(spaceOf(chassis, catalog).tons)}`;
    },
  },
  {
    label: "Heat, firing every weapon, of capacity",
    short: "heat",
    value: (record, catalog) => `${number(heatByArc(record, catalog).reduce((sum, a) => sum + a.heat, 0))} of ${number(fighterHeat(record).capacity)}`,
  },
  { label: "Items in each arc, of the arc's limit", short: "arc items", value: (record, catalog) => arcItems(record, catalog) },
];

/** The line under the fighter table: whose Battle Value it is, and the Omni factor in the cost. */
export const fighterCompareNote = (editionId: string): string => `${aeroBvName(editionId)} is for a Gunnery 4, Piloting 5 pilot. Cost includes the Omni factor of 1.25.`;

/** The figures panel of the base: it is not a unit and has no Battle Value, so its pod space is said where the Battle Value would be, with its cost. */
export function BaseFigures({ record, chassis, catalog }: { record: AeroRecord; chassis: FighterChassis; catalog: Catalog }) {
  const space = useMemo(() => fighterPodSpace(chassis, catalog), [chassis, catalog]);
  const cost = useMemo(() => aeroCost(record, catalog), [record, catalog]);
  const cite = omniFighterCite(record.editionId, "base");
  return (
    <section className="bt-panel" aria-labelledby="aero-base-figures">
      <h2 id="aero-base-figures">Pod space and cost</h2>
      <p>
        <strong>{podSpaceText(space)}</strong>
        {cost === null ? "" : `. Cost of the base ${cost.total.toLocaleString("en-US")} C-bills`}
      </p>
      <p className="bt-hint">{`The base has no ${aeroBvName(record.editionId)}: it is not a legal unit until a configuration fills its pods${cite === undefined ? "" : ` (${cite.book}, p. ${String(cite.page)})`}.`}</p>
      {cost !== null && cost.unpriced.length > 0 && <p className="bt-hint">{`Not priced: ${cost.unpriced.map((u) => `${u.name} (${u.why})`).join("; ")}.`}</p>}
    </section>
  );
}

/** What a configuration's pods use of the pod space the base leaves; nothing on the base itself (the figures panel says its pod space). */
export function FighterPodSpace({ chassis, selected, catalog, onEditBase }: { chassis: FighterChassis; selected: string; catalog: Catalog; onEditBase: () => void }) {
  const record = useMemo(() => (selected === BASE ? undefined : fighterOmni.resolve(chassis, selected)), [chassis, selected]);
  const space = useMemo(() => fighterPodSpace(chassis, catalog), [chassis, catalog]);
  const base = useMemo(() => fighterOmni.resolve(chassis, BASE), [chassis]);
  const meter = useId();
  if (record === undefined || base === undefined) return null;
  const used = omniWeights(record, catalog)?.podTons ?? 0;
  const here = fighterArcs(record, catalog);
  const fixed = new Map(fighterArcs(base, catalog).map((a) => [a.arc, a.items]));
  return (
    <section className="bt-panel" aria-labelledby="bt-pod-heading">
      <h2 id="bt-pod-heading">Pod space</h2>
      <label htmlFor={meter}>{`Pods use ${number(used)} of ${number(space.tons)} tons`}</label>
      <meter id={meter} min={0} max={Math.max(space.tons, 0.001)} value={Math.min(used, Math.max(space.tons, 0))} optimum={space.tons} className="bt-omni__meter">
        {`${number(used)} of ${number(space.tons)} tons`}
      </meter>
      {used > space.tons && <p className="bt-problem">{`The pods are ${number(tidy(used - space.tons))} tons over the pod space.`}</p>}
      <ul className="bt-list">
        {here.map((arc) => {
          const pods = arc.items - (fixed.get(arc.arc) ?? 0);
          const open = space.arcs[arc.arc] ?? 0;
          return (
            <li key={arc.arc} className={pods > open ? "bt-problem" : undefined}>{`${aeroLocationName(arc.arc)}: pods use ${number(pods)} of ${slots(open)}.`}</li>
          );
        })}
      </ul>
      <p className="bt-hint">
        The base's parts are fixed here.{" "}
        <button type="button" className="bt-link" onClick={onEditBase}>
          Edit base
        </button>
      </p>
    </section>
  );
}
