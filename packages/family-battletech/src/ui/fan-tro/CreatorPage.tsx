// A maker whose work we have in full: who they are, their terms, and their units, gear and rules.
import { EntryPage } from "@salvage-rights/shared";
import { Link, useSearchParams } from "react-router";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { CREATORS_PAGE, FAN_UNITS_PAGE, GEAR_PAGE, RULES_PAGE } from "./archaeology";
import { CREATOR_ROWS, PLEIADES, TEAM } from "./fan-lists";
import NotFound from "./NotFound";
import { PLEIADES_RIGHTS } from "./PleiadesParts";
import "../classic.scss";
import "./fan-tro.scss";

const BACK = { to: CREATORS_PAGE, label: "By creator" };
const listOf = (page: string, maker: string): string => `${page}?maker=${encodeURIComponent(maker)}`;
const CREATORS = {
  pleiades: {
    about:
      "Homebrew equipment and ready-made designs from the r/NormalBattletech posts by u/PleiadesMechworks. The Classic BattleTech home offers the same designs as ready-made units under the two current editions.",
    rights: PLEIADES_RIGHTS,
    links: [
      { name: "Units", to: listOf(FAN_UNITS_PAGE, PLEIADES) },
      { name: "Equipment", to: listOf(GEAR_PAGE, PLEIADES) },
    ],
  },
  team: {
    about: SALVAGE_RIGHTS_PUBLISHER.intro,
    rights: SALVAGE_RIGHTS_PUBLISHER.licence,
    links: [
      { name: "Units", to: listOf(FAN_UNITS_PAGE, TEAM) },
      { name: "Rules", to: listOf(RULES_PAGE, TEAM) },
    ],
  },
} as const;

export default function CreatorPage() {
  const [params] = useSearchParams();
  const id = params.get("id");
  if (id !== "pleiades" && id !== "team") return <NotFound back={BACK} what="creator" />;
  const { about, rights, links } = CREATORS[id];
  const row = CREATOR_ROWS.find((one) => one.id === id);
  return (
    <EntryPage
      back={BACK}
      title={row?.name ?? id}
      line={row?.meta ?? ""}
      actions={links.map(({ name, to }) => (
        <Link key={name} className="bt-button" to={to}>
          {name}
        </Link>
      ))}
      source={<p>{rights}</p>}
    >
      <p>{about}</p>
    </EntryPage>
  );
}
