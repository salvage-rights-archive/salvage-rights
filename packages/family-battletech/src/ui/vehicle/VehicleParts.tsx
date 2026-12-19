// The vehicle editor's panels: identity, engine, armor, heat sinks and equipment. Each shows only what the unit's rules level, tech base and year
// offer (hide, do not mark): a part the unit already holds stays listed, and the rules check reports it. Every derived figure comes from
// rules/vehicle and is shown as a sentence in the panel's own words.
import { UNLIMITED_NOTE } from "../../rules/time";
import { useState } from "react";
import { MOTIVE_CITE, SUPER_HEAVY } from "../../data/vehicle";
import { bookName } from "../../data/editions";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { DEFAULT_LEVEL, levelAtLeast, techBaseChoices } from "../../rules/levels";
import { FLATBED_CITE, NO_ENGINE, canBeFlatbed, setFlatbed } from "../../rules/vehicle/vehicle";
import { omniLinkOf } from "../../rules/omni-core";
import { asksLevels, rulesetOf } from "../../data/rulesets";
import { turretFiguresOf } from "../../rules/vehicle/omni";
import {
  amplifierTons, armorLimit, armorTonsOf, armorTypeAt, patchworkActive, armorLocations, armorPointsFor, armorTonsFor, assignedArmor, baseRating, crewOf, playMovement, energyHeat, engineRating, engineSlots, engineWeight, freeHeatSinks, isFractional, isFusion, itemFacts, motiveRowOf, mountLocations, slotTally, structurePoints, structureTons, suspensionFactor,
  vehicleLocationName, vehicleRulesOf,
} from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { armorChoices, engineChoices, motiveChoices } from "../../rules/vehicle/availability";
import { tidy } from "../../rules/walk";
import LevelSelect from "../editor/LevelSelect";
import { Field, NumberField, SelectField, TextField } from "../aero/fields";
import { YearEraFields, eraFollowsBase } from "../YearEraFields";
import { chosenMunition, munitionShort, reloadCost } from "../../rules/munitions";
import { vehicleBookOf } from "./book";
import { defaultPlace, dollCodes, dollFittings, dollMotive, mountFor, munitionChoices, readSize, sizeAllowed, strayLocations, syncArmorLocations, turretShare } from "./edit";
import type { SizeRange, VehicleOnEdit } from "./edit";
import VehicleDiagram from "./VehicleDiagram";
import VehiclePicker, { vehiclePickerSource } from "./VehiclePicker";

const num = (n: number): string => String(tidy(n));

/**
 * The size of an item sold by size (cargo space: half tons, or tenths under Master Rules, Revised). A size that is complete and allowed is taken as it is typed, and any other allowed size when the
 * field is left (so "2" on the way to "2.5" is not taken as 2); one that is out of range or off the step is not taken, and a short message tied to the field (its description, announced politely) says
 * which sizes are allowed and which size is kept.
 */
function SizeField({ mount, size, onSet }: { mount: VehicleRecord["mounts"][number]; size: SizeRange; onSet: (value: number) => void }) {
  const id = `${mountDomId(mount.id)}-size`;
  const kept = mount.amount ?? size.min;
  const [draft, setDraft] = useState<string>();
  const read = draft === undefined ? undefined : readSize(draft, size);
  const allowed = sizeAllowed(size);
  const hint = read?.kind === "refused" ? `${read.typed === undefined ? "Enter a number" : `${num(read.typed)} is not a size we can take`}. Sizes are ${allowed}. Kept ${num(kept)}.` : `${allowed}.`;
  // A draft that no longer matches the record (after Undo, say) gives way to the record's size.
  const shown = draft !== undefined && (read?.kind === "refused" || (read?.kind === "size" && (!read.complete || read.value === kept))) ? draft : num(kept);
  return (
    <Field id={id} label={`Size of ${mount.name || "item"} (${size.unit})`} hint={hint} live>
      {(describedBy) => (
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={shown}
          aria-invalid={read?.kind === "refused" || undefined}
          aria-describedby={describedBy}
          onChange={(event) => {
            const text = event.target.value;
            setDraft(text);
            const next = readSize(text, size);
            if (next.kind === "size" && next.complete) onSet(next.value);
          }}
          onBlur={() => {
            if (read?.kind === "size") onSet(read.value);
            setDraft(undefined);
          }}
        />
      )}
    </Field>
  );
}
const plural = (n: number, word: string) => `${num(n)} ${word}${n === 1 ? "" : "s"}`;
export const mountDomId = (id: string): string => `vehicle-mount-${id}`;
export const locationFieldId = (code: string): string => `field-armor-${code}`;

