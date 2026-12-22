// Weapons by arc, and for small craft and DropShips the weapon bays, transport bays, quarters and crew. An arc lists what is in it with a
// count against the edition's limit; items are added through the grouped picker. An arc the edition does not give the unit, holding items
// the unit already has, stays listed so the items can be moved (the rules check reports them).
import { useEffect, useRef, useState } from "react";
import { TACTICAL_COMPUTER_IDS } from "../../data/control-systems";
import { CAPITAL_FIGURES, CRAFT_FIGURES, capitalSystemFigure, FIGHTER_FIGURES, craftBaysFor, figureOf } from "../../data/aero";
import { aeroLocationName, capitalKind, capitalSystems, capitalSystemsFor, craftAmmoShortfalls, craftKind, craftQuarters, fighterArcs, fighterKind, inCraftHull, locationsOf, vessel, vesselGroup } from "../../rules/aero";
import type { AeroMount, AeroRecord } from "../../rules/aero";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { aeroSystemOffered } from "../../rules/aero-checks";
import { fighterLinkOf } from "../../rules/aero-omni";
import { tidy } from "../../rules/walk";
import AeroPicker from "./AeroPicker";
import { freshMountId, mountFor, strayArcs } from "./edit";
import type { AeroOnEdit } from "./edit";
import { NumberField, SelectField, TextField } from "./fields";

const num = (n: number): string => String(tidy(n));
const plural = (n: number, word: string) => `${num(n)} ${word}${n === 1 ? "" : "s"}`;
export const arcDomId = (arc: string): string => `arc-${arc}`;
export const mountDomId = (id: string): string => `mount-${id}`;

/** What makes two items one row: everything but their ids (the item, its arc, bay, aft fire, size, pod and quirks). */
const sameness = (mount: AeroMount): string => JSON.stringify({ ...mount, id: undefined });

/** The items of an arc as rows: equal items share one row with their count, in the order the first of each stands, so a Langston's dozens of
 * equal guns are one row and not dozens. */
export function mountGroups(mounts: readonly AeroMount[]): [AeroMount, ...AeroMount[]][] {
  const groups = new Map<string, [AeroMount, ...AeroMount[]]>();
  for (const mount of mounts) {
    const key = sameness(mount);
    const held = groups.get(key);
    if (held === undefined) groups.set(key, [mount]);
    else held.push(mount);
  }
  return [...groups.values()];
}

/** The element a finding about one item jumps to: the row its group shares, named by the group's first item. */
export function mountTarget(record: AeroRecord, mountId: string): string {
  const mount = record.mounts.find((m) => m.id === mountId);
  const group = mount === undefined ? undefined : mountGroups(record.mounts.filter((m) => m.arc === mount.arc)).find((one) => one.some((m) => m.id === mountId));
  return mountDomId(group?.[0].id ?? mountId);
}

/** The figures an arc shows under its name; empty where the edition prints no limit for it. */
function arcSummary(record: AeroRecord, arc: string, catalog: Catalog): string {
  const fighter = fighterArcs(record, catalog).find((a) => a.arc === arc);
  if (fighter) {
    const tons = fighter.tonsLimit === undefined ? `${plural(fighter.weaponTons, "ton")} of weapons` : `${num(fighter.weaponTons)} of ${plural(fighter.tonsLimit, "ton")} of weapons`;
    return `${num(fighter.items)} of ${plural(fighter.limit, "item")}, ${tons}`;
  }
  const craft = vessel(record, catalog)?.arcs.find((a) => a.arc === arc);
  if (craft) return `${plural(craft.weapons, "weapon")} (${num(craft.limit)} before more fire control), ${plural(craft.weaponTons, "ton")} of weapons${craft.fireControlTons > 0 ? `, fire control ${plural(craft.fireControlTons, "ton")}` : ""}`;
  return "";
}

