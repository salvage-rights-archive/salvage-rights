// The equipment picker: an in-page dialog over the catalog, for replacing a mount's equipment or adding a new item. What it offers
// is what rules/availability.ts says the record may use (rules level, tech base, era or year); the items are sorted into groups
// (data/equipment/groups.ts), each a disclosure button over its list, so no one list runs on.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { altNamesOf } from "../../rules/alt-names";
import type { RowAltName } from "../../rules/alt-names";
import { equipmentAvailable, equipmentOutside, equipmentPhase, marked } from "../../rules/availability";
import { SHEET_ALIASES } from "../../data/equipment/names";
import { groupOf, groupRank, podMountable } from "../../rules/catalog";
import type { Catalog, EquipmentRow, GroupKey } from "../../rules/catalog";
import { DEFAULT_LEVEL, equipmentLevel, levelRow, levelWords } from "../../rules/levels";
import type { MechRecord, Mount } from "../../rules/mech";
import { datesText } from "../../rules/time";
import { asksLevels, rulesetOf, showEverythingOffered } from "../../data/rulesets";
import { dialogKeyDown } from "./dialog";
import { gothicNotes } from "./gothicNotes";

const TECH_BASE_NAMES = { "inner-sphere": "Inner Sphere", clan: "Clan" };
const plural = (n: number, word: string) => `${String(n)} ${word}${n === 1 ? "" : "s"}`;
const OPEN_AT_FIRST = 2; // how many groups start open when nothing has been searched

/** Every other name a row goes by (rules/alt-names.ts), worked out once a row: the catalog's rows do not change while the page is open. */
const otherNames = new Map<string, RowAltName[]>();
function namesOf(row: EquipmentRow): RowAltName[] {
  const key = `${row.id}|${row.name}`;
  let names = otherNames.get(key);
  if (!names) {
    names = altNamesOf(row, Object.hasOwn(SHEET_ALIASES, row.id) ? (SHEET_ALIASES[row.id] ?? []) : []);
    otherNames.set(key, names);
  }
  return names;
}

interface Group extends GroupKey {
  rows: EquipmentRow[];
}

