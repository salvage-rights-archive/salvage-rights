import type { FamilyManifest, FamilyRoute } from "@salvage-rights/shared";
import { BATTLETECH_DISPATCHES } from "./dispatches";
import { EDITIONS, ERAS } from "./data/editions";
import BattletechFrame from "./ui/frame/BattletechFrame";
import { orServed } from "./ui/served";
import "./ui/shared-styles";
import { FAMILY_ART, GAME_ART } from "./artwork/games";
import { BATTLETECH_IMAGES } from "./artwork/images";
import { RPG_EDITIONS } from "./rpg/convert";

const classicRoutes: FamilyRoute[] = [
  { path: "home", label: "Classic BattleTech", section: "workshop", load: () => import("./ui/HomePage") },
  { path: "import", label: "Import from Mordel", section: "workshop", load: () => import("./ui/ImportPage") },
  { path: "converters", label: "Converters", section: "workshop", load: () => import("./ui/ConvertersPage") },
  { path: "editor", label: "'Mech editor", section: "workshop", load: orServed(() => import("./ui/EditorPage")) },
  { path: "sheet", label: "Record sheet", section: "workshop", load: orServed(() => import("./ui/SheetPage")) },
  { path: "infantry-editor", label: "Infantry editor", section: "workshop", load: () => import("./ui/infantry/InfantryEditorPage") },
  { path: "infantry-sheet", label: "Infantry record sheet", section: "workshop", load: () => import("./ui/infantry/InfantrySheetPage") },
  { path: "protomech-editor", label: "ProtoMech editor", section: "workshop", load: orServed(() => import("./ui/protomech/ProtoEditorPage")) },
  { path: "protomech-sheet", label: "ProtoMech record sheet", section: "workshop", load: orServed(() => import("./ui/protomech/ProtoSheetPage")) },
  { path: "vehicle-editor", label: "Vehicle editor", section: "workshop", load: orServed(() => import("./ui/vehicle/VehicleEditorPage")) },
  { path: "vehicle-sheet", label: "Vehicle record sheet", section: "workshop", load: orServed(() => import("./ui/vehicle/VehicleSheetPage")) },
  { path: "support-vehicle-editor", label: "Support vehicle editor", section: "workshop", load: () => import("./ui/support-vehicle/SvEditorPage") },
  { path: "support-vehicle-sheet", label: "Support vehicle record sheet", section: "workshop", load: () => import("./ui/support-vehicle/SvSheetPage") },
  { path: "building-editor", label: "Gun emplacement editor", section: "workshop", load: () => import("./ui/building/BuildingEditorPage") },
  { path: "building-sheet", label: "Gun emplacement record sheet", section: "workshop", load: () => import("./ui/building/BuildingSheetPage") },
  { path: "battlearmor-editor", label: "Battle armor editor", section: "workshop", load: () => import("./ui/battlearmor/BaEditorPage") },
  { path: "battlearmor-sheet", label: "Battle armor record sheet", section: "workshop", load: () => import("./ui/battlearmor/BaSheetPage") },
  { path: "shared-table", label: "Classic BattleTech shared table", section: "play", load: () => import("./ui/table/ClassicTablePage") },
  { path: "map-board", label: "Classic map board", section: "play", load: () => import("./ui/maps/MapBoardPage") },
];

const alphaStrikeRoutes: FamilyRoute[] = [
  { path: "home", label: "Alpha Strike", section: "workshop", load: () => import("./ui/as/AsHomePage") },
  { path: "unit", label: "Alpha Strike unit", section: "workshop", load: orServed(() => import("./ui/as/AsUnitPage")) },
  { path: "force", label: "Alpha Strike force", section: "workshop", load: () => import("./ui/as/AsForcePage") },
  { path: "table", label: "Alpha Strike table", section: "workshop", load: () => import("./ui/as/AsTablePage") },
  { path: "aids", label: "Alpha Strike play aids", section: "workshop", load: () => import("./ui/as/AsAidsPage") },
  { path: "battlefield", label: "Alpha Strike battlefield rules", section: "workshop", load: () => import("./ui/as/AsBattlefieldPage") },
  { path: "print", label: "Print Alpha Strike cards", section: "workshop", load: () => import("./ui/as/AsPrintPage") },
  { path: "packs", label: "Alpha Strike Force Packs", section: "workshop", load: () => import("./ui/as/AsPacksPage") },
  { path: "shared-table", label: "Alpha Strike shared table", section: "play", load: () => import("./ui/table/AlphaStrikeTablePage") },
];