function Readout({ lines }: { lines: (string | undefined)[] }) {
  const shown = lines.filter((line): line is string => line !== undefined);
  if (shown.length === 0) return null;
  return (
    <ul className="bt-list bt-readout">
      {shown.map((line) => (
        <li key={line} className="bt-hint">
          {line}
        </li>
      ))}
    </ul>
  );
}

interface PartProps {
  record: VehicleRecord;
  onEdit: VehicleOnEdit;
  /** Read-only: seen from a configuration of an OmniVehicle, the base's parts are shown as they are and changed on the base. */
  fixed?: boolean;
}

/** The turret's capacity in tons of equipment, ammunition not counted (TechManual p. 108): the weight set on the base is a tenth of it, up to the half ton. What is typed is shown as typed until the field is left. */
function TurretCapacityField({ record, onEdit }: { record: VehicleRecord; onEdit: VehicleOnEdit }) {
  const factor = turretFiguresOf(record.editionId).turretCapacity;
  const capacity = tidy((record.turretTons ?? 0) * factor);
  const [typed, setTyped] = useState<string>();
  const parsed = typed === undefined || typed.trim() === "" ? undefined : Number(typed);
  const invalid = typed !== undefined && (parsed === undefined || !Number.isFinite(parsed) || parsed < 0);
  return (
    <div className="bt-field">
      <label htmlFor="field-turret-capacity">Turret capacity</label>
      <input
        id="field-turret-capacity"
        type="text"
        inputMode="decimal"
        value={typed ?? String(capacity)}
        aria-invalid={invalid || undefined}
        aria-describedby="field-turret-capacity-hint"
        onChange={(event) => {
          const text = event.target.value;
          setTyped(text);
          const n = Number(text.trim());
          if (text.trim() !== "" && Number.isFinite(n) && n >= 0) {
            // A tenth of the tons it may hold, up to the half ton.
            onEdit((d) => void (d.turretTons = Math.ceil(tidy((n / factor) * 2)) / 2), "turret-capacity");
          }
        }}
        onBlur={() => { setTyped(undefined); }}
      />
      <span id="field-turret-capacity-hint" className="bt-hint">
        {invalid ? "Enter a number of tons." : `Tons of equipment the turret may hold, ammunition not counted. The turret weighs ${turretShare(factor)} of it, up to the half ton: ${plural(record.turretTons ?? 0, "ton")}.`}
      </span>
    </div>
  );
}

