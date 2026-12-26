// The front page of the BattleTech section: the games to play, and the four other areas with the ways into them.
import { useEffect, useId, useState } from "react";
import { Link } from "react-router";
import { loadSettings, openStore } from "@salvage-rights/shared";
import { GAME_ART } from "../../artwork/games";
import { battletechImage } from "../../artwork/images";
import { AS_CAMPAIGNS } from "../campaign/routes";
import { homeHref, mordelHref } from "../classicTypes";
import { AERO_HOME } from "../aero/routes";
import { PERSONNEL_PAGE, RULES_PAGE } from "../fan-tro/archaeology";
import { RPG_HOME } from "../rpg/routes";
import { FAN_PARTS, ROLE_PLAYING_PAGE, RULES_AREA_PAGE, WORKSHOP_PAGE } from "./areas";
import type { NavItem } from "./areas";

const GAMES = [
  { id: "classic", name: "Classic BattleTech", note: "Map board, shared table, record sheets" },
  { id: "alpha-strike", name: "Alpha Strike", note: "Cards, forces, table tracker" },
  { id: "aces", name: "Aces", note: "Solo and co-op against the app" },
  { id: "aerotech", name: "AeroTech", note: "Fighters to WarShips" },
  { id: "gothic", name: "Gothic", note: "'Mechs and Abominations" },
  { id: "succession-wars", name: "Succession Wars", note: "War room and war packs" },
] as const;

interface Area {
  readonly name: string;
  readonly line: string;
  readonly picture: string;
  /** The games of the manifest it is made of: hidden with them. None: always shown. */
  readonly games: readonly string[];
  readonly links: readonly NavItem[];
}
const AREAS: readonly Area[] = [
  {
    name: "Workshop",
    line: "Build a unit, or bring one in from another tool.",
    picture: "family-tile",
    games: ["classic", "aerotech"],
    links: [
      { name: "'Mechs", to: homeHref("mech") },
      { name: "Vehicles", to: homeHref("vehicle") },
      { name: "Aerospace", to: AERO_HOME },
      { name: "Import", to: mordelHref("mech") },
      { name: "All kinds", to: WORKSHOP_PAGE },
    ],
  },
  {
    name: "Role-playing and campaigns",
    line: "Six role-playing books and campaign play.",
    picture: "mechwarrior-rpg",
    games: ["mechwarrior-rpg", "campaign-play"],
    links: [
      { name: "MechWarrior", to: RPG_HOME },
      { name: "Campaigns", to: AS_CAMPAIGNS },
      { name: "Personnel gear", to: PERSONNEL_PAGE },
      { name: "All", to: ROLE_PLAYING_PAGE },
    ],
  },
  { name: "Fan TROs", line: "Units, gear, battles and stories the community made.", picture: "fan-units", games: ["fan-tros"], links: FAN_PARTS },
  {
    name: "Rules",
    line: "Play aids, unit rules and fan rules.",
    picture: "fan-rules",
    games: [],
    links: [
      { name: "Play aids and unit rules", to: RULES_AREA_PAGE },
      { name: "Fan rules", to: RULES_PAGE },
    ],
  },
];

/** The BattleTech games the player hid in Settings. */
function useHidden(): readonly string[] {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  useEffect(() => {
    let here = true;
    openStore("host")
      .then(loadSettings)
      .then(
        ({ hiddenGames }) => {
          if (here) setHidden(hiddenGames.flatMap((game) => (game.startsWith("battletech/") ? [game.slice("battletech/".length)] : [])));
        },
        () => undefined, // Without the settings nothing is hidden.
      );
    return () => {
      here = false;
    };
  }, []);
  return hidden;
}

function AreaPanel({ name, line, picture, links }: Area) {
  const id = useId();
  return (
    <section className="bt-front__area" aria-labelledby={id}>
      <img src={battletechImage(picture).src} alt="" width={104} height={104} />
      <div>
        <h2 id={id}>{name}</h2>
        <p>{line}</p>
        <ul>
          {links.map((link) => (
            <li key={link.name}>
              <Link to={link.to}>{link.name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function FrontPage() {
  const hidden = useHidden();
  return (
    <div className="sr-page bt-hub">
      <h1>BattleTech</h1>
      <p className="bt-hub__line">Choose a game to play, or go straight to the tools.</p>
      <div className="bt-front">
        <div>
          <ul className="bt-front__games" aria-label="Games">
            {GAMES.filter(({ id }) => !hidden.includes(id)).map(({ id, name, note }) => (
              <li key={id}>
                <Link className="bt-front__game" to={`/battletech/${id}/home`}>
                  <img src={GAME_ART[id]?.artwork.src} alt="" width={800} height={600} />
                  <span className="bt-front__name">{name}</span> <span className="bt-front__note">{note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="bt-front__soon">Coming next: Nova Combat</p>
        </div>
        <div className="bt-front__areas">
          {AREAS.filter(({ games }) => games.length === 0 || games.some((game) => !hidden.includes(game))).map((area) => (
            <AreaPanel key={area.name} {...area} />
          ))}
        </div>
      </div>
    </div>
  );
}
