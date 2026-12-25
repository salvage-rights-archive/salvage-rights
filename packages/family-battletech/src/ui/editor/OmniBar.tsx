// What an Omni chassis of any family (OmniMech, OmniVehicle, OmniFighter) adds to its editor: the tab strip over its base and configurations (Prime, A, B...) with the controls that add,
// copy, rename, reorder and delete a configuration (`ConfigurationBar`), what an edit to the base breaks in each configuration (`BaseBreaks`) and the side-by-side comparison (`CompareView`, which
// takes the family's own columns). The OmniMech's pod space panel and comparison columns are here too; the vehicle and the fighter keep theirs beside their own editors. The chassis lives in the
// page's history; every change here goes back to it through `onChassis`.
import { useDeferredValue, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { bvLabel, bvSpelled, bvWord } from "../../data/editions";
import { asksLevels, rulesetOf } from "../../data/rulesets";
import { locationName } from "../../rules/mech";
import type { LocationCode, MechRecord } from "../../rules/mech";
import { battleValueOf } from "../../rules/battle-value";
import { unitCost } from "../../rules/cost";
import type { Catalog } from "../../rules/catalog";
import { configurationLevel, podSpace, podTonsUsed } from "../../rules/omni";
import type { OmniChassis } from "../../rules/omni";
import { BASE, brokenBy, configurationTitle, copyConfiguration, deleteConfiguration, moveConfiguration, renameConfiguration } from "../../rules/omni-core";
import type { AnyChassis, OmniFamily } from "../../rules/omni-core";
import { levelRow } from "../../rules/levels";
import { equipmentItems, jumpMP, rowOf, heatSinkCapacity } from "../../rules/walk";
import { citation } from "./FindingsPanel";
import { TextField } from "../EditorPage";

export const OMNI_PANEL_ID = "omni-panel";
export const omniTabId = (id: string) => `omni-tab-${id}`;

type Change<Ch extends AnyChassis> = (chassis: Ch) => Ch;
/** What the page hands the bar to change the chassis: the change, and the field being typed into so a run of edits is one Undo step. */
export type OnChassis<Ch extends AnyChassis = OmniChassis> = (change: Change<Ch>, field?: string) => void;

const plural = (n: number, word: string) => `${String(n)} ${word}${n === 1 ? "" : "s"}`;
const number = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 2 });