export function IdentityPanel({ record, onEdit, fixed = false }: PartProps) {
  const level = record.rulesLevel ?? DEFAULT_LEVEL;
  const row = motiveRowOf(record);
  const above = level !== "introductory";
  // Under an edition with a vehicle book of its own the type is cited to that book's Vehicle Table, and no rules level is asked.
  const book = vehicleBookOf(record.editionId);
  const ruleset = rulesetOf(record.editionId);
  const motiveCite = book === undefined ? `${bookName(MOTIVE_CITE.book)}, p. ${String(MOTIVE_CITE.page)}` : `${book.name}, p. ${String(book.typePage)}`;
  const link = omniLinkOf(record.omni);
  const onChassis = link !== undefined;
  // The super-heavy limit of the motive type, where the current rules give one (TO:AUE p. 190).
  const heavyTons = row && book === undefined ? SUPER_HEAVY.motives[row.id]?.maxTons : undefined;
  return (
    <section className="bt-panel" aria-labelledby="vehicle-identity">
      <h2 id="vehicle-identity">Identity</h2>
      <div className="bt-grid">
        <TextField id="field-name" label="Name" value={record.name.chassis} disabled={fixed} onChange={(v) => { onEdit((d) => void (d.name.chassis = v), "name"); }} />
        <TextField id="field-name-model" label={onChassis ? "Configuration name" : "Model"} value={record.name.model} disabled={onChassis} onChange={(v) => { onEdit((d) => void (d.name.model = v), "name-model"); }} />
        <SelectField
          id="field-motive"
          label="Type"
          value={record.motive}
          options={motiveChoices(record).map(([value, label]) => ({ value, label }))}
          hint={row ? `Combat vehicle, ${row.label}, up to ${String(row.maxTons)} tons${heavyTons === undefined ? "" : `, or ${String(heavyTons)} as a super-heavy vehicle (Advanced, TO:AUE p. 190)`}. ${motiveCite}.` : undefined}
          className="bt-level"
          disabled={fixed}
          onChange={(v) => {
            onEdit((d) => {
              d.motive = v;
              if (v === "vtol") {
                d.turret = false;
                delete d.turretTons;
              }
              syncArmorLocations(d);
            });
          }}
        />
        <LevelSelect record={record} ruleset={ruleset} onChange={(next) => { onEdit((d) => void (d.rulesLevel = next)); }} />
        <YearEraFields record={record} onEdit={onEdit} eraDisabled={fixed} hint={record.rulesLevel === "unlimited" ? UNLIMITED_NOTE : above && asksLevels(ruleset) ? `Needed at ${level} rules: it sets the era and hides what did not exist yet.` : undefined} />
        <SelectField
          id="field-techBase"
          label="Tech base"
          value={record.techBase}
          options={techBaseChoices(record.rulesLevel, record.techBase, record).map(([value, label]) => ({ value, label }))}
          disabled={fixed}
          onChange={(v) => { onEdit((d) => { d.techBase = v === "clan" || v === "mixed" ? v : "inner-sphere"; eraFollowsBase(d); }); }}
        />
        <NumberField id="field-tons" label="Tons" value={record.tons} min={1} disabled={fixed} hint={row ? `Whole tons, 1 to ${String(row.maxTons)}${heavyTons === undefined ? "" : `; ${String(row.maxTons + 1)} to ${String(heavyTons)} is super-heavy${row.id === "vtol" ? "" : ", with six armor facings"}`}.` : undefined} onValid={(v) => { onEdit((d) => { d.tons = v ?? d.tons; syncArmorLocations(d); }, "tons"); }} />
        {record.motive !== "vtol" && (
          <label className="bt-check bt-grid__wide" htmlFor="field-turret">
            <input
              id="field-turret"
              type="checkbox"
              checked={record.turret}
              disabled={fixed}
              onChange={(event) => {
                onEdit((d) => {
                  d.turret = event.target.checked;
                  // An OmniVehicle's base sets the turret's weight: the half ton to start, a tenth of the 5 tons it then may hold (TechManual p. 108).
                  if (omniLinkOf(d.omni)?.isBase === true) {
                    if (d.turret) d.turretTons ??= 0.5;
                    else delete d.turretTons;
                  }
                  syncArmorLocations(d);
                });
              }}
            />
            Turret (one, in its own location)
          </label>
        )}
        {link?.isBase === true && record.turret && record.motive !== "vtol" && <TurretCapacityField record={record} onEdit={onEdit} />}
        {!onChassis && canBeFlatbed(record) && (record.flatbed === true || levelAtLeast(level, "advanced")) && (
          <label className="bt-check bt-grid__wide" htmlFor="field-flatbed">
            <input id="field-flatbed" type="checkbox" checked={record.flatbed === true} onChange={(event) => { onEdit((d) => { setFlatbed(d, event.target.checked); }); }} />
            {`Flatbed (a trailer with no engine, cargo carried outside; no armor or environmental sealing). ${bookName(FLATBED_CITE.book)}, p. ${String(FLATBED_CITE.page)}.`}
          </label>
        )}
      </div>
    </section>
  );
}