// Aces's own routes, under /battletech/aces (ui/aces/routes.ts builds every link from the same base).
const acesRoutes: FamilyRoute[] = [
  { path: "home", label: "Aces", section: "workshop", load: () => import("./ui/aces/AcesHomePage") },
  { path: "cards", label: "Aces cards", section: "workshop", load: () => import("./ui/aces/CardLibraryPage") },
  { path: "card", label: "Aces card", section: "workshop", load: () => import("./ui/aces/CardEditorPage") },
  { path: "command", label: "Aces command card", section: "workshop", load: () => import("./ui/aces/CommandEditorPage") },
  { path: "order", label: "Aces special order", section: "workshop", load: () => import("./ui/aces/OrderEditor") },
  { path: "support", label: "Aces support card", section: "workshop", load: () => import("./ui/aces/SupportEditor") },
  { path: "new-game", label: "New Aces game", section: "workshop", load: () => import("./ui/aces/NewGamePage") },
  { path: "game", label: "Aces game", section: "workshop", load: () => import("./ui/aces/GamePage") },
  { path: "after", label: "Aces after-sortie steps", section: "workshop", load: () => import("./ui/aces/AfterSortiePage") },
  { path: "sortie", label: "Aces sortie", section: "workshop", load: () => import("./ui/aces/SortiePage") },
  { path: "campaigns", label: "Aces campaigns", section: "workshop", load: () => import("./ui/aces/CampaignsPage") },
  { path: "campaign", label: "Aces campaign", section: "workshop", load: () => import("./ui/aces/CampaignPage") },
  { path: "print", label: "Print Aces campaign sheets", section: "workshop", load: () => import("./ui/aces/AcesPrintPage") },
];

// Gothic's pages are the game's own routes (every link is built from `GOTHIC_BASE`, data/rulesets.ts). One route to a line, so a later
// piece adds its own line without touching its neighbours.
const gothicRoutes: FamilyRoute[] = [
  { path: "home", label: "BattleTech: Gothic", section: "workshop", load: () => import("./ui/gothic/GothicHomePage") },
  { path: "editor", label: "Gothic 'Mech editor", section: "workshop", load: () => import("./ui/EditorPage") },
  { path: "sheet", label: "Gothic record sheet", section: "workshop", load: () => import("./ui/SheetPage") },
  { path: "abominations", label: "Gothic Abomination units", section: "workshop", load: () => import("./ui/gothic/AbominationsPage") },
  { path: "force", label: "Gothic forces", section: "workshop", load: () => import("./ui/gothic/ForcePage") },
  { path: "play", label: "Gothic Abomination tracker", section: "play", load: () => import("./ui/gothic/TrackerPage") },
  { path: "aids", label: "Gothic rules reference", section: "workshop", load: () => import("./ui/gothic/AidsPage") },
];

