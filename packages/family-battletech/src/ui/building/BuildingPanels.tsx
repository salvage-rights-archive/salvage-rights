// The structure, equipment, doors and elevators panels of the building editor. Each shows what the record holds and edits it through `onEdit`.
import { useMemo, useState } from "react";
import { BUILDING_CLASS_RULES, BUILDING_SURFACES, POWER_GENERATORS, STRUCTURAL_OPTIONS, buildingClassOf, structuralOptionOf } from "../../data/building";
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import { MOBILE_MIN_HEXES, MOBILE_MOTIVES, MOBILE_POWER, MOBILE_RULES, mobileClassOf, mobileMotiveOf, mobilePowerOf } from "../../data/mobile-structure";
import type { MobileMotiveId, MobilePowerId } from "../../data/mobile-structure";
import type { Catalog } from "../../rules/catalog";
import type { BuildingRecord } from "../../rules/building/building";
import { armorRate, rulesOf } from "../../rules/building/construct";
import { outerSides, sameHex } from "../../rules/building/layout";
import { mobileSystems } from "../../rules/building/mobile";
import { maxArmorTons } from "../../rules/building/make";
import { NumberField, SelectField, TextField } from "../aero/fields";
import { addDoor, addElevator, cfBand, classificationChoices, makeMobile, makeStatic, mountFor, offeredEquipment, setArmorPoints, setArmorTons, setCf, setClassification, setGenerator, setLevels, setMotive, setMp, setOption, setPower, setRange, setSealed, setType, toggleFuelHex, toggleHex, toggleLinkage, turretable, typeChoices, typeRowOf, unspecifiedMount } from "./edit";
import type { BuildingOnEdit } from "./edit";
import HexPicker from "./HexPicker";