export function EnginePanel({ record, onEdit, fixed = false }: PartProps) {
  const rating = engineRating(record);
  const weight = engineWeight(record);
  const base = baseRating(record);
  const slots = engineSlots(record);
  const move = playMovement(record);
  return (
    <section className="bt-panel" aria-labelledby="vehicle-engine">
      <h2 id="vehicle-engine">Engine</h2>
      <div className="bt-grid">
        <NumberField id="field-cruise" label="Cruising MP" value={record.cruise} min={record.engine.type === NO_ENGINE ? 0 : 1} disabled={fixed} onValid={(v) => { onEdit((d) => void (d.cruise = v ?? d.cruise), "cruise"); }} />
        <SelectField
          id="field-engine"
          label="Engine"
          value={record.engine.type}
          options={[...engineChoices(record).map(([value, label]) => ({ value, label })), ...(record.engine.type === NO_ENGINE ? [{ value: NO_ENGINE, label: "None (a trailer)" }] : [])]}
          disabled={fixed}
          onChange={(v) => {
            onEdit((d) => {
              const was = d.engine.type;
              d.engine.type = v;
              // A fusion engine's ten free sinks come and go with it; the player's own extra sinks stay.
              // The free sinks come and go with the engine (10 fusion, 5 fission, 1 fuel cell, none internal combustion).
              d.heatSinks.count = Math.max(0, d.heatSinks.count - freeHeatSinks({ engine: { type: was } }) + freeHeatSinks({ engine: { type: v } }));
            });
          }}
        />
      </div>
      <Readout
        lines={[
          `Flank MP ${String(move.flank)}${move.boosted === undefined ? "" : ` (${String(move.boosted.flank)} boosted)`}.`,
          move.cruise === record.cruise ? undefined : `Cruising MP ${String(move.cruise)} in play; the field above is what the engine is built for.`,
          ...move.notes,
          rating === null ? "The book prints no suspension factor for this weight, so the engine cannot be worked out." : `Engine rating ${String(rating)}${base !== null && base !== rating ? ` (the formula gives ${num(base)}; the suspension factor is ${String(suspensionFactor(record))})` : ""}.`,
          weight === null ? undefined : `The engine weighs ${plural(weight, "ton")}.`,
          slots === 0 ? undefined : slots > 0 ? `The engine takes ${plural(slots, "item slot")}.` : `The engine gives ${plural(-slots, "extra item slot")}.`,
          `Structure ${plural(structureTons(record), "ton")}; ${plural(structurePoints(record), "structure point")} in each location. Crew ${String(crewOf(record))}.`,
        ]}
      />
    </section>
  );
}

export function ArmorPanel({ record, onEdit, selected, onSelect, fixed = false }: PartProps & { selected?: string; onSelect: (code: string) => void }) {
  const here = armorLocations(record);
  // The record's edition decides how tons round to points and whether a total is capped (Master Rules, Revised p. 128: to the nearest point, and no cap but a rotor's 2).
  // Patchwork armor (Maximum Tech p. 75) weighs each location by its own type, so the tons follow the points and are not typed in.
  const patchwork = patchworkActive(record);
  const available = patchwork ? null : armorPointsFor(record.armor.type, record.armor.tons, record.editionId);
  const assigned = assignedArmor(record);
  const extra = Object.entries(record.armor.points).filter(([loc, n]) => !here.includes(loc) && n !== 0).map(([loc]) => loc);
  const max = armorLimit(record);
  return (
    <section className="bt-panel bt-editor__wide" aria-labelledby="vehicle-armor">
      <h2 id="vehicle-armor">Armor</h2>
      <div className="bt-grid">
        <SelectField
          id="field-armor-type"
          label="Armor type"
          value={record.armor.type}
          options={armorChoices(record).map(([value, label]) => ({ value, label }))}
          disabled={fixed}
          onChange={(v) => { onEdit((d) => void (d.armor.type = v)); }}
        />
        <NumberField
          id="field-armor-tons"
          label="Armor tons"
          value={patchwork ? (armorTonsOf(record) ?? record.armor.tons) : record.armor.tons}
          min={0}
          disabled={fixed || patchwork}
          hint={patchwork ? "Patchwork armor: worked from the points of each location, in lots of half a ton, at its own type." : "In lots of half a ton."}
          onValid={(v) => { onEdit((d) => void (d.armor.tons = v ?? d.armor.tons), "armor-tons"); }}
        />
        {[...here, ...extra].map((loc) => (
          <NumberField
            key={loc}
            id={locationFieldId(loc)}
            label={`${vehicleLocationName(loc)} armor`}
            value={record.armor.points[loc] ?? 0}
            min={0}
            disabled={fixed}
            hint={loc === "rot" ? "A rotor holds 2 points at most." : undefined}
            onValid={(v) => { onEdit((d) => void (d.armor.points[loc] = v ?? 0), `armor-${loc}`); }}
          />
        ))}
      </div>
      <Readout
        lines={[
          available === null ? undefined : `${plural(record.armor.tons, "ton")} give ${plural(available, "armor point")}; ${plural(assigned, "point")} assigned${max === null ? "" : `; the most this vehicle may mount is ${String(max)}`}.`,
          patchwork ? `Armor by location: ${armorLocations(record).map((loc) => `${vehicleLocationName(loc)} ${armorTypeAt(record, loc)}`).join(", ")}.` : undefined,
          available !== null && assigned < available ? `Armor tons for the points assigned: ${num(armorTonsFor(record.armor.type, assigned, record.editionId, isFractional(record)) ?? 0)}.` : undefined,
        ]}
      />
      <p className="bt-hint">Pick a location in the drawing to go to its field.</p>
      <ArmorDrawing record={record} selected={selected} onSelect={onSelect} />
    </section>
  );
}