/** The tab strip over the base and the configurations, and the controls for the selected configuration. `label` is the family's word ("OmniMech"). */
export function ConfigurationBar<Ch extends AnyChassis>({
  chassis,
  label,
  selected,
  onSelect,
  onChassis,
  comparing,
  onCompare,
}: {
  chassis: Ch;
  label: OmniFamily<never, never, unknown>["label"];
  selected: string;
  onSelect: (id: string) => void;
  onChassis: OnChassis<Ch>;
  comparing: boolean;
  onCompare: (on: boolean) => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [successor, setSuccessor] = useState("");
  const tabs = [BASE, ...chassis.configurations.map((c) => c.id)];
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = chassis.configurations.find((c) => c.id === selected);
  const isPrimary = current?.id === chassis.primaryId;
  const only = chassis.configurations.length <= 1;
  const at = chassis.configurations.findIndex((c) => c.id === selected);

  const go = (id: string) => {
    onSelect(id);
    setDeleting(false);
    refs.current[id]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const i = tabs.indexOf(selected);
    const target = event.key === "ArrowRight" ? tabs[(i + 1) % tabs.length] : event.key === "ArrowLeft" ? tabs[(i - 1 + tabs.length) % tabs.length] : event.key === "Home" ? tabs[0] : event.key === "End" ? tabs.at(-1) : undefined;
    if (target === undefined) return;
    event.preventDefault();
    go(target);
  };
  const add = () => {
    const from = current?.id ?? chassis.primaryId;
    const next = copyConfiguration(chassis, from);
    const created = next.configurations.at(-1);
    if (!created || next === chassis) return;
    onChassis(() => next);
    onSelect(created.id);
  };
  const remove = () => {
    if (!current) return;
    const next = deleteConfiguration(chassis, current.id, successor || undefined);
    if (next === chassis) return;
    setDeleting(false);
    onChassis(() => next);
    onSelect(next.primaryId);
  };

  return (
    <section className="bt-panel bt-omni" aria-labelledby="bt-omni-heading">
      <h2 id="bt-omni-heading">Configurations</h2>
      <div role="tablist" aria-label="Base and configurations" className="bt-omni__tabs" onKeyDown={onKeyDown}>
        {tabs.map((id) => {
          const config = chassis.configurations.find((c) => c.id === id);
          const label = id === BASE ? "Base" : config ? `${configurationTitle(config)}${id === chassis.primaryId ? " (Primary)" : ""}` : id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={omniTabId(id)}
              ref={(element) => {
                refs.current[id] = element;
              }}
              aria-selected={id === selected}
              aria-controls={OMNI_PANEL_ID}
              tabIndex={id === selected ? 0 : -1}
              className="bt-omni__tab"
              onClick={() => {
                go(id);
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="bt-actions bt-omni__actions">
        <button type="button" className="bt-button" onClick={add}>
          Add configuration
        </button>
        <button
          type="button"
          className="bt-button bt-button--secondary"
          aria-pressed={comparing}
          onClick={() => {
            onCompare(!comparing);
          }}
        >
          Compare configurations
        </button>
      </div>
      <p className="bt-hint">{selected === BASE ? "Add configuration copies the Primary." : `Add configuration copies ${current ? configurationTitle(current) : "this one"}.`}</p>

      {current && (
        <div className="bt-omni__manage" role="group" aria-label={`The ${current.code} configuration`}>
          <div className="bt-grid">
            <TextField
              id="omni-code"
              label="Code"
              value={current.code}
              onChange={(code) => {
                onChassis((c) => renameConfiguration(c, current.id, { code }), `omni-code-${current.id}`);
              }}
            />
            <TextField
              id="omni-name"
              label="Name"
              value={current.name ?? ""}
              onChange={(name) => {
                onChassis((c) => renameConfiguration(c, current.id, { name }), `omni-name-${current.id}`);
              }}
            />
          </div>
          <div className="bt-actions">
            <button
              type="button"
              className="bt-button bt-button--secondary"
              disabled={at <= 0}
              onClick={() => {
                onChassis((c) => moveConfiguration(c, current.id, -1));
              }}
            >
              Move earlier
            </button>
            <button
              type="button"
              className="bt-button bt-button--secondary"
              disabled={at < 0 || at >= chassis.configurations.length - 1}
              onClick={() => {
                onChassis((c) => moveConfiguration(c, current.id, 1));
              }}
            >
              Move later
            </button>
            <button
              type="button"
              className="bt-button bt-button--secondary"
              disabled={isPrimary}
              onClick={() => {
                onChassis((c) => ({ ...c, primaryId: current.id }));
              }}
            >
              Make Primary
            </button>
            <button
              type="button"
              className="bt-button bt-button--secondary"
              disabled={only}
              onClick={() => {
                setSuccessor(chassis.configurations.find((c) => c.id !== current.id)?.id ?? "");
                setDeleting(true);
              }}
            >
              Delete configuration
            </button>
          </div>
          {only && <p className="bt-hint">{`An ${label} keeps at least one configuration.`}</p>}
          {deleting && (
            <div className="bt-confirm" role="group" aria-label="Confirm delete configuration">
              <p>{`Delete ${configurationTitle(current)}? This cannot be undone.`}</p>
              {isPrimary && (
                <div className="bt-field">
                  <label htmlFor="omni-successor">New Primary</label>
                  <select
                    id="omni-successor"
                    value={successor}
                    onChange={(event) => {
                      setSuccessor(event.target.value);
                    }}
                  >
                    {chassis.configurations
                      .filter((c) => c.id !== current.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {configurationTitle(c)}
                        </option>
                      ))}
                  </select>
                </div>
              )}
              <span className="bt-actions">
                <button type="button" className="bt-button" onClick={remove}>
                  Delete
                </button>
                <button
                  type="button"
                  className="bt-button bt-button--secondary"
                  onClick={() => {
                    setDeleting(false);
                  }}
                >
                  Keep
                </button>
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** The pod space the base leaves, and on a configuration how much its pods use. */
export function PodSpacePanel({ chassis, record, catalog, onEditBase }: { chassis: OmniChassis; record: MechRecord; catalog: Catalog; onEditBase: () => void }) {
  const space = useMemo(() => podSpace(chassis, catalog), [chassis, catalog]);
  const used = record.omni?.isBase ? null : podTonsUsed(chassis, record, catalog);
  const meter = useId();
  const slots = (Object.entries(space.slots) as [LocationCode, number][]).filter(([, n]) => n > 0);
  const actuators = (Object.entries(space.actuators) as [LocationCode, number][]).map(([loc, n]) => `${locationName(loc)} ${n}`);
  return (
    <section className="bt-panel" aria-labelledby="bt-pod-heading">
      <h2 id="bt-pod-heading">Pod space</h2>
      {space.tons === null ? (
        <p>The base holds an item whose weight is not known, so its pod space is not worked out.</p>
      ) : used === null ? (
        <p>{`The base leaves ${number(space.tons)} tons for pods.`}</p>
      ) : (
        <>
          <label htmlFor={meter}>{`Pods use ${number(used)} of ${number(space.tons)} tons`}</label>
          <meter id={meter} min={0} max={space.tons} value={Math.min(used, space.tons)} optimum={space.tons} className="bt-omni__meter">
            {`${number(used)} of ${number(space.tons)} tons`}
          </meter>
          {used > space.tons && <p className="bt-problem">{`The pods are ${number(Math.round((used - space.tons) * 1000) / 1000)} tons over the pod space.`}</p>}
        </>
      )}
      <p>{slots.length === 0 ? "The base leaves no open slots." : `Open slots in the base: ${slots.map(([loc, n]) => `${locationName(loc)} ${n}`).join(", ")}.`}</p>
      {actuators.length > 0 && <p className="bt-hint">{`Each arm's lower arm and hand are pod items: removing them adds their slots (${actuators.join(", ")}).`}</p>}
      {!record.omni?.isBase && (
        <p className="bt-hint">
          The base's parts are fixed here.{" "}
          <button type="button" className="bt-link" onClick={onEditBase}>
            Edit base
          </button>
        </p>
      )}
    </section>
  );
}

/** What the changes since the last save to the base break: for each configuration, the errors it did not have before. Nothing is changed for the player. */
export function BaseBreaks<R extends { id: string; editionId: string }, Ch extends AnyChassis, L>({ family, before, after, catalog }: { family: OmniFamily<R, Ch, L>; before: Ch; after: Ch; catalog: Catalog }) {
  // What the base is: its parts, the weight, the tech base and, for a family whose chassis names a body type, that body.
  const baseKey = (c: Ch) => JSON.stringify([c.base, c.tons, (c as { body?: unknown }).body, c.techBase]);
  const baseChanged = baseKey(before) !== baseKey(after);
  const deferred = useDeferredValue(after);
  const broken = useMemo(() => (baseChanged ? brokenBy(family, before, deferred, catalog) : []), [baseChanged, family, before, deferred, catalog]);
  if (!baseChanged) return null;
  const summary = broken.length === 0 ? "The changes to the base break nothing in any configuration." : `The changes to the base break ${plural(broken.length, "configuration")} of ${after.configurations.length}.`;
  return (
    <section className="bt-panel" aria-labelledby="bt-breaks-heading">
      <h2 id="bt-breaks-heading">What the base changes break</h2>
      <p role="status">{summary}</p>
      {broken.length > 0 && (
        <ul className="bt-breaks">
          {broken.map((b) => (
            <li key={b.id}>
              <strong>{b.code}</strong>: {plural(b.added.length, "new error")}
              <ul>
                {b.added.map((f, index) => (
                  <li key={index}>{`${f.message}${f.cite ? ` (${citation(f.cite)})` : ""}`}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      {/* The advice is for the case where something is broken: with nothing broken there is nothing to fix or undo. */}
      {broken.length > 0 && <p className="bt-hint">Nothing was changed in the configurations; fix each one or undo the base change.</p>}
    </section>
  );
}

/**
 * One row of the side-by-side table: what a configuration shows. `label` may depend on the edition (the Battle Value system), `short` is the form the
 * hidden caption uses, `shown` hides a row the edition's book has no use for (hide, do not mark), and `value` reads the resolved record (and the
 * chassis, for a figure measured against the base).
 */
export interface CompareColumn<R, Ch extends AnyChassis = AnyChassis> {
  label: string | ((editionId: string) => string);
  short?: string | ((editionId: string) => string);
  shown?: (editionId: string) => boolean;
  value(record: R, catalog: Catalog, chassis: Ch): string;
}
const textOf = (text: string | ((editionId: string) => string), editionId: string): string => (typeof text === "function" ? text(editionId) : text);

// The pod space of a chassis, worked out once for every row of its table.
const spaceCache = new WeakMap<object, number | null>();
const podTonsOf = (chassis: OmniChassis, catalog: Catalog): number | null => {
  if (!spaceCache.has(chassis)) spaceCache.set(chassis, podSpace(chassis, catalog).tons);
  return spaceCache.get(chassis) ?? null;
};
const atLeast = (incomplete: boolean, x: number) => `${incomplete ? "at least " : ""}${number(x)}`;

/** The 'Mech's rows: Battle Value, cost, pod tons, heat, jump and (where the edition asks levels) the rules level. */
export const MECH_COMPARE: readonly CompareColumn<MechRecord, OmniChassis>[] = [
  // A book that prints no Battle Value has no column for one (the Rules of Warfare): hide it rather than print a stand-in.
  { label: (e) => bvWord(e, "omnimech"), shown: (e) => bvLabel(e, "omnimech") !== undefined, value: (record, catalog) => { const bv = battleValueOf(record, catalog); return atLeast(bv.unvalued.length > 0, bv.total); } },
  { label: "Cost (C-bills)", short: "cost", value: (record, catalog) => { const cost = unitCost(record, catalog); return atLeast(cost.unpriced.length > 0, cost.total); } },
  {
    label: "Pod tons used",
    short: "pod tons",
    value: (record, catalog, chassis) => {
      const used = podTonsUsed(chassis, record, catalog);
      const space = podTonsOf(chassis, catalog);
      return used === null ? "unknown" : `${number(used)}${space === null ? "" : ` of ${number(space)}`}`;
    },
  },
  {
    label: "Heat, firing every weapon, of capacity",
    short: "heat",
    value: (record, catalog) => {
      const heat = record.mounts.reduce((sum, m) => {
        const row = rowOf(catalog, record, m);
        return sum + (row?.kind === "weapon" ? (row.heat ?? 0) : 0);
      }, 0);
      return `${String(heat)} of ${String(heatSinkCapacity(record) ?? "?")}`;
    },
  },
  { label: "Jump MP", short: "jump", value: (record, catalog) => String(jumpMP(equipmentItems(record, catalog).items, record)) },
  // An edition whose book marks no rules level has no such row.
  { label: "Rules level", short: "rules level", shown: (e) => asksLevels(rulesetOf(e)), value: (record, catalog) => levelRow(configurationLevel(record, catalog)).label },
];

/** The line under the 'Mech table: which pilot the Battle Value is for, and the Omni factor in the cost. */
export const mechCompareNote = (editionId: string): string => `${bvSpelled(editionId, "omnimech") ?? "Battle Value"} is for a Gunnery 4, Piloting 5 pilot. Cost includes the Omni factor of 1.25.`;

/** Every configuration side by side: the family's rows, a column for each configuration. */
export function CompareView<R extends { id: string; editionId: string }, Ch extends AnyChassis, L>({
  family,
  chassis,
  columns,
  note,
  catalog,
}: {
  family: OmniFamily<R, Ch, L>;
  chassis: Ch;
  columns: readonly CompareColumn<R, Ch>[];
  /** The line under the table. */
  note?: string;
  catalog: Catalog;
}) {
  // The figures are worked out once per change to the chassis, not on every render of the page.
  const { shown, rows } = useMemo(() => {
    const shownColumns = columns.filter((c) => c.shown === undefined || c.shown(chassis.editionId));
    const configurations = chassis.configurations.flatMap((c) => {
      const record = family.resolve(chassis, c.id);
      return record ? [{ id: c.id, title: configurationTitle(c), record }] : [];
    });
    return { shown: shownColumns.map((column) => ({ column, cells: configurations.map((r) => column.value(r.record, catalog, chassis)) })), rows: configurations };
  }, [family, chassis, columns, catalog]);
  const columnsShown = shown.map((s) => s.column);
  const names = columnsShown.map((c) => textOf(c.short ?? c.label, chassis.editionId));
  const caption = `${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}` : (names[0] ?? "")} of each configuration`;
  return (
    <section className="bt-panel bt-compare" aria-labelledby="bt-compare-heading">
      <h2 id="bt-compare-heading">Configurations side by side</h2>
      <div className="bt-compare__scroll" tabIndex={0} role="region" aria-label="Comparison table">
        <table>
          <caption className="sr-visually-hidden">{caption}</caption>
          <thead>
            <tr>
              <td />
              {rows.map((r) => (
                <th key={r.id} scope="col">
                  {r.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(({ column, cells }) => {
              const label = textOf(column.label, chassis.editionId);
              return (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {rows.map((r, i) => (
                    <td key={r.id}>{cells[i]}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {note !== undefined && <p className="bt-hint">{note}</p>}
    </section>
  );
}
