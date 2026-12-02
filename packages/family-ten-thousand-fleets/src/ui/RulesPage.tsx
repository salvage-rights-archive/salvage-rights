// The rules reference. Every table is rendered from the same constants the engine uses, so a corrected number shows
// here and in play together, with no second copy to drift.
import { ARMOUR_TYPES, WEAPONS } from "../rules/catalog";
import { GROUND_BANDS, SPACE_BANDS } from "../rules/ranges";
import { arcLabel, GROUND_ARCS, SPACE_ARCS } from "../rules/arcs";
import { terrainFor } from "../data/terrain";
import { FORMATION_SIZE } from "../data/formations";
import { SCENARIOS } from "../data/scenarios";
import { PILOT_RACES, PSYCHIC_POWERS } from "../data/pilots";
import { THREATS } from "../rules/threats";
import {
  indirectTargetNumber,
  indirectWeapons,
  isArtillery,
} from "../rules/support";
import { CRITICAL_EFFECT } from "../rules/critical";
import { hitsToOpen } from "../rules/calibration";
import {
  CLUSTER_COLUMNS,
  CLUSTER_TABLE,
  isClusterWeapon,
} from "../rules/cluster";
import {
  GUNNERY_LEVELS,
  HIT_MODIFIERS,
  TO_HIT_TABLE,
} from "../rules/hit-charts";
import {
  MORALE_EFFECT,
  MORALE_LABEL,
  QUALITY_MORALE,
  REACTION_DETAIL,
  REACTION_LABEL,
  moraleTarget,
  type MoraleState,
} from "../rules/morale";
import type { Quality } from "../rules/types";

const signed = (value: number): string =>
  value > 0 ? `+${String(value)}` : String(value);

const CLUSTER_WEAPONS = WEAPONS.filter(isClusterWeapon);

const STRESS_WEAPONS = [
  "light-laser",
  "medium-laser",
  "heavy-laser",
  "railgun",
  "naval-laser",
];
const STRESS_DRS = [4, 6, 9, 12, 16];

const bandText = (maxKm: number): string =>
  maxKm === Number.POSITIVE_INFINITY
    ? "beyond"
    : maxKm >= 1000
      ? `${String(maxKm / 1000)} thousand km`
      : `${String(maxKm)} km`;

function BandTable({
  title,
  rows,
}: {
  readonly title: string;
  readonly rows: typeof GROUND_BANDS;
}) {
  return (
    <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope="col">Band</th>
          <th scope="col">Up to</th>
          <th scope="col">Target modifier</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.band}>
            <th scope="row">{row.band}</th>
            <td>{bandText(row.maxKm)}</td>
            <td>+{String(row.modifier)}</td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}