export function ArmorDrawing({ record, selected, onSelect }: { record: VehicleRecord; selected?: string; onSelect?: (code: string) => void }) {
  const locations = armorLocations(record).map((code) => ({ code, name: vehicleLocationName(code), armor: record.armor.points[code] ?? 0, structure: structurePoints(record) }));
  return <div className="bt-vehicle-doll"><VehicleDiagram locations={locations} use="armor" motive={dollMotive(record)} fittings={dollFittings(record)} codes={dollCodes(record)} {...(onSelect ? { onSelect } : {})} {...(selected === undefined ? {} : { selected })} /></div>;
}

export function HeatPanel({ record, catalog, onEdit }: PartProps & { catalog: Catalog }) {
  const heat = energyHeat(record, catalog);
  const free = freeHeatSinks(record);
  const amps = amplifierTons(record, catalog);
  // Seen from a configuration of an OmniVehicle, the base's sinks are fixed and the sinks above them are the configuration's pods: a ton each and no item (TechManual p. 104).
  const link = omniLinkOf(record.omni);
  const pods = link !== undefined && link.isBase !== true;
  return (
    <section className="bt-panel" aria-labelledby="vehicle-heat">
      <h2 id="vehicle-heat">Heat sinks</h2>
      <div className="bt-grid">
        <NumberField id="field-heatSinks" label="Heat sinks" value={record.heatSinks.count} min={pods ? link.baseHeatSinks : 0} hint={pods ? `The base has ${String(link.baseHeatSinks)}; every sink above that is a pod, a ton each and no item slot.` : free > 0 ? `The ${isFusion(record.engine.type) ? "fusion " : ""}engine gives ${String(free)} at no weight.` : "This engine gives none: each costs a ton."} onValid={(v) => { onEdit((d) => void (d.heatSinks.count = v ?? 0), "heatSinks"); }} />
      </div>
      <Readout lines={[`Energy weapons fired together make ${plural(heat, "point")} of heat.`, amps > 0 ? `Power amplifiers: ${plural(amps, "ton")}.` : undefined]} />
    </section>
  );
}