function MountRow({ record, group, arcs, onEdit, fixed = false }: { record: AeroRecord; group: [AeroMount, ...AeroMount[]]; arcs: string[]; onEdit: AeroOnEdit; fixed?: boolean }) {
  const mount = group[0];
  const count = group.length;
  const ids = new Set(group.map((m) => m.id));
  const locations = locationsOf(record);
  // Seen from a configuration of an OmniFighter, the base's items are shown and kept: they are changed on the base.
  if (fixed) {
    return (
      <li className="bt-row">
        <span className="bt-row__text">
          <strong id={mountDomId(mount.id)} tabIndex={-1}>
            {count > 1 ? `${String(count)} \u00d7 ${mount.name || "Item"}` : mount.name || "Item"}
          </strong>
          <span className="bt-row__credit">Fixed in the base</span>
        </span>
      </li>
    );
  }
  const drones = TACTICAL_COMPUTER_IDS.includes(mount.equipmentId ?? "");
  const ammunition = !drones && (mount.amount !== undefined || (mount.equipmentId ?? "").startsWith("ammo-"));
  const craft = vesselGroup(record) !== undefined && (figureOf(CRAFT_FIGURES.bayLimit, record.editionId) !== undefined || figureOf(CAPITAL_FIGURES.bayLimit, record.editionId) !== undefined);
  const wing = mount.arc === "LW" || mount.arc === "RW";
  // A change to the row is made to every item it stands for.
  const edit = (change: (m: AeroMount) => void, field?: string) => {
    onEdit((d) => {
      for (const m of d.mounts) if (ids.has(m.id)) change(m);
    }, field);
  };
  const label = mount.name || "Item";
  return (
    <li className="bt-row">
      <span className="bt-row__text">
        <strong id={mountDomId(mount.id)} tabIndex={-1}>
          {count > 1 ? `${String(count)} \u00d7 ${label}` : label}
        </strong>
      </span>
      <div className="bt-grid">
        {count > 1 && (
          <NumberField
            id={`mount-${mount.id}-count`}
            label={`${label}: how many`}
            value={count}
            min={1}
            hint="A change on this row is made to all of them."
            onValid={(v) => {
              const want = Math.max(1, Math.round(v ?? count));
              onEdit((d) => {
                if (want < count) {
                  const gone = new Set(group.slice(want).map((m) => m.id));
                  d.mounts = d.mounts.filter((m) => !gone.has(m.id));
                  return;
                }
                // Copies go after the row's last item, one at a time, so each gets an id no item holds yet.
                const at = d.mounts.findIndex((m) => m.id === group[count - 1]?.id);
                for (let i = 0; i < want - count; i += 1) d.mounts.splice(at + 1 + i, 0, { ...structuredClone(mount), id: freshMountId(d) });
              }, `${mount.id}-count`);
            }}
          />
        )}
        <SelectField
          id={`mount-${mount.id}-arc`}
          label={`${label}: arc`}
          value={mount.arc}
          options={arcs.map((arc) => ({ value: arc, label: aeroLocationName(arc) }))}
          onChange={(v) => {
            edit((m) => {
              m.arc = v;
              if (v !== "LW" && v !== "RW") delete m.aft;
            });
          }}
        />
        {ammunition && (
          <NumberField
            id={`mount-${mount.id}-amount`}
            label={`${label}: tons`}
            value={mount.amount ?? 1}
            min={0}
            onValid={(v) => {
              edit((m) => void (m.amount = v ?? 1), `${mount.id}-amount`);
            }}
          />
        )}
        {drones && (
          <NumberField
            id={`mount-${mount.id}-amount`}
            label={`${label}: drones directed`}
            value={mount.amount ?? 0}
            min={0}
            onValid={(v) => {
              edit((m) => void (m.amount = v ?? 0), `${mount.id}-amount`);
            }}
          />
        )}
        {craft && (
          <TextField
            id={`mount-${mount.id}-bay`}
            label={`${label}: bay`}
            value={mount.bay ?? ""}
            hint="Items with the same bay name share a bay. Empty: the arc's own."
            onChange={(v) => {
              edit((m) => {
                if (v.trim() === "") delete m.bay;
                else m.bay = v;
              }, `${mount.id}-bay`);
            }}
          />
        )}
        {(mount.aft === true || (locations.wingsFireAft && wing)) && (
          <label className="bt-check">
            <input
              type="checkbox"
              checked={mount.aft === true}
              onChange={(event) => {
                edit((m) => {
                  if (event.target.checked) m.aft = true;
                  else delete m.aft;
                });
              }}
            />
            {`${label} fires aft`}
          </label>
        )}
      </div>
      <span className="bt-row__actions">
        <button
          type="button"
          className="bt-button bt-button--secondary"
          aria-label={`Remove ${label}`}
          onClick={() => {
            // One at a time: the row's last item goes, so the row and its first item stay while any are left.
            const last = group[count - 1]?.id;
            onEdit((d) => void (d.mounts = d.mounts.filter((each) => each.id !== last)));
          }}
        >
          Remove
        </button>
      </span>
    </li>
  );
}

