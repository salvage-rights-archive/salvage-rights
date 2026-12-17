// The reverse OmniMech (docs/house-rule-reverse-omnimech.md): a 'Mech whose engine pack swaps. Offered to any BattleMech of the current editions whose rules level
// reaches Fan-made, and shown on one that has it. The whole editor works on the installed pack; this panel adds packs, and trades the installed one for another.
import { useId } from "react";
import { rulesetOf } from "../../data/rulesets";
import type { Catalog } from "../../rules/catalog";
import { levelAtLeast, levelRow } from "../../rules/levels";
import type { MechRecord } from "../../rules/mech";
import { hasPowerPacks, installPack, isDriveId, isPackMount, isSinkId, packCost, packRecords, powerPackBar, rearHatchLimits, removePack, startPowerPacks, withSparePack, withoutPowerPacks } from "../../rules/power-packs";
import type { OnEdit } from "../EditorPage";

/** Whether the editor shows the panel: the 'Mech may have packs at its level, or has them already. */
export const powerPacksOffered = (record: MechRecord): boolean =>
  hasPowerPacks(record) || (powerPackBar(record) === null && record.rulesLevel !== undefined && levelAtLeast(record.rulesLevel, "fan-made"));

/** What a pack holds, in words: "210 engine, 6 jump jets, 3 heat sinks in the torsos". */
export function packSummary(record: MechRecord): string {
  const mounts = record.mounts.filter(isPackMount);
  const named = new Map<string, number>();
  for (const mount of mounts.filter((one) => isDriveId(one.equipmentId))) named.set(mount.name, (named.get(mount.name) ?? 0) + 1);
  const sinks = mounts.filter((mount) => isSinkId(mount.equipmentId)).length;
  return [
    `${String(record.chassis.engine.rating)} engine`,
    ...[...named].map(([name, count]) => `${String(count)} x ${name}`),
    ...(sinks === 0 ? [] : [`${String(sinks)} heat ${sinks === 1 ? "sink" : "sinks"} in the torsos`]),
  ].join(", ");
}

export default function PowerPackPanel({ record, catalog, onEdit }: { record: MechRecord; catalog: Catalog; onEdit: OnEdit }) {
  const id = useId();
  if (!powerPacksOffered(record)) return null;
  const on = hasPowerPacks(record);
  const level = levelRow("fan-made", rulesetOf(record.editionId)).label;
  /** Puts a whole new record in the place of the draft: every change here trades several of its parts at once. */
  const apply = (next: (record: MechRecord) => MechRecord) =>
    onEdit((draft) => {
      const made = next(draft);
      Object.assign(draft, made);
      if (made.powerPacks === undefined) delete draft.powerPacks;
    });
  const limits = rearHatchLimits(record).map(({ location, limit }) => `${location} ${String(limit)}`).join(", ");
  const packs = packRecords(record);
  return (
    <section className="bt-panel" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>Reverse OmniMech</h2>
      <p className="bt-hint">
        {`The weapons are fixed and the engine pack swaps: the engine, its jump jets and the heat sinks in the torsos. The idea is Pleiades Mechworks', from their Sparrow; the Salvage Rights Archive Team only put it into rules so that others can use it. House rule, ${level}, never OFFICIAL.`}
      </p>
      <div id="field-powerPacks" tabIndex={-1}>
        <label className="bt-check">
          <input type="checkbox" checked={on} onChange={(event) => { apply(event.target.checked ? (draft) => startPowerPacks(draft) : withoutPowerPacks); }} />
          Swappable power packs
        </label>
        {on && (
          <>
            <p className="bt-hint">{`The editor works on the installed pack. Every pack has the same type of engine and heat sink, sits wholly in the torsos, and must leave a legal 'Mech. The hatch limits rear armor to ${limits}. Switching this off keeps the installed pack and drops the others.`}</p>
            <ul className="bt-list">
              {packs.map(({ pack, record: built }) => {
                if (pack === undefined) return null;
                const installed = pack.stored === undefined;
                return (
                  <li key={pack.id}>
                    <div className="bt-field">
                      <label htmlFor={`${id}-${pack.id}`}>{installed ? "Installed pack" : "Pack on the shelf"}</label>
                      <input
                        id={`${id}-${pack.id}`}
                        value={pack.name}
                        onChange={(event) => {
                          const name = event.target.value;
                          onEdit((draft) => {
                            const held = draft.powerPacks?.find((one) => one.id === pack.id);
                            if (held) held.name = name;
                          }, `power-pack-${pack.id}`);
                        }}
                      />
                    </div>
                    <p className="bt-hint">{`${packSummary(built)}. ${installed ? "Bought again as a spare" : "Price"}: ${packCost(record, pack.id, catalog).toLocaleString("en-US")} C-bills.${installed ? "" : ` The 'Mech is then model ${built.name.model || "(none)"}.`}`}</p>
                    {!installed && (
                      <div className="bt-actions">
                        <button type="button" className="bt-button" aria-label={`Install ${pack.name}`} onClick={() => { apply((draft) => installPack(draft, pack.id)); }}>
                          Install
                        </button>
                        <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${pack.name}`} onClick={() => { apply((draft) => removePack(draft, pack.id)); }}>
                          Remove
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="bt-actions">
              <button type="button" className="bt-button bt-button--secondary" onClick={() => { apply((draft) => withSparePack(draft, `Pack ${String((draft.powerPacks?.length ?? 0) + 1)}`)); }}>
                Add a pack
              </button>
            </div>
            <p className="bt-hint">A new pack starts as a copy of the installed one. Install it, then change its engine, jump jets and heat sinks.</p>
          </>
        )}
      </div>
    </section>
  );
}
