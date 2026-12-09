// Design quirks in an editor: what the unit carries, what it may take, and the quirks of each of its weapons. Quirks are optional rules,
// so every choice is open and the rules check says where a book forbids one.
import { useEffect, useState } from "react";
import type { RulesLevel } from "../../data/chassis";
import { QUIRKS } from "../../data/quirks";
import { APOCRYPHAL } from "../../data/quirks-apocryphal";
import type { CustomQuirk, QuirkRow, QuirkUnit, UnitQuirk } from "../../data/quirks";
import { apocryphalOffered, quirkOf, quirksOffered, writtenFor } from "../../rules/quirks";
import { openQuirkStorage } from "../quirkStorage";
import type { QuirkStorage } from "../quirkStorage";
import CustomQuirkForm from "./CustomQuirkForm";

export interface QuirksPanelProps {
  unit: QuirkUnit;
  editionId: string;
  quirks: UnitQuirk[];
  /** `fixed`: a weapon of an OmniUnit's base seen from a configuration, edited on the base. */
  weapons: { id: string; label: string; quirks: string[]; fixed?: boolean }[];
  totals: { positive: number; negative: number };
  readOnly?: boolean;
  /** For apocryphal quirks: the level the unit is built at, and its name, which says what design it is. */
  rulesLevel?: RulesLevel;
  name?: { chassis: string; model: string };
  /** The unit's own custom definitions. */
  custom?: CustomQuirk[];
  /** Narrows the book quirks offered, where a kind of unit takes only some of its column. */
  offers?: (row: QuirkRow) => boolean;
  /** `define`: the custom definition the unit must now carry. */
  onUnit: (next: UnitQuirk[], define?: CustomQuirk) => void;
  onWeapon: (mountId: string, next: string[], define?: CustomQuirk) => void;
}

const offerable = (unit: QuirkUnit, scope: QuirkRow["scope"]) => QUIRKS.filter((q) => q.scope === scope && q.units.includes(unit) && !q.legacy).sort((a, b) => a.name.localeCompare(b.name));

const worth = (row: QuirkRow, unit: QuirkUnit) => {
  if (row.perDamage !== undefined) return "points by damage";
  const points = row.points[unit];
  return points === undefined ? "no points for this kind of unit" : `${String(points)} ${points === 1 ? "point" : "points"}`;
};

const customWorth = (quirk: CustomQuirk) => `${String(quirk.points ?? 0)} ${quirk.points === 1 ? "point" : "points"}`;

const apocryphalLabel = (row: QuirkRow) => {
  const { designs, carriedBy } = row.apocryphal ?? {};
  const who = designs ? designs.map((d) => `${d.chassis} ${d.model}`).join(", ") : carriedBy ? `carried by ${carriedBy}` : "targeting system";
  return `${row.name} (Apocryphal, ${row.kind}, ${who}, ${row.cite.book} p. ${String(row.cite.page)})`;
};

const describe = (row: QuirkRow | CustomQuirk, unit: QuirkUnit): string => ("units" in row && row.apocryphal ? apocryphalLabel(row) : "units" in row ? `${row.name} (${worth(row, unit)}, ${row.cite.book} p. ${String(row.cite.page)})` : `${row.name} (Custom, ${customWorth(row)})`);