export function WeaponsPanel({ record, catalog, onEdit }: { record: AeroRecord; catalog: Catalog; onEdit: AeroOnEdit }) {
  const [adding, setAdding] = useState<string>();
  const opener = useRef<HTMLElement | null>(null);
  const fighter = fighterKind(record);
  const known = locationsOf(record).arcs;
  const stray = strayArcs(record, known);
  const arcs = [...known, ...stray];
  const arms = figureOf(FIGHTER_FIGURES.arms, record.editionId);
  // On a configuration of an OmniFighter the base's items are fixed and the items added are pods, which the books bar some items from.
  const link = fighterLinkOf(record.omni);
  const podsOnly = link !== undefined && link.isBase !== true;
  const fixedIds = new Set(podsOnly ? link.baseMountIds : []);
  useEffect(() => {
    if (adding === undefined && opener.current?.isConnected) opener.current.focus();
  }, [adding]);
  if (arcs.length === 0) return null;
  const choose = (row: EquipmentRow) => {
    const arc = adding;
    setAdding(undefined);
    if (arc !== undefined) onEdit((d) => void d.mounts.push(mountFor(d, row, arc)));
  };
  return (
    <section className="bt-panel bt-editor__wide" aria-labelledby="aero-weapons">
      <h2 id="aero-weapons">Weapons and equipment by arc</h2>
      {fighter && arms?.countsAmmo !== true && <p className="bt-hint">{`Ammunition${arms?.noSlot?.length ? " and CASE do" : " does"} not count against an arc in this edition.`}</p>}
      {arcs.map((arc) => {
        const mounts = record.mounts.filter((m) => m.arc === arc);
        const summary = arcSummary(record, arc, catalog);
        // A small craft's or DropShip's hull gear (MegaMek's Hull block) is in no weapon arc, and nothing there needs moving.
        const hull = mounts.length > 0 && mounts.every((m) => inCraftHull(record, m, catalog));
        const name = hull ? "Hull" : aeroLocationName(arc);
        return (
          <div key={arc} role="group" aria-labelledby={`${arcDomId(arc)}-name`}>
            <h3 id={arcDomId(arc)} tabIndex={-1}>
              <span id={`${arcDomId(arc)}-name`}>{name}</span>
              {summary && <span className="bt-hint">{` ${summary}`}</span>}
            </h3>
            {stray.includes(arc) && !hull && <p className="bt-hint">This edition does not give the unit this arc. Move the items to one it does.</p>}
            {mounts.length > 0 && (
              <ul className="bt-list">
                {mountGroups(mounts).map((group) => (
                  <MountRow key={group[0].id} record={record} group={group} arcs={arcs} onEdit={onEdit} fixed={fixedIds.has(group[0].id)} />
                ))}
              </ul>
            )}
            <p>
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setAdding(arc);
                }}
              >
                {`Add equipment to ${name}`}
              </button>
            </p>
          </div>
        );
      })}
      {adding !== undefined && (
        <AeroPicker
          record={record}
          catalog={catalog}
          title={`Add equipment to ${aeroLocationName(adding)}`}
          podsOnly={podsOnly}
          onChoose={choose}
          onClose={() => {
            setAdding(undefined);
          }}
        />
      )}
    </section>
  );
}

