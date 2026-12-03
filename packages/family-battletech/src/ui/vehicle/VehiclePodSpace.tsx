// What an OmniVehicle chassis adds to the vehicle editor beyond the shared tab bar (ui/editor/OmniBar.tsx): the pod space readout of a configuration (the tons, the item
// slots and the turret's load against what the base leaves), and the rows of the side-by-side table. The base's own pod space is said where its Battle Value would be (the
// figures panel), since the base is not a unit and has none.
import { useId, useMemo } from "react";
import { bvLabel, bvSpelled } from "../../data/editions";
import type { Catalog } from "../../rules/catalog";
import { BASE } from "../../rules/omni-core";
import { omniWeights, turretLoad, vehicleOmni, vehiclePodSpace } from "../../rules/vehicle/omni";
import type { VehicleChassis } from "../../rules/vehicle/omni";
import { vehicleBattleValue } from "../../rules/vehicle/battle-value";
import { vehicleCost } from "../../rules/vehicle/cost";
import { slotTally } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import type { CompareColumn } from "../editor/OmniBar";
import { vehicleBookOf } from "./book";

const number = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 2 });
const tons = (x: number) => `${number(x)} ${x === 1 ? "ton" : "tons"}`;
const slots = (n: number) => `${number(n)} item ${n === 1 ? "slot" : "slots"}`;

/** The base's pod space as a sentence: the tons, the item slots and, with a turret, how much of the tons the turret may take. */
export function podSpaceText(space: { tons: number; items: number; turretTons: number }, turret: boolean): string {
  return `Pod space: ${tons(space.tons)}, ${slots(space.items)}${turret ? `, with up to ${tons(space.turretTons)} of it in the turret` : ""}`;
}

// The pod space of a chassis is worked out once for every row of its table.
const spaceCache = new WeakMap<object, ReturnType<typeof vehiclePodSpace>>();
const spaceOf = (chassis: VehicleChassis, catalog: Catalog) => {
  let found = spaceCache.get(chassis);
  if (found === undefined) {
    found = vehiclePodSpace(chassis, catalog);
    spaceCache.set(chassis, found);
  }
  return found;
};
const baseItems = (chassis: VehicleChassis, catalog: Catalog): number => {
  const base = vehicleOmni.resolve(chassis, BASE);
  return base === undefined ? 0 : slotTally(base, catalog).used;
};
const itemsInPods = (record: VehicleRecord, chassis: VehicleChassis, catalog: Catalog): number => slotTally(record, catalog).used - baseItems(chassis, catalog);
const atLeast = (incomplete: boolean, x: number) => `${incomplete ? "at least " : ""}${number(x)}`;

/** The vehicle's rows of the side-by-side table: Battle Value, cost, pod tons, items in pods and the turret's load. */
export const VEHICLE_COMPARE: readonly CompareColumn<VehicleRecord, VehicleChassis>[] = [
  { label: (e) => bvLabel(e, "vehicle"), value: (record, catalog) => { const bv = vehicleBattleValue(record, catalog); return atLeast(!bv.complete, bv.total); } },
  { label: "Cost (C-bills)", short: "cost", value: (record, catalog) => { const cost = vehicleCost(record, catalog); return atLeast(cost.unpriced.length > 0, cost.total); } },
  {
    label: "Pod tons used",
    short: "pod tons",
    value: (record, catalog, chassis) => {
      const used = omniWeights(record, catalog)?.podTons;
      return used === undefined ? "unknown" : `${number(used)} of ${number(spaceOf(chassis, catalog).tons)}`;
    },
  },
  { label: "Items in pods", short: "items", value: (record, catalog, chassis) => `${number(itemsInPods(record, chassis, catalog))} of ${number(spaceOf(chassis, catalog).items)}` },
  {
    label: "Turret load",
    short: "turret load",
    value: (record, catalog) => {
      const load = turretLoad(record, catalog);
      return load === undefined ? "no turret" : `${number(load.tons)} of ${number(load.capacity)} tons`;
    },
  },
];

/** The line under the vehicle table: whose Battle Value it is, and the Omni factor in the cost (where the edition's book prints none, that is said instead). */
export const vehicleCompareNote = (editionId: string): string => {
  const book = vehicleBookOf(editionId);
  return `${bvSpelled(editionId, "vehicle")} is for a Gunnery 4, Piloting 5 crew. ${book === undefined || book.omniCostFactor ? "Cost includes the Omni factor of 1.25." : `Cost has no Omni factor: the book prints none (p. ${String(book.costPage)}).`}`;
};

/** What a configuration's pods use of the pod space the base leaves; nothing on the base itself (the figures panel says its pod space). */
export function VehiclePodSpace({ chassis, selected, catalog, onEditBase }: { chassis: VehicleChassis; selected: string; catalog: Catalog; onEditBase: () => void }) {
  const record = useMemo(() => (selected === BASE ? undefined : vehicleOmni.resolve(chassis, selected)), [chassis, selected]);
  const space = useMemo(() => vehiclePodSpace(chassis, catalog), [chassis, catalog]);
  const meter = useId();
  if (record === undefined) return null;
  const used = omniWeights(record, catalog)?.podTons ?? 0;
  const items = itemsInPods(record, chassis, catalog);
  const load = turretLoad(record, catalog);
  return (
    <section className="bt-panel" aria-labelledby="bt-pod-heading">
      <h2 id="bt-pod-heading">Pod space</h2>
      <label htmlFor={meter}>{`Pods use ${number(used)} of ${number(space.tons)} tons`}</label>
      <meter id={meter} min={0} max={Math.max(space.tons, 0.001)} value={Math.min(used, Math.max(space.tons, 0))} optimum={space.tons} className="bt-omni__meter">
        {`${number(used)} of ${number(space.tons)} tons`}
      </meter>
      {used > space.tons && <p className="bt-problem">{`The pods are ${number(Math.round((used - space.tons) * 1000) / 1000)} tons over the pod space.`}</p>}
      <p className={items > space.items ? "bt-problem" : undefined}>{`Pods use ${number(items)} of ${slots(space.items)}.`}</p>
      {load !== undefined && <p className={load.tons > load.capacity ? "bt-problem" : undefined}>{`Turret holds ${number(load.tons)} of ${number(load.capacity)} tons of equipment, ammunition not counted.`}</p>}
      <p className="bt-hint">
        The base's parts are fixed here.{" "}
        <button type="button" className="bt-link" onClick={onEditBase}>
          Edit base
        </button>
      </p>
    </section>
  );
}