// Fan TROs: the fan-made units and equipment of the community, kept under the name of the maker. Each site of the
// Archaeology-TRO has its own page, and each author of Solaris7 a bay of their own (?id=, ?author=).
const fanTroRoutes: FamilyRoute[] = [
  { path: "home", label: "BattleTech: Fan TROs", section: "archive", load: () => import("./ui/fan-tro/FanTroHomePage") },
  { path: "units", label: "BattleTech: Fan units", section: "archive", load: () => import("./ui/fan-tro/FanUnitsPage") },
  { path: "units/unit", label: "Fan TROs: one unit", section: "archive", load: () => import("./ui/fan-tro/UnitPage") },
  { path: "units/mordel", label: "Fan TROs: search mordel.net", section: "archive", load: () => import("./ui/fan-tro/MordelPage") },
  { path: "gear", label: "BattleTech: Fan equipment", section: "archive", load: () => import("./ui/fan-tro/GearPage") },
  { path: "gear/item", label: "Fan TROs: one item", section: "archive", load: () => import("./ui/fan-tro/GearItemPage") },
  { path: "rules", label: "BattleTech: Fan rules", section: "archive", load: () => import("./ui/fan-tro/RulesPage") },
  { path: "rules/rule", label: "Fan TROs: one rule", section: "archive", load: () => import("./ui/fan-tro/RulePage") },
  { path: "scenarios", label: "BattleTech: Fan scenarios", section: "archive", load: () => import("./ui/fan-tro/ScenariosPage") },
  { path: "scenarios/scenario", label: "Fan TROs: one scenario", section: "archive", load: () => import("./ui/fan-tro/ScenarioPage") },
  { path: "planets", label: "BattleTech: Fan planets", section: "archive", load: () => import("./ui/fan-tro/PlanetsPage") },
  { path: "planets/system", label: "Fan TROs: one star system", section: "archive", load: () => import("./ui/fan-tro/StarSystemPage") },
  { path: "fiction", label: "BattleTech: Fan fiction", section: "archive", load: () => import("./ui/fan-tro/LiveFictionPage") },
  { path: "fiction/anthology", label: "Fan TROs: one anthology", section: "archive", load: () => import("./ui/fan-tro/FanzinePage") },
  { path: "fanzines", label: "BattleTech: Fanzines", section: "archive", load: () => import("./ui/fan-tro/FanzinesPage") },
  { path: "fanzines/fanzine", label: "Fan TROs: one fanzine", section: "archive", load: () => import("./ui/fan-tro/FanzinePage") },
  { path: "sites", label: "BattleTech: Recovered fan sites", section: "archive", load: () => import("./ui/fan-tro/SitesPage") },
  { path: "creators", label: "BattleTech: Fan creators", section: "archive", load: () => import("./ui/fan-tro/CreatorsPage") },
  { path: "creators/creator", label: "Fan TROs: one creator", section: "archive", load: () => import("./ui/fan-tro/CreatorPage") },
  { path: "search", label: "Search the Fan TROs", section: "archive", load: () => import("./ui/fan-tro/SearchPage") },
  { path: "archaeology/site", label: "Archaeology-TRO: recovered site", section: "archive", load: () => import("./ui/fan-tro/ArchaeologySitePage") },
  { path: "archaeology/solaris7", label: "Archaeology-TRO: Solaris7", section: "archive", load: () => import("./ui/fan-tro/Solaris7Page") },
  { path: "archaeology/solaris7/armories", label: "Solaris7: the old armories address (opens the authors)", section: "archive", load: () => import("./ui/fan-tro/Solaris7ArmoriesPage") },
  { path: "archaeology/solaris7/armory", label: "Solaris7: an old armory address (opens it on its owner's page)", section: "archive", load: () => import("./ui/fan-tro/Solaris7ArmoryPage") },
  { path: "archaeology/solaris7/bay", label: "Solaris7: one author (bay and armories)", section: "archive", load: () => import("./ui/fan-tro/Solaris7BayPage") },
];

// The Gothic pages ran for a night under gothic-preview/*; a link kept from then goes to the same page under gothic/*, query kept.
const gothicPreviewRoutes: FamilyRoute[] = gothicRoutes.map((route) => ({
  path: `gothic-preview/${route.path}`,
  label: `${route.label} (old link)`,
  section: route.section,
  load: () => import("./ui/gothic/PreviewRedirect"),
}));

// AeroTech's pages are the game's own routes (the game is ready).
const aeroRoutes: FamilyRoute[] = [
  { path: "home", label: "BattleTech: AeroTech", section: "workshop", load: () => import("./ui/aero/AeroHomePage") },
  { path: "editor", label: "AeroTech unit editor", section: "workshop", load: () => import("./ui/aero/AeroEditorPage") },
  { path: "sheet", label: "AeroTech record sheet", section: "workshop", load: () => import("./ui/aero/AeroSheetPage") },
  { path: "fighter", label: "Simplified fighter builder", section: "workshop", load: () => import("./ui/aero/fighter/FighterPage") },
  { path: "dropship", label: "DropShip record sheet", section: "workshop", load: () => import("./ui/aero/DropShipSheetPage") },
];