export default function RulesPage() {
  return (
    <div className="sr-page tkf">
      <h1>Tacticalis rules reference</h1>
      <p className="tkf-lead">
        Every attack, Piloting action and opposed test uses 2D6. This page is
        the table's copy of the numbers the app uses; the full rules are in the
        game's rulebook.
      </p>

      <section className="tkf-section" aria-labelledby="tkf-check">
        <h2 id="tkf-check">The check</h2>
        <p>
          Roll 2D6 against{" "}
          <strong>8 + range band + target movement + cover − Gunnery</strong>,
          kept between 2 and 12. A natural 2 always fails; a natural 12 always
          hits. Gunnery runs 1 (green) to 6 (elite); the default pilot is 4.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-battle">
        <h2 id="tkf-battle">Battle sequence</h2>
        <ol className="tkf-list">
          <li>
            <strong>Scenario.</strong> Choose a map, deployment zones, objectives
            and a turn limit. The four starters below are ready to play.
          </li>
          <li>
            <strong>Initiative.</strong> Each side rolls 2D6 and adds its best
            quality (green −1, regular 0, veteran +1, elite +2). The higher total
            acts first; a tie keeps the side that already had it. Pass the
            initiative when that side has finished its activations.
          </li>
          <li>
            <strong>Movement.</strong> A ground unit gets one MP per 18 km/h,
            rounded up, with a floor of one; a spacecraft spends thrust. Entering
            a hex costs the terrain&apos;s MP. A unit may move and fire before it is
            marked done, and every unit resets at the start of a new turn.
          </li>
          <li>
            <strong>Attack.</strong> Choose a target and facing, pay ammunition or
            battery, roll the check, then compare AP with AV. The console applies
            the damage, critical, suppression check and cluster result.
          </li>
          <li>
            <strong>End.</strong> Mark the counters, check the objectives, and
            hand the turn over. The scenario&apos;s turn limit is the clock.
          </li>
        </ol>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Starter scenarios</caption>
          <thead>
            <tr>
              <th scope="col">Scenario</th>
              <th scope="col">Map</th>
              <th scope="col">Turns</th>
              <th scope="col">Budget</th>
              <th scope="col">Teaches</th>
            </tr>
          </thead>
          <tbody>
            {SCENARIOS.map((scenario) => (
              <tr key={scenario.id}>
                <th scope="row">{scenario.name}</th>
                <td>
                  {scenario.mapColumns}×{scenario.mapRows} · {scenario.hexKm} km
                </td>
                <td>{scenario.turnLimit}</td>
                <td>{scenario.budget}</td>
                <td>{scenario.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-to-hit">
        <h2 id="tkf-to-hit">To-hit chart</h2>
        <p>
          Read the number 2D6 must reach for the band and the pilot&apos;s
          Gunnery. Movement and cover are added to the band&apos;s modifier
          before the number is clamped between 2 and 12; the range table below
          says how far each band reaches on the ground and in space.
        </p>
        <div>
          <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
            <caption>Target number to hit (2D6)</caption>
            <thead>
              <tr>
                <th scope="col">Band</th>
                <th scope="col">Modifier</th>
                {GUNNERY_LEVELS.map((gunnery) => (
                  <th scope="col" key={gunnery}>
                    Gunnery {String(gunnery)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TO_HIT_TABLE.map((row) => (
                <tr key={row.band}>
                  <th scope="row">{row.band}</th>
                  <td>+{String(row.modifier)}</td>
                  {row.targets.map((target, index) => (
                    <td key={GUNNERY_LEVELS[index]}>{String(target)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
        <ul className="tkf-list">
          {HIT_MODIFIERS.map((modifier) => (
            <li key={modifier.id}>
              <strong>{modifier.name}</strong> — {modifier.value}
            </li>
          ))}
        </ul>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-range">
        <h2 id="tkf-range">Range</h2>
        <div className="tkf-tables">
          <BandTable title="Ground bands" rows={GROUND_BANDS} />
          <BandTable title="Space bands" rows={SPACE_BANDS} />
        </div>
        <p className="tkf-hint">
          A weapon must also be inside its own effective range, not merely
          inside the band.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-damage">
        <h2 id="tkf-damage">Damage</h2>
        <p>
          Each facing has a defensive rating (AV) and an integrity track. A
          weapon whose rating (AP) reaches the AV gets through and takes
          integrity; a lower AP wears 0.1 AV off that facing instead. A
          penetrating hit with damage 2 or more, or a margin of 5 or more, rolls
          a critical.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Critical table (2D6)</caption>
          <thead>
            <tr>
              <th scope="col">Roll</th>
              <th scope="col">Effect</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">2–3</th>
              <td>Weapon destroyed</td>
            </tr>
            <tr>
              <th scope="row">4–5</th>
              <td>Mobility hit</td>
            </tr>
            <tr>
              <th scope="row">6–7</th>
              <td>Sensors</td>
            </tr>
            <tr>
              <th scope="row">8</th>
              <td>Power</td>
            </tr>
            <tr>
              <th scope="row">9–10</th>
              <td>Crew</td>
            </tr>
            <tr>
              <th scope="row">11–12</th>
              <td>Catastrophic</td>
            </tr>
          </tbody>
        </table></div>
        <ul className="tkf-list">
          {Object.entries(CRITICAL_EFFECT).map(([effect, text]) => (
            <li key={effect}>
              <strong>
                {effect.charAt(0).toUpperCase() + effect.slice(1)}
              </strong>{" "}
              — {text}
            </li>
          ))}
        </ul>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Hits to open a facing (AV − AP)</caption>
          <thead>
            <tr>
              <th scope="col">Weapon</th>
              {STRESS_DRS.map((dr) => (
                <th scope="col" key={dr}>
                  AV {String(dr)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STRESS_WEAPONS.map((id) => {
              const weapon = WEAPONS.find((entry) => entry.id === id);
              if (!weapon) return null;
              return (
                <tr key={id}>
                  <th scope="row">{weapon.name}</th>
                  {STRESS_DRS.map((dr) => {
                    const hits = hitsToOpen(weapon.ap, dr);
                    return (
                      <td key={dr}>
                        {hits === 0 ? "opens at once" : String(hits)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          A stripping hit lowers the facing by one. Equal or higher ratings open
          it at once, so this table is the playtest dial: raise AV to slow the
          fight down, lower it to speed it up.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-cluster">
        <h2 id="tkf-cluster">Cluster hits</h2>
        <p>
          A missile salvo is several warheads, not one lump. After a
          penetrating hit, roll 2D6 on the cluster chart: the result says how
          many of the salvo&apos;s cluster groups land. Damage is the
          weapon&apos;s listed full-salvo damage split across the groups that
          land, rounded up, and a hit always does at least one point. A hit that
          only stresses the armour does not roll clusters.
        </p>
        <div>
          <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
            <caption>Clusters that land (2D6)</caption>
            <thead>
              <tr>
                <th scope="col">Roll</th>
                {CLUSTER_COLUMNS.map((size) => (
                  <th scope="col" key={size}>
                    {String(size)} clusters
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CLUSTER_TABLE.map((row) => (
                <tr key={row.roll}>
                  <th scope="row">{row.roll}</th>
                  {row.hits.map((hits, index) => (
                    <td key={CLUSTER_COLUMNS[index]}>{String(hits)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Cluster weapons</caption>
          <thead>
            <tr>
              <th scope="col">Weapon</th>
              <th scope="col">Full-salvo damage</th>
              <th scope="col">Clusters</th>
              <th scope="col">One cluster</th>
            </tr>
          </thead>
          <tbody>
            {CLUSTER_WEAPONS.map((weapon) => (
              <tr key={weapon.id}>
                <th scope="row">{weapon.name}</th>
                <td>{String(weapon.damage)}</td>
                <td>{String(weapon.cluster)}</td>
                <td>
                  {String(Math.max(1, Math.ceil(weapon.damage / weapon.cluster)))}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          Rocket artillery and other barrages deliver their listed damage to
          every unit in the hex; the cluster chart is for direct fire, where a
          salvo can be seen to land or miss. A critical is rolled once per
          attack, from the damage the clusters actually did.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-arcs">
        <h2 id="tkf-arcs">Facings and arcs</h2>
        <p>
          The table game uses three facings for every unit:{" "}
          {GROUND_ARCS.map(arcLabel).join(", ")}. A warship may use its six
          space arcs instead: {SPACE_ARCS.map(arcLabel).join(", ")}. A record
          carries only the arcs its sheet prints.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-weapons">
        <h2 id="tkf-weapons">Weapons</h2>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Starting catalogue</caption>
          <thead>
            <tr>
              <th scope="col">Weapon</th>
              <th scope="col">AP</th>
              <th scope="col">Damage</th>
              <th scope="col">Mass (t)</th>
              <th scope="col">Ground / space range</th>
              <th scope="col">Battery</th>
              <th scope="col">Ammo per tonne</th>
            </tr>
          </thead>
          <tbody>
            {WEAPONS.map((weapon) => (
              <tr key={weapon.id}>
                <th scope="row">{weapon.name}</th>
                <td>{String(weapon.ap)}</td>
                <td>{String(weapon.damage)}</td>
                <td>{String(weapon.mass)}</td>
                <td>
                  {weapon.rangeKm.ground === undefined
                    ? "—"
                    : bandText(weapon.rangeKm.ground)}{" "}
                  /{" "}
                  {weapon.rangeKm.space === undefined
                    ? "—"
                    : bandText(weapon.rangeKm.space)}
                </td>
                <td>{weapon.battery ?? "—"}</td>
                <td>{weapon.ammoPerTon ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-armour">
        <h2 id="tkf-armour">Armour</h2>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Armour types</caption>
          <thead>
            <tr>
              <th scope="col">Type</th>
              <th scope="col">Tonnes per AV</th>
              <th scope="col">Maximum AV per facing</th>
            </tr>
          </thead>
          <tbody>
            {ARMOUR_TYPES.map((armour) => (
              <tr key={armour.id}>
                <th scope="row">{armour.name}</th>
                <td>{String(armour.massPerAv)}</td>
                <td>{String(armour.maxAv)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-build">
        <h2 id="tkf-build">Construction</h2>
        <p>
          Every class spends a mass budget in tonnes on a chassis, armour,
          weapons, batteries, fuel and 5% support. The parts may use less than
          the budget, never more. Requisition is the table's price: mass and
          weapons and armour for ground units, a fleet scale for spacecraft,
          times the crew's quality.
        </p>
        <p>
          Infantry are organised in squads of {String(FORMATION_SIZE)}; aircraft
          and spacecraft in flights of {String(FORMATION_SIZE)}. A formation
          under strength is legal and is marked incomplete.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-terrain">
        <h2 id="tkf-terrain">Terrain</h2>
        <p>
          Terrain adds its cover to the attacker's target number and sets what
          one hex costs to enter. Space terrain does the same for a fleet
          action.
        </p>
        <div className="tkf-tables">
          {(["ground", "space"] as const).map((environment) => (
            <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table" key={environment}>
              <caption>
                {environment === "ground" ? "Ground terrain" : "Space terrain"}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Terrain</th>
                  <th scope="col">Cover</th>
                  <th scope="col">MP per hex</th>
                  <th scope="col">Blocks sight</th>
                </tr>
              </thead>
              <tbody>
                {terrainFor(environment).map((terrain) => (
                  <tr key={terrain.id}>
                    <th scope="row">{terrain.name}</th>
                    <td>+{String(terrain.cover)}</td>
                    <td>{String(terrain.moveCost)}</td>
                    <td>{terrain.blocksLineOfSight ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          ))}
        </div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-pilots">
        <h2 id="tkf-pilots">Pilots and psychics</h2>
        <p>
          Every pilot has base Gunnery and Piloting, whatever else is in play. A
          pilot flies only the classes its race flies. A psychic has one power
          per game and cannot take cybernetics; a cybernetic adds to a base
          skill. The role-playing layer is optional and adds skills and edges on
          top of the base record.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Racial traits (proposal)</caption>
          <thead>
            <tr>
              <th scope="col">People</th>
              <th scope="col">Trait</th>
              <th scope="col">Effect</th>
            </tr>
          </thead>
          <tbody>
            {PILOT_RACES.flatMap((race) =>
              race.traits.map((trait) => (
                <tr key={trait.id}>
                  <th scope="row">{race.name}</th>
                  <td>{trait.name}</td>
                  <td>{trait.effect}</td>
                </tr>
              )),
            )}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          A Navigator is the exception: a Guild bridge officer who keeps one
          power, takes no implants, and cannot pilot a unit.
        </p>
        <ul className="tkf-list">
          {PSYCHIC_POWERS.map((power) => (
            <li key={power.id}>
              <strong>{power.name}</strong> — {power.effect}
            </li>
          ))}
        </ul>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-threats">
        <h2 id="tkf-threats">Threats</h2>
        <p>
          Four kinds of enemy, all proposal. A threat that can be attacked
          carries facings and is resolved with the same attack rules; a threat
          with no body is a scenario piece.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Threat catalogue</caption>
          <thead>
            <tr>
              <th scope="col">Threat</th>
              <th scope="col">Kind</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            {THREATS.map((threat) => (
              <tr key={threat.id}>
                <th scope="row">{threat.name}</th>
                <td>{threat.kind}</td>
                <td>{threat.traits.map((trait) => trait.name).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-support">
        <h2 id="tkf-support">Support weapons and artillery</h2>
        <p>
          Mortars and guns fire at a hex, not a facing. An indirect shot is{" "}
          {String(indirectTargetNumber(0))} against a blind medium target,
          reduced to {String(indirectTargetNumber(0, 2, 2))} by two spotters and
          two ranging shots. Inside a weapon&apos;s minimum range it cannot fire
          at all; a miss scatters 1D6 hexes and hits nothing.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Indirect and support weapons (proposal)</caption>
          <thead>
            <tr>
              <th scope="col">Weapon</th>
              <th scope="col">AP</th>
              <th scope="col">Damage</th>
              <th scope="col">Range</th>
              <th scope="col">Minimum</th>
              <th scope="col">Role</th>
            </tr>
          </thead>
          <tbody>
            {indirectWeapons().map((weapon) => (
              <tr key={weapon.id}>
                <th scope="row">{weapon.name}</th>
                <td>{String(weapon.ap)}</td>
                <td>{String(weapon.damage)}</td>
                <td>{String(weapon.rangeKm.ground ?? 0)} km</td>
                <td>
                  {weapon.minRangeKm === undefined
                    ? "—"
                    : `${String(weapon.minRangeKm)} km`}
                </td>
                <td>
                  {isArtillery(weapon) ? "Off-table barrage" : "Indirect fire"}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          Suppression: a hit from a squad automatic weapon or heavy machine gun
          forces a morale check at 8 + its damage (9 for a heavy machine gun),
          whether or not it penetrated. Artillery is called at the start of a
          turn and lands at the end of it; a scenario sets the battery budget.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-reaction">
        <h2 id="tkf-reaction">Reaction</h2>
        <p>
          Before the first shot, roll 2D6 and add the situation&apos;s modifier.
          The result says how the other side opens; it does not take the choice
          away from the table. Green troops are −1, veterans +1, elites +2;
          being outnumbered is −2, already hurt is −1, and talking instead of
          shooting is +2.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>First contact (2D6 + situation modifier)</caption>
          <thead>
            <tr>
              <th scope="col">Total</th>
              <th scope="col">Reaction</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["2–3", "hostile"],
                ["4–5", "closes"],
                ["6–8", "watches"],
                ["9–10", "withdraws"],
                ["11–12", "ignores"],
              ] as const
            ).map(([range, band]) => (
              <tr key={band}>
                <th scope="row">{range}</th>
                <td>{REACTION_LABEL[band]}</td>
                <td>{REACTION_DETAIL[band]}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-morale">
        <h2 id="tkf-morale">Morale</h2>
        <p>
          A unit checks morale when it is suppressed, takes its first casualty,
          or is asked to do something its quality cannot carry. Roll 2D6 +
          quality against {String(moraleTarget(0))} + pressure; a suppression
          weapon&apos;s pressure is its damage. A success steadies a shaken
          unit, a failure by 1 or 2 shakes it, and a failure by 3 or more breaks
          it. A broken unit quits the field and does not rally this game. The
          Na&apos;xir and the Singularity&apos;s remote frames never check.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Quality modifier</caption>
          <thead>
            <tr>
              <th scope="col">Quality</th>
              <th scope="col">Modifier</th>
            </tr>
          </thead>
          <tbody>
            {(
              ["green", "regular", "veteran", "elite"] as readonly Quality[]
            ).map((quality) => (
              <tr key={quality}>
                <th scope="row">
                  {quality.charAt(0).toUpperCase() + quality.slice(1)}
                </th>
                <td>{signed(QUALITY_MORALE[quality])}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Nerve states</caption>
          <thead>
            <tr>
              <th scope="col">State</th>
              <th scope="col">Effect</th>
            </tr>
          </thead>
          <tbody>
            {(
              ["steady", "shaken", "broken"] as readonly MoraleState[]
            ).map((state) => (
              <tr key={state}>
                <th scope="row">{MORALE_LABEL[state]}</th>
                <td>{MORALE_EFFECT[state]}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