const QUARTERS: [string, string][] = [
  ["steerage", "Steerage"],
  ["second-class", "Second class"],
  ["first-class", "First class"],
];

/** The ship systems of a capital ship (docking hardpoints, grav decks, batteries and the like): how many of each, with the edition's most and what the type may carry. */
function ShipSystems({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  // Hide, do not mark: a system the unit type may not carry is listed only when the unit already holds some.
  const type = capitalKind(record) ?? (record.unitType === "dropship" ? "dropship" : undefined);
  const kinds = capitalSystemsFor(record.editionId).filter(({ kind }) => (record.systems?.[kind] ?? 0) > 0 || (type !== undefined && capitalSystemFigure(kind, record.editionId)?.types.includes(type) === true && aeroSystemOffered(record, kind)));
  const lines = capitalSystems(record).lines;
  if (kinds.length === 0) return null;
  return (
    <fieldset className="bt-arm">
      <legend>Ship systems</legend>
      <div className="bt-grid">
        {kinds.map(({ kind, label }) => {
          const line = lines.find((l) => l.kind === kind);
          const hint = line === undefined ? undefined : [line.limit === undefined ? undefined : `at most ${num(line.limit)}`, line.allowed ? undefined : "this type does not carry it", line.tons > 0 ? plural(line.tons, "ton") : undefined].filter((part) => part !== undefined).join("; ") || undefined;
          return (
            <NumberField
              key={kind}
              id={`system-${kind}`}
              label={label}
              value={record.systems?.[kind] ?? 0}
              min={0}
              {...(hint === undefined ? {} : { hint })}
              onValid={(v) => {
                onEdit((d) => {
                  const next = { ...d.systems, [kind]: v ?? 0 };
                  if (next[kind] === 0) delete next[kind];
                  if (Object.keys(next).length === 0) delete d.systems;
                  else d.systems = next;
                }, `system-${kind}`);
              }}
            />
          );
        })}
      </div>
    </fieldset>
  );
}

/** Small craft, DropShips and capital ships: weapon bays, transport bays, quarters and crew, with the figures the edition prints for each. */
export function CraftPanel({ record, catalog, onEdit }: { record: AeroRecord; catalog: Catalog; onEdit: AeroOnEdit }) {
  const ship = vessel(record, catalog);
  if (!ship) return null;
  const kinds = craftBaysFor(record.editionId);
  const bays = record.bays ?? [];
  const weaponBays = ship.bays;
  const shortfalls = craftKind(record) === undefined ? [] : craftAmmoShortfalls(record, catalog);
  const crew = ship.crew;
  const doors = ship.doors;
  const quarters = craftQuarters(record, catalog);
  return (
    <section className="bt-panel bt-editor__wide" aria-labelledby="aero-craft">
      <h2 id="aero-craft">Bays, quarters and crew</h2>
      {bays.length > 0 && (
        <ul className="bt-list">
          {bays.map((bay, index) => (
            <li key={index} className="bt-row">
              <div className="bt-grid">
                <SelectField
                  id={`bay-${String(index)}-kind`}
                  label={`Bay ${String(index + 1)} kind`}
                  value={bay.kind}
                  options={kinds.map((row) => ({ value: row.kind, label: row.label }))}
                  onChange={(v) => {
                    onEdit((d) => {
                      const b = d.bays?.[index];
                      if (b) b.kind = v;
                    });
                  }}
                />
                <NumberField
                  id={`bay-${String(index)}-capacity`}
                  label={`Bay ${String(index + 1)} cubicles (tons for cargo)`}
                  value={bay.capacity}
                  min={0}
                  onValid={(v) => {
                    onEdit((d) => {
                      const b = d.bays?.[index];
                      if (b) b.capacity = v ?? 0;
                    }, `bay-${String(index)}-capacity`);
                  }}
                />
                <NumberField
                  id={`bay-${String(index)}-doors`}
                  label={`Bay ${String(index + 1)} doors`}
                  value={bay.doors}
                  min={0}
                  onValid={(v) => {
                    onEdit((d) => {
                      const b = d.bays?.[index];
                      if (b) b.doors = v ?? 0;
                    }, `bay-${String(index)}-doors`);
                  }}
                />
              </div>
              <span className="bt-row__actions">
                <button
                  type="button"
                  className="bt-button bt-button--secondary"
                  aria-label={`Remove bay ${String(index + 1)}`}
                  onClick={() => {
                    onEdit((d) => void (d.bays = (d.bays ?? []).filter((_, i) => i !== index)));
                  }}
                >
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p>
        <button
          type="button"
          className="bt-button bt-button--secondary"
          onClick={() => {
            onEdit((d) => void (d.bays = [...(d.bays ?? []), { kind: kinds[0]?.kind ?? "cargo", capacity: 1, doors: 1 }]));
          }}
        >
          Add a transport bay
        </button>
      </p>
      <fieldset className="bt-arm">
        <legend>Quarters (people)</legend>
        <div className="bt-grid">
          {QUARTERS.map(([key, label]) => (
            <NumberField
              key={key}
              id={`quarters-${key}`}
              label={label}
              value={record.quarters?.[key] ?? 0}
              min={0}
              onValid={(v) => {
                onEdit((d) => {
                  const next = { ...d.quarters, [key]: v ?? 0 };
                  if (next[key] === 0) delete next[key];
                  if (Object.keys(next).length === 0) delete d.quarters;
                  else d.quarters = next;
                }, `quarters-${key}`);
              }}
            />
          ))}
          <NumberField
            id="field-crew"
            label="Crew"
            value={record.crew ?? null}
            allowEmpty
            min={0}
            hint={crew ? `at least ${num(crew.minimum)}: ${num(crew.base)} to run it and ${plural(crew.gunners, "gunner")}` : undefined}
            onValid={(v) => {
              onEdit((d) => {
                if (v === null) delete d.crew;
                else d.crew = v;
              }, "crew");
            }}
          />
        </div>
      </fieldset>
      {(capitalKind(record) !== undefined || record.unitType === "dropship") && <ShipSystems record={record} onEdit={onEdit} />}
      <ul className="bt-list bt-readout">
        {quarters.tons > 0 && <li className="bt-hint">{`Quarters ${plural(quarters.tons, "ton")}`}</li>}
        {doors && (
          <li className="bt-hint">{`${plural(doors.doors, "door")}${doors.limit === undefined ? "" : `, at most ${num(doors.limit)}`}; ${plural(doors.launchRate, "unit")} launched or landed a turn`}</li>
        )}
        {weaponBays.map((bay) => (
          <li key={bay.bay} className="bt-hint">{`Weapon bay ${bay.bay.startsWith("arc:") ? `of the ${aeroLocationName(bay.arc)}` : bay.bay}: ${plural(bay.weapons, "weapon")}, attack ${num(bay.attack)} of ${num(bay.limit)}${bay.over ? " (over)" : ""}`}</li>
        ))}
        {shortfalls.map((s) => (
          <li key={`${s.bay}-${s.weaponId}`} className="bt-hint">{`${catalog.byId(s.weaponId)?.name ?? s.weaponId} has ${num(s.have)} of the ${num(s.required)} shots of ammunition the book asks for`}</li>
        ))}
      </ul>
    </section>
  );
}
