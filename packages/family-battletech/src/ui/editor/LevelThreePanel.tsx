// The construction options Maximum Tech, Revised offers at Level Three under Master Rules, Revised (pp. 57, 62-65, 79-80): a utility 'Mech, an armless 'Mech, the critical space limits, fractional accounting, armored
// components of the engine and the cockpit, and the hand-held weapon. Each is one `option:*` part, or one catalog row, of the edition's list; a choice shows only to a 'Mech whose level reaches the book that lists
// it (or that already uses it). Very light 'Mechs are a weight, and the low-tech internal combustion engine an engine, so the weight and engine pickers offer those.
import { levelThreeFor, listedLevel, partOffered, reachesListed, rowOffered, rulesetOf } from "../../data/rulesets";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import type { MechRecord, Mount } from "../../rules/mech";
import type { OnEdit } from "../EditorPage";
import { useState } from "react";

type Choice = "utility" | "armless" | "limits" | "fractional" | "armored-engine" | "armored-cockpit";
const CHOICES: readonly { id: Choice; option: string; label: string; note: string }[] = [
  { id: "utility", option: "utility", label: "Utility 'Mech", note: "A fifth of the tonnage goes to structure, and cargo bays, a combine, lift hoists and a chainsaw may be mounted." },
  { id: "armless", option: "armless", label: "Armless 'Mech", note: "No arm structure, armor or equipment, and no arm actuators bought." },
  { id: "limits", option: "limits", label: "Critical space limits", note: "Slots at the bottom of each location are marked off, by weight class, for a newly built design." },
  { id: "fractional", option: "fractional", label: "Fractional accounting", note: "Engine, structure and armor weights keep their fractions, and ammunition is counted by the round." },
  { id: "armored-engine", option: "armored", label: "Armored engine", note: "Half a ton for each slot the engine takes." },
  { id: "armored-cockpit", option: "armored", label: "Armored cockpit", note: "One ton." },
];

const isSet = (record: MechRecord, id: Choice): boolean => {
  const l3 = record.levelThree;
  return id === "armored-engine" ? l3?.armored?.engine === true : id === "armored-cockpit" ? l3?.armored?.cockpit === true : l3?.[id] === true;
};

/** Whether the edition's Level Three holds a key: every option for its own book, and only the walked keys (`apocryphal`) for a current edition's older-book ones. */
const holds = (rules: ReturnType<typeof levelThreeFor>, key: string): boolean => rules !== undefined && (rules.apocryphal === undefined || rules.apocryphal.includes(key));

/** The choices a 'Mech may make here: the edition keeps construction options, and the unit reaches the level of the list that holds each (or already has it, so that it stays visible and the checks speak). */
export const levelThreeChoices = (record: MechRecord): typeof CHOICES[number][] => {
  const ruleset = rulesetOf(record.editionId);
  if (record.unitType === "omnimech" || record.omni !== undefined) return [];
  const offered = levelThreeFor(ruleset, record.rulesLevel);
  return CHOICES.filter((c) => isSet(record, c.id) || (holds(offered, `option:${c.option}`) && partOffered("option", c.option, record.editionId, record.rulesLevel) && reachesListed("part", `option:${c.option}`, ruleset, record.rulesLevel)));
};

/** What a hand-held weapon may hold besides weapons, ammunition and single heat sinks: Artemis and TAG (p. 79). */
const HELD_EXTRAS = [{ stem: "artemis-iv", label: "Artemis IV" }, { stem: "tag", label: "TAG" }] as const;

const SUFFIX = (record: MechRecord) => (record.techBase === "clan" ? "clan" : "is");

/** The weapons a hand-held weapon may be built from: the catalog's weapons for a 'Mech that the edition offers at the record's level, of the record's tech base, with a weight of their own. */
const handHeldWeapons = (record: MechRecord, catalog: Catalog): EquipmentRow[] => {
  const ruleset = rulesetOf(record.editionId);
  return catalog.all().filter((row) => row.kind === "weapon" && typeof row.tons === "number" && row.units?.includes("mech") && row.techBase === (record.techBase === "clan" ? "clan" : "inner-sphere") && rowOffered(row, record.editionId, record.rulesLevel) && reachesListed("equipment", row.id, ruleset, record.rulesLevel));
};