// MechWarrior RPG: a home with a card for each of the six books, and one page for each book at /battletech/mechwarrior-rpg/<rpg id> (ui/rpg/routes.ts).
// Each page holds the converter from a character of that book to a pilot for a Classic or Alpha Strike unit (rpg/, ui/rpg/). Under each book are the
// character builder and the record sheet; a book offers them once its rules module is in rpg/engine/registry.ts.
// It lives in this family, not in a package of its own: it reads and writes the saved Classic and Alpha Strike units, and a family may not depend on another.
const mechwarriorRoutes: FamilyRoute[] = [
  { path: "home", label: "MechWarrior RPG", section: "workshop", load: () => import("./ui/rpg/RpgHomePage") },
  ...RPG_EDITIONS.flatMap((edition): FamilyRoute[] => [
    { path: edition.id, label: `${edition.title}, character to pilot`, section: "workshop", load: () => import("./ui/rpg/RpgBookPage") },
    { path: `${edition.id}/character`, label: `${edition.title}, character builder`, section: "workshop", load: () => import("./ui/rpg/CharacterBuilderPage") },
    { path: `${edition.id}/character-sheet`, label: `${edition.title}, character sheet`, section: "workshop", load: () => import("./ui/rpg/CharacterSheetPage") },
  ]),
  { path: "shared-table", label: "MechWarrior RPG shared table", section: "play", load: () => import("./ui/table/RpgTablePage") },
];

// Succession Wars is the war-room game: a home and a shared table. Its numbers are our own small game, not a
// published board's. The route list stays short, so the tile opens the home.
const successionRoutes: FamilyRoute[] = [
  { path: "home", label: "BattleTech: Succession Wars", section: "workshop", load: () => import("./ui/succession/SuccessionHomePage") },
  { path: "shared-table", label: "Succession Wars shared table", section: "play", load: () => import("./ui/table/SuccessionTablePage") },
  { path: "war-packs", label: "Succession Wars war packs", section: "play", load: () => import("./ui/succession/WarPacksPage") },
  { path: "war-packs/shared-table", label: "War pack shared table", section: "play", load: () => import("./ui/succession/WarPackTablePage") },
  { path: "war-packs/jihad/print", label: "Jihad printable set", section: "play", load: () => import("./ui/succession/JihadPackPrintPage") },
  { path: "war-pack-counters", label: "War pack counters and tokens", section: "play", load: () => import("./ui/succession/WarPackCountersPage") },
];

// Campaign play: a home with a card for each game that has a campaign. The Alpha Strike campaign's pages are here; the Aces card opens the Aces
// game's own campaigns (ui/aces/routes.ts). Every link to these pages is built in ui/campaign/routes.ts.
const campaignRoutes: FamilyRoute[] = [
  { path: "home", label: "BattleTech: Campaign Play", section: "workshop", load: () => import("./ui/campaign/CampaignHomePage") },
  { path: "alpha-strike", label: "Alpha Strike campaigns", section: "workshop", load: () => import("./ui/campaign/AsCampaignsPage") },
  { path: "alpha-strike/campaign", label: "Alpha Strike campaign", section: "workshop", load: () => import("./ui/campaign/AsCampaignPage") },
];

// The section's front page and the pages of its areas (ui/frame/areas.ts).
const areaRoutes: FamilyRoute[] = [
  { path: "home", label: "BattleTech", section: "play", load: () => import("./ui/frame/FrontPage") },
  { path: "workshop", label: "BattleTech: Workshop", section: "workshop", load: () => import("./ui/frame/WorkshopPage") },
  { path: "role-playing", label: "BattleTech: Role-playing and campaigns", section: "workshop", load: () => import("./ui/frame/RolePlayingPage") },
  { path: "role-playing/gear", label: "BattleTech: Personnel gear", section: "archive", load: () => import("./ui/fan-tro/PersonnelGearPage") },
  { path: "role-playing/gear/item", label: "Personnel gear: one item", section: "archive", load: () => import("./ui/fan-tro/PersonnelItemPage") },
  { path: "rules", label: "BattleTech: Rules", section: "archive", load: () => import("./ui/frame/RulesAreaPage") },
];

