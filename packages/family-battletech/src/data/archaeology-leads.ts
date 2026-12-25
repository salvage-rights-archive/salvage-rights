// Fan sites we found and archived that hold fan-made game content, listed for the Archaeology-TRO as leads: almost nothing here is built into our games yet, so
// a lead without `builtIn` carries the orange X (ui/fan-tro/archaeology.ts reads it from the wiring code; add "built" games to a lead when something is wired).
// One row per site: where it was, who the site credits, and how many works it holds by kind. The counts are the length of the title lists in
// archaeology-lead-titles.ts, which only a site's own page loads. Sampson, Pryde Rock and Solaris7 are not here: they have pages of their own.
import type { FanGame } from "./fan-tro-wiring";

export type LeadKind = "Units" | "Equipment" | "Rules" | "Scenarios" | "Campaigns" | "Factions" | "Maps" | "RPG" | "Tools";
export const LEAD_KINDS: readonly LeadKind[] = ["Units", "Equipment", "Rules", "Scenarios", "Campaigns", "Factions", "Maps", "RPG", "Tools"];

export interface ArchaeologyLead {
  readonly id: string;
  readonly title: string;
  /** Where the site was. */
  readonly url: string;
  /** A saved copy on the Wayback Machine, where we know of one. */
  readonly archive?: string;
  /** Who the site credits, as printed. */
  readonly credit: string;
  /** Works by kind. */
  readonly counts: Readonly<Partial<Record<LeadKind, number>>>;
  /** The Solaris7 bay (author) this site is the other half of. */
  readonly bay?: string;
  readonly offline?: true;
  /** The maker's book on its own host, where the terms it prints let us give no more than a link to it. */
  readonly book?: string;
  /** The games something from this site is built into. */
  readonly builtIn?: readonly FanGame[];
  /** The site is still online and gives its designs as files our import reads, so we keep no copy: each design's page there, which has its download. */
  readonly importable?: readonly (readonly [design: string, page: string])[];
  /** `importable` links the downloads themselves, each a .zip of several designs; how many files they hold, and how many of those have an item the app lacks. */
  readonly packs?: { readonly files: number; readonly gaps: number; /** What else a player should know of them. */ readonly note?: string };
  /** Designs of the site that we do not build, and why. */
  readonly unbuilt?: string;
  /** `importable` links folders of MegaMek files (.mtf, .blk); how many they hold, and how many of those have a part the app lacks. */
  readonly megamek?: { readonly files: number; readonly gaps: number; /** Those the app cannot open yet, and what they are. */ readonly shut?: readonly [files: number, what: string] };
}

