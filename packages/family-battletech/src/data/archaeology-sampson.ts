// Sampson Mechanized Industries (Nic's BattleTech Page, infoweb.magi.com/~chopla/nicholas/): every page of the site the
// Wayback Machine kept, with its original address and archive copy, the history and design-philosophy text, and each design's
// own words. Generated from the 2026-12-17 crawl; the text is the authors' as printed (spelling included), reproduced with credit
// under the owner's ruling that the site shares its designs (see `ARCHAEOLOGY_SAMPSON_SHARING`). Mechanics are restated in
// our words elsewhere. Personal pages on the same host (Nic's home page, an HTML tutorial, family photos) are left out.

export interface SampsonPage {
  readonly file: string;
  readonly title: string;
  readonly holds: string;
  readonly originalUrl: string;
  readonly archiveUrl: string;
  /** The day the Wayback Machine first captured it (the capture `archiveUrl` names). */
  readonly archivedWhen: string;
  /** The day the page itself prints (its "Last Updated" line), where it prints one: an earlier date than the capture. */
  readonly printedWhen?: string;
  /** The page is where the site's equipment comes from: the site page lists it under Equipment, beside the rows. */
  readonly equipment?: true;
}

/** One line of a page's TRO header: the label and value as printed, and the lines listed under it (the armament). */
export interface SampsonTroLine {
  readonly label: string;
  readonly value: string;
  readonly items?: readonly string[];
}

export interface SampsonDesign {
  readonly id: string;
  readonly name: string;
  /** The catalogue heading it is listed under. */
  readonly catalogClass: string;
  readonly kind: string;
  /** Tons as printed; null where the page prints none. */
  readonly tons: number | null;
  /** The page file it is on (a `SampsonPage.file`). */
  readonly page: string;
  readonly by: string;
  /** The catalogue's mark: * Tactical Handbook equipment, # special equipment from the R+D page or another site. */
  readonly mark?: "*" | "#";
  /** The TRO header the page prints above its equipment table (chassis, power plant, armor, armament, manufacturer, systems), as printed. Absent where the page prints none (the Net Mechs pages). */
  readonly tro?: readonly SampsonTroLine[];
  /** The page's own description, paragraph by paragraph. */
  readonly fluff: readonly string[];
  /** Where the page prints no description: a Technical Readout text of our own (the Salvage Rights Archive Team's), paragraph by
   * paragraph, shown under a line that says so. Where the design is a rebuild of a canon chassis, the text is still ours: it names the
   * canon frame and copies none of its readout. */
  readonly ourFluff?: readonly string[];
  /** Where Mordel already has a design of the same name: what that is. */
  readonly mordel?: string;
}

/** The site's digest: every page, the history and design philosophies, and the designs in their own words. Fetched when the site's page is opened. */
export interface SampsonDigest {
  readonly pages: readonly SampsonPage[];
  readonly history: readonly string[];
  readonly philosophy: readonly string[];
  readonly designs: readonly SampsonDesign[];
}
export const SAMPSON_DIGEST = "site/sampson";

