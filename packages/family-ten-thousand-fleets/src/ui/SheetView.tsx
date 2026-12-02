// A record sheet: the equipment table first, the paper doll below it, then the counters and findings. The sheet reads
// the same design the builder makes and the same counters the tracker marks, so a printed sheet and a tracked game
// cannot disagree about what a unit carries.
import { canPilot, pilotSummary } from "../data/pilots";
import { initialCounters, type UnitCounters } from "../data/counters";
import { bandFor } from "../rules/ranges";
import { weaponById } from "../rules/catalog";
import { requisitionValue, validateUnit } from "../rules/construction";
import type { Environment, UnitDesign } from "../rules/types";
import type { PlayUnit } from "../data/counters";
import type { SavedUnit } from "./storage";
import { PaperDoll } from "./PaperDoll";

const bandName = (weaponId: string, environment: Environment): string => {
  const weapon = weaponById(weaponId);
  const max = weapon?.rangeKm[environment];
  return max === undefined ? "—" : bandFor(max, environment);
};

export function SheetView({
  saved,
  play,
}: {
  readonly saved: SavedUnit;
  /** A tracked game's armour and counters, when the sheet is shown during play. */
  readonly play?: PlayUnit;
}) {
  const design: UnitDesign = saved.design;
  const counters: UnitCounters = play?.counters ?? initialCounters(design);
  const findings = validateUnit(design);
  const pilot = saved.pilot;
  const wrongSeat = pilot !== undefined && !canPilot(pilot, design);

  return (
    <article className="tkf-sheet">
      <header className="tkf-sheet__head">
        <h2>{design.name}</h2>
        <p className="tkf-hint">
          {design.class} · {design.quality} · {design.mass} t · Requisition{" "}
          {String(requisitionValue(design))}
          {design.zeroG === true ? " · zero-G frame" : ""}
        </p>
      </header>

      <section aria-label={`${design.name}: equipment`}>
        <h3 id={`${design.id}-equipment`}>Equipment</h3>
        {design.weapons.length === 0 ? (
          <p className="tkf-hint">No weapons mounted.</p>
        ) : (
          <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table tkf-table--sheet">
            <thead>
              <tr>
                <th scope="col">Weapon</th>
                <th scope="col">No.</th>
                <th scope="col">AP</th>
                <th scope="col">DMG</th>
                <th scope="col">Clusters</th>
                <th scope="col">Ground band</th>
                <th scope="col">Space band</th>
                <th scope="col">Battery</th>
                <th scope="col">Ammo</th>
              </tr>
            </thead>
            <tbody>
              {design.weapons.map((mounted) => {
                const weapon = weaponById(mounted.weaponId);
                return (
                  <tr key={mounted.weaponId}>
                    <th scope="row">{weapon?.name ?? mounted.weaponId}</th>
                    <td>{String(mounted.count)}</td>
                    <td>
                      {weapon === undefined ? "—" : String(weapon.ap)}
                    </td>
                    <td>
                      {weapon === undefined ? "—" : String(weapon.damage)}
                    </td>
                    <td>
                      {weapon?.cluster === undefined
                        ? "—"
                        : String(weapon.cluster)}
                    </td>
                    <td>{bandName(mounted.weaponId, "ground")}</td>
                    <td>{bandName(mounted.weaponId, "space")}</td>
                    <td>
                      {weapon?.battery === undefined
                        ? "—"
                        : String(weapon.battery)}
                    </td>
                    <td>
                      {counters.ammo[mounted.weaponId] === undefined
                        ? "—"
                        : String(counters.ammo[mounted.weaponId])}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        )}
      </section>

      <PaperDoll
        design={design}
        defence={play?.defence}
        title={`${design.name} — armour`}
      />

      <section aria-label={`${design.name}: counters`}>
        <h3 id={`${design.id}-counters`}>Counters</h3>
        <dl className="tkf-facts">
          <div>
            <dt>Battery banks</dt>
            <dd>{String(counters.battery)}</dd>
          </div>
          {Object.entries(counters.ammo).map(([weaponId, shots]) => (
            <div key={weaponId}>
              <dt>{weaponById(weaponId)?.name ?? weaponId}</dt>
              <dd>{String(shots)} shots</dd>
            </div>
          ))}
          <div>
            <dt>Fuel</dt>
            <dd>
              {design.fuelTons === undefined
                ? "—"
                : `${String(design.fuelTons)} t`}
            </dd>
          </div>
          <div>
            <dt>Transport</dt>
            <dd>
              {design.transport === undefined ? "—" : String(design.transport)}
            </dd>
          </div>
        </dl>
        <p className="tkf-hint">
          Mark these off in pencil at the table: a bank per energy shot's
          battery cost, a shot per round fired.
        </p>
      </section>

      <section aria-label={`${design.name}: pilot`}>
        <h3 id={`${design.id}-pilot`}>Pilot</h3>
        {pilot === undefined ? (
          <p className="tkf-hint">
            No pilot assigned. The default pilot is Gunnery 4, Piloting 4.
          </p>
        ) : (
          <ul className="tkf-list">
            {pilotSummary(pilot).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {wrongSeat && (
          <p className="tkf-problem">
            This pilot's race does not fly this class.
          </p>
        )}
      </section>

      {findings.length > 0 && (
        <section aria-label={`${design.name}: findings`}>
          <h3 id={`${design.id}-findings`}>Findings</h3>
          <ul className="tkf-findings">
            {findings.map((finding) => (
              <li key={`${finding.code}-${finding.message}`}>
                {finding.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
