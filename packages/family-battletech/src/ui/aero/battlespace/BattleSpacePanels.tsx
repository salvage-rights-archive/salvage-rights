// The BattleSpace editor: the panels of a craft whose figures are the 1993 book's (rules/battlespace-section.ts), in place of the AeroTech parts. A craft
// is edited as the book prints it: identity and mass, thrust and fuel, an armor value for each facing, the weapon classes of each arc with their heat and
// damage at four ranges, and the ship's other figures. Beside them, for a DropShip, JumpShip or WarShip, stands what the Rulebook's construction rules
// give a ship of that mass and thrust: information only, since the Sourcebook's ships were not built by them.
import { useState } from "react";
import type { AeroRecord } from "../../../rules/aero";
import {
  BS_KIND_NAME,
  bsArcTotals,
  bsHasPrintedSections,
  bsPrintedFacings,
  bsTotalHeat,
} from "../../../rules/battlespace-section";
import type {
  BsBay,
  BsDamage,
  BsKind,
  BsSection,
} from "../../../rules/battlespace-section";
import {
  bsAddPart,
  bsPartRows,
  bsRefreshBay,
  bsWeaponsForBay,
} from "../../../rules/battlespace-bays";
import { bsBayWeapons } from "../../../data/battlespace-weapons";
import type { BsWeapon } from "../../../data/battlespace-weapons";
import {
  bsDropShip,
  bsLarge,
  bsMaxThrust,
} from "../../../rules/battlespace-construction";
import { bsCostDefaults, bsCostSheet } from "../../../rules/battlespace-cost";
import { BS_FIGHTER_FUEL_POINTS_PER_TON, bsArmorValueOfPoints, bsFighterFuelPoints, bsFighterMaxThrust, bsFighterMpv, bsFighterWeaponsCost } from "../../../rules/battlespace-fighter";
import { BS_COST_REMARKS, BS_LABOR } from "../../../data/battlespace-cost";
import type { AeroOnEdit } from "../edit";
import { NumberField, SelectField, TextField, fieldId } from "../fields";

/** The id of a weapons line's control, for a finding to point at. */
export const bsLineId = (index: number): string => fieldId(`bs-line-${String(index)}`);

const bsOf = (record: AeroRecord): BsSection => record.bs ?? { kind: "dropship", weapons: [] };
const set = (record: AeroRecord, change: (bs: BsSection) => void) => {
  record.bs ??= { kind: "dropship", weapons: [] };
  change(record.bs);
};

/** An optional number field of the section: empty is "not printed". */
function Figure({ record, onEdit, id, label, read, write, hint }: { record: AeroRecord; onEdit: AeroOnEdit; id: string; label: string; read: (bs: BsSection) => number | undefined; write: (bs: BsSection, value: number | undefined) => void; hint?: string }) {
  return (
    <NumberField
      id={fieldId(id)}
      label={label}
      value={read(bsOf(record)) ?? null}
      allowEmpty
      min={0}
      hint={hint}
      onValid={(v) => {
        onEdit((d) => {
          set(d, (bs) => {
            write(bs, v === null ? undefined : v);
          });
        }, id);
      }}
    />
  );
}