/** The mounts of a hand-held weapon built from `weapon`: the host in a hand-bearing arm, the weapon, its ammunition where the catalog has a bin for it, and a single heat sink for each point of its heat (pp. 79-80). */
export function handHeldMounts(record: MechRecord, catalog: Catalog, weapon: EquipmentRow, hostId?: string): Mount[] {
  const id = hostId ?? crypto.randomUUID();
  const arm = record.arms?.LA?.hand === false ? "RA" : "LA";
  const base = { techBase: record.techBase === "clan" ? ("clan" as const) : ("inner-sphere" as const), location: null, slot: null, heldIn: id };
  const ammo = catalog.byId(`ammo-${weapon.id}`);
  const stem = weapon.id.replace(/-(is|clan)$/, "");
  const bin = catalog.byId(`ammo-${stem}-${SUFFIX(record)}`) ?? ammo;
  // Single heat sinks only (p. 79), of the 'Mech's own tech base.
  const sinkId = `heat-sink-${SUFFIX(record)}`;
  const sink = catalog.byId(sinkId);
  return [
    ...(hostId === undefined ? [{ id, equipmentId: `hand-held-weapon-${SUFFIX(record)}`, name: "Hand-Held Weapon", techBase: base.techBase, location: arm as "LA" | "RA", slot: 0 }] : []),
    { id: crypto.randomUUID(), equipmentId: weapon.id, name: weapon.name, ...base },
    ...(bin ? [{ id: crypto.randomUUID(), equipmentId: bin.id, name: bin.name, ...base }] : []),
    ...Array.from({ length: Math.max(0, weapon.heat ?? 0) }, () => ({ id: crypto.randomUUID(), equipmentId: sinkId, name: sink?.name ?? "Heat Sink", ...base })),
  ];
}

