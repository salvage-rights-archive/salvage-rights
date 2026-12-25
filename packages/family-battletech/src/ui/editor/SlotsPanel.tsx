// The critical slots, laid out like a record sheet, and the equipment that is not in a slot. Every slot is one compact
// row; a mount's row ends in one Actions button that opens Move, Replace and Remove. Moving works by keyboard and pointer
// alike: Move (or Place, for an unplaced item) puts the page in a mode where every slot is a button.
import { Fragment, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { bodyOf, canSplitBetween, locationName, maySplitRow, mountCanFireRear, slotsTaken, splitOf } from "../../rules/mech";
import { LAM } from "../../data/chassis";
import { LAM_ORDNANCE } from "../../data/lam-tables";
import { rulesetOf } from "../../data/rulesets";
import type { Layout, LocationCode, MechRecord, Mount, SlotCell } from "../../rules/mech";
import { Changed, NumberField, mountDomId } from "../EditorPage";
import { hostRule } from "../../rules/checks";
import type { OnEdit } from "../EditorPage";
import Picker from "./Picker";

/** The weight formulas of the items that hold other mounts: the turrets. */
const TURRET_WEIGHTS: ReadonlySet<string> = new Set(["turret-tons", "extendable-turret-tons"]);

/** The record sheet's arrangement from the width of five columns up: one string per row of the grid, a location's lower-case
 * code naming its place and a dot an empty one. The head sits over the center torso and each leg under its side torso (a
 * quad's front legs take the arms' columns). Each band is six slots tall: the arms and torsos span two bands, the head one,
 * the center torso two, the legs one. */
const SHEET_ROWS: Record<string, string[]> = {
  biped: ["la lt hd rt ra", "la lt ct rt ra", ". ll ct rl ."],
  quad: ["fll lt hd rt frl", "fll lt ct rt frl", ". rll ct rrl ."],
  // The third leg stands under the center torso, in a row of its own.
  tripod: ["la lt hd rt ra", "la lt ct rt ra", ". ll ct rl .", ". . cl . ."],
  // The body is three bands tall, each side leg stands under its mounting, and the center mounting and leg have the left column.
  "armless-tripod": ["cm lm hd rm .", "cl ll ct rl .", ". . ct . .", ". . ct . ."],
  // The hexapod's middle legs stand between its front and rear legs.
  hexapod: ["fll lt hd rt frl", "fll lt ct rt frl", "mll . ct . mrl", ". rll ct rrl ."],
};

/** The locations in the order the columns are met, left to right and top to bottom in each column, so that Tab follows what
 * is seen on the widest layout and the narrower ones flow the same way. */
const SHEET_ORDER: Record<string, LocationCode[]> = {
  biped: ["LA", "LT", "LL", "HD", "CT", "RT", "RL", "RA"],
  quad: ["FLL", "LT", "RLL", "HD", "CT", "RT", "RRL", "FRL"],
  tripod: ["LA", "LT", "LL", "HD", "CT", "CL", "RT", "RL", "RA"],
  "armless-tripod": ["CM", "CL", "LM", "LL", "HD", "CT", "RM", "RL"],
  hexapod: ["FLL", "MLL", "LT", "RLL", "HD", "CT", "RT", "RRL", "MRL", "FRL"],
};

type Block =
  | { kind: "fixed" | "empty"; label: string; start: number; length: 1 }
  | { kind: "mount"; label: string; start: number; length: number; mountId: string; first: boolean };

/** Runs of cells of one mount become one block; the mount's first block (over the whole panel) carries its controls. */
function blocksOf(cells: SlotCell[], seen: Set<string>): Block[] {
  const blocks: Block[] = [];
  cells.forEach((cell, index) => {
    const last = blocks[blocks.length - 1];
    if (cell.kind === "mount" && cell.mountId !== undefined) {
      if (last?.kind === "mount" && last.mountId === cell.mountId) {
        last.length++;
        return;
      }
      blocks.push({ kind: "mount", label: cell.label, start: index, length: 1, mountId: cell.mountId, first: !seen.has(cell.mountId) });
      seen.add(cell.mountId);
    } else {
      blocks.push({ kind: cell.kind === "fixed" ? "fixed" : "empty", label: [cell.label, ...(cell.alsoLabels ?? [])].join(" + "), start: index, length: 1 });
    }
  });
  return blocks;
}

const range = (start: number, length: number) => (length === 1 ? `${start + 1}` : `${start + 1}-${start + length}`);

export default function SlotsPanel({
  record,
  layout,
  catalog,
  changed,
  selected,
  onSelect,
  onEdit,
  lockedIds,
}: {
  record: MechRecord;
  layout: Layout;
  catalog: Catalog;
  changed: Set<string>;
  selected: LocationCode | undefined;
  onSelect: (location: LocationCode) => void;
  onEdit: OnEdit;
  /** Mounts that may not be changed here: the fixed equipment of an OmniMech base, seen from a configuration. Pods are the rest. */
  lockedIds?: Set<string>;
}) {
  const [moving, setMoving] = useState<string>();
  /** The one mount whose Actions are open. */
  const [open, setOpen] = useState<string>();
  /** The picker is open: to replace this mount's equipment, or (`{}`) to add an item. */
  const [picking, setPicking] = useState<{ replace?: string }>();
  const pendingFocus = useRef<string | undefined>(undefined);
  const mover = moving === undefined ? undefined : record.mounts.find((m) => m.id === moving);

  // Focus moves after the edit has rendered, to where the control now is.
  useEffect(() => {
    if (pendingFocus.current === undefined) return;
    document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = undefined;
  });

  useEffect(() => {
    if (moving === undefined) return;
    const cancel = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      pendingFocus.current = `actions-${moving}`;
      setMoving(undefined);
    };
    window.addEventListener("keydown", cancel);
    return () => {
      window.removeEventListener("keydown", cancel);
    };
  }, [moving]);

  /** Closes the picker and returns focus to the button that opened it, applying the choice if there is one. */
  const finishPicking = (row?: EquipmentRow) => {
    if (!picking) return;
    pendingFocus.current = picking.replace === undefined ? "add-equipment" : `replace-${picking.replace}`;
    setPicking(undefined);
    if (!row) return;
    onEdit((draft) => {
      if (picking.replace === undefined) {
        let n = 1;
        while (draft.mounts.some((m) => m.id === `added-${n}`)) n++;
        draft.mounts.push({ id: `added-${n}`, equipmentId: row.id, name: row.name, techBase: row.techBase, location: null, slot: null });
        return;
      }
      const target = draft.mounts.find((m) => m.id === picking.replace);
      if (!target) return;
      target.equipmentId = row.id;
      target.name = row.name;
      target.techBase = row.techBase;
      delete target.slots;
      // A quirk is the replaced weapon's own, not its place's.
      delete target.quirks;
    });
  };

  const place = (mount: Mount, location: LocationCode | null, slot: number | null) => {
    pendingFocus.current = `actions-${mount.id}`;
    setMoving(undefined);
    onEdit((draft) => {
      const target = draft.mounts.find((m) => m.id === mount.id);
      if (!target) return;
      target.location = location;
      target.slot = slot;
      if (location === null) {
        delete target.split;
        delete target.spread;
      }
      if (!mountCanFireRear(target, rulesetOf(record.editionId).rules)) delete target.rear;
    });
  };

  /** For a weapon the book lets split (or one already split): which adjacent location takes part of it, how many slots and from which slot.
   * Choosing a location puts there what does not fit from the weapon's first slot to the end of its own location, at least one slot. */
  const splitControls = (mount: Mount) => {
    const split = splitOf(mount);
    const row = catalog.byId(mount.equipmentId ?? "");
    if (!mount.location || (!split && !(row !== undefined && maySplitRow(row, rulesetOf(record.editionId).rules)))) return null;
    const own = mount.location;
    const taken = slotsTaken(mount, record, catalog.factsOf);
    const adjacent = layout.locations.filter((loc) => canSplitBetween(own, loc));
    const options = split && !adjacent.includes(split.location) ? [...adjacent, split.location] : adjacent;
    const edit = (change: (target: Mount) => void, focus: string) => {
      onEdit((draft) => {
        const target = draft.mounts.find((m) => m.id === mount.id);
        if (target) change(target);
      }, focus);
    };
    const choose = (to: string) => {
      const loc = options.find((l) => l === to);
      if (!loc) {
        edit((target) => {
          delete target.split;
          delete target.spread;
        }, `split-${mount.id}`);
        return;
      }
      const room = (layout.slots[own]?.length ?? 0) - (mount.slot ?? 0);
      const slots = Math.min(taken - 1, Math.max(1, taken - room));
      const cells = layout.slots[loc] ?? [];
      const at = cells.findIndex((_, i) => cells.slice(i, i + slots).length === slots && cells.slice(i, i + slots).every((c) => c.kind === "empty" || c.mountId === mount.id));
      edit((target) => {
        target.split = { location: loc, slot: Math.max(0, at), slots };
        delete target.spread;
        if (!mountCanFireRear(target, rulesetOf(record.editionId).rules)) delete target.rear;
      }, `split-${mount.id}`);
    };
    return (
      <>
        <span className="bt-field bt-slot__field">
          <label htmlFor={`split-${mount.id}`}>{`Split ${mount.name} into`}</label>
          <select id={`split-${mount.id}`} value={split?.location ?? ""} onChange={(event) => { choose(event.target.value); }}>
            <option value="">Not split</option>
            {options.map((loc) => (
              <option key={loc} value={loc}>
                {locationName(loc)}
              </option>
            ))}
          </select>
        </span>
        {split && (
          <>
            <NumberField
              id={`split-slots-${mount.id}`}
              label={`Slots in the ${locationName(split.location)}`}
              className="bt-slot__field"
              value={split.slots}
              after={<span className="bt-hint">{`1 to ${taken - 1}`}</span>}
              onValid={(value) => {
                if (value === null || !Number.isInteger(value) || value < 1 || value >= taken) return;
                edit((target) => {
                  if (target.split) target.split.slots = value;
                }, `split-slots-${mount.id}`);
              }}
            />
            <NumberField
              id={`split-slot-${mount.id}`}
              label={`First slot in the ${locationName(split.location)}`}
              className="bt-slot__field"
              value={split.slot + 1}
              onValid={(value) => {
                if (value === null || !Number.isInteger(value) || value < 1 || value > (layout.slots[split.location]?.length ?? 0)) return;
                edit((target) => {
                  if (target.split) target.split.slot = value - 1;
                }, `split-slot-${mount.id}`);
              }}
            />
          </>
        )}
      </>
    );
  };
  const remove = (mount: Mount) => {
    pendingFocus.current = "bt-slots";
    setOpen(undefined);
    onEdit((draft) => {
      draft.mounts = draft.mounts.filter((m) => m.id !== mount.id);
    });
  };

  const unmatched = (m: Mount) => !m.part && (m.equipmentId === null || !catalog.byId(m.equipmentId));

  /** The size of an item sold by size (cargo, communications equipment, a ladder) and the launcher or machine guns an Artemis IV or a machine gun array is linked to. */
  const sizeAndLink = (mount: Mount) => {
    const row = catalog.byId(mount.equipmentId ?? "");
    const size = row?.amount;
    const rule = hostRule(row, record.editionId);
    const bay = LAM.bombBays.ids.includes(mount.equipmentId ?? "");
    // A weapon may go in a turret: any mount whose weight is worked out from what it holds (a canon turret or the fan-made extendable one).
    const turrets = row?.kind === "weapon" ? record.mounts.filter((m) => m.id !== mount.id && TURRET_WEIGHTS.has(String(catalog.byId(m.equipmentId ?? "")?.tons))) : [];
    if (!size && !rule && !bay && turrets.length === 0) return null;
    const hosts = rule ? record.mounts.filter((m) => m.id !== mount.id && rule.host.test(m.equipmentId ?? "")) : [];
    return (
      <>
        {size && (
          <NumberField
            id={`amount-${mount.id}`}
            label={`Size of ${mount.name} (${size.unit})`}
            className="bt-slot__field"
            value={mount.amount ?? size.min}
            after={<span className="bt-hint">{`${size.min} to ${size.max ?? "any"}, in steps of ${size.step}`}</span>}
            onValid={(value) => {
              const steps = value === null ? Number.NaN : value / size.step;
              if (value === null || value < size.min || (size.max !== undefined && value > size.max) || Math.abs(steps - Math.round(steps)) > 1e-9) return;
              onEdit((draft) => {
                const target = draft.mounts.find((m) => m.id === mount.id);
                if (target) target.amount = value;
              }, `amount-${mount.id}`);
            }}
          />
        )}
        {bay && (
          <span className="bt-field bt-slot__field">
            <label htmlFor={`ordnance-${mount.id}`}>{`Ordnance in ${mount.name}`}</label>
            <select
              id={`ordnance-${mount.id}`}
              value={mount.ordnance ?? ""}
              onChange={(event) => {
                const to = event.target.value;
                onEdit((draft) => {
                  const target = draft.mounts.find((m) => m.id === mount.id);
                  if (!target) return;
                  if (to === "") delete target.ordnance;
                  else target.ordnance = to;
                });
              }}
            >
              <option value="">Empty</option>
              {LAM_ORDNANCE.map((bomb) => (
                <option key={bomb.id} value={bomb.id}>
                  {bomb.name}
                </option>
              ))}
            </select>
          </span>
        )}
        {rule && (
          <span className="bt-field bt-slot__field">
            <label htmlFor={`link-${mount.id}`}>{`${mount.name} is linked to`}</label>
            <select
              id={`link-${mount.id}`}
              value={mount.linkedTo ?? ""}
              onChange={(event) => {
                const to = event.target.value;
                onEdit((draft) => {
                  const target = draft.mounts.find((m) => m.id === mount.id);
                  if (!target) return;
                  if (to === "") delete target.linkedTo;
                  else target.linkedTo = to;
                });
              }}
            >
              <option value="">{`The first ${rule.what} in its location`}</option>
              {hosts.map((host) => (
                <option key={host.id} value={host.id}>
                  {`${host.name}${host.location ? `, ${locationName(host.location)}` : ""}`}
                </option>
              ))}
            </select>
          </span>
        )}
        {turrets.length > 0 && (
          <span className="bt-field bt-slot__field">
            <label htmlFor={`turret-${mount.id}`}>{`${mount.name} is in`}</label>
            <select
              id={`turret-${mount.id}`}
              value={turrets.some((t) => t.id === mount.linkedTo) ? mount.linkedTo : ""}
              onChange={(event) => {
                const to = event.target.value;
                onEdit((draft) => {
                  const target = draft.mounts.find((m) => m.id === mount.id);
                  if (!target) return;
                  if (to === "") delete target.linkedTo;
                  else target.linkedTo = to;
                });
              }}
            >
              <option value="">No turret</option>
              {turrets.map((turret) => (
                <option key={turret.id} value={turret.id}>
                  {`${turret.name}${turret.location ? `, ${locationName(turret.location)}` : ""}`}
                </option>
              ))}
            </select>
          </span>
        )}
      </>
    );
  };

  /** A mount's row: its slots, name and markers, the Actions button and, when open, the actions beneath. */
  const mountRow = (mount: Mount, slots: string | undefined, key: string | number, style?: CSSProperties, unplacedItem = false) => {
    const isOpen = open === mount.id;
    const locked = lockedIds?.has(mount.id) === true;
    return (
      <li
        key={key}
        className="bt-slot bt-slot--mount"
        style={style}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !isOpen) return;
          event.stopPropagation();
          setOpen(undefined);
          document.getElementById(`actions-${mount.id}`)?.focus();
        }}
      >
        <span className="bt-slot__n">{slots}</span>
        <span className="bt-slot__main">
          <span id={mountDomId(mount.id)} tabIndex={-1} className="bt-slot__name">
            {breakable(mount.name)}
          </span>
          {changed.has(mount.id) && <Changed id={`${mountDomId(mount.id)}-changed`} />}
          {mount.rear && <span className="bt-tag">Fires to the rear</span>}
          {mount.armorFor !== undefined && mount.location !== mount.armorFor && <span className="bt-tag">{`Armor of the ${locationName(mount.armorFor)}`}</span>}
          {mount.location && splitOf(mount) && <span className="bt-tag">{`Split: ${locationName(mount.location)} and ${locationName(splitOf(mount)?.location ?? mount.location)}`}</span>}
          {unmatched(mount) && <span className="bt-tag">Unmatched</span>}
          {locked && <span className="bt-tag">Fixed in the base</span>}
        </span>
        {!locked && <button
          type="button"
          id={`actions-${mount.id}`}
          className="bt-button bt-button--secondary bt-slot__toggle"
          aria-expanded={isOpen}
          aria-label={`Actions for ${mount.name}`}
          onClick={() => {
            setOpen(isOpen ? undefined : mount.id);
          }}
        >
          Actions
        </button>}
        {isOpen && !locked && (
          <span className="bt-slot__actions">
            <button
              type="button"
              id={`move-${mount.id}`}
              className="bt-button bt-button--secondary"
              aria-label={`${unplacedItem ? "Place" : "Move"} ${mount.name}`}
              onClick={() => {
                pendingFocus.current = "bt-move-status";
                setOpen(undefined);
                setMoving(mount.id);
              }}
            >
              {unplacedItem ? "Place" : "Move"}
            </button>
            {mount.part ? (
              <span className="bt-hint">{`Changes with the ${mount.part} type`}</span>
            ) : (
              <>
                <button
                  type="button"
                  id={`replace-${mount.id}`}
                  className="bt-button bt-button--secondary"
                  aria-label={`Replace ${mount.name}`}
                  onClick={() => {
                    setPicking({ replace: mount.id });
                  }}
                >
                  Replace
                </button>
                {mountCanFireRear(mount, rulesetOf(record.editionId).rules) && catalog.byId(mount.equipmentId ?? "")?.kind === "weapon" && (
                  <button
                    type="button"
                    id={`rear-${mount.id}`}
                    className="bt-button bt-button--secondary"
                    aria-pressed={mount.rear === true}
                    aria-label={`Fire ${mount.name} to the rear`}
                    onClick={() => {
                      pendingFocus.current = `rear-${mount.id}`;
                      onEdit((draft) => {
                        const target = draft.mounts.find((m) => m.id === mount.id);
                        if (!target) return;
                        if (target.rear) delete target.rear;
                        else target.rear = true;
                      });
                    }}
                  >
                    Rear
                  </button>
                )}
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${mount.name}`} onClick={() => { remove(mount); }}>
                  Remove
                </button>
                {sizeAndLink(mount)}
                {splitControls(mount)}
              </>
            )}
          </span>
        )}
      </li>
    );
  };

  const seen = new Set<string>();
  const drawn = new Set(layout.locations.flatMap((loc) => (layout.slots[loc] ?? []).flatMap((c) => (c.mountId ? [c.mountId] : []))));
  const unplacedIds = new Set(layout.unplaced.map((m) => m.id));
  const other = record.mounts.filter((m) => !drawn.has(m.id) && !unplacedIds.has(m.id));
  const body = bodyOf(record.configuration);
  const sheet = Object.hasOwn(SHEET_ROWS, body) ? SHEET_ROWS[body] : undefined;
  const known = Object.hasOwn(SHEET_ORDER, body) ? (SHEET_ORDER[body] ?? []) : [];
  const columns = [...known.filter((l) => layout.locations.includes(l)), ...layout.locations.filter((l) => !known.includes(l))];
  const sheetStyle = sheet ? ({ "--bt-areas": sheet.map((row) => `"${row}"`).join(" ") } as CSSProperties) : undefined;

  return (
    <section className="bt-panel bt-panel--slots" aria-labelledby="bt-slots">
      <div className="bt-slots__bar">
        <h2 id="bt-slots" tabIndex={-1}>
          Critical slots
        </h2>
        <button
          type="button"
          id="add-equipment"
          className="bt-button"
          onClick={() => {
            setPicking({});
          }}
        >
          Add equipment
        </button>
      </div>
      <p role="status" id="bt-move-status" tabIndex={-1}>
        {mover ? `Choose a slot for ${mover.name}. Press Escape to cancel.` : ""}
      </p>
      {mover && (
        <p>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { place(mover, null, null); }}>
            Leave unplaced
          </button>
        </p>
      )}
      {changed.has("mounts.removed") && <p className="bt-hint">Some equipment from the import has been removed.</p>}

      {layout.unplaced.length > 0 && (
        <div className="bt-tray">
          <h3>Unplaced</h3>
          <ul className="bt-list bt-slotcol__cells">{layout.unplaced.map((mount) => mountRow(mount, undefined, mount.id, undefined, true))}</ul>
        </div>
      )}

      {layout.supported ? (
        <div className="bt-slots" style={sheetStyle}>
          {columns.map((location) => {
            const cells = layout.slots[location] ?? [];
            const name = locationName(location);
            return (
              <div key={location} className="bt-slotcol" data-selected={selected === location} style={sheet ? ({ "--bt-area": location.toLowerCase() } as CSSProperties) : undefined}>
                <h3>
                  <button type="button" className="bt-slotcol__head" aria-pressed={selected === location} onClick={() => { onSelect(location); }}>
                    {name}
                  </button>
                </h3>
                <ol className="bt-slotcol__cells" aria-label={`${name} slots`}>
                  {mover
                    ? cells.map((cell, index) => (
                        <li key={index} className="bt-slot">
                          <span className="bt-slot__n">{index + 1}</span>
                          <button
                            type="button"
                            className="bt-button bt-button--secondary bt-slot__place"
                            onClick={() => { place(mover, location, index); }}
                          >
                            {`Place ${mover.name} in ${name} slot ${index + 1}`}
                          </button>
                          <span className="bt-hint">{cell.kind === "empty" ? "Empty" : cell.label}</span>
                        </li>
                      ))
                    : blocksOf(cells, seen).map((block) => {
                        const span = { gridRow: `span ${block.length}` };
                        const mount = block.kind === "mount" ? record.mounts.find((m) => m.id === block.mountId) : undefined;
                        // A split weapon's controls sit on the part met first; its slot numbers are that part's own.
                        const slots = mount && splitOf(mount) ? range(block.start, block.length) : mount ? range(mount.slot ?? block.start, slotsTaken(mount, record, catalog.factsOf)) : "";
                        if (mount && block.kind === "mount" && block.first) return mountRow(mount, slots, block.start, span);
                        return (
                          <li key={block.start} className={`bt-slot bt-slot--${block.kind}`} style={span}>
                            <span className="bt-slot__n">{range(block.start, block.length)}</span>
                            <span className="bt-slot__main">{block.kind === "empty" ? "Empty" : block.label}</span>
                          </li>
                        );
                      })}
                </ol>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="bt-hint">Slots are not drawn for this body type yet.</p>
      )}

      {other.length > 0 && (
        <div className="bt-tray">
          <h3>Sharing a slot, or taking none</h3>
          <ul className="bt-list bt-slotcol__cells">{other.map((mount) => mountRow(mount, mount.location ?? undefined, mount.id))}</ul>
        </div>
      )}

      {picking && (
        <Picker
          podOnly={lockedIds !== undefined}
          record={record}
          catalog={catalog}
          title={picking.replace === undefined ? "Add equipment" : `Replace ${record.mounts.find((m) => m.id === picking.replace)?.name ?? "equipment"}`}
          current={picking.replace === undefined ? undefined : (record.mounts.find((m) => m.id === picking.replace)?.equipmentId ?? undefined)}
          onChoose={finishPicking}
          onClose={() => {
            finishPicking();
          }}
        />
      )}
    </section>
  );
}

/** A name that may break after each slash (Autocannon/10), so a narrow cell wraps it there. Where the cell is too narrow even for the word and its slash, the break falls inside the
 * word, and the word's last letter stays with the slash (`bt-slot__keep`), so no line of the name starts with a slash. The words are the same. */
function breakable(name: string): ReactNode {
  const parts = name.split("/");
  return parts.map((part, index) => (
    <Fragment key={index}>
      {index < parts.length - 1 && part !== "" ? (
        <>
          {part.slice(0, -1)}
          <span className="bt-slot__keep">{`${part.slice(-1)}/`}</span>
          <wbr />
        </>
      ) : (
        <>
          {part}
          {index < parts.length - 1 && (
            <>
              /<wbr />
            </>
          )}
        </>
      )}
    </Fragment>
  ));
}