function IdentityPart({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  const bs = bsOf(record);
  return (
    <section className="bt-panel" aria-labelledby="bs-identity">
      <h2 id="bs-identity">Identity</h2>
      <div className="bt-grid">
        <TextField id="field-name" label="Name" value={record.name.chassis} onChange={(v) => { onEdit((d) => void (d.name.chassis = v), "name"); }} />
        <TextField id="field-name-model" label="Class" value={record.name.model} hint="The bracketed class the book gives some ships (Destroyer, Troop Cruiser)." onChange={(v) => { onEdit((d) => void (d.name.model = v), "name-model"); }} />
        <p className="bt-hint">{`${BS_KIND_NAME[bs.kind]}, built under BattleSpace (1993).`}</p>
        <NumberField id={fieldId("tons")} label="Mass (tons)" value={record.tons} min={0} onValid={(v) => { if (v !== null) onEdit((d) => void (d.tons = v), "tons"); }} />
        <NumberField id="field-year" label="Introduced" value={record.year} allowEmpty onValid={(v) => { onEdit((d) => void (d.year = v), "year"); }} />
        <TextField id={fieldId("bs-tech")} label="Tech" value={bs.tech ?? ""} hint="As the book prints it: Standard, Star League, Clan." onChange={(v) => { onEdit((d) => { set(d, (s) => { if (v === "") delete s.tech; else s.tech = v; }); }, "bs-tech"); }} />
        <SelectField
          id="field-techBase"
          label="Tech base"
          value={record.techBase === "clan" ? "clan" : "inner-sphere"}
          options={[{ value: "inner-sphere", label: "Inner Sphere" }, { value: "clan", label: "Clan" }]}
          onChange={(v) => { onEdit((d) => void (d.techBase = v === "clan" ? "clan" : "inner-sphere")); }}
        />
        <TextField id={fieldId("bs-type")} label="Type line" value={bs.type ?? ""} hint="Military Aerodyne, Civilian Spheroid, OmniFighter and the like." onChange={(v) => { onEdit((d) => { set(d, (s) => { if (v === "") delete s.type; else s.type = v; }); }, "bs-type"); }} />
        {bs.kind === "dropship" && (
          <SelectField
            id="field-shape"
            label="Shape"
            value={record.shape === "spheroid" ? "spheroid" : "aerodyne"}
            options={[{ value: "aerodyne", label: "Aerodyne" }, { value: "spheroid", label: "Spheroid" }]}
            onChange={(v) => { onEdit((d) => void (d.shape = v === "spheroid" ? "spheroid" : "aerodyne")); }}
          />
        )}
        {bs.kind === "dropship" && (
          <SelectField
            id="field-use"
            label="Use"
            value={record.use === "military" ? "military" : "civilian"}
            options={[{ value: "civilian", label: "Civilian" }, { value: "military", label: "Military" }]}
            onChange={(v) => { onEdit((d) => void (d.use = v === "military" ? "military" : "civilian")); }}
          />
        )}
        <TextField id={fieldId("bs-use")} label="Role" value={bs.use ?? ""} hint="The book's Use line (Troop carrier...)." onChange={(v) => { onEdit((d) => { set(d, (s) => { if (v === "") delete s.use; else s.use = v; }); }, "bs-use"); }} />
        {bs.kind !== "fighter" && bs.kind !== "small-craft" && <Figure record={record} onEdit={onEdit} id="bs-class" label="Number in class" read={(s) => s.numberInClass} write={(s, v) => { if (v === undefined) delete s.numberInClass; else s.numberInClass = v; }} />}
      </div>
    </section>
  );
}

function MovementPart({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  const bs = bsOf(record);
  const large = bs.kind === "dropship" || bs.kind === "jumpship" || bs.kind === "warship";
  return (
    <section className="bt-panel" aria-labelledby="bs-movement">
      <h2 id="bs-movement">Thrust and fuel</h2>
      <div className="bt-grid">
        {bs.kind !== "station" && (
          <>
            <NumberField id={fieldId("thrust")} label="Safe Thrust" value={record.thrust.safe} min={0} onValid={(v) => { if (v !== null) onEdit((d) => { const before = d.thrust.safe; d.thrust.safe = v; const s = d.bs; if (s?.kind === "fighter" && (s.maxThrust === undefined || s.maxThrust === bsFighterMaxThrust(before))) s.maxThrust = bsFighterMaxThrust(v); }, "thrust"); }} />
            <Figure record={record} onEdit={onEdit} id="bs-max-thrust" label="Maximum Thrust" read={(s) => s.maxThrust} write={(s, v) => { if (v === undefined) delete s.maxThrust; else s.maxThrust = v; }} hint={large && record.thrust.safe > 0 ? `One and a half times Safe Thrust, rounded up, is ${String(bsMaxThrust(record.thrust.safe))}.` : bs.kind === "fighter" && record.thrust.safe > 0 ? `The AeroTech Overthrust becomes the Maximum Thrust (p. 78): Safe Thrust times 1.5, rounded up, is ${String(bsFighterMaxThrust(record.thrust.safe))} (the 1.5 is our reading; the Rulebook does not repeat it). A figure the Sourcebook prints that differs, such as the Sparrowhawk’s Safe 1 and Maximum 15 (p. 37), is a printed slip, not a rule.` : undefined} />
          </>
        )}
        <NumberField id={fieldId("fuelTons")} label="Fuel (tons)" value={record.fuelTons} min={0} onValid={(v) => { if (v !== null) onEdit((d) => { const before = d.fuelTons; d.fuelTons = v; const s = d.bs; if (s?.kind === "fighter" && (s.fuelPoints === undefined || s.fuelPoints === bsFighterFuelPoints(before))) s.fuelPoints = bsFighterFuelPoints(v); }, "fuelTons"); }} />
        <Figure record={record} onEdit={onEdit} id="bs-fuel-points" label="Fuel (thrust points)" read={(s) => s.fuelPoints} write={(s, v) => { if (v === undefined) delete s.fuelPoints; else s.fuelPoints = v; }} hint={bs.kind === "fighter" ? `The Thrust Points a ton gives stay as in AeroTech (p. 78); the Sourcebook prints ${String(BS_FIGHTER_FUEL_POINTS_PER_TON)} a ton for every fighter (our reading).` : undefined} />
        {bs.kind !== "fighter" && <Figure record={record} onEdit={onEdit} id="bs-burn" label="Tons per burn-day" read={(s) => s.tonsPerBurnDay} write={(s, v) => { if (v === undefined) delete s.tonsPerBurnDay; else s.tonsPerBurnDay = v; }} />}
        {bs.kind === "jumpship" && (
          <TextField id={fieldId("bs-station-keeping")} label="Station-keeping thrust" value={bs.stationKeeping ?? ""} hint="As printed, e.g. 0.1G (0.2 Thrust)." onChange={(v) => { onEdit((d) => { set(d, (s) => { if (v === "") delete s.stationKeeping; else s.stationKeeping = v; }); }, "bs-station-keeping"); }} />
        )}
        {(bs.kind === "jumpship" || bs.kind === "warship" || bs.kind === "station") && (
          <>
            <Figure record={record} onEdit={onEdit} id="bs-sail" label="Sail integrity" read={(s) => s.sailIntegrity} write={(s, v) => { if (v === undefined) delete s.sailIntegrity; else s.sailIntegrity = v; }} />
            {bs.kind !== "station" && <Figure record={record} onEdit={onEdit} id="bs-kf" label="K-F drive integrity" read={(s) => s.kfDriveIntegrity} write={(s, v) => { if (v === undefined) delete s.kfDriveIntegrity; else s.kfDriveIntegrity = v; }} />}
          </>
        )}
        {bs.kind === "station" && <Figure record={record} onEdit={onEdit} id="bs-banks" label="Energy banks" read={(s) => s.energyBanks} write={(s, v) => { if (v === undefined) delete s.energyBanks; else s.energyBanks = v; }} />}
      </div>
    </section>
  );
}

function ArmorPart({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  const bs = bsOf(record);
  const facings = bsPrintedFacings(bs);
  const printed = bsHasPrintedSections(bs);
  // A printed "Nose" stands in the Fore place (the Star Lord's page names its forward armor so).
  const keys = bs.armor === undefined ? [] : Object.keys(bs.armor);
  const shown = facings.map((facing) => (facing === "Fore" && !keys.includes("Fore") && keys.includes("Nose") ? "Nose" : facing));
  return (
    <section className="bt-panel" aria-labelledby="bs-armor">
      <h2 id="bs-armor">Armor and heat sinks</h2>
      <div className="bt-grid">
        {(bs.kind === "fighter" || bs.kind === "small-craft") && <Figure record={record} onEdit={onEdit} id="bs-armor-value" label="Armor Value" read={(s) => s.armorValue} write={(s, v) => { if (v === undefined) delete s.armorValue; else s.armorValue = v; }} hint={bs.kind === "fighter" ? "One value for the whole fighter (Rulebook p. 79)." : undefined} />}
        {bs.kind === "fighter" && <ArmorFromPoints onEdit={onEdit} />}
        {bs.kind === "station" && <Figure record={record} onEdit={onEdit} id="bs-armor-each" label="Armor (each of six sides)" read={(s) => s.armorEachSide} write={(s, v) => { if (v === undefined) delete s.armorEachSide; else s.armorEachSide = v; }} />}
        {shown.map((facing) => (
          <Figure
            key={facing}
            record={record}
            onEdit={onEdit}
            id={`bs-armor-${facing}`}
            label={`Armor, ${facing}`}
            read={(s) => s.armor?.[facing]}
            write={(s, v) => {
              // A page that prints sections of its own keeps each one listed: a cleared section reads as no armor (0), so its row stays to be filled again.
              if (v === undefined && !printed) {
                if (s.armor !== undefined) delete s.armor[facing];
              } else s.armor = { ...s.armor, [facing]: v ?? 0 };
            }}
          />
        ))}
        <Figure record={record} onEdit={onEdit} id="bs-heat-sinks" label="Heat sinks" read={(s) => s.heatSinks} write={(s, v) => { if (v === undefined) delete s.heatSinks; else s.heatSinks = v; }} hint={bsTotalHeat(bs.weapons) > 0 ? `Every weapon fired together makes ${String(bsTotalHeat(bs.weapons))} heat.` : undefined} />
      </div>
    </section>
  );
}

/** The AeroTech armor points of a fighter (all but the cockpit’s) turned into the one Armor Value the book gives it (p. 79). */
function ArmorFromPoints({ onEdit }: { onEdit: AeroOnEdit }) {
  const [points, setPoints] = useState<number | null>(null);
  return (
    <div className="bt-field">
      <NumberField id={fieldId("bs-armor-points")} label="AeroTech armor points (all but the cockpit)" value={points} allowEmpty min={0} hint="The points of every location but the cockpit, divided by 4 and then by ten, to the nearest whole number (Rulebook p. 79)." onValid={setPoints} />
      <button type="button" className="bt-button bt-button--secondary" disabled={points === null || points <= 0} onClick={() => { if (points !== null) onEdit((d) => { set(d, (bs) => { bs.armorValue = bsArmorValueOfPoints(points); }); }, "bs-armor-value"); }}>
        Set the Armor Value from these points
      </button>
    </div>
  );
}

/** A fighter’s cost: the Rulebook prints none for a fighter, only each weapon’s price in the Master Weapons Table, so the figure is the player’s own. */
function FighterCostPart({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  const bs = bsOf(record);
  if (bs.kind !== "fighter") return null;
  const weapons = bsFighterWeaponsCost(bs);
  return (
    <section className="bt-panel" aria-labelledby="bs-fighter-cost">
      <h2 id="bs-fighter-cost">Cost</h2>
      <p>
        {`The Rulebook prints no cost for a fighter: its Construction Cost Table (p. 77) prices a ship’s components. The weapons built from the Master Weapons Table (pp. 69-71) cost ${weapons.cost.toLocaleString("en-US")} C-bills${weapons.unpricedLines > 0 ? ` (${String(weapons.unpricedLines)} printed class line${weapons.unpricedLines === 1 ? "" : "s"} cannot be priced)` : ""}; the rest of the price is yours to set.`}
      </p>
      <div className="bt-grid">
        <Figure record={record} onEdit={onEdit} id="bs-cost" label="Cost (C-bills)" read={(s) => s.cost} write={(s, v) => { if (v === undefined) delete s.cost; else s.cost = v; }} hint="Empty where nothing is printed." />
      </div>
    </section>
  );
}

/** A fighter's or small craft's Maintenance Point Value by the Rulebook's formula (p. 57), which the book gives as an approximation of the Mercenary's Handbook 3055 Combat Value. */
function FighterMpvPart({ record }: { record: AeroRecord }) {
  const bs = bsOf(record);
  if (bs.kind !== "fighter" && bs.kind !== "small-craft") return null;
  const m = bsFighterMpv(record, bs);
  const shown = (v: number | undefined): string => (v === undefined ? "not set" : String(v));
  return (
    <section className="bt-panel" aria-labelledby="bs-fighter-mpv">
      <h2 id="bs-fighter-mpv">Maintenance Point Value</h2>
      <p data-testid="bs-fighter-mpv">
        {m.mpv === null
          ? `The MPV needs the heat sinks, the thrust and the Armor Value (heat sinks ${shown(m.heatSinks)}, thrust ${shown(m.thrust)}, Armor Value ${shown(m.armorValue)}).`
          : `MPV ${m.mpv.toLocaleString("en-US")}: ${String(m.tons)} tons × ${String(m.heatSinks)} heat sinks + ${String(m.tons)} tons × ${String(m.thrust)} thrust + ${String(m.fireFactors)} Fire Factors × 90 + Armor Value ${String(m.armorValue)} × 15.`}
      </p>
      <p>
        {"Rulebook p. 57: the formula approximates the Combat Value the Mercenary’s Handbook 3055 prints for a fighter, and a fighter needs 20 percent of it in maintenance a week. The thrust is the Maximum Thrust and the Fire Factors are each line’s short-range figure (our readings: the book does not say)."}
      </p>
    </section>
  );
}

const DAMAGE_COLUMNS = [["s", "Short"], ["m", "Medium"], ["l", "Long"], ["e", "Extreme"]] as const;

const GROUP_NAME: Record<BsWeapon["group"], string> = {
  is: "Inner Sphere",
  clan: "Clan",
  naval: "naval",
};
const weaponOption = (row: BsWeapon) => ({
  value: row.id,
  label: `${row.name} (${GROUP_NAME[row.group]}, p. ${String(row.page)})`,
});
const fmtFigure = (v: number | null): string => (v === null ? "-" : String(v));

/** A bay built from single weapons of the Master Weapons Table: its parts are edited, its class, heat and four Fire Factors are worked out from the table. */
function BuiltLine({
  line,
  index,
  kind,
  edit,
  remove,
}: {
  line: BsBay;
  index: number;
  kind: BsKind;
  edit: (index: number, change: (line: BsBay) => void, field: string) => void;
  remove: () => void;
}) {
  const n = String(index + 1);
  const parts = line.parts ?? [];
  const capitalAllowed = kind === "warship" || kind === "station";
  const capital = bsPartRows(parts).rows[0]?.weapon.capital;
  const choices =
    parts.length === 0
      ? bsBayWeapons().filter((row) => capitalAllowed || !row.capital)
      : bsWeaponsForBay(parts, capital === true);
  const change = (field: string, apply: (l: BsBay) => void) => {
    edit(
      index,
      (l) => {
        apply(l);
        bsRefreshBay(l, kind === "fighter" || kind === "small-craft");
      },
      field,
    );
  };
  return (
    <>
      <div className="bt-grid">
        <TextField
          id={fieldId(`bs-line-${String(index)}-arc`)}
          label="Arc"
          name={`Line ${n} arc`}
          value={line.arc}
          onChange={(v) => {
            edit(index, (l) => void (l.arc = v), "arc");
          }}
        />
      </div>
      <p className="bt-hint" aria-live="polite">
        {`Bay of ${line.weaponClass === "" ? "no class yet" : line.weaponClass}, built from the Master Weapons Table (Rulebook pp. 69-71): heat ${fmtFigure(line.heat)}; Short ${fmtFigure(line.s)}, Medium ${fmtFigure(line.m)}, Long ${fmtFigure(line.l)}, Extreme ${fmtFigure(line.e)}.`}
      </p>
      <ul className="bt-list">
        {parts.map((part, p) => (
          <li key={p}>
            <div className="bt-grid">
              <SelectField
                id={fieldId(`bs-line-${String(index)}-weapon-${String(p)}`)}
                label={`Line ${n} weapon ${String(p + 1)}`}
                value={part.weapon}
                options={choices.map(weaponOption)}
                onChange={(v) => {
                  change(`weapon-${String(p)}`, (l) => {
                    const target = l.parts?.[p];
                    if (target !== undefined) target.weapon = v;
                  });
                }}
              />
              <NumberField
                id={fieldId(`bs-line-${String(index)}-count-${String(p)}`)}
                label="How many"
                name={`Line ${n} weapon ${String(p + 1)} count`}
                value={part.count}
                min={1}
                onValid={(v) => {
                  if (v !== null)
                    change(`count-${String(p)}`, (l) => {
                      const target = l.parts?.[p];
                      if (target !== undefined) target.count = v;
                    });
                }}
              />
              <label className="bt-check">
                <input
                  type="checkbox"
                  checked={part.fewShots === true}
                  onChange={(event) => {
                    const on = event.target.checked;
                    change(`few-${String(p)}`, (l) => {
                      const target = l.parts?.[p];
                      if (target === undefined) return;
                      if (on) target.fewShots = true;
                      else delete target.fewShots;
                    });
                  }}
                />
                {`Line ${n} weapon ${String(p + 1)} fires fewer than 10 shots a round (adds 75 percent)`}
              </label>
            </div>
            <button
              type="button"
              className="bt-button bt-button--secondary"
              aria-label={`Remove weapon ${String(p + 1)} from line ${n}`}
              onClick={() => {
                change(
                  `remove-${String(p)}`,
                  (l) => void l.parts?.splice(p, 1),
                );
              }}
            >
              Remove weapon
            </button>
          </li>
        ))}
      </ul>
      <SelectField
        id={fieldId(`bs-line-${String(index)}-add`)}
        label={`Add a weapon to line ${n}`}
        value=""
        options={[
          { value: "", label: "Choose a weapon..." },
          ...choices.map(weaponOption),
        ]}
        onChange={(v) => {
          if (v !== "")
            change("add", (l) => void (l.parts = bsAddPart(l.parts ?? [], v)));
        }}
      />
      <p>
        <button
          type="button"
          className="bt-button bt-button--secondary"
          onClick={() => {
            edit(index, (l) => void delete l.parts, "parts");
          }}
        >
          {`Edit line ${n} figures by hand`}
        </button>{" "}
        <button
          type="button"
          className="bt-button bt-button--secondary"
          aria-label={`Remove line ${n}, ${line.arc} ${line.weaponClass}`}
          onClick={remove}
        >
          Remove
        </button>
      </p>
    </>
  );
}

function WeaponsPart({
  record,
  onEdit,
}: {
  record: AeroRecord;
  onEdit: AeroOnEdit;
}) {
  const bs = bsOf(record);
  const mounts = bs.kind === "fighter" || bs.kind === "small-craft";
  const edit = (index: number, change: (line: BsBay) => void, field: string) => {
    onEdit((d) => {
      const line = d.bs?.weapons[index];
      if (line !== undefined) change(line);
    }, `bs-line-${String(index)}-${field}`);
  };
  const totals = bsArcTotals(bs.weapons);
  return (
    <section className="bt-panel bt-panel--wide" aria-labelledby="bs-weapons">
      <h2 id="bs-weapons">Weapons</h2>
      <p className="bt-hint">
        {`BattleSpace holds weapon classes by arc: each line is a class in an arc with its heat and its damage (the book's fire factor) at ${mounts ? "four ranges and the mounts behind it" : "four ranges"}. A dash is left empty.`}
        {bs.weaponsEachArc !== undefined ? ` The book prints this table as the same in each of ${String(bs.weaponsEachArc)} arcs.` : ""}
      </p>
      {bs.weapons.length === 0 && <p>No weapons.</p>}
      <ul className="bt-list bs-lines">
        {bs.weapons.map((line, index) => (
          <li
            key={index}
            id={bsLineId(index)}
            tabIndex={-1}
            aria-label={`Line ${String(index + 1)}: ${line.arc} ${line.weaponClass}`}
          >
            {line.parts !== undefined ? (
              <BuiltLine
                line={line}
                index={index}
                kind={bs.kind}
                edit={edit}
                remove={() => {
                  onEdit((d) => void d.bs?.weapons.splice(index, 1));
                }}
              />
            ) : (
              <>
                <div className="bt-grid">
                  <TextField
                    id={fieldId(`bs-line-${String(index)}-arc`)}
                    label="Arc"
                    name={`Line ${String(index + 1)} arc`}
                    value={line.arc}
                    onChange={(v) => {
                      edit(index, (l) => void (l.arc = v), "arc");
                    }}
                  />
                  <TextField
                    id={fieldId(`bs-line-${String(index)}-class`)}
                    label="Class"
                    name={`Line ${String(index + 1)} class`}
                    value={line.weaponClass}
                    onChange={(v) => {
                      edit(index, (l) => void (l.weaponClass = v), "class");
                    }}
                  />
                  <NumberField
                    id={fieldId(`bs-line-${String(index)}-heat`)}
                    label="Heat"
                    name={`Line ${String(index + 1)} heat`}
                    value={line.heat}
                    allowEmpty
                    min={0}
                    onValid={(v) => {
                      edit(index, (l) => void (l.heat = v), "heat");
                    }}
                  />
                  {DAMAGE_COLUMNS.map(([key, label]) => (
                    <NumberField
                      key={key}
                      id={fieldId(`bs-line-${String(index)}-${key}`)}
                      label={label}
                      name={`Line ${String(index + 1)} ${label}`}
                      value={line[key]}
                      allowEmpty
                      min={0}
                      onValid={(v: BsDamage) => {
                        edit(index, (l) => void (l[key] = v), key);
                      }}
                    />
                  ))}
                  {mounts && (
                    <NumberField
                      id={fieldId(`bs-line-${String(index)}-mounts`)}
                      label="Mounts"
                      name={`Line ${String(index + 1)} mounts`}
                      value={line.mounts ?? null}
                      allowEmpty
                      min={0}
                      onValid={(v) => {
                        edit(
                          index,
                          (l) => {
                            if (v === null) delete l.mounts;
                            else l.mounts = v;
                          },
                          "mounts",
                        );
                      }}
                    />
                  )}
                </div>
                <button
                  type="button"
                  className="bt-button bt-button--secondary"
                  aria-label={`Remove line ${String(index + 1)}, ${line.arc} ${line.weaponClass}`}
                  onClick={() => {
                    onEdit((d) => void d.bs?.weapons.splice(index, 1));
                  }}
                >
                  Remove
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      <p>
        <button
          type="button"
          className="bt-button"
          onClick={() => {
            onEdit((d) => void set(d, (s) => void s.weapons.push({ arc: s.weapons.at(-1)?.arc ?? "", weaponClass: "", heat: 0, s: 0, m: 0, l: 0, e: 0, ...(mounts ? { mounts: 1 } : {}) })));
          }}
        >
          Add a weapons line
        </button>
        {(
          <>
            {" "}
            <button
              type="button"
              className="bt-button"
              onClick={() => {
                onEdit(
                  (d) =>
                    void set(
                      d,
                      (s) =>
                        void s.weapons.push({
                          arc: s.weapons.at(-1)?.arc ?? "",
                          weaponClass: "",
                          heat: 0,
                          s: null,
                          m: null,
                          l: null,
                          e: null,
                          parts: [],
                          ...(mounts ? { mounts: 0 } : {}),
                        }),
                    ),
                );
              }}
            >
              Add a bay built from weapons
            </button>
          </>
        )}
      </p>
      {totals.length > 0 && (
        <div className="bs-sheet__scroll" role="region" aria-label="Arc totals table" tabIndex={0}>
        <table className="bs-totals">
          <caption>Each arc taken together (a dash counts as nothing)</caption>
          <thead>
            <tr>
              <th scope="col">Arc</th>
              <th scope="col">Classes</th>
              <th scope="col">Heat</th>
              {DAMAGE_COLUMNS.map(([key, label]) => (
                <th key={key} scope="col">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {totals.map((row) => (
              <tr key={row.arc}>
                <th scope="row">{row.arc}</th>
                <td>{row.classes.join(", ")}</td>
                <td>{row.heat}</td>
                <td>{row.s}</td>
                <td>{row.m}</td>
                <td>{row.l}</td>
                <td>{row.e}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </section>
  );
}

function ShipPart({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  const bs = bsOf(record);
  if (bs.kind === "fighter" || bs.kind === "small-craft") return null;
  const bays = bs.cargoBays ?? [];
  return (
    <section className="bt-panel" aria-labelledby="bs-ship">
      <h2 id="bs-ship">Crew, cargo and cost</h2>
      <div className="bt-grid">
        <NumberField id={fieldId("crew")} label="Crew" value={record.crew ?? null} allowEmpty min={0} onValid={(v) => { onEdit((d) => { if (v === null) delete d.crew; else d.crew = v; }, "crew"); }} />
        <Figure record={record} onEdit={onEdit} id="bs-passengers" label="Passengers" read={(s) => s.passengers} write={(s, v) => { if (v === undefined) delete s.passengers; else s.passengers = v; }} />
        <Figure record={record} onEdit={onEdit} id="bs-troops" label="Troops" read={(s) => s.troops} write={(s, v) => { if (v === undefined) delete s.troops; else s.troops = v; }} />
        <Figure record={record} onEdit={onEdit} id="bs-marines" label="Marine points" read={(s) => s.marinePoints} write={(s, v) => { if (v === undefined) delete s.marinePoints; else s.marinePoints = v; }} />
        <Figure record={record} onEdit={onEdit} id="bs-cargo" label="Cargo (tons)" read={(s) => s.cargoTons} write={(s, v) => { if (v === undefined) delete s.cargoTons; else s.cargoTons = v; }} />
        <Figure record={record} onEdit={onEdit} id="bs-dropships" label="DropShip capacity" read={(s) => s.dropShipCapacity} write={(s, v) => { if (v === undefined) delete s.dropShipCapacity; else s.dropShipCapacity = v; }} />
        <Figure record={record} onEdit={onEdit} id="bs-collars" label="Docking collars" read={(s) => s.dockingCollars} write={(s, v) => { if (v === undefined) delete s.dockingCollars; else s.dockingCollars = v; }} />
        <TextField id={fieldId("bs-grav")} label="Grav deck" value={bs.gravDeck ?? ""} hint="As printed, e.g. 1 (65-meter diameter)." onChange={(v) => { onEdit((d) => { set(d, (s) => { if (v === "") delete s.gravDeck; else s.gravDeck = v; }); }, "bs-grav"); }} />
        <Figure record={record} onEdit={onEdit} id="bs-cost" label="Cost (C-bills)" read={(s) => s.cost} write={(s, v) => { if (v === undefined) delete s.cost; else s.cost = v; }} hint="Empty where the book prints NA." />
        <Figure record={record} onEdit={onEdit} id="bs-revenue" label="Revenue per mission (C-bills)" read={(s) => s.revenuePerMission} write={(s, v) => { if (v === undefined) delete s.revenuePerMission; else s.revenuePerMission = v; }} />
      </div>
      <h3>Cargo bays</h3>
      {bays.length === 0 && <p>No bay lines.</p>}
      <ul className="bt-list">
        {bays.map((bay, index) => (
          <li key={index}>
            <div className="bt-grid">
              <TextField id={fieldId(`bs-bay-${String(index)}`)} label={`Bay ${String(bay.number)}`} name={`Bay ${String(bay.number)} holds`} value={bay.text} onChange={(v) => { onEdit((d) => { const b = d.bs?.cargoBays?.[index]; if (b !== undefined) b.text = v; }, `bs-bay-${String(index)}`); }} />
              <NumberField id={fieldId(`bs-bay-doors-${String(index)}`)} label="Doors" name={`Bay ${String(bay.number)} doors`} value={bay.doors ?? null} allowEmpty min={0} onValid={(v) => { onEdit((d) => { const b = d.bs?.cargoBays?.[index]; if (b !== undefined) { if (v === null) delete b.doors; else b.doors = v; } }, `bs-bay-doors-${String(index)}`); }} />
            </div>
          </li>
        ))}
      </ul>
      <p>
        <button type="button" className="bt-button bt-button--secondary" onClick={() => { onEdit((d) => void set(d, (s) => void (s.cargoBays = [...(s.cargoBays ?? []), { number: (s.cargoBays?.length ?? 0) + 1, text: "Cargo", doors: 1 }]))); }}>
          Add a bay line
        </button>
      </p>
    </section>
  );
}

const fmt = (x: number | undefined): string => (x === undefined ? "no row for this mass" : String(x));

/** What the Rulebook's construction rules give a craft of this mass and thrust, beside the figures the record holds. */
function ConstructionPart({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  const bs = bsOf(record);
  const [open, setOpen] = useState(false);
  if (bs.kind !== "dropship" && bs.kind !== "jumpship" && bs.kind !== "warship") return null;
  const maxThrust = bsMaxThrust(record.thrust.safe);
  const si = record.si ?? Math.max(1, maxThrust);
  const ready = record.tons > 0;
  const rows: [string, string][] = [];
  if (ready && bs.kind === "dropship") {
    const f = bsDropShip({ mass: record.tons, shape: record.shape === "spheroid" ? "spheroid" : "aerodyne", use: record.use === "military" ? "military" : "civilian", techBase: record.techBase, safeThrust: record.thrust.safe, si });
    rows.push(
      ["Engine", `${String(f.engineTons)} tons`],
      ["Maximum Thrust", String(f.maxThrust)],
      ["Thrust points a ton of fuel", fmt(f.fuelPointsPerTon)],
      ["Tons a burn-day", fmt(f.tonsPerBurnDay)],
      ["Least fuel space", f.minFuelTons === undefined ? "no row for this mass" : `${String(f.minFuelTons)} tons`],
      ["Structure at this SI", `${String(f.structureTons)} tons`],
      ["Bridge", `${String(f.bridgeTons)} tons`],
      ["Free heat sinks", fmt(f.freeHeatSinks)],
      ["Armor points a ton", fmt(f.armorPointsPerTon)],
      ["Armor tons the structure carries", `${String(f.armorLimitTons)} tons`],
    );
  } else if (ready) {
    const f = bsLarge({ kind: bs.kind === "warship" ? "warship" : "jumpship", mass: record.tons, techBase: record.techBase, safeThrust: record.thrust.safe, si, compactCore: bs.kind === "warship" });
    rows.push(
      ["K-F drive", `${String(f.kfDriveTons)} tons, integrity ${String(f.kfDriveIntegrity)}`],
      ["Jump sail", `${String(f.sailTons)} tons, integrity ${String(f.sailIntegrity)}`],
      ["Engine", `${String(f.engineTons)} tons`],
      ["Maximum Thrust", String(f.maxThrust)],
      ["Thrust points a ton of fuel", fmt(f.fuelPointsPerTon)],
      ["Tons a burn-day", fmt(f.tonsPerBurnDay)],
      ["Structure at this SI", `${String(f.structureTons)} tons`],
      ["Bridge", `${String(f.bridgeTons)} tons`],
      ["Free heat sinks", String(f.freeHeatSinks)],
      ["Armor points a ton", fmt(f.armorPointsPerTon)],
      ["Armor tons the structure carries", `${String(f.armorLimitTons)} tons`],
    );
  }
  return (
    <section className="bt-panel" aria-labelledby="bs-construction">
      <h2 id="bs-construction">What the construction rules give</h2>
      <p className="bt-hint">
        {`The Rulebook's steps (pp. ${bs.kind === "dropship" ? "64-68" : "72-76"}) for a ${bs.kind === "dropship" ? (record.shape === "spheroid" ? "spheroid" : "aerodyne") + " DropShip" : BS_KIND_NAME[bs.kind]} of ${String(record.tons)} tons at Safe Thrust ${String(record.thrust.safe)}. The Sourcebook's ships were not built by them, so this is for comparison, not a check.`}
      </p>
      <button type="button" className="bt-button bt-button--secondary" aria-expanded={open} aria-controls="bs-construction-rows" onClick={() => { setOpen(!open); }}>
        {open ? "Hide the figures" : "Show the figures"}
      </button>
      {open && (
        <div id="bs-construction-rows">
          <NumberField id={fieldId("si")} label="Structural Integrity used" value={si} min={0} hint="At least the Maximum Thrust." onValid={(v) => { if (v !== null) onEdit((d) => void (d.si = v), "si"); }} />
          <dl className="bs-figures">
            {rows.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

const money = (n: number): string =>
  `${Math.round(n).toLocaleString("en-US")} C-bills`;

/** The cost steps of the Rulebook (pp. 76-78) as a worksheet: each component's quantity, priced from the Construction Cost Table, then the Labor Cost Table's addition. */
function CostPart({
  record,
  onEdit,
}: {
  record: AeroRecord;
  onEdit: AeroOnEdit;
}) {
  const [open, setOpen] = useState(false);
  const sheet = bsCostSheet(record);
  if (sheet === undefined) return null;
  const set = record.bs?.costQuantities ?? {};
  const labor = BS_LABOR[sheet.laborKind];
  const setQuantity = (id: string, value: number | null) => {
    onEdit((d) => {
      d.bs ??= { kind: "dropship", weapons: [] };
      const next = { ...d.bs.costQuantities };
      if (value === null) delete next[id];
      else next[id] = value;
      if (Object.keys(next).length === 0) delete d.bs.costQuantities;
      else d.bs.costQuantities = next;
    }, `bs-cost-${id}`);
  };
  const flag = (id: "compact-core" | "lithium-fusion", label: string) => (
    <label className="bt-check">
      <input
        type="checkbox"
        checked={(set[id] ?? bsCostDefaults(record)[id] ?? 0) > 0}
        onChange={(event) => {
          setQuantity(id, event.target.checked ? 1 : 0);
        }}
      />
      {label}
    </label>
  );
  return (
    <section className="bt-panel" aria-labelledby="bs-cost">
      <h2 id="bs-cost">Cost by the construction rules</h2>
      <p className="bt-hint">
        {`The Rulebook's cost steps (pp. 76-78): each component from the Construction Cost Table (p. 77), then the Labor Cost Table's addition for a ${labor.label} ("${labor.printed}"). A worksheet for comparison: the Sourcebook prints each ship's cost and did not build them by these steps. How the labor rows and the K-F drive multiples are read is our reading.`}
      </p>
      <p className="bt-hint">{`Fuel is not in the price (500 to 3,000 C-bills a ton); a ready-made craft costs about ${String(BS_COST_REMARKS.readyMadePercentMore)} percent more than building one (the English scan cuts that figure; the Spanish edition prints 150).`}</p>
      <button
        type="button"
        className="bt-button bt-button--secondary"
        aria-expanded={open}
        aria-controls="bs-cost-rows"
        onClick={() => {
          setOpen(!open);
        }}
      >
        {open ? "Hide the worksheet" : "Show the worksheet"}
      </button>
      {open && (
        <div id="bs-cost-rows">
          <div className="bt-grid">
            {sheet.lines.map((line) => (
              <NumberField
                key={line.id}
                id={fieldId(`bs-cost-${line.id}`)}
                label={`${line.name} (${line.unit})`}
                value={line.quantity}
                min={0}
                allowEmpty
                hint={`${money(line.price)} each; ${money(line.total)}${line.derived ? "; from the record" : "; set here"}`}
                onValid={(v) => {
                  setQuantity(line.id, v);
                }}
              />
            ))}
          </div>
          {(record.bs?.kind === "jumpship" ||
            record.bs?.kind === "warship") && (
            <p>
              {flag(
                "compact-core",
                "Compact core (the K-F drive components cost 100 times as much)",
              )}{" "}
              {flag("lithium-fusion", "Lithium-fusion battery")}
            </p>
          )}
          <dl className="bs-figures">
            <div>
              <dt>Weapons built from the table</dt>
              <dd>{money(sheet.weaponsCost)}</dd>
            </div>
            {sheet.unpricedBays > 0 && (
              <div>
                <dt>Weapon bays from the Sourcebook</dt>
                <dd>{`${String(sheet.unpricedBays)} bays, not priced (classes with figures, not weapons)`}</dd>
              </div>
            )}
            {sheet.kfExtra > 0 && (
              <div>
                <dt>K-F drive multiples</dt>
                <dd>{money(sheet.kfExtra)}</dd>
              </div>
            )}
            <div>
              <dt>Components</dt>
              <dd>{money(sheet.components)}</dd>
            </div>
            <div>
              <dt>Labor</dt>
              <dd>{money(sheet.labor)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{money(sheet.total)}</dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}

/** The whole editor body of a BattleSpace craft. */
export default function BattleSpacePanels({ record, onEdit }: { record: AeroRecord; onEdit: AeroOnEdit }) {
  return (
    <>
      <div className="bt-editor__fields" data-picture="false">
        <IdentityPart record={record} onEdit={onEdit} />
        <MovementPart record={record} onEdit={onEdit} />
        <ArmorPart record={record} onEdit={onEdit} />
        <ShipPart record={record} onEdit={onEdit} />
      </div>
      <WeaponsPart record={record} onEdit={onEdit} />
      <ConstructionPart record={record} onEdit={onEdit} />
      <CostPart record={record} onEdit={onEdit} />
      <FighterCostPart record={record} onEdit={onEdit} />
      <FighterMpvPart record={record} />
    </>
  );
}