const number = (x: number) => (x + 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
const SIDES = ["north", "northeast", "southeast", "south", "southwest", "northwest"];

export function StructurePanel({ record, catalog, onEdit, feed }: { record: BuildingRecord; catalog: Catalog; onEdit: BuildingOnEdit; feed?: { hexLevels: number; energyTons: number } }) {
  const s = record.structure;
  if (!s) return null;
  const cls = s.classification ?? "gun-emplacement";
  const rules = BUILDING_CLASS_RULES[cls];
  const mobile = s.mobile !== undefined;
  const row = mobile ? typeRowOf(s) : (buildingClassOf(cls)?.types[s.type ?? "any"] ?? buildingClassOf(cls)?.types["any"]);
  const [low, high] = cfBand(record);
  const tons = s.armor === 0 ? 0 : Math.ceil(s.armor / armorRate(record));
  const generator = record.mounts.find((m) => m.generator !== undefined)?.generator ?? "";
  const types = typeChoices(cls, mobile);
  const options = mobile ? [] : STRUCTURAL_OPTIONS.filter((o) => o.classes.includes(cls) && (o.types === undefined || (s.type !== null && o.types.includes(s.type))));
  const single = cls === "gun-emplacement";
  const maxLevels = row?.maxLevels;
  return (
    <section className="bt-panel" aria-labelledby="bld-structure">
      <h2 id="bld-structure">Structure</h2>
      <label className="bt-check">
        <input type="checkbox" checked={mobile} onChange={(event) => { onEdit((d) => { if (event.target.checked) makeMobile(d); else makeStatic(d); }); }} />
        {" Mobile structure (a building that moves: Tactical Operations: Advanced Units & Equipment, pp. 75-86)"}
      </label>
      <SelectField id="bld-class" label={mobile ? "Structure type" : "Classification"} value={cls} options={classificationChoices(mobile).map((c) => ({ value: c.id, label: c.label }))} onChange={(v) => { onEdit((d) => { setClassification(d, v as BuildingClassId); }); }} hint={mobile ? "A Building, a Hangar or a Fortress (TO:AUE p. 75). Only a Fortress may be armored or armed with Heavy weapons." : "Changing it keeps the equipment; the rules check says what no longer fits."} />
      {types.length > 0 && <SelectField id="bld-type" label="Type" value={s.type ?? types[0]?.id ?? ""} options={types.map((t) => ({ value: t.id, label: `${t.label} (CF ${String(t.cf[0])} to ${String(t.cf[1])})` }))} onChange={(v) => { onEdit((d) => { setType(d, v as BuildingTypeId); }); }} />}
      <NumberField id="bld-cf" label="Construction Factor" value={s.cf} min={low} max={high} hint={`${String(low)} to ${String(high)} for this type.`} onValid={(v) => { if (v !== null) onEdit((d) => { setCf(d, v); }, "cf"); }} />
      {!single && rules.capacity !== "none" && <NumberField id="bld-levels" label="Levels" value={s.levels} min={1} {...(maxLevels === undefined ? {} : { max: maxLevels })} hint={maxLevels === undefined ? "Each level above ground adds capacity, one CF of tons per hex (TO:AR p. 127)." : mobile ? `Up to ${String(maxLevels)}${s.mobile?.motive === "ground" ? "; the 2 levels a ground structure stands on do not count (TO:AUE p. 76)" : ""}.` : `Up to ${String(maxLevels)}.`} onValid={(v) => { if (v !== null) onEdit((d) => { setLevels(d, v); }, "levels"); }} />}
      {!single && (
        <div className="bt-field">
          <span id="bld-hexes-label">{`Hexes covered: ${String(s.hexes.length)}${row?.maxHexes === undefined ? "" : ` (most ${String(row.maxHexes)})`}`}</span>
          <HexPicker chosen={s.hexes} label="Hexes covered" onToggle={(hex) => { onEdit((d) => { toggleHex(d, hex); }); }} />
          <span className="bt-hint">{mobile ? `Press a hex to cover it or uncover it. A mobile structure covers at least ${String(MOBILE_MIN_HEXES)} hexes in one connected group.` : "Press a hex to cover it or uncover it. The building keeps at least one."}</span>
        </div>
      )}
      {single && <p className="bt-hint">A gun emplacement is one hex, one level (TO:AR p. 115).</p>}
      {mobile ? (
        s.classification === "fortress" ? <NumberField id="bld-armor-points" label="Armor points a hex" value={s.armor} min={0} max={s.cf} hint={`Up to the CF (${String(s.cf)}); every ${String(armorRate(record))} points or part of that takes a ton off each hex (TO:AUE p. 82). That is ${String(tons)} ton${tons === 1 ? "" : "s"} a hex.`} onValid={(v) => { if (v !== null) onEdit((d) => { setArmorPoints(d, v); }, "armor"); }} /> : <p className="bt-hint">Only a Fortress-type mobile structure takes armor (TO:AUE p. 82).</p>
      ) : maxArmorTons(record) > 0 || tons > 0 ? <NumberField id="bld-armor" label="Armor, tons" value={tons} min={0} max={maxArmorTons(record)} hint={`${number(s.armor)} points on every hex; at most ${String(maxArmorTons(record))} tons under the CF.`} onValid={(v) => { if (v !== null) onEdit((d) => { setArmorTons(d, v); }, "armor"); }} /> : <p className="bt-hint">This classification takes no armor (TO:AR p. 128).</p>}
      {!mobile && (
        <label className="bt-check">
          <input type="checkbox" checked={s.military ?? rules.military} onChange={(event) => { onEdit((d) => { if (d.structure) d.structure.military = event.target.checked; }); }} />
          {" Military (needs the crew table of TO:AR p. 130)"}
        </label>
      )}
      {!mobile && cls === "bridge" && (
        <SelectField id="bld-surface" label="Surface" value={s.surface ?? "road"} options={BUILDING_SURFACES.map((x) => ({ value: x.id, label: x.label }))} onChange={(v) => { onEdit((d) => { if (d.structure) d.structure.surface = v as "road" | "rail" | "maglev"; }); }} />
      )}
      {!mobile && <SelectField
        id="bld-generator"
        label="Power generator"
        value={generator}
        options={[{ value: "", label: "None (local grid)" }, ...POWER_GENERATORS.map((g) => ({ value: g.id, label: g.label }))]}
        onChange={(v) => { onEdit((d) => { const g = POWER_GENERATORS.find((x) => x.id === v); setGenerator(d, catalog, g?.id, { ...(g?.megamek === undefined ? {} : { megamek: g.megamek }), label: g?.label ?? "" }, feed); }); }}
        hint="Weighs what TO:AR p. 132 gives for the hexes it feeds and the Heavy energy weapons; the rules check says if it is changed."
      />}
      {!mobile && generator !== "" && <NumberField id="bld-fuel" label="Fuel, hours of fire" value={s.fuelHours ?? 0} min={0} max={24} hint="Fuel for the Heavy weapons, 0 to 24 hours (TO:AR p. 133)." onValid={(v) => { if (v !== null) onEdit((d) => { if (d.structure) d.structure.fuelHours = v; }, "fuel"); }} />}
      {!mobile && <TextField id="bld-complex" label="Complex" value={record.complex ?? ""} hint="Buildings saved with the same complex name share a generator and are checked together (TO:AR p. 132)." onChange={(v) => { onEdit((d) => { if (v.trim() === "") delete d.complex; else d.complex = v; }, "complex"); }} />}
      {!mobile && <fieldset className="bt-field">
        <legend>Structural options</legend>
        {options.length === 0 && <span className="bt-hint">None are open to this classification.</span>}
        {options.map((o) => (
          <label key={o.id} className="bt-check">
            <input type="checkbox" checked={(s.options ?? []).includes(o.id)} onChange={(event) => { onEdit((d) => { setOption(d, o.id, event.target.checked); }); }} />
            {` ${o.label} (cost x ${String(structuralOptionOf(o.id)?.costMultiplier ?? 1)})`}
          </label>
        ))}
        {(s.options ?? []).includes("subsurface") && (
          <>
            <SelectField id="bld-sub-env" label="Subsurface setting" value={s.subsurface?.environment ?? "underground"} options={[{ value: "underground", label: "Underground" }, { value: "underwater", label: "Underwater" }]} onChange={(v) => { onEdit((d) => { if (d.structure) d.structure.subsurface = { environment: v as "underground" | "underwater", depth: d.structure.subsurface?.depth ?? 1 }; }); }} />
            <NumberField id="bld-sub-depth" label="Depth, levels" value={s.subsurface?.depth ?? 1} min={1} onValid={(v) => { if (v !== null) onEdit((d) => { if (d.structure?.subsurface) d.structure.subsurface.depth = v; }, "depth"); }} />
          </>
        )}
        <span className="bt-hint">MegaMek files cannot hold these; the download leaves them out and says so.</span>
      </fieldset>}
    </section>
  );
}

/** The motive system, power system, speed, range and linkages of a mobile structure (TO:AUE pp. 78-81), with the weights they come to. */
export function MobilePanel({ record, onEdit }: { record: BuildingRecord; onEdit: BuildingOnEdit }) {
  const s = record.structure;
  const m = s?.mobile;
  if (!s || !m) return null;
  const cls = mobileClassOf(s.classification);
  const motive = mobileMotiveOf(m.motive);
  const power = mobilePowerOf(m.power);
  const sys = mobileSystems(record);
  const motives = MOBILE_MOTIVES.filter((x) => cls === undefined || cls.motives.includes(x.id));
  return (
    <section className="bt-panel" aria-labelledby="bld-mobile">
      <h2 id="bld-mobile">Motive and power systems</h2>
      <SelectField id="bld-motive" label="Motive system" value={m.motive} options={motives.map((x) => ({ value: x.id, label: x.label }))} onChange={(v) => { onEdit((d) => { setMotive(d, v as MobileMotiveId); }); }} hint={`Up to ${String(motive?.maxMp ?? 0)} MP (TO:AUE p. 78).${cls?.id === "fortress" ? " A Fortress cannot fly." : ""}`} />
      <SelectField id="bld-power" label="Power system" value={m.power} options={MOBILE_POWER.map((x) => ({ value: x.id, label: x.label }))} onChange={(v) => { onEdit((d) => { setPower(d, v as MobilePowerId); }); }} />
      <NumberField id="bld-mp" label="Maximum MP" value={m.mp} min={0.25} max={motive?.maxMp ?? 1} hint="Bought in quarter points; a mobile structure has no cruising or flanking speed (TO:AUE p. 78)." onValid={(v) => { if (v !== null) onEdit((d) => { setMp(d, v); }, "mp"); }} />
      {power?.fuelPer100Km !== undefined ? (
        <NumberField id="bld-range" label="Operating range, km" value={m.rangeKm ?? 0} min={0} hint={`Fuel is ${String(Math.round(power.fuelPer100Km * 100))} percent of the power system's weight for every 100 km (TO:AUE p. 79).`} onValid={(v) => { if (v !== null) onEdit((d) => { setRange(d, v); }, "range"); }} />
      ) : <p className="bt-hint">{`${power?.label ?? "This"} power needs no fuel: the range is unlimited (TO:AUE p. 80).`}</p>}
      {m.motive === "submersible" ? <p className="bt-hint">A submersible has its environmental sealing built in (TO:AUE p. 81).</p> : (
        <label className="bt-check">
          <input type="checkbox" checked={m.sealed === true} onChange={(event) => { onEdit((d) => { setSealed(d, event.target.checked); }); }} />
          {` Environmental sealing (${String(Math.ceil(s.cf * MOBILE_RULES.sealingShare * s.levels))} tons a hex, cost x 1.5; TO:AUE p. 81)`}
        </label>
      )}
      <fieldset className="bt-field">
        <legend>Modular structure linkage (half the CF in tons, outermost hexes only)</legend>
        {s.hexes.map((h, i) => (
          <label key={h} className="bt-check">
            <input type="checkbox" aria-label={`Linkage in hex ${String(i + 1)}`} checked={(m.linkages ?? []).some((x) => sameHex(x, h))} disabled={outerSides(h, s.hexes).length === 0} onChange={() => { onEdit((d) => { toggleLinkage(d, h); }); }} />
            {` Hex ${String(i + 1)}`}
          </label>
        ))}
      </fieldset>
      {sys !== undefined && sys.fuelTons > 0 && (
        <fieldset className="bt-field">
          <legend>{`Where the ${String(sys.fuelTons)} tons of fuel are kept (none ticked: spread over every hex)`}</legend>
          {s.hexes.map((h, i) => (
            <label key={h} className="bt-check">
              <input type="checkbox" aria-label={`Fuel in hex ${String(i + 1)}`} checked={(m.fuelHexes ?? []).some((x) => sameHex(x, h))} onChange={() => { onEdit((d) => { toggleFuelHex(d, h); }); }} />
              {` Hex ${String(i + 1)}`}
            </label>
          ))}
        </fieldset>
      )}
      {sys !== undefined && (
        <p className="bt-hint">{`Power system ${String(sys.powerTons)} tons, motive system ${String(sys.motiveTons)} tons: ${String(sys.powerPerHex)} and ${String(sys.motivePerHex)} tons in each hex.`}</p>
      )}
    </section>
  );
}

export function EquipmentPanel({ record, catalog, onEdit }: { record: BuildingRecord; catalog: Catalog; onEdit: BuildingOnEdit }) {
  const [pick, setPick] = useState("");
  const [all, setAll] = useState(false);
  const [hex, setHex] = useState(0);
  const [level, setLevel] = useState(0);
  const [filler, setFiller] = useState(1);
  const offered = useMemo(() => offeredEquipment(record, catalog, all, undefined), [record, catalog, all]);
  const shown = record.mounts.filter((m) => m.generator === undefined);
  const old = record.kind === "emplacement";
  const s = record.structure;
  const hexes = s?.hexes ?? [];
  const levels = s?.levels ?? 1;
  const [radius, setRadius] = useState(1);
  const at = { ...(hexes[hex] === undefined ? {} : { hex: hexes[hex] }), level: Math.min(level, levels - 1), radius };
  const place = (m: { location: string; level?: number; span?: string[] }) => (old || m.location === "guns" ? "" : `Hex ${String(Math.max(0, hexes.findIndex((h) => h === m.location)) + 1)}, level ${String((m.level ?? 0) + 1)}${m.span !== undefined && m.span.length > 0 ? `, ${String(m.span.length + 1)} hexes` : ""}`);
  return (
    <section className="bt-panel" aria-labelledby="bld-equipment">
      <h2 id="bld-equipment">{old ? "Weapons" : "Weapons and equipment"}</h2>
      <div className="bt-field">
        <label htmlFor="bld-add">Add an item</label>
        <select id="bld-add" value={pick} onChange={(event) => { setPick(event.target.value); }}>
          <option value="">Choose an item</option>
          {offered.map((row) => (
            <option key={row.id} value={row.id}>{`${row.name} (${row.techBase === "clan" ? "Clan" : "IS"}${typeof row.tons === "number" ? `, ${String(row.tons)} t` : ""})`}</option>
          ))}
        </select>
        {!old && hexes.length > 1 && <SelectField id="bld-add-hex" label="In hex" value={String(hex)} options={hexes.map((_, i) => ({ value: String(i), label: String(i + 1) }))} onChange={(v) => { setHex(Number(v)); }} />}
        {!old && levels > 1 && <SelectField id="bld-add-level" label="On level" value={String(Math.min(level, levels - 1))} options={Array.from({ length: levels }, (_, i) => ({ value: String(i), label: String(i + 1) }))} onChange={(v) => { setLevel(Number(v)); }} />}
        {!old && pick.startsWith("landing-deck-") && <SelectField id="bld-add-radius" label="Landing deck radius" value={String(radius)} options={[1, 2, 3].map((r) => ({ value: String(r), label: `${String(r)} (${String(1 + 3 * r * (r + 1))} hexes)` }))} onChange={(v) => { setRadius(Number(v)); }} hint="The deck covers the chosen hex and every hex around it out to this radius (TO:AUE p. 130)." />}
        <button
          type="button"
          className="bt-button"
          disabled={pick === ""}
          onClick={() => {
            const row = offered.find((r) => r.id === pick);
            if (!row) return;
            onEdit((d) => { d.mounts.push(mountFor(d, row, at)); });
          }}
        >
          Add
        </button>
        <label className="bt-check">
          <input type="checkbox" checked={all} onChange={(event) => { setAll(event.target.checked); }} />
          {" Show every era and technology base"}
        </label>
      </div>
      {!old && (
        <div className="bt-field">
          <NumberField id="bld-filler" label="Unspecified equipment, tons" value={filler} min={0.1} hint="Filler for equipment the lists do not hold; it is priced at 5,000 per CF per hex (TO:AR p. 129)." onValid={(v) => { if (v !== null) setFiller(v); }} />
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { onEdit((d) => { d.mounts.push(unspecifiedMount(d, filler, at)); }); }}>
            Add unspecified equipment
          </button>
        </div>
      )}
      {shown.length === 0 ? <p className="bt-hint">Nothing mounted yet.</p> : (
        <table className="bt-table">
          <thead>
            <tr><th scope="col">Item</th>{!old && <th scope="col">Place</th>}<th scope="col">Size</th><th scope="col">Turret</th><th scope="col">Pintle</th><th scope="col">Automated</th><th scope="col"><span className="sr-only">Remove</span></th></tr>
          </thead>
          <tbody>
            {shown.map((m) => {
              const flag = (name: "turret" | "pintle" | "automated", on: boolean, label: string) => (
                <input type="checkbox" aria-label={label} checked={m[name] === true} onChange={(event) => { onEdit((d) => { const x = d.mounts.find((y) => y.id === m.id); if (x) { if (event.target.checked) x[name] = true; else delete x[name]; if (name === "turret" && event.target.checked) delete x.pintle; if (name === "pintle" && event.target.checked) delete x.turret; } }); }} disabled={!on} />
              );
              return (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  {!old && <td>{place(m)}</td>}
                  <td>{m.special === "unspecified" ? `${number(m.size ?? 0)} t` : m.size !== undefined && m.size !== 1 ? number(m.size) : ""}</td>
                  <td>{!old && turretable(m) ? flag("turret", true, `${m.name} in the turret`) : ""}</td>
                  <td>{!old && turretable(m) ? flag("pintle", true, `${m.name} on a pintle`) : ""}</td>
                  <td>{!old && turretable(m) ? flag("automated", true, `${m.name} automated`) : ""}</td>
                  <td>
                    <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${m.name}`} onClick={() => { onEdit((d) => { d.mounts = d.mounts.filter((y) => y.id !== m.id); }); }}>
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

/** Large doors and industrial elevators, for the classifications that may have them (TO:AR p. 136). */
export function OpeningsPanel({ record, onEdit }: { record: BuildingRecord; onEdit: BuildingOnEdit }) {
  const s = record.structure;
  const rules = rulesOf(record);
  if (!s || !rules || (!rules.doors && !rules.elevators)) return null;
  const hexOptions = s.hexes.map((_, i) => ({ value: String(i), label: `Hex ${String(i + 1)}` }));
  return (
    <section className="bt-panel" aria-labelledby="bld-openings">
      <h2 id="bld-openings">Doors and elevators</h2>
      {rules.doors && (
        <>
          <h3>Large doors</h3>
          {(s.doors ?? []).map((door, n) => {
            const free = outerSides(door.hex, s.hexes);
            return (
              <div key={door.id} className="bt-field">
                <SelectField id={`${door.id}-hex`} label={`Door ${String(n + 1)} hex`} value={String(Math.max(0, s.hexes.indexOf(door.hex)))} options={hexOptions} onChange={(v) => { onEdit((d) => { const x = d.structure?.doors?.find((y) => y.id === door.id); const h = d.structure?.hexes[Number(v)]; if (x && h) x.hex = h; }); }} />
                <SelectField id={`${door.id}-side`} label={`Door ${String(n + 1)} side`} value={String(door.side)} options={SIDES.map((name, i) => ({ value: String(i), label: name, disabled: !free.includes(i) && i !== door.side }))} onChange={(v) => { onEdit((d) => { const x = d.structure?.doors?.find((y) => y.id === door.id); if (x) x.side = Number(v); }); }} />
                <NumberField id={`${door.id}-height`} label={`Door ${String(n + 1)} height, levels`} value={door.height} min={1} max={s.levels} onValid={(v) => { if (v !== null) onEdit((d) => { const x = d.structure?.doors?.find((y) => y.id === door.id); if (x) x.height = v; }, `${door.id}-h`); }} />
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove door ${String(n + 1)}`} onClick={() => { onEdit((d) => { if (d.structure?.doors) d.structure.doors = d.structure.doors.filter((y) => y.id !== door.id); }); }}>
                  Remove
                </button>
              </div>
            );
          })}
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { onEdit((d) => { addDoor(d); }); }}>
            Add a large door
          </button>
        </>
      )}
      {rules.elevators && (
        <>
          <h3>Elevators</h3>
          {(s.elevators ?? []).map((lift, n) => (
            <div key={lift.id} className="bt-field">
              <SelectField id={`${lift.id}-hex`} label={`Elevator ${String(n + 1)} hex`} value={String(Math.max(0, s.hexes.indexOf(lift.hex)))} options={hexOptions} onChange={(v) => { onEdit((d) => { const x = d.structure?.elevators?.find((y) => y.id === lift.id); const h = d.structure?.hexes[Number(v)]; if (x && h) x.hex = h; }); }} />
              <NumberField id={`${lift.id}-cap`} label={`Elevator ${String(n + 1)} capacity, tons`} value={lift.capacity} min={1} onValid={(v) => { if (v !== null) onEdit((d) => { const x = d.structure?.elevators?.find((y) => y.id === lift.id); if (x) x.capacity = v; }, `${lift.id}-c`); }} />
              <NumberField id={`${lift.id}-to`} label={`Elevator ${String(n + 1)} top level`} value={lift.to + 1} min={1} max={s.levels} onValid={(v) => { if (v !== null) onEdit((d) => { const x = d.structure?.elevators?.find((y) => y.id === lift.id); if (x) x.to = v - 1; }, `${lift.id}-t`); }} />
              <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove elevator ${String(n + 1)}`} onClick={() => { onEdit((d) => { if (d.structure?.elevators) d.structure.elevators = d.structure.elevators.filter((y) => y.id !== lift.id); }); }}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { onEdit((d) => { addElevator(d); }); }}>
            Add an elevator
          </button>
        </>
      )}
    </section>
  );
}