export default function Picker({
  record,
  catalog,
  title,
  current,
  onChoose,
  onClose,
  podOnly = false,
}: {
  record: MechRecord;
  catalog: Catalog;
  title: string;
  /** The equipment id of the item being replaced: it stays on offer even where the rules would hide it, so the choice is never empty of it. */
  current?: string;
  onChoose: (row: EquipmentRow) => void;
  onClose: () => void;
  /** Offer only what an OmniMech pod may carry (the rows without `pod: false`). */
  podOnly?: boolean;
}) {
  const ruleset = rulesetOf(record.editionId);
  const gothic = ruleset.game === "gothic";
  const [query, setQuery] = useState("");
  const showEverything = showEverythingOffered(ruleset);
  const [everything, setEverything] = useState(false);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const dialog = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const panelId = useId();

  useEffect(() => {
    search.current?.focus();
  }, []);

  // One pass over the catalog: each named item's availability is settled here, and the list carries that
  // answer so the detail line does not ask again for every row it draws.
  const { groups, availability } = useMemo<{ groups: Group[]; availability: Map<string, boolean> }>(() => {
    const needle = query.trim().toLowerCase();
    // A search finds an item by any name it goes by: a record sheet's, or the one another tool writes in its files.
    const named = (row: EquipmentRow) => needle === "" || [row.name, ...row.aliases, ...namesOf(row).map((n) => n.name)].some((name) => name.toLowerCase().includes(needle));
    const byGroup = new Map<string, Group>();
    const availability = new Map<string, boolean>();
    for (const base of catalog.all()) {
      const row = catalog.rowFor(base.id, record.editionId) ?? base;
      if (podOnly && !podMountable(row)) continue;
      if (!named(row)) continue;
      const isAvailable = equipmentAvailable(row, record, catalog, everything && showEverythingOffered(ruleset));
      if (!isAvailable && row.id !== current) continue;
      availability.set(row.id, isAvailable);
      const key = groupOf(row);
      const group = byGroup.get(key.id) ?? { ...key, rows: [] };
      group.rows.push(row);
      byGroup.set(key.id, group);
    }
    for (const group of byGroup.values()) group.rows.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }) || a.techBase.localeCompare(b.techBase));
    return { groups: [...byGroup.values()].sort((a, b) => groupRank(a.id) - groupRank(b.id)), availability };
  }, [catalog, record, ruleset, everything, query, current, podOnly]);

  /** "Also called ...; Record sheets: ...; MegaMek and MegaMekLab: ...": each source's names together, or nothing when the item has no other. */
  const namesLine = (row: EquipmentRow) => {
    const bySource = new Map<string, string[]>();
    for (const n of namesOf(row)) bySource.set(n.sourceName, [...(bySource.get(n.sourceName) ?? []), n.name]);
    return [...bySource].map(([source, names]) => `${source}: ${names.join(", ")}`).join("; ");
  };

  const total = groups.reduce((sum, group) => sum + group.rows.length, 0);
  const isOpen = (group: Group, index: number) => toggled[group.id] ?? (query.trim() !== "" || index < OPEN_AT_FIRST);

  const factsLine = (row: EquipmentRow, isAvailable: boolean) => {
    const trial: Mount = { id: "trial", equipmentId: row.id, name: row.name, techBase: row.techBase, location: null, slot: null };
    const facts = catalog.factsOf(trial, record);
    // A heat sink's weight is counted with the chassis heat sinks, so it is not listed as 0 tons.
    const size = facts ? (row.kind === "heat-sink" ? `weight counted with the chassis heat sinks, ${plural(facts.slots, "slot")}` : `${plural(facts.tons, "ton")}, ${plural(facts.slots, "slot")}`) : "weight and slots not known for this 'Mech";
    const parts = gothic ? [size] : [TECH_BASE_NAMES[row.techBase], size];
    const level = equipmentLevel(row);
    if (asksLevels(ruleset) && level !== "introductory" && level !== DEFAULT_LEVEL) parts.push(levelWords(levelRow(level, ruleset).label));
    // Both dates where the books print both; "prototype" says the unit's time falls between them, so the item needs Experimental rules.
    if (gothic) parts.push(...gothicNotes(row));
    if (row.prototypeYear !== undefined && ruleset.dated) parts.push(datesText(row.prototypeYear, row.availability[0]?.from).toLowerCase() + (equipmentPhase(row, record, catalog) === "prototype" ? ", a prototype in this unit's time" : ""));
    if (row.yearsInferred && ruleset.dated) parts.push("year not printed in the book");
    if (!isAvailable) parts.push("not available to this unit");
    return parts.join(", ");
  };

  return (
    <div className="bt-picker-backdrop">
      <div ref={dialog} className="bt-picker" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={(event) => {
          dialogKeyDown(event, dialog.current, onClose);
        }}>
        <h2 id={titleId}>{title}</h2>
        <div className="bt-field">
          <label htmlFor="bt-picker-search">Search by name</label>
          <input
            id="bt-picker-search"
            ref={search}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setToggled({});
            }}
          />
        </div>
        {/* Gothic has no tech bases or dates to lift (its list opens at Unlimited), and Master Rules, Revised keeps each base to its own equipment: nothing for "Show everything" to show. */}
        {showEverything && (
          <div className="bt-field">
            <label>
              <input
                type="checkbox"
                checked={everything}
                onChange={(event) => {
                  setEverything(event.target.checked);
                }}
              />{" "}
              Show everything
            </label>
            <span className="bt-hint">
              {everything ? "Showing every item, whatever its tech base or era. Items above the unit's rules level stay hidden." : "Showing what this unit's rules level, tech base and era or year allow."}
            </span>
          </div>
        )}
        {total === 0 ? (
          <p>No equipment matches.</p>
        ) : (
          <>
            <p role="status">{`${plural(total, "item")} in ${plural(groups.length, "group")}${asksLevels(ruleset) ? `, at ${levelWords(levelRow(record.rulesLevel ?? DEFAULT_LEVEL, ruleset).label)} or below` : ""}`}</p>
            {groups.map((group, index) => {
              const open = isOpen(group, index);
              const headingId = `${panelId}-${group.id}-h`;
              const listId = `${panelId}-${group.id}`;
              return (
                <section key={group.id} className="bt-picker__group" aria-labelledby={headingId}>
                  <h3 id={headingId} className="bt-picker__heading">
                    <button
                      type="button"
                      className="bt-picker__toggle"
                      aria-expanded={open}
                      aria-controls={listId}
                      onClick={() => {
                        setToggled((now) => ({ ...now, [group.id]: !open }));
                      }}
                    >
                      <span aria-hidden="true" className="bt-picker__chevron">{open ? "▾" : "▸"}</span>
                      {group.label}
                      <span className="bt-picker__count">{` (${String(group.rows.length)})`}</span>
                    </button>
                  </h3>
                  {open && (
                    <ul id={listId} className="bt-list bt-picker__list" aria-label={group.label}>
                      {group.rows.map((row) => (
                        <li key={row.id}>
                          <button
                            type="button"
                            className="bt-picker__result"
                            onClick={() => {
                              onChoose(row);
                            }}
                          >
                            <strong>{marked(row.name, equipmentOutside(row, record, catalog))}</strong>
                            <span className="bt-picker__detail">{factsLine(row, availability.get(row.id) ?? false)}</span>
                            {namesLine(row) && <span className="bt-picker__names">{namesLine(row)}</span>}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </>
        )}
        <p>
          <button type="button" className="bt-button bt-button--secondary" onClick={onClose}>
            Cancel
          </button>
        </p>
      </div>
    </div>
  );
}
