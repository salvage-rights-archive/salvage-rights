// The Archaeology-TRO on the Fan TROs page: a family card of its own, with a tile for each dead fan site it was dug out of.
// Each tile opens that site's own page (ArchaeologySitePage.tsx, Solaris7Page.tsx).
import { ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import { SOLARIS7_BAYS, SOLARIS7_META } from "../../data/solaris7-bays";
import { SOLARIS7_HOME, SOLARIS7_WORK_COUNT, siteBuilt, siteHref, solaris7Built } from "./archaeology";
import { BuiltMark, SiteEmblem, Tiles } from "./ArchaeologyTiles";
import type { TileItem } from "./ArchaeologyTiles";

const TILES: readonly TileItem[] = [
  ...ARCHAEOLOGY_SITES.map((site) => ({
    id: site.id,
    to: siteHref(site.id),
    name: site.title,
    meta: site.meta,
    emblem: <SiteEmblem id={site.id} built={siteBuilt(site)} />,
    built: siteBuilt(site),
  })),
  {
    id: "solaris7",
    to: SOLARIS7_HOME,
    name: SOLARIS7_META.title,
    meta: `Dead site · ${String(SOLARIS7_BAYS.length)} author bays · ${String(SOLARIS7_WORK_COUNT)} works`,
    emblem: <SiteEmblem id="solaris7" built={solaris7Built()} />,
    built: solaris7Built(),
  },
];
/** The whole family is built when every site in it is. */
const FAMILY_BUILT = TILES.every((tile) => tile.built === true);

export default function ArchaeologyTro() {
  return (
    <section className="ft-family" aria-labelledby="ft-tro-archaeology-title">
      <h2 className="ft-family__name" id="ft-tro-archaeology-title">
        Archaeology-TRO
        {FAMILY_BUILT && <BuiltMark />}
      </h2>
      <p className="ft-family__blurb">
        Fan work dug out of dead BattleTech sites, each site kept apart under its own name. Open a site to see who posted
        its work, when, and what was saved.
      </p>
      <Tiles items={TILES} labelledBy="ft-tro-archaeology-title" />
      <p className="bt-hint">
        Archived for provenance. These sites did not grant permission for reuse; the rules, designs and text remain their
        authors'.
      </p>
    </section>
  );
}