/** One weapon, ammunition bin or other item on the unit. */
export function EquipmentPanel({ record, catalog, onEdit }: PartProps & { catalog: Catalog }) {
  const [picking, setPicking] = useState<{ replace?: string } | undefined>();
  // Seen from a configuration of an OmniVehicle, the base's items are shown and kept, and the items added are pods, which the books bar some items from (TO:AUE pp. 87, 142, 162).
  const link = omniLinkOf(record.omni);
  const podsOnly = link !== undefined && link.isBase !== true;
  const fixedIds = new Set(podsOnly ? link.baseMountIds : []);
  const places = mountLocations(record);
  const strays = strayLocations(record, places);
  const slots = slotTally(record, catalog);
  // A book that sets no item limit (The BattleTech Compendium, audit s. 4.2): the count is our editor's layout, not the book's rule, so it is not read out.
  const noItemLimit = vehicleRulesOf(record)?.itemLimit === false;
  const choose = (row: EquipmentRow) => {
    const target = picking;
    setPicking(undefined);
    onEdit((d) => {
      if (target?.replace !== undefined) {
        const at = d.mounts.find((m) => m.id === target.replace);
        if (at) {
          const next = mountFor(d, row, at.location, catalog);
          d.mounts[d.mounts.indexOf(at)] = { ...next, id: at.id };
        }
      } else d.mounts.push(mountFor(d, row, defaultPlace(d, row), catalog));
      // A turret item (a dual or chin turret) brings a location with armor of its own.
      syncArmorLocations(d);
    });
  };
  return (
    <section className="bt-panel bt-editor__wide" aria-labelledby="vehicle-equipment">
      <h2 id="vehicle-equipment">Weapons and equipment</h2>
      <p className="bt-hint">{noItemLimit ? "This book sets no limit on the number of items a vehicle carries, so our editor gives each item one slot. Ammunition is sold by the ton, machine gun ammunition by the half ton." : `${String(slots.used)} of ${String(slots.available)} item slots used. Every item takes one slot unless the table says otherwise${vehicleBookOf(record.editionId) === undefined ? "; ammunition goes in a bin of any weight." : ". All the ammunition for one kind of weapon counts as one item, however many bins or tons. Ammunition is sold by the ton, machine gun ammunition by the half ton."}`}</p>
      {record.mounts.length === 0 ? <p>No equipment yet.</p> : (
        <ul className="bt-list bt-mounts" aria-label="Weapons and equipment">
          {record.mounts.map((m) => {
            const facts = itemFacts(m, record, catalog);
            if (fixedIds.has(m.id)) {
              return (
                <li key={m.id} id={mountDomId(m.id)} tabIndex={-1} className="bt-row">
                  <span className="bt-row__text">
                    <strong>{m.name || "Unnamed item"}</strong>
                    <span className="bt-row__credit">{`${facts.tons === null ? "weight not known" : plural(facts.tons, "ton")}, ${vehicleLocationName(m.location)}`}</span>
                    <span className="bt-row__credit">Fixed in the base</span>
                  </span>
                </li>
              );
            }
            const choices = facts.row === undefined ? [] : munitionChoices(record, catalog, facts.row, m.munition);
            const chosen = chosenMunition(facts.row, m.munition, catalog, record.editionId);
            const reload = reloadCost(chosen);
            const size = facts.row?.amount;
            return (
              <li key={m.id} id={mountDomId(m.id)} tabIndex={-1} className="bt-row">
                <span className="bt-row__text">
                  <strong>{m.name || "Unnamed item"}</strong>
                  <span className="bt-row__credit">{facts.tons === null ? "weight not known" : plural(facts.tons, "ton")}{facts.heat > 0 ? `, heat ${String(facts.heat)}` : ""}</span>
                  {chosen !== undefined && <span className="bt-row__credit">{`${munitionShort(chosen)}${reload === undefined ? "" : `: two shots cost ${reload.toLocaleString("en-US")} C-bills to replace, not counted in the unit's cost`}.`}</span>}
                </span>
                <span className="bt-row__actions bt-vehicle-mount">
                  <SelectField
                    id={`${mountDomId(m.id)}-loc`}
                    label={`Location of ${m.name || "item"}`}
                    value={m.location}
                    options={[...places, ...strays].map((code) => ({ value: code, label: vehicleLocationName(code) }))}
                    onChange={(v) => { onEdit((d) => void (d.mounts.find((x) => x.id === m.id)!.location = v)); }}
                  />
                  {choices.length > 0 && (
                    <SelectField
                      id={`${mountDomId(m.id)}-munition`}
                      label={`${facts.row?.id.startsWith("vehicular-mine") === true ? "Mine type" : "Grenade type"} of ${m.name || "item"}`}
                      value={chosen?.id ?? ""}
                      options={choices.map((c) => ({ value: c.id, label: munitionShort(c) }))}
                      onChange={(v) => { onEdit((d) => { const at = d.mounts.find((x) => x.id === m.id); if (at) at.munition = v; }); }}
                    />
                  )}
                  {facts.ammo && (
                    <NumberField id={`${mountDomId(m.id)}-tons`} label={`Tons of ${m.name || "ammunition"}`} value={m.amount ?? 1} min={0} onValid={(v) => { onEdit((d) => void (d.mounts.find((x) => x.id === m.id)!.amount = v ?? 1), `amount-${m.id}`); }} />
                  )}
                  {size !== undefined && !facts.ammo && (
                    // An item sold by size (cargo space, in half tons): as the 'Mech editor sets it, the size the player chooses is the mount's amount.
                    <SizeField mount={m} size={size} onSet={(v) => { onEdit((d) => void (d.mounts.find((x) => x.id === m.id)!.amount = v), `amount-${m.id}`); }} />
                  )}
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Replace ${m.name || "item"}`} onClick={() => { setPicking({ replace: m.id }); }}>Replace</button>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${m.name || "item"}`} onClick={() => { onEdit((d) => { d.mounts = d.mounts.filter((x) => x.id !== m.id); syncArmorLocations(d); }); }}>Remove</button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p>
        <button type="button" className="bt-button" onClick={() => { setPicking({}); }}>Add equipment</button>
      </p>
      {picking && <VehiclePicker source={vehiclePickerSource(record, catalog, podsOnly)} title={picking.replace === undefined ? "Add equipment" : "Replace equipment"} current={record.mounts.find((m) => m.id === picking.replace)?.equipmentId ?? undefined} onChoose={choose} onClose={() => { setPicking(undefined); }} />}
    </section>
  );
}
