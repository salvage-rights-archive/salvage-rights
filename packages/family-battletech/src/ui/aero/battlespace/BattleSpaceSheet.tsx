// The BattleSpace record sheet: one printed page of a craft. The book (Rulebook p. 6) names a sheet's parts: the Armor Data (boxes to cross out for each
// facing; a fighter has one set), the Weapon Data table (each bay's class, arc, damage at each range and its heat), the Unit Data (Safe and Maximum
// Thrust, with room for the thrust in use, the velocity and the fuel left) and, for a DropShip or larger, the Critical Damage Data. The layout here is our
// own arrangement of those parts, not a copy of the book sheet; a DropShip gets the critical damage box the book prints on p. 21 (BattleSpaceTemplate.tsx), the other classes none.
// The sheet is paper: white, with black ink.
import type { AeroRecord } from "../../../rules/aero";
import { BS_KIND_NAME, bsHasPrintedSections } from "../../../rules/battlespace-section";
import BattleSpaceTemplate from "./BattleSpaceTemplate";
import type { BsDamage, BsSection } from "../../../rules/battlespace-section";

const dash = (v: BsDamage | undefined): string => (v === null || v === undefined ? "-" : String(v));

/** The boxes of one armor facing: a row of small squares, ten to a line, one for each point. */
function Boxes({ label, count }: { label: string; count: number | undefined }) {
  const n = count === undefined ? 0 : Math.max(0, Math.min(400, Math.round(count)));
  return (
    <div className="bs-sheet__armor" role="group" aria-label={count !== undefined && Math.round(count) > n ? `${label} armor, ${String(Math.round(count))}, the first ${String(n)} boxes drawn` : `${label} armor, ${count === undefined ? "not set" : String(n)} boxes`}>
      <strong>{label}</strong>
      <span className="bs-sheet__count">{count === undefined ? "-" : n}</span>
      <div className="bs-sheet__boxes" aria-hidden="true">
        {Array.from({ length: n }, (_unused, i) => (
          <span key={i} className="bs-sheet__box" />
        ))}
      </div>
    </div>
  );
}

function Sinks({ count }: { count: number | undefined }) {
  const n = count === undefined ? 0 : Math.max(0, Math.min(2000, Math.round(count)));
  return (
    <div className="bs-sheet__sinks" role="group" aria-label={`Heat sinks, ${count === undefined ? "not set" : String(n)}`}>
      <strong>Heat sinks</strong>
      <span className="bs-sheet__count">{count === undefined ? "-" : n}</span>
      <div className="bs-sheet__circles" aria-hidden="true">
        {Array.from({ length: Math.min(n, 150) }, (_unused, i) => (
          <span key={i} className="bs-sheet__circle" />
        ))}
        {n > 150 && <span>{`+ ${String(n - 150)} more`}</span>}
      </div>
    </div>
  );
}

function facingsOf(bs: BsSection): { label: string; count: number | undefined }[] {
  switch (bs.kind) {
    case "fighter":
    case "small-craft":
      return [{ label: "Armor", count: bs.armorValue }];
    case "station":
      return ["Fore", "Aft", "Fore-Left", "Fore-Right", "Aft-Left", "Aft-Right"].map((label) => ({ label, count: bs.armorEachSide }));
    case "dropship": {
      // The book prints Fore, Side and Aft: the sheet has a left and a right side, each the printed Side value (Rulebook p. 6).
      const fore = bs.armor?.["Fore"] ?? bs.armor?.["Nose"];
      return [
        { label: "Fore", count: fore },
        { label: "Left Side", count: bs.armor?.["Side"] },
        { label: "Right Side", count: bs.armor?.["Side"] },
        { label: "Aft", count: bs.armor?.["Aft"] },
      ];
    }
    default: {
      // A page that prints sections of its own (a magazine eight): one row for each, in print order.
      if (bsHasPrintedSections(bs)) return Object.entries(bs.armor ?? {}).map(([label, count]) => ({ label, count }));
      const fore = bs.armor?.["Fore"] ?? bs.armor?.["Nose"];
      return [
        { label: "Fore", count: fore },
        { label: "Fore-Left", count: bs.armor?.["Fore-Side"] },
        { label: "Fore-Right", count: bs.armor?.["Fore-Side"] },
        { label: "Aft-Left", count: bs.armor?.["Aft-Side"] },
        { label: "Aft-Right", count: bs.armor?.["Aft-Side"] },
        { label: "Aft", count: bs.armor?.["Aft"] },
      ];
    }
  }
}