/** What the app itself needs of the designs: which page each is on and whose it is. A test compares this and the dates with the digest. */
export const SAMPSON_INDEX: readonly { readonly id: string; readonly page: string; readonly by: string }[] = [
  { id: "hud-5q", page: "hud-5q.html", by: "Nic and Chris" },
  { id: "lct-6f", page: "lct-6f.html", by: "Nic and Chris" },
  { id: "blsn-63", page: "blsn-63.html", by: "Nic and Chris" },
  { id: "blsn-64", page: "blsn-64.html", by: "Nic and Chris" },
  { id: "wh-7ax", page: "wh7-ax.html", by: "Nic and Chris" },
  { id: "grg-83", page: "grg-83.html", by: "Nic and Chris" },
  { id: "hnt-03h", page: "hnt-03h.html", by: "Nic and Chris" },
  { id: "hnt-03j", page: "hnt-03j.html", by: "Nic and Chris" },
  { id: "crd-8g", page: "crd-8g.html", by: "Nic and Chris" },
  { id: "vlh-34a", page: "vlh-34a.html", by: "Nic and Chris" },
  { id: "blwd-03", page: "blwd-03.html", by: "Nic and Chris" },
  { id: "sph-aw3b", page: "sph-aw3b.html", by: "Nic and Chris" },
  { id: "mtstr-3a", page: "mtstr-3a.html", by: "Nic and Chris" },
  { id: "phx-021j", page: "phx-021j.html", by: "Nic and Chris" },
  { id: "hnt-03uj", page: "hnt-03uj.html", by: "Nic and Chris" },
  { id: "azh-666", page: "azh-666.html", by: "Nic and Chris" },
  { id: "avg", page: "avg.html", by: "Nic and Chris" },
  { id: "paranoia", page: "paranoia.html", by: "Nic and Chris" },
  { id: "conqueror", page: "conquer.html", by: "Nic and Chris" },
  { id: "halifax", page: "halifax.html", by: "Nic and Chris" },
  { id: "str-fr3", page: "str-fr3.html", by: "Nic and Chris" },
  { id: "str-scr2", page: "str-scr2.html", by: "Nic and Chris" },
  { id: "av-ro3", page: "AV-RO3.html", by: "Nic and Chris" },
  { id: "gun-3r", page: "gun-3r.html", by: "David Matthew Gottlieb (designer, as the page prints)" },
  { id: "night-wolf", page: "mech5.html", by: "Not named on the page (Net Mechs One, a reader's submission)" },
  { id: "stone-rhino-i2", page: "mech5.html", by: "Not named on the page (Net Mechs One, a reader's submission)" },
  { id: "akuma-y", page: "mech5.html", by: "Not named on the page (Net Mechs One, a reader's submission)" },
  { id: "sl-black-widow", page: "mech7.html", by: "Nathan J. Galeotti" },
  { id: "pillager-2", page: "mech8.html", by: "John Almond" },
  { id: "bull-dog", page: "mech6.html", by: "Nathan Galeotti" },
  { id: "mamba", page: "mech6.html", by: "Nathan Galeotti" },
];

/** When each page was first captured, and the day it prints of itself, where it prints one. */
export const SAMPSON_DATES: Readonly<Record<string, readonly [archivedWhen: string, printedWhen?: string]>> = {
  "NIC2.html": ["3 December 1998"],
  "samphist.html": ["21 February 1999", "7 February 1997"],
  "catalog2.html": ["20 February 1999"],
  "framecat.html": ["20 February 1999"],
  "menu.html": ["19 January 2000"],
  "catalog.html": ["19 January 2000"],
  "music.html": ["19 January 2000"],
  "equip.html": ["20 February 1999"],
  "hud-5q.html": ["6 December 1998"],
  "lct-6f.html": ["5 December 1998"],
  "blsn-63.html": ["6 December 1998"],
  "blsn-64.html": ["2 December 1998"],
  "wh7-ax.html": ["22 February 1999"],
  "grg-83.html": ["7 December 1998"],
  "hnt-03h.html": ["2 December 1998"],
  "hnt-03j.html": ["2 December 1998"],
  "crd-8g.html": ["1 December 1998"],
  "vlh-34a.html": ["5 December 1998"],
  "blwd-03.html": ["20 February 1999"],
  "sph-aw3b.html": ["5 December 1998"],
  "mtstr-3a.html": ["3 December 1998"],
  "phx-021j.html": ["6 December 1998"],
  "hnt-03uj.html": ["2 December 1998"],
  "azh-666.html": ["2 December 1998"],
  "avg.html": ["7 December 1998"],
  "paranoia.html": ["2 December 1998"],
  "conquer.html": ["20 February 1999"],
  "halifax.html": ["7 December 1998", "16 September 1996"],
  "str-fr3.html": ["6 December 1998"],
  "str-scr2.html": ["2 December 1998"],
  "AV-RO3.html": ["19 February 1999"],
  "gun-3r.html": ["3 December 1998"],
  "mech5.html": ["21 February 1999"],
  "mech7.html": ["3 December 1998"],
  "mech8.html": ["5 December 1998"],
  "mech6.html": ["2 December 1998"],
};