const manifest: FamilyManifest = {
  id: "battletech",
  name: "BattleTech",
  blurb:
    "Unofficial tools for the BattleTech tabletop games. Build Classic and Alpha Strike units, print record sheets, and run AeroTech, Gothic and Aces at the table.",
  accent: "rust",
  // Terms and source: ./artwork/NOTICE.md.
  artwork: FAMILY_ART,
  games: [
    { id: "classic", shortName: "Classic", fullName: "Classic BattleTech", ready: true, routes: classicRoutes, ...GAME_ART["classic"] },
    { id: "alpha-strike", shortName: "Alpha Strike", fullName: "BattleTech: Alpha Strike", ready: true, routes: alphaStrikeRoutes, ...GAME_ART["alpha-strike"] },
    { id: "aces", shortName: "Aces", fullName: "BattleTech: Aces", ready: true, routes: acesRoutes, ...GAME_ART["aces"] },
    { id: "aerotech", shortName: "AeroTech", fullName: "BattleTech: AeroTech", ready: true, routes: aeroRoutes, ...GAME_ART["aerotech"] },
    { id: "gothic", shortName: "Gothic", fullName: "BattleTech: Gothic", ready: true, routes: gothicRoutes, ...GAME_ART["gothic"] },
    { id: "fan-tros", shortName: "Fan TROs", fullName: "BattleTech: Fan TROs", ready: true, routes: fanTroRoutes, ...GAME_ART["fan-tros"] },
    { id: "nova-combat", shortName: "Nova Combat", fullName: "BattleTech: Nova Combat", ready: false, routes: [], ...GAME_ART["nova-combat"] },
    { id: "mechwarrior-rpg", shortName: "MechWarrior RPG", fullName: "BattleTech: MechWarrior Role-Playing", ready: true, routes: mechwarriorRoutes, ...GAME_ART["mechwarrior-rpg"] },
    { id: "campaign-play", shortName: "Campaign play", fullName: "BattleTech: Campaign Play", ready: true, routes: campaignRoutes, ...GAME_ART["campaign-play"] },
    { id: "succession-wars", shortName: "Succession Wars", fullName: "BattleTech: Succession Wars", ready: true, routes: successionRoutes, ...GAME_ART["succession-wars"] },
  ],
  unitTypes: (EDITIONS[0]?.unitTypes ?? []).filter((unit) => unit.ready), // the types the edition can build (data/editions.ts)
  eras: ERAS, // the Master Unit List's twelve (data/editions.ts)
  measures: ["hexes"],
  routes: [...areaRoutes, ...gothicPreviewRoutes],
  front: "home",
  frame: BattletechFrame,
  // Every picture in ./artwork, with where it appears and how it was made; the Images page lists them.
  images: BATTLETECH_IMAGES,
  // The player's Mordel key (ui/storage.ts).
  privateKeys: ["mordel-key"],
  // Dig Dispatches, the news list on the family tile (./dispatches.ts).
  dispatches: BATTLETECH_DISPATCHES,
  credits: {
    owner:
      // The code's copyright, then the owners of the game's intellectual property. The trademark lines follow the notice
      // MegaMek carries (its source headers, its LICENSE, "Intellectual Property Notices", and its README, "BattleTech IP
      // Notice"); the same text is in ../NOTICE and ../README.md. No Microsoft game assets are used, so the family does
      // not claim to be made under Microsoft's Game Content Usage Rules; ../../../LICENSING.md says what it does follow.
      "Code © 2026 Salvage Rights Archive Team. " +
      "NOTICE: The Salvage Rights Archive Team is a non-profit group of volunteers creating free software for the BattleTech community. " +
      "All BattleTech intellectual property, including its trademarks, names, logos, rules and setting, belongs to its owners: " +
      "The Topps Company, Inc., InMediaRes Productions, LLC, Catalyst Game Labs, Microsoft Corporation, Harebrained Schemes and Piranha Games. " +
      "MechWarrior, BattleMech, 'Mech and AeroTech are registered trademarks of The Topps Company, Inc. All Rights Reserved. " +
      "Catalyst Game Labs and the Catalyst Game Labs logo are trademarks of InMediaRes Productions, LLC. " +
      "The BattleTech name for electronic games is a trademark of Microsoft Corporation. " +
      "This is an unofficial, non-commercial fan project and is not affiliated with, endorsed by, or licensed by " +
      "Microsoft Corporation, The Topps Company, Inc., Catalyst Game Labs, Harebrained Schemes or Piranha Games.",
    license: "GPL-3.0-or-later",
    notes: [
      "The import from mordel.net uses the API built by MordelBlacknight.",
      "Each imported design is credited to the mordel.net member who created it. The Alpha Strike values we read from mordel.net are shown as Mordel gives them, with the same credit.",
      "The Classic BattleTech section (the import, the editor and the rules checks) was made by the Salvage Rights team.",
      "The BattleTech: Gothic section (the editor and rules check, Abomination units, forces, the Abomination tracker, the rules reference and record sheets) was made by the Salvage Rights team.",
      "The Alpha Strike roster (unit entry, saving and unit files) was made by the Salvage Rights team.",
      "The AeroTech section (the editor, the rules check and the fighter record sheets) was made by the Salvage Rights team. Its record sheets are drawn by us, with no logos or art, following the blank sheets the publishers mark for personal reproduction: AeroTech 2, AeroTech 2: Revised Edition and the Catalyst blank record sheets. The AeroTech (1986) sheet is our own layout. \"OFFICIAL\" on an AeroTech unit is what the player states, and it turns off when the design is changed.",
      "The MechWarrior RPG section (the character to pilot converter and the character builder, with the page of each rule they follow) was made by the Salvage Rights team. Its character sheets are drawn by us, with no logos or art, following the blank sheet the book allows to be photocopied for personal use.",
      "The Campaign play section (the Alpha Strike campaign: support points, crews, repairs, salvage and replacements) was made by the Salvage Rights team.",
      "The Aces section (unit cards, command cards, automated units, games and campaigns) was made by the Salvage Rights team.",
      "The shared tables (Classic BattleTech, Alpha Strike, the MechWarrior RPG and Succession Wars) were made by the Salvage Rights team. A table's state is kept on the server so both players see the same one; the dice and the rules are the same module on both devices.",
      "The Succession Wars war-room game (its worlds, its resource points, its attacks and its win condition) is our own small game and our own expression, built for this family. It is not the published board game by that name, and its numbers are not taken from it.",
      "The Succession Wars war packs (Operation Serpent, The Shattered Fortress and The ilClan Trial) are our own small hot-seat games, and they also play on a shared table with one seat for each side. Their worlds and historical owners come from the archive's succession-wars notes; their rules, map and numbers are ours. The counter and token marks on the war-pack counter sheet are our own drawings, not copies of the published pieces.",
      "\"Verified Standard Rules Compliant\" means only that our own rules check, against the rulebooks we cite, found nothing wrong with a Standard-level 'Mech; tournament organisers have the final word. \"OFFICIAL\" is what the player states about a Classic design, and it turns off when the design is changed. For Alpha Strike it depends only on the Master Unit List: a unit imported from the list and not changed is OFFICIAL, and every other unit is NOT OFFICIAL.",
      "The Fan TROs section (the fan-made units and equipment, and the Salvage Rights Archive Team's own samples) was made by the Salvage Rights team. It lists the Pleiades Mechworks designs and equipment under their CC BY-NC 4.0 licence, with the credit and licence text in src/data/NOTICE.md.",
      "The Pleiades Mechworks equipment and designs (the Improved weapons, the other items and the 'Mechs and vehicles of the r/NormalBattletech posts by u/PleiadesMechworks) are used with the author's permission under Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0). The idea and the printed figures are Pleiades Mechworks'; the rules work and any figure a post leaves out are the Salvage Rights Archive Team's. The material stays in this free, non-commercial family; the credit and licence text are in THIRD_PARTY.md at the repository root and in src/data/NOTICE.md.",
      "The pictures on the BattleTech tile, on the game pages and beside each game's name were generated by the Salvage Rights team with image tools; the Images page, under About, lists each one with its tool and its prompt. If you make artwork and can let us use it legally, we would be glad to show it and credit you: start a thread in Discussions on our GitHub repository (https://github.com/salvage-rights-archive/salvage-rights/discussions), or open an issue there.",
    ],
  },
};

export default manifest;