export const ARCHAEOLOGY_LEADS: readonly ArchaeologyLead[] = [
  { id: "battletechsg", title: "A Singaporean Battletech Blog", url: "https://battletechsg.wordpress.com/", credit: "the players of A Singaporean Battletech Blog", counts: { Rules: 2, Campaigns: 37 } },
  { id: "antian", title: "Antian / 図書館同盟 (Library Alliance)", url: "http://www.antian.sakura.ne.jp/trpg/trpg_battle.htm", credit: "Antian", counts: { Rules: 1, RPG: 13 } },
  { id: "wolvesau", title: "Armageddon Unlimited (wolvesau.net)", url: "http://www.wolvesau.net/", credit: "the site's author", counts: { Rules: 1, Factions: 8 }, offline: true },
  { id: "atlas7d", title: "Atlas7D", url: "http://www.atlas7d.freeservers.com/about.html", credit: "Atlas7D", counts: { Units: 20 }, importable: [
    ["Atlas AS7-DH \"Dirty Harry\"", "http://www.atlas7d.freeservers.com/atlas_dirty_harry_as7-dh.htm"],
    ["Cadet", "http://www.atlas7d.freeservers.com/cadet.htm"],
    ["Caesar CES-4D", "http://www.atlas7d.freeservers.com/caesar_ces-4d.htm"],
    ["Crab CRB-29K and CRB-30K", "http://www.atlas7d.freeservers.com/crab_crb-29k.htm"],
    ["Destructor DCR-7D, DCR-8D, DCR-9D and DCR-10D", "http://www.atlas7d.freeservers.com/destructor_dcr-7d.htm"],
    ["Epee EPR-22D and EPR-23D", "http://www.atlas7d.freeservers.com/epee_epr-22d.htm"],
    ["Hunchback HBK-6S", "http://www.atlas7d.freeservers.com/hunckback_hbk-6s.htm"],
    ["Hunchback HBK-7M", "http://www.atlas7d.freeservers.com/hunchback_hbk-7m.htm"],
    ["Landsheckt LND-1R", "http://www.atlas7d.freeservers.com/landsheckt_lnd-1r.htm"],
    ["Marrion MAR-1D, MAR-2D and MAR-3D", "http://www.atlas7d.freeservers.com/marrion_mar-1d.htm"],
    ["Paladin and Paladin Mk 2 (vehicles)", "http://www.atlas7d.freeservers.com/paladin_mk_2.htm"],
    ["Totenvogel TV-GL-1A", "http://www.atlas7d.freeservers.com/totenvogel_tv-gl-1a.htm"],
  ] },
  { id: "arjadesrangers", title: "Arjade's Rangers", url: "https://arjadesrangers.weebly.com/", credit: "Arjade's Rangers", counts: { Scenarios: 7 } },
  { id: "battlebunker", title: "BattleBunker (Mallorca)", url: "http://battlebunkermallorca.blogspot.com/", credit: "Utsu", counts: { Campaigns: 1, RPG: 2 } },
  { id: "geo-battlecalc", title: "BattleCalc3055: A BattleTech Utility", url: "http://geocities.com/Area51/Shadowlands/8686/battlecalc/bcalc3055.htm", archive: "https://web.archive.org/web/20090829215611/http://geocities.com/Area51/Shadowlands/8686/battlecalc/bcalc3055.htm", credit: "the site's author", counts: { Tools: 1 }, offline: true },
  { id: "battleint", title: "BattleInt fan wiki - MFUK and ComNet pages", url: "https://battleint.net/", credit: "BattleInt contributors", counts: { Units: 5 } },
  { id: "bmdframe", title: "BattleMech Designer 9.7", url: "http://www.goldstate.net/~eramey/BMDFrame.HTM", archive: "https://web.archive.org/web/2/http://www.goldstate.net/~eramey/BMDFrame.HTM", credit: "the site's author", counts: { Tools: 1 }, offline: true },
  { id: "dragons-teeth", title: "Dragon's Teeth Mercenary Division", url: "http://www.geocities.com/ketsuen_ryu/", archive: "https://web.archive.org/web/2001/http://www.geocities.com/ketsuen_ryu/index.html", credit: "ketsuen_ryu", counts: { Units: 49, Factions: 12, RPG: 8 }, offline: true, builtIn: ["Classic", "AeroTech", "Alpha Strike"], unbuilt: "Its other new 'Mechs are on Mordel.net, not here, with its maker's name on them. The Hyperion and the Warhammer IID were there before." },
  { id: "dragonshobbies", title: "Dragon's Hobbies: BattleTechnical", url: "http://www.dragonshobbies.com/battletechnical/", credit: "Nathaniel Dragon, Dave Wright and friends", counts: { Units: 61, Equipment: 1, Rules: 2, Campaigns: 1 }, builtIn: ["Classic", "Alpha Strike"] },
  { id: "geo-saratin", title: "Battletech (German Ghost Bear and Steiner chapter site)", url: "http://geocities.com/saratin.rm/battletech.htm", archive: "https://web.archive.org/web/20090902023259/http://geocities.com/saratin.rm/battletech.htm", credit: "the site's authors", counts: { Factions: 1, RPG: 1, Tools: 1 }, offline: true },
  { id: "btbr_club", title: "Battletech Brasil (btbr.club)", url: "https://btbr.club/", archive: "https://web.archive.org/web/2/https://btbr.club/", credit: "the site's author", counts: { Rules: 6, Scenarios: 12, Campaigns: 6, Tools: 4 }, offline: true },
  { id: "battletech_info", title: "BattleTech Deutschland", url: "http://www.battletech.info/", archive: "https://web.archive.org/web/2/http://www.battletech.info/", credit: "DBTM", counts: { Rules: 1 }, offline: true },
  { id: "geo-elbola1", title: "BattleTech Diplomacy", url: "http://geocities.com/elbola1/index.html", archive: "https://web.archive.org/web/20090808025757/http://geocities.com/elbola1/index.html", credit: "the site's author", counts: { Rules: 1 }, offline: true },
  { id: "battletechesp", title: "Battletech ESP blog", url: "https://battletechesp.blogspot.com/", credit: "the site's author", counts: { Units: 1, Scenarios: 2 } },
  { id: "fanonwiki", title: "BattleTech Fanon Wiki", url: "https://battletechfanonwiki.miraheze.org/", credit: "the wiki's contributors", counts: { Units: 345, Equipment: 26, Rules: 13, Scenarios: 11, Campaigns: 63, Factions: 34 }, builtIn: ["Classic"] },
  { id: "battletechhq", title: "BattleTech HQ (BattleTech Down Under community, Australia)", url: "https://battletechhq.com/", credit: "David (BattleTech HQ / BattleTech Down Under, Australia)", counts: { Tools: 11 } },
  { id: "battletechfuture", title: "Battletech Into The Future - Resources", url: "https://battletechfuture.com/battletech-resources/", credit: "Professor Heyteen", counts: { Units: 1, Rules: 2, Campaigns: 1 }, builtIn: ["Classic", "Alpha Strike"] },
  { id: "battletechlive", title: "Battletech Live", url: "http://battletechlive.wordpress.com/", archive: "https://web.archive.org/web/2/http://battletechlive.wordpress.com/", credit: "the site's author", counts: { Rules: 2, Maps: 1, RPG: 3 }, offline: true },
  { id: "whitehole_bme", title: "BattleTech Map Editor (BME)", url: "http://www.whitehole.demon.co.uk/bme/", archive: "https://web.archive.org/web/2/http://www.whitehole.demon.co.uk/bme/", credit: "the site's author", counts: { Tools: 1 }, offline: true },
  { id: "battletechmercenaries", title: "BattleTech Mercenaries archive", url: "https://battletechmercenaries.jcink.net/", archive: "https://web.archive.org/web/2/https://battletechmercenaries.jcink.net/", credit: "Battletech-Mercenaries community", counts: { Units: 1, Scenarios: 2, Factions: 2 } },
  { id: "fnoor_bos", title: "BattleTech Online Sourcebook", url: "http://members.aol.com/fnoor/bos.html", archive: "https://web.archive.org/web/2/http://members.aol.com/fnoor/bos.html", credit: "Fnoor", counts: { Units: 74, Factions: 1 }, offline: true },
  { id: "prideanthology", title: "BattleTech Pride Anthology", url: "https://prideanthology.itch.io/", credit: "Battletech Pride Anthology", builtIn: ["Classic", "Alpha Strike"], counts: { Units: 1 } },
  { id: "geo-simpod", title: "BattleTech SimPod: Ronin Wars", url: "http://geocities.com/cornath.geo/holo/btsp.html", archive: "https://web.archive.org/web/20090831043317/http://geocities.com/cornath.geo/holo/btsp.html", credit: "the site's author", counts: { Scenarios: 1 }, offline: true },
  { id: "battletech_force_builder", title: "BattleTech Spreadsheet Force Builder (TaupeLeader)", url: "https://docs.google.com/spreadsheets/d/11A5dAp2ClIOsHd6oIrqYBD64dUTNFeMSkEFRAYSHVnU/edit?usp=sharing", credit: "TaupeLeader", counts: { Tools: 1 } },
  { id: "operation_lancaster", title: "BattleTech: Operation Lancaster", url: "https://battletechfanon.fandom.com/wiki/Operation_Lancaster", credit: "Devin Ramsey and contributors", counts: { Units: 130, Campaigns: 1 }, megamek: { files: 535, gaps: 6 }, importable: [
    ["All 535 MegaMekLab files, by unit type (.rar)", "https://www.dropbox.com/s/089rujkp7fa2pn1/BattleTech%20-%20OpLancaster%20MegaMekLab%20Files.rar?dl=0"],
  ] },
  { id: "outworlds_wastes", title: "BattleTech: Outworlds Wastes", url: "https://outworlds-wastes.jeremylt.org/", credit: "Jeremy L Thompson and players of the Colorado BattleTech Discord", counts: { Rules: 2, Scenarios: 16, Campaigns: 4 } },
  { id: "bcg3025", title: "BCG3025 (Battle Commander Guide 3025)", url: "http://www.marimo.or.jp/~fgmaster/bcg/", credit: "the BCG3025 contributors", counts: { Units: 357 }, builtIn: ["Classic", "Alpha Strike"] },
  { id: "geo-bofh_tk", title: "bofh_tk BattleTech Archives", url: "http://geocities.com/bofh_tk/", archive: "https://web.archive.org/web/20090726022328/http://geocities.com/bofh_tk/", credit: "bofh_tk", counts: { Units: 22 }, offline: true },
  { id: "psbwar", title: "Borsuczy warsztat (Poland)", url: "http://psbwar.blogspot.com/", credit: "the site's author", counts: { Scenarios: 3 } },
  { id: "kerlin_chapters", title: "BT-Chapterhomepage Hamburg Husaren / Death Bringer / The Reivers", url: "https://kerlin.de/alt/homepage/", credit: "Hamburg Husaren chapter", counts: { Scenarios: 3, Factions: 6, RPG: 3 } },
  { id: "builtforwar", title: "Built for War fan TRO", url: "http://builtforwar.blogspot.com/", credit: "Josh DeBoe, Chris Hart and Doug Buchanan", counts: { Units: 21 }, book: "http://www.mediafire.com/file/y9bqs1x3qyth5az/TRO_Preview_2.1.pdf/file" },
  { id: "campbthist", title: "Campanha Battletech Histórias", url: "https://www.campbthist.club/", credit: "Rosemberg A. F. and Fernando C. M.", counts: { Rules: 1, Campaigns: 17 } },
  { id: "cavalier_cavalry", title: "Cavalier Cavalry Productions", url: "https://battletech.cavaliercavalry.com/index.shtml", credit: "Cavalier Cavalry Productions and James Shirley", counts: { Units: 58, Equipment: 4, Rules: 1, Campaigns: 1, Maps: 4 }, builtIn: ["Classic", "Alpha Strike", "AeroTech"] },
  { id: "cbt_italia", title: "CBT Italia", url: "http://cbt-italia.50webs.com/", credit: "Democritus e Lorenz", counts: { Scenarios: 2 } },
  { id: "geo-cgo", title: "CGO BattleTech (online league)", url: "http://geocities.com/TimesSquare/Ring/9928/btech/faq.htm", archive: "https://web.archive.org/web/20090805062605/http://geocities.com/TimesSquare/Ring/9928/btech/faq.htm", credit: "the league's players", counts: { Campaigns: 1, Factions: 1 }, offline: true },
  { id: "jadefalcons", title: "Clan Jade Falcon (jadefalcons.com)", url: "http://www.jadefalcons.com/", archive: "https://web.archive.org/web/2/http://www.jadefalcons.com/", credit: "Clan Jade Falcon members", counts: { Factions: 1 }, offline: true },
  { id: "falconhussars", title: "Clan Jade Falcon / 1st Falcon Hussars (falconhussars.narod.ru)", url: "https://falconhussars.narod.ru/", credit: "MechWarrior Vlad", counts: { Units: 5, Equipment: 8, Factions: 2 } },
  { id: "jadefalconclan", title: "Clan Jade Falcon Nest", url: "http://www.jadefalconclan.com/", archive: "https://web.archive.org/web/2/http://www.jadefalconclan.com/", credit: "Clan Jade Falcon Nest", counts: { Factions: 2 }, offline: true },
  { id: "clanhall", title: "Clanhall - The Trueborn Information Center", url: "http://www.clanhall.de/", archive: "https://web.archive.org/web/2/http://www.clanhall.de/", credit: "the site's authors", counts: { RPG: 1 }, offline: true },
  { id: "clanwolf_net", title: "ClanWolf Netzwerk (Clan Wolf Germany)", url: "https://www.clanwolf.net/", credit: "the ClanWolf club", counts: { RPG: 2 } },
  { id: "comstar_home_blog", title: "ComStar blog - Strategos Level 3 fan blog", url: "https://comstar.home.blog/", credit: "the ComStar blog (Strategos Level 3)", builtIn: ["Classic", "Alpha Strike"], counts: { Units: 25, Rules: 1, Scenarios: 19, Campaigns: 2, Factions: 12, Maps: 1, Tools: 16 } },
  { id: "conclave_aventura", title: "Conclave da Aventura - BattleTech Brasil", url: "https://conclavedaaventura.blogspot.com/", credit: "the site's author", counts: { Units: 2, Rules: 1, Maps: 2, Tools: 2 } },
  { id: "geo-timesquare7105", title: "Crossfire Commando's (TimesSquare)", url: "http://geocities.com/TimesSquare/Hangar/7105/battletech.html", archive: "https://web.archive.org/web/20090805053047/http://geocities.com/TimesSquare/Hangar/7105/battletech.html", credit: "the site's author", counts: { Units: 5, Rules: 1, Scenarios: 2, RPG: 5 }, offline: true },
  { id: "kieran_sheets", title: "Custom record sheets (public Google Drive folder)", url: "https://drive.google.com/drive/folders/18chMT5KQApwqgA6UbEZ4ZfwPO2lyJK7C", credit: "the site's author", counts: { Tools: 1 } },
  { id: "geo-darkknights", title: "Dark Knights", url: "http://geocities.com/fedcom_regular/battletech.html", archive: "https://web.archive.org/web/20090902094411/http://geocities.com/fedcom_regular/battletech.html", credit: "the Dark Knights", counts: { Rules: 1, Campaigns: 1 }, offline: true },
  { id: "aanhet", title: "Denebola's Warriors and Open-TRO", url: "http://games.aanhet.net/bt/", credit: "Denebola's Warriors and Open-TRO", counts: { Units: 13, Rules: 2, Tools: 1 }, builtIn: ["Classic", "Alpha Strike"], unbuilt: "The Champion 3V and the Jupiter JPT-3A are not built here, for their pages were never finished: they show no figures." },
  { id: "geo-the_devillin", title: "Designs of Old and An Alternate Future", url: "http://geocities.com/the_devillin/battletech.html", archive: "https://web.archive.org/web/20091026171851/http://geocities.com/the_devillin/battletech.html", credit: "the site's author", counts: { Units: 26, Campaigns: 1 }, offline: true },
  { id: "geo-crossmanfsc2003", title: "Esskay Industries 'Mech Warehouse", url: "http://geocities.com/crossmanfsc2003/battletech.html", archive: "https://web.archive.org/web/20090807113410/http://geocities.com/crossmanfsc2003/battletech.html", credit: "Esskay Industries", counts: { Rules: 1 }, offline: true },
  { id: "explorers_column", title: "Explorer's Column", url: "http://outbound-light.seesaa.net/", archive: "https://web.archive.org/web/2/http://outbound-light.seesaa.net/", credit: "ROM", counts: { Scenarios: 3 }, offline: true },
  { id: "archiveorg-fan", title: "Fan files on the Internet Archive", url: "https://archive.org/details/override-core-rules-reference-v-5.2", credit: "Death From Above Wargaming (Override rules); the Mech Designer's author", counts: { Rules: 1, Tools: 1 } },
  { id: "geo-fmhomebrew", title: "Field Manual: Homebrew", url: "http://geocities.com/fmhomebrew/", archive: "https://web.archive.org/web/20090727160416/http://geocities.com/fmhomebrew/", credit: "the site's author", counts: { Rules: 2 }, offline: true },
  { id: "flames_of_vengence", title: "Flames of Vengence (MechForce UK chapter, Crawley)", url: "http://www.flames-of-vengence.co.uk/", archive: "https://web.archive.org/web/2/http://www.flames-of-vengence.co.uk/", credit: "Flames of Vengence chapter", counts: { Units: 67, Rules: 3, Scenarios: 4, Factions: 2 }, offline: true },
  { id: "damageinc", title: "Damage Inc.", url: "http://www.angelfire.com/ks/damageinc/", archive: "https://web.archive.org/web/2001/http://www.angelfire.com/ks/damageinc/index.html", credit: "Col. Chuck", counts: { Units: 6, Equipment: 13, Rules: 6 }, builtIn: ["Classic"], offline: true },
  { id: "marauder", title: "Marauder's BattleTech Site", url: "http://www.csc.calpoly.edu/~jmoerdyk/Btech/btech.html", archive: "https://web.archive.org/web/2001/http://www.csc.calpoly.edu/~jmoerdyk/Btech/btech.html", credit: "Marauder", counts: { Units: 22, Factions: 1 }, builtIn: ["AeroTech"], offline: true },
  { id: "gaussbear", title: "The Gauss Bear", url: "http://www.abo.fi/~jivars/gb.htm", archive: "https://web.archive.org/web/2001/http://www.abo.fi/~jivars/index.htm", credit: "the Gauss Bear", counts: { Units: 9, Equipment: 7, Rules: 6, Scenarios: 1 }, builtIn: ["Classic", "AeroTech"], offline: true },
  { id: "ajfroggie", title: "Froggie's BattleTech Page", url: "http://www.ajfroggie.com/battletech/", credit: "Froggie, with designs and ideas of rec.games.mecha writers", counts: { Units: 35, Equipment: 7, Rules: 9 }, builtIn: ["Classic", "Alpha Strike"], packs: { files: 75, gaps: 3, note: "The designs under 40 tons were weighed to the fraction of a ton, so our half tons put most of them half a ton over. The WarShip is an .hma file: choose it in the import for fighters and ships." }, unbuilt: "The Mine-class Space Station is only on its own page, in Froggie's Aerotech 2 Depot, for it does not fit the rules of AeroTech 2 Revised: it is 6 tons over, as its page has no weight for the controls; its 225 tons of armor give 180 points where its page has 360; and it needs a crew of 61 where its page has 58.", importable: [
    ["All 68 of Froggie's own (.zip)", "http://www.ajfroggie.com/battletech/hmpro/froggies-mechs.zip"],
    ["Thor ST TH7-O by RoosterST, its base and five layouts (files at the end of the page)", "http://www.ajfroggie.com/battletech/rgm/th7-o.htm"],
    ["Potemkin-FC WarShip (.hma, linked on its page)", "http://www.ajfroggie.com/battletech/at2/warships/potemkin-fc.htm"],
  ] },
  { id: "henderson", title: "Henderson Armaments", url: "http://www.geocities.com/cjm_rcng/", archive: "https://web.archive.org/web/2004/http://www.geocities.com/cjm_rcng/index.html", credit: "CJ_Keys", counts: { Units: 23 }, builtIn: ["Classic"], offline: true, unbuilt: "Fourteen of its other designs are on Mordel.net, not here, with CJ_Keys named as the designer. Of the other eight we found only the names: Jenner JR8-HA, Bushwhacker BSW-D1 and BSW-D1H, Champion CHP-2HA, Catapult CPLT-HA4, JagerMech JM6-HA, Marauder MAD-HA-9 and Agressor SLDF-02-AG. If you have one, tell us." },
  { id: "geo-hyperaviator", title: "Hyperaviator BattleTech pages", url: "http://www.hyperaviator.com/battletechpicsframe.htm", archive: "https://web.archive.org/web/20051226080350/http://www.hyperaviator.com/battletechpicsframe.htm", credit: "Topgun505", counts: { Rules: 2, Tools: 4 }, offline: true },
  { id: "anet_spheretech", title: "Inner Sphere TRO (users.anet.com/~cplkagan)", url: "http://users.anet.com/~cplkagan/equipment/spheretech/index.html", archive: "https://web.archive.org/web/2/http://users.anet.com/~cplkagan/equipment/spheretech/index.html", credit: "cplkagan", counts: { Units: 16 }, offline: true },
  { id: "snordirregulars", title: "Irregulares de Cranston Snord", url: "http://snordirregulars.blogspot.com/", archive: "https://web.archive.org/web/2/http://snordirregulars.blogspot.com/", credit: "Pompeyo", counts: { Scenarios: 12, Factions: 1 } },
  { id: "irregulars_jp", title: "Irregulars (Japanese BattleTech site)", url: "http://www003.upp.so-net.ne.jp/Irregulars/", archive: "https://web.archive.org/web/2/http://www003.upp.so-net.ne.jp/Irregulars/", credit: "Irregulars", counts: { Units: 13, Equipment: 2, RPG: 1 }, offline: true },
  { id: "hexening", title: "BATTLETECH: The Hexening, a sector atlas for 3025", url: "https://drive.google.com/file/d/1z-Q-OP-yb-kxpa9-3vQCUPF8ze_vak5j/view", credit: "Mal-3", counts: { Maps: 1 } },
  { id: "iscs", title: "ISCS Map Archive", url: "https://iscs.teamspam.net/", credit: "Inner Sphere Cartography Society archive", counts: { Maps: 23 } },
  { id: "jaredblando", title: "Jared Blando - BattleTech", url: "https://jaredblando.com/battletech", credit: "the site's author", counts: { Rules: 1 } },
  { id: "geo-jrients", title: "Jeff's BattleTech Page", url: "http://geocities.com/jrients/battletech.html", archive: "https://web.archive.org/web/20090809102049/http://geocities.com/jrients/battletech.html", credit: "Jeff", counts: { Scenarios: 1 }, offline: true },
  { id: "jeremylt", title: "jeremylt BattleTech sites", url: "https://battletech.jeremylt.org/", credit: "the site's author", counts: { Units: 25, Rules: 2, Scenarios: 4, Campaigns: 1 }, megamek: { files: 25, gaps: 1, shut: [2, "a support VTOL and a battle armor suit"] }, importable: [
    ["Atlas AS7-X A \"Magpie\" and AS7-X B \"Nutcracker\"", "https://battletech.jeremylt.org/atlas"],
    ["Riever \"Raven\" bombers", "https://battletech.jeremylt.org/bomber"],
    ["Towed Thumper, Sniper and Long Tom guns", "https://battletech.jeremylt.org/basic-artillery"],
    ["Star League contest designs", "https://battletech.jeremylt.org/star-league"],
  ] },
  { id: "geo-kioshii", title: "Kioshi Net (Ishitandai MechWyrks)", url: "http://geocities.com/Tokyo/Flats/3025/koichi/index.html", archive: "https://web.archive.org/web/20090805082258/http://geocities.com/Tokyo/Flats/3025/koichi/index.html", credit: "Ishitandai MechWyrks (Kioshi Net)", counts: { Units: 79, Rules: 1 }, offline: true },
  { id: "geo-lazerus", title: "Lazerus's Emporium of Battletech", url: "http://geocities.com/neo_god_nataku/Battletech.html", archive: "https://web.archive.org/web/20090902020605/http://geocities.com/neo_god_nataku/Battletech.html", credit: "Lazerus", counts: { Maps: 1 }, offline: true },
  { id: "geo-lonewolf", title: "Lone Wolf's Battletech Den", url: "http://geocities.com/TimesSquare/Maze/8509/index.html", archive: "https://web.archive.org/web/20090805055600/http://geocities.com/TimesSquare/Maze/8509/index.html", credit: "Lone Wolf", counts: { Units: 7, Rules: 2 }, bay: "LoneWolf", offline: true },
  { id: "geo-lordjim13", title: "LordJim13 BattleTech pages", url: "http://www.geocities.com/lordjim13/btlinks.html", archive: "https://web.archive.org/web/20090810060517/http://www.geocities.com/lordjim13/btlinks.html", credit: "LordJim13", counts: { Units: 9 }, offline: true },
  { id: "lostastronaut", title: "Lost Astronaut Studios - BattleTech maps", url: "https://lostastronaut.com/bt/", credit: "Lost Astronaut Studios", counts: { Maps: 7 } },
  { id: "lostech_cache", title: "LosTech Cache", url: "http://www.geocities.ws/jymset/", credit: "jymset, with tripod rules by MacAttack", counts: { Units: 1, Rules: 1 }, unbuilt: "The site is online, so read it there. Most of its record sheets are of designs from Stardate, BattleTechnology and other magazines, which our lists have from the magazines. The tripod rules and the Hedgehog made with them are not built here: the app builds three-legged 'Mechs by the official rules, and has the first Hedgehog from Stardate." },
  { id: "masterful_creations", title: "Masterful Creations", url: "http://www.bs-interactive.com/mc/", archive: "https://web.archive.org/web/2/http://www.bs-interactive.com/mc/", credit: "the site's author", counts: { Tools: 1 }, offline: true },
  { id: "mechforce_germany", title: "MechForce Germany", url: "https://mechforce.de/", credit: "MechForce Germany", counts: { Units: 4, RPG: 1 } },
  { id: "mechforceuk", title: "MechForce UK (official BattleTech fan club)", url: "http://www.mechforceuk.org/", archive: "https://web.archive.org/web/2/http://www.mechforceuk.org/", credit: "MechForce UK", counts: { Rules: 7 }, offline: true },
  { id: "mechworld", title: "Mechworld, the German BattleTech league", url: "http://battletech.hagelpilot.de/", credit: "Stephan Ludewig and the Mechworld league", counts: { Units: 4, Rules: 18, Campaigns: 2 }, packs: { files: 4, gaps: 0, note: "The bridgelayer is an .hmv file: choose it in the import for vehicles." }, importable: [
    ["Banshee BNC-3X (1 file)", "http://battletech.hagelpilot.de/downloads/Banshee%20BNC-3X.zip"],
    ["Cataphract CTF-1XA (1 file)", "http://battletech.hagelpilot.de/downloads/cataphract_ctf-1xa.zip"],
    ["Lacrima LA-4LCR (1 file)", "http://battletech.hagelpilot.de/downloads/Lacrima%20LA-4LCR.zip"],
    ["Heavy Bridgelayer BL-1, a vehicle (1 file)", "http://battletech.hagelpilot.de/downloads/heavy_bridgelayer_bl-1_hmv.zip"],
  ] },
  { id: "mechwarriorda", title: "MechWarrior DA (AOL member page)", url: "http://members.aol.com/mechwarriorda/index.html", archive: "https://web.archive.org/web/2/http://members.aol.com/mechwarriorda/index.html", credit: "the site's author", counts: { Scenarios: 1, Campaigns: 1 }, offline: true },
  { id: "avatorss", title: "MechWarrior: Mercenaries (avatorss.narod.ru)", url: "https://avatorss.narod.ru/", archive: "https://web.archive.org/web/2/https://avatorss.narod.ru/", credit: "the site's author", counts: { Factions: 1 }, offline: true },
  { id: "geo-mwrpg", title: "MechWarrior: Role-Playing In The Battletech Universe", url: "http://geocities.com/TimesSquare/Cauldron/5312/mechw/old/mwmain.html", archive: "https://web.archive.org/web/20090830193358/http://geocities.com/TimesSquare/Cauldron/5312/mechw/old/mwmain.html", credit: "the site's author", counts: { RPG: 1 }, offline: true },
  { id: "geo-evermore", title: "MERC-NET / Battletech-Mercenaries 3069 (Evermore)", url: "http://geocities.com/evermore_campaign/mechwarrior_database.html", archive: "https://web.archive.org/web/20091027102124/http://geocities.com/evermore_campaign/mechwarrior_database.html", credit: "MERC-NET (Evermore)", counts: { Equipment: 1, Rules: 1, Scenarios: 1, Campaigns: 1, RPG: 7 }, offline: true },
  { id: "mercs_star_jp", title: "Mercenary's Star (old Infoseek site)", url: "http://mercs.at.infoseek.co.jp/", archive: "https://web.archive.org/web/2/http://mercs.at.infoseek.co.jp/", credit: "Mercenary's Star", counts: { Factions: 11 }, offline: true },
  { id: "mex", title: "meX's design library", url: "https://www.sarna.net/files/info/programs/designers/mech/unix/mex-951009.tar.gz", credit: "the writers of Future Wars and of the newsgroup rec.games.mecha", counts: { Units: 7 }, builtIn: ["AeroTech", "Alpha Strike"], unbuilt: "The Orpheus is not built here, for no edition allows it: a 30-ton conventional fighter may carry 30 armor points and it has 63; it has no fuel, and its file gives two weights for it. Of the many 'Mechs and vehicles that came with the program, those that were new are on Mordel.net, not here. The link above is the whole program with its designs, a .tar.gz of 1995." },
  { id: "jadefalcon_by", title: "Moscow Clan Jade Falcon (Russian BattleTech League)", url: "http://www.jadefalcon.by.ru/", archive: "https://web.archive.org/web/2/http://www.jadefalcon.by.ru/", credit: "Krok and Duke", counts: { Campaigns: 1 }, offline: true },
  { id: "geo-edgerunner_sf", title: "Northern California BattleTech Game Group", url: "http://geocities.com/edgerunner_sf/BattleTech/Campaigns.htm", archive: "https://web.archive.org/web/20091027113617/http://geocities.com/edgerunner_sf/BattleTech/Campaigns.htm", credit: "the site's author", counts: { Campaigns: 1, Factions: 1, Maps: 1 }, offline: true },
  { id: "oldbattletech", title: "Old BattleTech (oldbattletech.de)", url: "https://oldbattletech.de/artikel.php?id=146", credit: "the Old BattleTech community", builtIn: ["Classic", "Alpha Strike"], counts: { Units: 36 }, packs: { files: 824, gaps: 51 }, importable: [
    ["Technical Readout 3034 (Ulf Nemitz and Ulf Wittkopf, 106 files)", "https://oldbattletech.de/img/downloads/mechs/3034.zip"],
    ["Annihilator 4 AK20 (1 file)", "https://oldbattletech.de/img/downloads/mechs/annihilator4ak20.zip"],
    ["Assaults (Dunkelskorpion, 6 files)", "https://oldbattletech.de/img/downloads/mechs/carstensmechs.zip"],
    ["Atlas-7F (1 file)", "https://oldbattletech.de/img/downloads/mechs/atlas7f.zip"],
    ["Atlas-8K (1 file)", "https://oldbattletech.de/img/downloads/mechs/atlas8k.zip"],
    ["Atlas-8S (Gert-M., 3 files)", "https://oldbattletech.de/img/downloads/mechs/atlas8s.zip"],
    ["Atlas-Pack (Ragnaroek, 11 files)", "https://oldbattletech.de/img/downloads/mechs/atlasumruestungen.zip"],
    ["Black Bear (Henning Schramm, 3 files)", "https://oldbattletech.de/img/downloads/mechs/blackbear.zip"],
    ["Christians Mechs (Christian, 117 files)", "https://oldbattletech.de/img/downloads/mechs/christiansmechs.zip"],
    ["Christophs Mechs (Christoph Becker, 107 files)", "https://oldbattletech.de/img/downloads/mechs/christophbecker.zip"],
    ["Deathclaw Omni (Heribert Jüly, 1 file)", "https://oldbattletech.de/img/downloads/mechs/deathclaw.zip"],
    ["Diesel Locust (2 files)", "https://oldbattletech.de/img/downloads/mechs/diesellocust.zip"],
    ["DR1-Runner (1 file)", "https://oldbattletech.de/img/downloads/mechs/runner.zip"],
    ["Easy Upgrades (William Deveraux, 287 files)", "https://oldbattletech.de/img/downloads/mechs/easyupgrades.zip"],
    ["Fallbeil (1 file)", "https://oldbattletech.de/img/downloads/mechs/fallbeil.zip"],
    ["Firestorm (Reinhard Auer, 1 file)", "https://oldbattletech.de/img/downloads/mechs/firestorm.zip"],
    ["Gausszilla (Bryan Nystul, 1 file)", "https://oldbattletech.de/img/downloads/mechs/gausszilla.zip"],
    ["Ghost Omnis (4 files)", "https://oldbattletech.de/img/downloads/mechs/ghostomnis.zip"],
    ["Hummel (Björn Drewes, 2 files)", "https://oldbattletech.de/img/downloads/mechs/hummel.zip"],
    ["Icedragon (1 file)", "https://oldbattletech.de/img/downloads/mechs/icedragon.zip"],
    ["MFG-Konstrukteursmeisterschaft (a MechForce Germany design contest, 13 files)", "https://oldbattletech.de/img/downloads/mechs/mechkonstrukteursmeisterschaft.zip"],
    ["Mystique und mehr (Dunkelskorpion, 17 files)", "https://oldbattletech.de/img/downloads/mechs/dunkelmechs.zip"],
    ["Nightstar 1A (Henning Schramm, 1 file)", "https://oldbattletech.de/img/downloads/mechs/nightstar1a.zip"],
    ["Roberts Custom Designs (Robert Stempfe, 115 files)", "https://oldbattletech.de/img/downloads/mechs/robertcustom.zip"],
    ["Sven Fuhrkens Mechs (Sven Fuhrken, 13 files)", "https://oldbattletech.de/img/downloads/mechs/svenfuhrkenmechs.zip"],
    ["Terra Post Mechs 1 (from Terra Post 3 to 5, 5 files)", "https://oldbattletech.de/img/downloads/mechs/tp345mechs.zip"],
    ["Turbo Hunchback (1 file)", "https://oldbattletech.de/img/downloads/mechs/turbohunchback.zip"],
    ["WoB Mechs (AS-Engelfist, 2 files)", "https://oldbattletech.de/img/downloads/mechs/wobmechs.zip"],
  ] },
  { id: "ourbattletech", title: "Our BattleTech (OBT)", url: "https://www.ourbattletech.com/", archive: "https://web.archive.org/web/2/https://www.ourbattletech.com/", credit: "Blacknova and the Our BattleTech community", counts: { Units: 2, Rules: 9, Scenarios: 1, Campaigns: 6, Maps: 29 } },
  { id: "puntonadir", title: "Puntonadir Spanish BattleTech forum", url: "https://puntonadir.foroactivo.com/", credit: "the Puntonadir forum members", counts: { Units: 4, Rules: 2, Scenarios: 3, Campaigns: 4, Factions: 4, Maps: 2, RPG: 4 } },
  { id: "rdl_nemo", title: "RDL_NEMO BattleTech card page", url: "http://rdlrussia.chat.ru/Karty00.html", credit: "RDL_NEMO", counts: { Rules: 2 } },
  { id: "reggnet_darkphoenix", title: "ReggNet Dark Phoenix Headquarters", url: "https://www.geocities.ws/CollegePark/4288/battletech/battletech.htm", credit: "The Neon Samurai", counts: { Equipment: 1, Rules: 1, Factions: 3 }, builtIn: ["Classic"] },
  { id: "mechwarrior_ru", title: "Russian Death Legion HQ (mechwarrior.ru)", url: "http://mechwarrior.ru/", credit: "Uncle Dan", counts: { Rules: 1, Factions: 3 } },
  { id: "geo-sasjhwa", title: "Sasjhwa's BattleTech House Rules and Linfield's Company", url: "http://geocities.com/sasjhwa/battletechrules.html", archive: "https://web.archive.org/web/20090902023525/http://geocities.com/sasjhwa/battletechrules.html", credit: "Sasjhwa", counts: { Rules: 1, Campaigns: 2 }, offline: true },
  { id: "scottsgameroom", title: "Scott's Game Room - BattleTech custom units", url: "https://scottsgameroom.com/battletech/", credit: "the site's author", counts: { Units: 4 } },
  { id: "smallrealities", title: "Small Realities BattleTech maps", url: "https://smallrealities.com/index.php/battletech/23-battletech-maps", credit: "the site's author", counts: { Maps: 9 } },
  { id: "solaris7_pl", title: "Solaris VII Poland", url: "https://solaris7.pl/", credit: "the portal's contributors", counts: { Scenarios: 1 } },
  { id: "sldf_mapping", title: "Star League Defense Forces Mapping Agency", url: "http://www.stud.ifi.uio.no/~oysteint/ISMP.html", archive: "https://web.archive.org/web/2/http://www.stud.ifi.uio.no/~oysteint/ISMP.html", credit: "the site's author", counts: { Maps: 1 }, offline: true },
  { id: "geo-starbase102", title: "Starbase 102: BattleTech Section", url: "http://geocities.com/Area51/6179/BattleTech.html", archive: "https://web.archive.org/web/20090729201422/http://geocities.com/Area51/6179/BattleTech.html", credit: "Keith", counts: { Units: 13 }, offline: true },
  { id: "talesperiphery", title: "Tales From The Periphery", url: "https://www.talesfromtheperiphery.org.uk/", credit: "Mike Whitaker and the Tales From The Periphery community", counts: { Rules: 3, Scenarios: 3, Tools: 1 } },
  { id: "geo-telatheon", title: "Telatheon's BattleTech scenarios", url: "http://geocities.com/telatheon/Battletechsection.html", archive: "https://web.archive.org/web/20090903064026/http://geocities.com/telatheon/Battletechsection.html", credit: "Telatheon", counts: { Scenarios: 1, Tools: 1 }, offline: true },
  { id: "battletechmemorial", title: "The Battletech Memorial", url: "http://battletechmemorial.com/", credit: "the site's author", counts: { Rules: 1, Campaigns: 5, RPG: 4 } },
  { id: "klargia_battletech", title: "The Battletech Memorial (old Klargia host)", url: "http://www.klargia.com/~pds/games/btech.html", archive: "https://web.archive.org/web/2/http://www.klargia.com/~pds/games/btech.html", credit: "the site's author", counts: { RPG: 5 }, offline: true },
  { id: "battletechreader", title: "The Battletech Reader (TRO: 3063 blog)", url: "https://battletechreader.blogspot.com/", credit: "Centurion13", counts: { Units: 1, Rules: 1, Campaigns: 1 } },
  { id: "magpage_company_store", title: "The Company Store / Flynn's Home Page", url: "http://www.magpage.com/~flynnmj/", archive: "https://web.archive.org/web/2/http://www.magpage.com/~flynnmj/", credit: "the site's author", counts: { Factions: 3 }, offline: true },
  { id: "thedragonstears", title: "The Dragons Tears (MechForce UK chapter)", url: "http://www.thedragonstears.org/", archive: "https://web.archive.org/web/2/http://www.thedragonstears.org/", credit: "The Dragons Tears chapter", counts: { Rules: 13 }, offline: true },
  { id: "geo-tgsofgc", title: "The Great Slayer of Gelatinous Cubes", url: "http://geocities.com/tgsofgc/custommechs.html", archive: "https://web.archive.org/web/20090829101018/http://geocities.com/tgsofgc/custommechs.html", credit: "the site's author", counts: { Units: 45, Rules: 2 }, offline: true },
  { id: "sunderedepoch", title: "Sundered Epoch: BattleTech", url: "https://www.sunderedepoch.org/index.php/games/unofficial/battletech", credit: "Randal Snyder", counts: { Rules: 5, Scenarios: 2, Campaigns: 1, Tools: 3 } },
  { id: "zhukov_au", title: "The Zhukov AU", url: "https://thezhukovau.wordpress.com/", credit: "Steven Cross and friends", counts: { Units: 2, Campaigns: 3 }, megamek: { files: 1059, gaps: 17 }, importable: [
    ["WarShips of the SLDF: ships, stations, fighters and drones (folder)", "https://drive.google.com/drive/folders/1b97LZxsiDs675FZi9FWvEQg7BuANXE3m"],
    ["WarShips of the Great Houses (folder)", "https://drive.google.com/drive/folders/1H2-dyH-5VOvsWUkOwPZsUXWwrcGTAv-7"],
    ["XTRO Ghosts and Shadows: stealth 'Mechs and a DropShip (folder)", "https://drive.google.com/drive/folders/1nRyWGvrXo0Dw01_f68KBebBvVdNGgoCa"],
    ["XTRO Delranes Combat Equipment 3059: 'Mechs and tanks (folder)", "https://drive.google.com/drive/folders/1ebh8ForocoagffadU3CgjVPY2tpvBwIw"],
    ["The Wars of Grievance: 48 'Mechs (.zip)", "https://drive.google.com/file/d/1IxrkCPX74Gg28Npohad6HnkoXtJeM7Fk/view"],
  ] },
  { id: "geo-toadsky", title: "Toadsky's Battletech TCG War Campaign", url: "http://geocities.com/Area51/Comet/9487/toadWar.html", archive: "https://web.archive.org/web/20090829210334/http://geocities.com/Area51/Comet/9487/toadWar.html", credit: "Toadsky", counts: { Rules: 1 }, offline: true },
  { id: "twobt", title: "TWoBT: The World of BattleTech", url: "http://twobt.de/", credit: "TWoBT", counts: { Tools: 1 } },
  { id: "victorypoint", title: "Victory Point Productions", url: "https://victorypointproductions.neocities.org/", credit: "Victory Point Productions", counts: { Rules: 2, Scenarios: 8, Campaigns: 1 } },
  { id: "waypointzero", title: "WaypointZero - BattleTech scenarios", url: "https://waypointzero.co.uk/", credit: "ChrisPOldAdmin", counts: { Scenarios: 2 } },
  { id: "wolfsdragoons", title: "Wolf's Dragoons", url: "https://wolfsdragoons.com/", credit: "Wolf's Dragoons (Alpha Strike 350 group)", counts: { Rules: 1 } },
  { id: "btbooks_ru", title: "Библиотека Battletech (btbooks.ru) and forum workshop", url: "http://btbooks.ru/", credit: "the forum members", counts: { Units: 36, Rules: 1 }, builtIn: ["Classic", "Alpha Strike"] },
  { id: "tro42", title: "DropShipCommand Tech Readout", url: "http://www.tro42.com/", credit: "the designers its pages name", counts: { Units: 223 }, builtIn: ["Classic", "Alpha Strike"] },
  { id: "btkurgan", title: "Курганский BattleTech (Kurgan BattleTech)", url: "http://www.btkurgan.narod.ru/", archive: "https://web.archive.org/web/2/http://www.btkurgan.narod.ru/", credit: "the site's author", counts: { Factions: 1 }, offline: true },
];