export default function LevelThreePanel({ record, catalog, onEdit, readOnly = false }: { record: MechRecord; catalog: Catalog; onEdit: OnEdit; readOnly?: boolean }) {
  const [weaponId, setWeaponId] = useState("");
  const [moreId, setMoreId] = useState("");
  const choices = levelThreeChoices(record);
  const ruleset = rulesetOf(record.editionId);
  const handId = `hand-held-weapon-${SUFFIX(record)}`;
  const handRow = catalog.byId(handId);
  const handRules = levelThreeFor(ruleset, record.rulesLevel);
  const handOffered = handRules?.options !== undefined && holds(handRules, handId) && handRow !== undefined && record.unitType !== "omnimech" && record.omni === undefined && rowOffered(handRow, record.editionId, record.rulesLevel) && reachesListed("equipment", handId, ruleset, record.rulesLevel);
  const host = record.mounts.find((m) => m.equipmentId === handId);
  if (choices.length === 0 && !handOffered) return null;
  const cite = (option: string) => {
    const by = listedLevel("part", `option:${option}`, ruleset);
    return by === undefined ? "" : ` (${by.book}, p. ${String(by.page)})`;
  };
  const handBy = listedLevel("equipment", handId, ruleset);
  const weapons = handOffered ? handHeldWeapons(record, catalog) : [];
  return (
    <details className="bt-patchwork" open={choices.some((c) => isSet(record, c.id)) || host !== undefined || undefined}>
      <summary>{ruleset.rules?.levelThree === undefined ? "From an earlier book: construction options" : "Level Three construction options"}</summary>
      <div className="bt-grid">
        {choices.map((c) => (
          <label key={c.id} className="bt-check bt-grid__wide" htmlFor={`field-l3-${c.id}`}>
            <input
              id={`field-l3-${c.id}`}
              type="checkbox"
              checked={isSet(record, c.id)}
              disabled={readOnly}
              onChange={(event) => {
                const on = event.target.checked;
                onEdit((d) => {
                  const l3 = { ...d.levelThree };
                  if (c.id === "armored-engine" || c.id === "armored-cockpit") {
                    const armored = { ...l3.armored };
                    if (on) armored[c.id === "armored-engine" ? "engine" : "cockpit"] = true;
                    else delete armored[c.id === "armored-engine" ? "engine" : "cockpit"];
                    if (Object.keys(armored).length === 0) delete l3.armored;
                    else l3.armored = armored;
                  } else if (on) {
                    l3[c.id] = true;
                    // The option allows no arm structure or armor: the arm plates go with the arms (Maximum Tech p. 62).
                    if (c.id === "armless") {
                      delete d.armor.LA;
                      delete d.armor.RA;
                    }
                  } else delete l3[c.id];
                  if (Object.keys(l3).length === 0) delete d.levelThree;
                  else d.levelThree = l3;
                }, `levelThree.${c.id}`);
              }}
            />
            {`${c.label}${cite(c.option)}: ${c.note}`}
          </label>
        ))}
        {handOffered && (
          <div className="bt-grid__wide">
            <p className="bt-hint">{`Hand-held weapon (${handBy?.book ?? ""}, p. ${String(handBy?.page ?? "")}): one weapon carried in a hand with its own single heat sinks and ammunition; it takes no slot, weighs what it holds and costs twice that.`}</p>
            {host === undefined ? (
              <div className="bt-row">
                <label htmlFor="field-hand-held">Hand-held weapon</label>
                <select id="field-hand-held" value={weaponId} disabled={readOnly} onChange={(event) => { setWeaponId(event.target.value); }}>
                  <option value="">Choose a weapon</option>
                  {weapons.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="bt-button"
                  disabled={readOnly || weaponId === ""}
                  onClick={() => {
                    const weapon = catalog.byId(weaponId);
                    if (weapon === undefined) return;
                    onEdit((d) => {
                      d.mounts.push(...handHeldMounts(d, catalog, weapon));
                    }, "handHeld");
                  }}
                >
                  Add hand-held weapon
                </button>
              </div>
            ) : (
              <>
              <div className="bt-row">
                <label htmlFor="field-hand-held-more">Another weapon</label>
                <select id="field-hand-held-more" value={moreId} disabled={readOnly} onChange={(event) => { setMoreId(event.target.value); }}>
                  <option value="">Choose a weapon</option>
                  {weapons.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="bt-button"
                  disabled={readOnly || moreId === ""}
                  onClick={() => {
                    const weapon = catalog.byId(moreId);
                    if (weapon === undefined) return;
                    onEdit((d) => {
                      d.mounts.push(...handHeldMounts(d, catalog, weapon, host.id));
                    }, "handHeld");
                  }}
                >
                  Add to the hand-held weapon
                </button>
              </div>
              <div className="bt-row">
                <label htmlFor="field-hand-held-armor">Armor points on it</label>
                <input
                  id="field-hand-held-armor"
                  type="number"
                  min={0}
                  value={host.amount ?? 0}
                  disabled={readOnly}
                  onChange={(event) => {
                    const points = Math.max(0, Math.floor(Number(event.target.value) || 0));
                    onEdit((d) => {
                      const hostMount = d.mounts.find((m) => m.id === host.id);
                      if (hostMount) hostMount.amount = points;
                    }, "handHeld");
                  }}
                />
              </div>
              {HELD_EXTRAS.map((extra) => {
                const rowId = `${extra.stem}-${SUFFIX(record)}`;
                const present = record.mounts.find((m) => m.heldIn === host.id && m.equipmentId === rowId);
                return (
                  <label key={extra.stem} className="bt-check bt-grid__wide" htmlFor={`field-hand-held-${extra.stem}`}>
                    <input
                      id={`field-hand-held-${extra.stem}`}
                      type="checkbox"
                      checked={present !== undefined}
                      disabled={readOnly || (present === undefined && catalog.byId(rowId) === undefined)}
                      onChange={(event) => {
                        const on = event.target.checked;
                        onEdit((d) => {
                          if (!on) d.mounts = d.mounts.filter((m) => !(m.heldIn === host.id && m.equipmentId === rowId));
                          else {
                            const row = catalog.byId(rowId);
                            if (row) d.mounts.push({ id: crypto.randomUUID(), equipmentId: row.id, name: row.name, techBase: record.techBase === "clan" ? "clan" : "inner-sphere", location: null, slot: null, heldIn: host.id });
                          }
                        }, "handHeld");
                      }}
                    />
                    {extra.label}
                  </label>
                );
              })}
              <button
                type="button"
                className="bt-button"
                disabled={readOnly}
                onClick={() => {
                  onEdit((d) => {
                    d.mounts = d.mounts.filter((m) => m.id !== host.id && m.heldIn !== host.id);
                  }, "handHeld");
                }}
              >
                Remove hand-held weapon
              </button>
              </>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
