// The builder. Identity and budget at the top, equipment next, and the paper doll below it, so a change to a weapon or
// a facing is visible in the record it makes. Findings show live; an illegal design can still be saved, because a table
// often wants to see the numbers before it fixes them.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  armourSectionsFor,
  armourTypesFor,
  canCarryWeapon,
  equipmentById,
  weaponSectionsFor,
} from "../rules/catalog";
import {
  buildUnit,
  loadBalance,
  massOf,
  podSpaceTons,
  requisitionValue,
  spareCapacity,
  validateUnit,
} from "../rules/construction";
import { GROUND_ARCS, SPACE_ARCS } from "../rules/arcs";
import type { Arc, Quality, UnitClass, UnitDesign } from "../rules/types";
import { PaperDoll } from "./PaperDoll";
import { NumberField, SelectField, TextField } from "./fields";
import { builderHref, sheetHref, tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";

interface Draft {
  id: string;
  name: string;
  class: UnitClass;
  mass: number;
  quality: Quality;
  speedKph: number;
  thrust: number;
  zeroG: boolean;
  fullArcs: boolean;
  armourTypeId: string;
  crew: number;
  transport: number;
  batteries: number;
  fuelTons: number;
  armour: Partial<Record<Arc, number>>;
  weapons: { weaponId: string; count: number }[];
}

const CLASS_GROUPS: readonly {
  readonly label: string;
  readonly options: readonly { readonly value: UnitClass; readonly label: string }[];
}[] = [
  {
    label: "Ground units",
    options: [
      { value: "mech", label: "'Mech" },
      { value: "vehicle", label: "Ground vehicle" },
      { value: "infantry", label: "Infantry" },
      { value: "air", label: "VTOL / air" },
    ],
  },
  {
    label: "Naval units",
    options: [{ value: "spacecraft", label: "Spacecraft" }],
  },
];

const QUALITY_OPTIONS: readonly { value: Quality; label: string }[] = [
  { value: "green", label: "Green" },
  { value: "regular", label: "Regular" },
  { value: "veteran", label: "Veteran" },
  { value: "elite", label: "Elite" },
];

const DEFAULT_ARMOUR: Partial<Record<Arc, number>> = {
  front: 5,
  side: 4,
  rear: 3,
};

function freshDraft(unitClass: UnitClass = "mech"): Draft {
  return {
    id: crypto.randomUUID(),
    name: "",
    class: unitClass,
    mass: unitClass === "infantry" ? 6 : unitClass === "spacecraft" ? 100 : 35,
    quality: "regular",
    speedKph:
      unitClass === "mech"
        ? 15
        : unitClass === "vehicle"
          ? 70
          : unitClass === "air"
            ? 300
            : unitClass === "infantry"
              ? 1
              : 0,
    thrust: unitClass === "spacecraft" ? 4 : 0,
    zeroG: false,
    fullArcs: false,
    armourTypeId: "light",
    crew: 1,
    transport: 0,
    batteries: unitClass === "mech" ? 4 : 0,
    fuelTons: 0,
    armour: { ...DEFAULT_ARMOUR },
    weapons: [],
  };
}

function draftFrom(design: UnitDesign): Draft {
  const armour: Partial<Record<Arc, number>> = {};
  for (const [arc, value] of Object.entries(design.defence)) {
    if (value) armour[arc as Arc] = value.av;
  }
  const armours = armourTypesFor(design.class);
  return {
    id: design.id,
    name: design.name,
    class: design.class,
    mass: design.mass,
    quality: design.quality,
    speedKph: design.speedKph ?? 0,
    thrust: design.thrust ?? 0,
    zeroG: design.zeroG ?? false,
    fullArcs: (design.arcs ?? []).length === SPACE_ARCS.length,
    armourTypeId: armours.some((entry) => entry.id === design.armourTypeId)
      ? design.armourTypeId
      : (armours[0]?.id ?? design.armourTypeId),
    crew: design.crew,
    transport: design.transport ?? 0,
    batteries: design.batteries ?? 0,
    fuelTons: design.fuelTons ?? 0,
    armour,
    // A record saved before gear was split by class may mount something its class no longer carries; drop it
    // rather than print a hidden line that still spends mass.
    weapons: design.weapons
      .filter((mounted) => canCarryWeapon(design.class, mounted.weaponId))
      .map((mounted) => ({
        weaponId: mounted.weaponId,
        count: mounted.count,
      })),
  };
}

export default function BuilderPage() {
  const { storage, reload, problem } = useLibrary();
  const [params] = useSearchParams();
  const [draft, setDraft] = useState<Draft>(() => freshDraft());
  const [status, setStatus] = useState("");
  const [saveProblem, setSaveProblem] = useState("");

  const wanted = params.get("unit");
  useEffect(() => {
    if (!wanted || !storage) return;
    let cancelled = false;
    void storage.getUnit(wanted).then((saved) => {
      if (!cancelled && saved) setDraft(draftFrom(saved.design));
    });
    return () => {
      cancelled = true;
    };
  }, [wanted, storage]);

  const arcs = useMemo<readonly Arc[]>(
    () =>
      draft.class === "spacecraft" && draft.fullArcs ? SPACE_ARCS : GROUND_ARCS,
    [draft.class, draft.fullArcs],
  );

  const design = useMemo(() => {
    const armour: Partial<Record<Arc, number>> = {};
    for (const arc of arcs) armour[arc] = draft.armour[arc] ?? 0;
    return buildUnit({
      id: draft.id,
      name: draft.name.trim() === "" ? "Unnamed unit" : draft.name.trim(),
      class: draft.class,
      mass: draft.mass,
      quality: draft.quality,
      ...(draft.class === "spacecraft"
        ? { thrust: draft.thrust }
        : { speedKph: draft.speedKph }),
      zeroG: draft.zeroG,
      armourTypeId: draft.armourTypeId,
      armour,
      arcs,
      weapons: draft.weapons.filter((entry) => entry.count > 0),
      batteries: draft.batteries,
      fuelTons: draft.fuelTons,
      transport: draft.transport,
      crew: Math.max(1, draft.crew),
    });
  }, [draft, arcs]);

  const findings = validateUnit(design);
  const used = massOf(design);
  const spare = spareCapacity(design);
  const balance = loadBalance(design);

  const changeClass = (unitClass: UnitClass) => {
    const armours = armourTypesFor(unitClass);
    setDraft({
      ...draft,
      class: unitClass,
      weapons: draft.weapons.filter((entry) =>
        canCarryWeapon(unitClass, entry.weaponId),
      ),
      armourTypeId: armours.some((armour) => armour.id === draft.armourTypeId)
        ? draft.armourTypeId
        : (armours[0]?.id ?? draft.armourTypeId),
    });
  };

  const setCount = useCallback((weaponId: string, count: number) => {
    setDraft((current) => {
      const safe = Math.max(0, Math.min(99, Math.round(count)));
      const rest = current.weapons.filter(
        (entry) => entry.weaponId !== weaponId,
      );
      return {
        ...current,
        weapons: safe === 0 ? rest : [...rest, { weaponId, count: safe }],
      };
    });
  }, []);

  const save = async () => {
    if (!storage) return;
    setSaveProblem("");
    try {
      await storage.saveUnit(design);
      await reload();
      setStatus(`Saved ${design.name}.`);
    } catch {
      setSaveProblem(
        "This browser did not let us save. The design is still on this page.",
      );
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>Build a unit</h1>
      <p className="tkf-lead">
        A mass budget, spent on chassis, armour, weapons and support. Findings
        show live; a design with findings can still be saved and printed.
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}

      <div className="tkf-actions tkf-noprint">
        <button
          type="button"
          className="tkf-button tkf-button--quiet"
          onClick={() => {
            setDraft(freshDraft(draft.class));
            setStatus("");
          }}
        >
          Start a new unit
        </button>
        {storage !== undefined && (
          <span className="tkf-hint">
            {storage.persistent
              ? "Saved on this device."
              : "This browser will not save: records last until the tab closes."}
          </span>
        )}
      </div>

      <section className="tkf-section" aria-labelledby="tkf-identity">
        <h2 id="tkf-identity">Identity and budget</h2>
        <div className="tkf-grid">
          <TextField
            label="Name"
            value={draft.name}
            onChange={(name) => {
              setDraft({ ...draft, name });
            }}
          />
          <SelectField
            label="Class"
            value={draft.class}
            groups={CLASS_GROUPS}
            onChange={changeClass}
          />
          <SelectField
            label="Quality"
            value={draft.quality}
            options={QUALITY_OPTIONS}
            onChange={(quality) => {
              setDraft({ ...draft, quality });
            }}
          />
          <NumberField
            label="Mass budget (t)"
            value={draft.mass}
            min={1}
            onChange={(mass) => {
              setDraft({ ...draft, mass });
            }}
          />
          <SelectField
            label="Armour"
            value={draft.armourTypeId}
            groups={armourSectionsFor(draft.class).map((section) => ({
              label: section.label,
              options: section.armour.map((armour) => ({
                value: armour.id,
                label: `${armour.name} (${String(armour.massPerAv)} t/AV)`,
              })),
            }))}
            onChange={(armourTypeId) => {
              setDraft({ ...draft, armourTypeId });
            }}
          />
          {draft.class === "spacecraft" ? (
            <NumberField
              label="Thrust"
              value={draft.thrust}
              min={0}
              onChange={(thrust) => {
                setDraft({ ...draft, thrust });
              }}
            />
          ) : draft.class === "infantry" ? null : (
            <NumberField
              label="Speed (km/h)"
              value={draft.speedKph}
              min={0}
              onChange={(speedKph) => {
                setDraft({ ...draft, speedKph });
              }}
            />
          )}
          <NumberField
            label="Crew"
            value={draft.crew}
            min={1}
            onChange={(crew) => {
              setDraft({ ...draft, crew });
            }}
          />
          <NumberField
            label="Battery banks"
            value={draft.batteries}
            min={0}
            onChange={(batteries) => {
              setDraft({ ...draft, batteries });
            }}
          />
          <NumberField
            label="Fuel (t)"
            value={draft.fuelTons}
            min={0}
            onChange={(fuelTons) => {
              setDraft({ ...draft, fuelTons });
            }}
          />
          <NumberField
            label="Transport"
            value={draft.transport}
            min={0}
            onChange={(transport) => {
              setDraft({ ...draft, transport });
            }}
          />
          {draft.class === "mech" && (
            <label className="tkf-check">
              <input
                type="checkbox"
                checked={draft.zeroG}
                onChange={(event) => {
                  setDraft({ ...draft, zeroG: event.target.checked });
                }}
              />
              Zero-G frame
            </label>
          )}
          {draft.class === "spacecraft" && (
            <label className="tkf-check">
              <input
                type="checkbox"
                checked={draft.fullArcs}
                onChange={(event) => {
                  setDraft({ ...draft, fullArcs: event.target.checked });
                }}
              />
              Six arcs (fore, aft, port, starboard, dorsal, ventral)
            </label>
          )}
        </div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-armour-track">
        <h2 id="tkf-armour-track">Armour track</h2>
        <div className="tkf-grid tkf-grid--arcs">
          {arcs.map((arc) => (
            <NumberField
              key={arc}
              label={arc}
              value={draft.armour[arc] ?? 0}
              min={0}
              onChange={(rating) => {
                setDraft({
                  ...draft,
                  armour: { ...draft.armour, [arc]: rating },
                });
              }}
            />
          ))}
        </div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-equipment">
        <h2 id="tkf-equipment">Equipment</h2>
        {weaponSectionsFor(draft.class).map((section) => (
          <div className="tkf-equipment-group" key={section.label}>
            <h3>{section.label}</h3>
            <ul className="tkf-equipment">
              {section.weapons.map((weapon) => {
                const count =
                  draft.weapons.find((entry) => entry.weaponId === weapon.id)
                    ?.count ?? 0;
                return (
                  <li
                    key={weapon.id}
                    className={
                      count > 0
                        ? "tkf-equipment__row tkf-equipment__row--on"
                        : "tkf-equipment__row"
                    }
                  >
                    <span className="tkf-equipment__name">
                      <strong>{weapon.name}</strong>
                      <span className="tkf-hint">
                        AP {String(weapon.ap)} · DMG {String(weapon.damage)}
                        {weapon.cluster === undefined
                          ? ""
                          : ` · ${String(weapon.cluster)} clusters`}{" "}
                        · {String(weapon.mass)} t
                        {weapon.battery === undefined
                          ? ""
                          : ` · battery ${String(weapon.battery)}`}
                        {weapon.ammoPerTon === undefined
                          ? ""
                          : ` · ${String(weapon.ammoPerTon)} shots/t`}
                      </span>
                    </span>
                    <span className="tkf-stepper">
                      <button
                        type="button"
                        className="tkf-button tkf-button--quiet"
                        aria-label={`Remove one ${weapon.name}`}
                        onClick={() => {
                          setCount(weapon.id, count - 1);
                        }}
                      >
                        −
                      </button>
                      <output aria-label={`${weapon.name} count`}>
                        {String(count)}
                      </output>
                      <button
                        type="button"
                        className="tkf-button tkf-button--quiet"
                        aria-label={`Add one ${weapon.name}`}
                        onClick={() => {
                          setCount(weapon.id, count + 1);
                        }}
                      >
                        +
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section className="tkf-section" aria-labelledby="tkf-doll">
        <h2 id="tkf-doll">Paper doll</h2>
        <PaperDoll design={design} />
      </section>

      <section className="tkf-section" aria-labelledby="tkf-totals">
        <h2 id="tkf-totals">Totals</h2>
        <dl className="tkf-facts">
          <div>
            <dt>Mass used</dt>
            <dd>
              {used.toFixed(1)} t of {design.mass.toFixed(1)} t
            </dd>
          </div>
          <div>
            <dt>Pod space</dt>
            <dd>{podSpaceTons(design).toFixed(1)} t open to reload</dd>
          </div>
          <div>
            <dt>Spare tonnage</dt>
            <dd>
              {spare.tons > 0
                ? `${spare.tons.toFixed(1)} t spare: +${String(spare.batteryCharges)} battery charge${spare.batteryCharges === 1 ? "" : "s"}, +${String(spare.speedBonusKph)} km/h, +${String(spare.handlingBonus)} Piloting`
                : "None — the budget is fully spent, so there is no lightness bonus"}
              {spare.advisory === undefined ? null : (
                <span className="tkf-hint"> {spare.advisory}</span>
              )}
            </dd>
          </div>
          <div>
            <dt>Balance</dt>
            <dd>
              {balance.centre > 0 && balance.left === 0 && balance.right === 0
                ? "All mounts central; nothing to balance"
                : `left ${balance.left.toFixed(1)} t · right ${balance.right.toFixed(1)} t${balance.balanced ? " · balanced" : ` · lopsided, ${balance.heavySide} heavy`}`}
            </dd>
          </div>
          {(design.equipment ?? []).length > 0 ? (
            <div>
              <dt>Equipment</dt>
              <dd>
                {(design.equipment ?? [])
                  .map((fitted) => {
                    const item = equipmentById(fitted.equipmentId);
                    const count = fitted.count ?? 1;
                    return `${item?.name ?? fitted.equipmentId}${count > 1 ? ` ×${String(count)}` : ""}`;
                  })
                  .join(", ")}
              </dd>
            </div>
          ) : null}
          <div>
            <dt>Requisition</dt>
            <dd>{String(requisitionValue(design))}</dd>
          </div>
        </dl>
        {findings.length === 0 ? (
          <p className="tkf-ok">No findings: the design is legal.</p>
        ) : (
          <ul className="tkf-findings">
            {findings.map((finding) => (
              <li key={`${finding.code}-${finding.message}`}>
                {finding.message}
              </li>
            ))}
          </ul>
        )}
        <div className="tkf-actions tkf-noprint">
          <button
            type="button"
            className="tkf-button"
            onClick={() => {
              void save();
            }}
            disabled={storage === undefined}
          >
            Save unit
          </button>
          <Link
            className="tkf-button tkf-button--quiet"
            to={sheetHref(design.id)}
          >
            Record sheet
          </Link>
          <Link className="tkf-button tkf-button--quiet" to={tkfHref("force")}>
            Force
          </Link>
        </div>
        <div role="status">{status}</div>
        {saveProblem !== "" && <p className="tkf-problem">{saveProblem}</p>}
        <p className="tkf-hint">
          Editing a saved unit keeps its id, so the sheet and the force follow
          the change. To make a copy, open{" "}
          <Link to={builderHref()}>a new unit</Link> and build again.
        </p>
      </section>
    </div>
  );
}
