// The Fan TROs home: a tile for each kind of fan-made content, with how much of it there is. A kind with nothing in it has no tile.
import { LauncherPage } from "@salvage-rights/shared";
import type { LauncherTile } from "@salvage-rights/shared";
import { battletechImage } from "../../artwork/images";
import { CREATORS_PAGE, FANZINES_PAGE, FAN_SEARCH_PAGE, FAN_UNITS_PAGE, GEAR_PAGE, LIVE_FICTION_PAGE, PLANETS_PAGE, RULES_PAGE, SCENARIOS_PAGE, SITES_PAGE } from "./archaeology";
import { FAN_SYSTEM_COUNT } from "../../data/fan-planets";
import { CREATOR_ROWS, FANZINE_ROWS, FICTION_ROWS, GEAR_COUNT, RULE_ROWS, SCENARIO_ROWS, SITE_ROWS, UNIT_ROWS } from "./fan-lists";
import { MarkKey } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const tile = (id: string, to: string, name: string, picture: string, n: number, noun: string): LauncherTile => ({ id, to, name, picture: battletechImage(picture).src, note: `${n.toLocaleString("en-US")} ${noun}` });
const TILES: readonly LauncherTile[] = [
  tile("units", FAN_UNITS_PAGE, "Units", "fan-units", UNIT_ROWS.length, "chassis"),
  tile("gear", GEAR_PAGE, "Gear", "fan-gear", GEAR_COUNT, "items"),
  tile("rules", RULES_PAGE, "Rules", "fan-rules", RULE_ROWS.length, "write-ups"),
  tile("scenarios", SCENARIOS_PAGE, "Scenarios", "fan-scenarios", SCENARIO_ROWS.length, "battles"),
  tile("planets", PLANETS_PAGE, "Planets", "fan-maps", FAN_SYSTEM_COUNT, "star systems"),
  tile("fiction", LIVE_FICTION_PAGE, "Fiction", "fan-fiction", FICTION_ROWS.length, "works and more"),
  tile("fanzines", FANZINES_PAGE, "Fanzines", "fan-art-comics", FANZINE_ROWS.length, "magazines"),
  tile("sites", SITES_PAGE, "Recovered sites", "fan-sites", SITE_ROWS.length, "sites"),
  tile("creators", CREATORS_PAGE, "By creator", "fan-lore", CREATOR_ROWS.length, "makers"),
];

export default function FanTroHomePage() {
  return (
    <LauncherPage
      title="Fan TROs"
      line="Units, gear, rules, battles, planets and stories made by the community, kept under the name of their maker. None of it is OFFICIAL."
      band={battletechImage("fan-tros").src}
      search={{ label: "Search all the Fan TROs", to: FAN_SEARCH_PAGE }}
      tiles={TILES}
      about={
        <>
          <p>
            Fan technical readouts hold what BattleTech players made and posted. Some of it comes from sites that are gone: each piece says where it
            came from and where we found it. What is on a site still online is linked there, and we keep none of its text.
          </p>
          <p>A unit opens as a preview: nothing is saved until you press Save. Models of one chassis share an entry: choose the model inside it.</p>
          <p>The marks say how far a piece is built into the games:</p>
          <MarkKey />
        </>
      }
    />
  );
}