export default function QuirksPanel({ unit, editionId, quirks, weapons, totals, readOnly = false, custom = [], rulesLevel, name, offers = () => true, onUnit, onWeapon }: QuirksPanelProps) {
  const [search, setSearch] = useState("");
  const [device, setDevice] = useState<CustomQuirk[]>([]);
  // Opened once; a quirk made before it is open waits for it.
  const [opened] = useState<Promise<QuirkStorage>>(openQuirkStorage);
  useEffect(() => {
    let gone = false;
    void opened
      .then(async (storage) => {
        const kept = await storage.list();
        if (!gone) setDevice(kept);
      })
      // A store that cannot be read leaves the list empty; saving to it says what is wrong.
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [opened]);
  const [problem, setProblem] = useState("");
  /** False, with `failed` shown, where the device store did not take the change. */
  const keep = async (change: (storage: QuirkStorage) => Promise<void>, failed: string): Promise<boolean> => {
    setProblem("");
    try {
      const storage = await opened;
      await change(storage);
      setDevice(await storage.list());
      return true;
    } catch {
      setProblem(failed);
      return false;
    }
  };
  const offered = quirksOffered(editionId);
  const carried = quirks.length > 0 || weapons.some((w) => w.quirks.length > 0);
  if (!offered && !carried) return null;
  const wanted = search.trim().toLowerCase();
  // The unit's own definitions and the device's, each once; the unit's copy is the one it uses.
  const made = [...custom, ...device.filter((q) => !custom.some((own) => own.id === q.id))];
  const choices = [...offerable(unit, "unit").filter(offers), ...made.filter((q) => q.scope === "unit")].filter((row) => wanted === "" || row.name.toLowerCase().includes(wanted));
  const weaponChoices = [...offerable(unit, "weapon").filter(offers), ...made.filter((q) => q.scope === "weapon")];
  const apocryphal = APOCRYPHAL.filter((row) => row.units.includes(unit) && (wanted === "" || apocryphalLabel(row).toLowerCase().includes(wanted)));
  const apocryphalGroups: [string, QuirkRow[]][] = [
    ["Apocryphal: written for this design", apocryphal.filter((row) => row.apocryphal?.designs !== undefined && writtenFor(row, name))],
    ["Apocryphal: targeting systems", apocryphal.filter((row) => row.apocryphal?.equipment === true)],
    ["Apocryphal: other designs", apocryphal.filter((row) => row.apocryphal?.designs !== undefined && !writtenFor(row, name))],
  ];
  const box = (row: QuirkRow | CustomQuirk) => (
    <label key={row.id} className="bt-check" htmlFor={`quirk-${row.id}`}>
      <input id={`quirk-${row.id}`} type="checkbox" checked={has(row.id)} disabled={readOnly} onChange={() => { if (has(row.id)) onUnit(without(row.id)); else choose([...quirks, { id: row.id }], row.id); }} />
      {describe(row, unit)}
    </label>
  );
  const definition = (id: string) => made.find((q) => q.id === id);
  const choose = (next: UnitQuirk[], id: string) => {
    const define = definition(id);
    if (define) onUnit(next, define);
    else onUnit(next);
  };
  const has = (id: string) => quirks.some((q) => q.id === id);
  const without = (id: string) => quirks.filter((q) => q.id !== id);
  const armed = offered ? weapons : weapons.filter((w) => w.quirks.length > 0);
  return (
    <section className="bt-panel bt-quirks" aria-labelledby="quirks-title">
      <h2 id="quirks-title">Quirks</h2>
      <p className="bt-hint">{offered ? "Optional rules: agree them with your group." : "This edition has no design quirks; these came with the unit."}</p>
      <p id="field-quirks" tabIndex={-1}>{`Positive ${String(totals.positive)}, negative ${String(totals.negative)}`}</p>
      {quirks.length > 0 && (
        <ul className="bt-quirks__chosen">
          {quirks.map((quirk, index) => {
            const row = quirkOf(quirk.id, "unit", custom);
            const name = row?.name ?? quirk.id;
            return (
              <li key={`${quirk.id}-${String(index)}`}>
                <div>
                  <strong>{row ? describe(row, unit) : `${quirk.id}: not one this tool knows`}</strong>
                  {row && <p className="bt-hint">{row.effect}</p>}
                  {row && "units" in row && row.detail !== undefined && (
                    <label className="bt-quirks__detail">
                      {`${name}: ${row.detail === "years" ? "years" : "location"}`}
                      <input
                        type="text"
                        value={quirk.detail ?? ""}
                        disabled={readOnly}
                        onChange={(event) => {
                          const detail = event.target.value;
                          onUnit(quirks.map((q, i) => (i === index ? (detail === "" ? { id: q.id } : { id: q.id, detail }) : q)));
                        }}
                      />
                    </label>
                  )}
                </div>
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${name}`} disabled={readOnly} onClick={() => { onUnit(quirks.filter((_, i) => i !== index)); }}>
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {offered && (
        <details className="bt-notes">
          <summary>Choose quirks</summary>
          <label className="bt-quirks__search">
            Find a quirk
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); }} />
          </label>
          {(["positive", "negative"] as const).map((kind) => (
            <fieldset key={kind} className="bt-quirks__list">
              <legend>{kind === "positive" ? "Positive quirks" : "Negative quirks"}</legend>
              {choices.filter((row) => row.kind === kind).map(box)}
            </fieldset>
          ))}
          {apocryphalOffered(rulesLevel)
            ? apocryphalGroups.filter(([, rows]) => rows.length > 0).map(([title, rows]) => (
                <fieldset key={title} className="bt-quirks__list">
                  <legend>{title}</legend>
                  {rows.map(box)}
                </fieldset>
              ))
            : apocryphal.length > 0 && <p className="bt-hint">Apocryphal quirks are Licensed non-canon level.</p>}
          <CustomQuirkForm onCreate={(quirk) => keep((storage) => storage.save(quirk), "This device could not save the quirk.")} />
          {problem !== "" && (
            <p role="alert" className="bt-problem">
              {problem}
            </p>
          )}
          {device.length > 0 && (
            <ul className="bt-quirks__weapons">
              {device.map((quirk) => (
                <li key={quirk.id} className="bt-quirks__carried">
                  <span>{describe(quirk, unit)}</span>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${quirk.name} from this device`} onClick={() => { void keep((storage) => storage.remove(quirk.id), "This device could not delete the quirk."); }}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </details>
      )}
      {armed.length > 0 && (
        <details className="bt-notes" open={armed.some((w) => w.quirks.length > 0) || undefined}>
          <summary>Weapon quirks</summary>
          <ul className="bt-quirks__weapons">
            {armed.map((weapon) => {
              const locked = weapon.fixed === true;
              return (
                <li key={weapon.id}>
                  <strong>{weapon.label}</strong>
                  {locked && <p className="bt-hint">Part of the base: change it on the Base tab.</p>}
                  {weapon.quirks.map((id, index) => {
                    const row = quirkOf(id, "weapon", custom);
                    const name = row?.name ?? id;
                    return (
                      <div key={`${id}-${String(index)}`} className="bt-quirks__carried">
                        <span title={row?.effect}>{row ? describe(row, unit) : `${id}: not one this tool knows`}</span>
                        <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${name} from ${weapon.label}`} disabled={locked} onClick={() => { onWeapon(weapon.id, weapon.quirks.filter((_, i) => i !== index)); }}>
                          Remove
                        </button>
                      </div>
                    );
                  })}
                  {offered && (
                    <select aria-label={`Add a quirk to ${weapon.label}`} value="" disabled={locked} onChange={(event) => {
                      const chosen = event.target.value;
                      if (chosen === "") return;
                      const define = definition(chosen);
                      if (define) onWeapon(weapon.id, [...weapon.quirks, chosen], define);
                      else onWeapon(weapon.id, [...weapon.quirks, chosen]);
                    }}>
                      <option value="">Add a quirk</option>
                      {weaponChoices.filter((row) => !weapon.quirks.includes(row.id)).map((row) => (
                        <option key={row.id} value={row.id}>{`${row.name} (${"units" in row ? worth(row, unit) : `Custom, ${customWorth(row)}`})`}</option>
                      ))}
                    </select>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </section>
  );
}