export default function BattleSpaceSheet({ record }: { record: AeroRecord }) {
  const bs = record.bs;
  if (bs === undefined) return null;
  const title = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed unit";
  const mounts = bs.kind === "fighter" || bs.kind === "small-craft";
  const ship = bs.kind !== "fighter" && bs.kind !== "small-craft";
  const facings = facingsOf(bs);
  return (
    <article className="bs-sheet" aria-label={`BattleSpace record sheet of ${title}`}>
      <header className="bs-sheet__head">
        <h2>{title}</h2>
        <p>
          {[BS_KIND_NAME[bs.kind], bs.type, bs.tech, record.year === null ? undefined : `introduced ${String(record.year)}`].filter((x) => x !== undefined && x !== "").join(" | ")}
        </p>
      </header>

      <section aria-labelledby="bs-sheet-unit" className="bs-sheet__block">
        <h3 id="bs-sheet-unit">Unit data</h3>
        <dl className="bs-figures">
          <div><dt>Mass</dt><dd>{`${String(record.tons)} tons`}</dd></div>
          {bs.kind !== "station" && <div><dt>Safe Thrust</dt><dd>{String(record.thrust.safe)}</dd></div>}
          {bs.kind !== "station" && <div><dt>Maximum Thrust</dt><dd>{bs.maxThrust === undefined ? "-" : String(bs.maxThrust)}</dd></div>}
          <div><dt>Fuel</dt><dd>{`${String(record.fuelTons)} tons${bs.fuelPoints === undefined ? "" : ` (${String(bs.fuelPoints)} thrust points)`}`}</dd></div>
          {bs.tonsPerBurnDay !== undefined && <div><dt>Tons a burn-day</dt><dd>{String(bs.tonsPerBurnDay)}</dd></div>}
          {bs.stationKeeping !== undefined && <div><dt>Station-keeping thrust</dt><dd>{bs.stationKeeping}</dd></div>}
          {bs.sailIntegrity !== undefined && <div><dt>Sail integrity</dt><dd>{String(bs.sailIntegrity)}</dd></div>}
          {bs.kfDriveIntegrity !== undefined && <div><dt>K-F drive integrity</dt><dd>{String(bs.kfDriveIntegrity)}</dd></div>}
          {bs.energyBanks !== undefined && <div><dt>Energy banks</dt><dd>{String(bs.energyBanks)}</dd></div>}
          {ship && record.crew !== undefined && <div><dt>Crew</dt><dd>{String(record.crew)}</dd></div>}
          {bs.passengers !== undefined && <div><dt>Passengers</dt><dd>{String(bs.passengers)}</dd></div>}
          {bs.troops !== undefined && <div><dt>Troops</dt><dd>{String(bs.troops)}</dd></div>}
          {bs.marinePoints !== undefined && <div><dt>Marine points</dt><dd>{String(bs.marinePoints)}</dd></div>}
        </dl>
        <p className="bs-sheet__write">Thrust in use ______ Velocity ______ Fuel left ______</p>
      </section>

      <section aria-labelledby="bs-sheet-weapons" className="bs-sheet__block">
        <h3 id="bs-sheet-weapons">Weapon data</h3>
        {bs.weaponsEachArc !== undefined && <p>{`The same in each of ${String(bs.weaponsEachArc)} arcs.`}</p>}
        {bs.weapons.length === 0 ? (
          <p>No weapons.</p>
        ) : (
          <div className="bs-sheet__scroll" role="region" aria-label="Weapon data table" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Arc</th>
                <th scope="col">Class</th>
                <th scope="col">Heat</th>
                <th scope="col">Short</th>
                <th scope="col">Medium</th>
                <th scope="col">Long</th>
                <th scope="col">Extreme</th>
                {mounts && <th scope="col">Mounts</th>}
                {bs.kind === "warship" && <th scope="col">FTR</th>}
              </tr>
            </thead>
            <tbody>
              {bs.weapons.map((line, index) => (
                <tr key={index}>
                  <th scope="row">{line.arc}</th>
                  <td>{line.weaponClass}</td>
                  <td>{dash(line.heat)}</td>
                  <td>{dash(line.s)}</td>
                  <td>{dash(line.m)}</td>
                  <td>{dash(line.l)}</td>
                  <td>{dash(line.e)}</td>
                  {mounts && <td>{line.mounts === undefined ? "-" : String(line.mounts)}</td>}
                  {bs.kind === "warship" && <td>{line.ftr === true ? "Y" : ""}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
        {bs.alternate !== undefined && bs.alternate.length > 0 && (
          <>
            <h4>Alternate configuration</h4>
            <table>
              <tbody>
                {bs.alternate.map((line, index) => (
                  <tr key={index}>
                    <th scope="row">{line.arc}</th>
                    <td>{line.weaponClass}</td>
                    <td>{dash(line.heat)}</td>
                    <td>{dash(line.s)}</td>
                    <td>{dash(line.m)}</td>
                    <td>{dash(line.l)}</td>
                    <td>{dash(line.e)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      <section aria-labelledby="bs-sheet-armor" className="bs-sheet__block">
        <h3 id="bs-sheet-armor">Armor data</h3>
        {facings.map((facing) => (
          <Boxes key={facing.label} label={facing.label} count={facing.count} />
        ))}
        <Sinks count={bs.heatSinks} />
      </section>

      {ship && (bs.cargoBays?.length ?? 0) > 0 && (
        <section aria-labelledby="bs-sheet-cargo" className="bs-sheet__block">
          <h3 id="bs-sheet-cargo">Cargo</h3>
          {bs.cargoTons !== undefined && <p>{`${String(bs.cargoTons)} tons`}</p>}
          <ul>
            {bs.cargoBays?.map((bay) => (
              <li key={bay.number}>{`Bay ${String(bay.number)}: ${bay.text}${bay.doors === undefined ? "" : `, ${String(bay.doors)} ${bay.doors === 1 ? "door" : "doors"}`}`}</li>
            ))}
          </ul>
        </section>
      )}

      {ship && (
        <section
          aria-labelledby="bs-sheet-critical"
          className="bs-sheet__block"
        >
          <h3 id="bs-sheet-critical">Critical damage data</h3>
          {bs.kind === "dropship" ? (
            <BattleSpaceTemplate />
          ) : (
            <p>
              {`The Rulebook gives each class of ship its own critical damage template on its record sheet (p. 6). Only the DropShip's box is printed where our copy of the book shows one (p. 21); the ${BS_KIND_NAME[bs.kind].toLowerCase()} box is not, so none is drawn here.`}
            </p>
          )}
        </section>
      )}

      <section aria-labelledby="bs-sheet-velocity" className="bs-sheet__block">
        <h3 id="bs-sheet-velocity">Velocity and altitude record</h3>
        <table className="bs-sheet__velocity">
          <thead>
            <tr>
              <th scope="col">Turn</th>
              <th scope="col">Speed</th>
              <th scope="col">Altitude</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 10 }, (_unused, i) => (
              <tr key={i}>
                <th scope="row">{i + 1}</th>
                <td />
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </article>
  );
}
