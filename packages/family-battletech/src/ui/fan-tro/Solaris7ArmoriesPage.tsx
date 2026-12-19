// The armories of the old Solaris7 site as tiles, with a name and kind filter. Only the first tiles are drawn until "Show more" is pressed.
import { Link } from "react-router";
import { ARMORY_TYPES, SOLARIS7_ARMORIES } from "../../data/solaris7-armories";
import { SOLARIS7_HOME } from "./archaeology";
import { ARMORY_BLURB, armoriesState, armoryHref, armoryMeta, armoryName, armoryOwner, armoryState, armoryTotalLine, armoryTotals, armoryTypes } from "./armories";
import { BayEmblem } from "./ArchaeologyTiles";
import Solaris7MechRules from "./Solaris7MechRules";
import Solaris7VehicleRules from "./Solaris7VehicleRules";
import TileBrowser from "./TileBrowser";
import type { BrowsableTile } from "./TileBrowser";
import { StateMark } from "./WiringMark";
import { OwnersNote } from "./OwnersNote";
import "../classic.scss";
import "./fan-tro.scss";

const TILES: readonly BrowsableTile[] = SOLARIS7_ARMORIES.map((row) => ({
  id: row[0],
  to: armoryHref(row[0]),
  name: armoryName(row),
  meta: `${armoryOwner(row)} · ${armoryMeta(row)}`,
  emblem: <BayEmblem author={armoryName(row)} state={armoryState(row)} />,
  state: armoryState(row),
  search: `${armoryName(row)} ${armoryOwner(row)}`.toLowerCase(),
  kinds: armoryTypes(row).map(([type]) => type),
}));

export default function Solaris7ArmoriesPage() {
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={SOLARIS7_HOME}>
        <span aria-hidden="true">&larr; </span>Solaris7
      </Link>
      <div className="ft-headed">
        <h1 id="ft-armories-title">Armories from the old site</h1>
        <StateMark state={armoriesState()} />
      </div>
      <p>{ARMORY_BLURB}</p>
      <p>
        <strong>{armoryTotalLine(armoryTotals())}</strong>
      </p>
      <TileBrowser
        tiles={TILES}
        kinds={ARMORY_TYPES}
        labelledBy="ft-armories-title"
        nameLabel="Find an armory by name or owner"
        kindLabel="Show armories with"
        noun="armories"
        pageSize={60}
      />
      <Solaris7MechRules />
      <Solaris7VehicleRules />
      <OwnersNote />
    </div>
  );
}
