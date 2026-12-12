import type { FamilyManifest, FamilyRoute } from "@salvage-rights/shared";
import { EDITIONS, ERAS } from "./data/editions";
import "./ui/shared-styles";
import { FAMILY_ART, GAME_ART } from "./artwork/games";
import { RPG_EDITIONS } from "./rpg/convert";

const classicRoutes: FamilyRoute[] = [
  { path: "home", label: "Classic BattleTech", section: "workshop", load: () => import("./ui/HomePage") },
  { path: "import", label: "Import from Mordel", section: "workshop", load: () => import("./ui/ImportPage") },
  { path: "editor", label: "'Mech editor", section: "workshop", load: () => import("./ui/EditorPage") },
  { path: "sheet", label: "Record sheet", section: "workshop", load: () => import("./ui/SheetPage") },
  { path: "infantry-editor", label: "Infantry editor", section: "workshop", load: () => import("./ui/infantry/InfantryEditorPage") },
  { path: "infantry-sheet", label: "Infantry record sheet", section: "workshop", load: () => import("./ui/infantry/InfantrySheetPage") },
  { path: "protomech-editor", label: "ProtoMech editor", section: "workshop", load: () => import("./ui/protomech/ProtoEditorPage") },
  { path: "protomech-sheet", label: "ProtoMech record sheet", section: "workshop", load: () => import("./ui/protomech/ProtoSheetPage") },
  { path: "vehicle-editor", label: "Vehicle editor", section: "workshop", load: () => import("./ui/vehicle/VehicleEditorPage") },
  { path: "vehicle-sheet", label: "Vehicle record sheet", section: "workshop", load: () => import("./ui/vehicle/VehicleSheetPage") },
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
  { path: "unit", label: "Alpha Strike unit", section: "workshop", load: () => import("./ui/as/AsUnitPage") },
  { path: "force", label: "Alpha Strike force", section: "workshop", load: () => import("./ui/as/AsForcePage") },
  { path: "table", label: "Alpha Strike table", section: "workshop", load: () => import("./ui/as/AsTablePage") },
  { path: "aids", label: "Alpha Strike play aids", section: "workshop", load: () => import("./ui/as/AsAidsPage") },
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
  { path: "war-pack-counters", label: "War pack counters and tokens", section: "play", load: () => import("./ui/succession/WarPackCountersPage") },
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
    { id: "nova-combat", shortName: "Nova Combat", fullName: "BattleTech: Nova Combat", ready: false, routes: [], ...GAME_ART["nova-combat"] },
    { id: "mechwarrior-rpg", shortName: "MechWarrior RPG", fullName: "BattleTech: MechWarrior Role-Playing", ready: true, routes: mechwarriorRoutes, ...GAME_ART["mechwarrior-rpg"] },
    { id: "campaign-play", shortName: "Campaign play", fullName: "BattleTech: Campaign Play", ready: false, routes: [], ...GAME_ART["campaign-play"] },
    { id: "succession-wars", shortName: "Succession Wars", fullName: "BattleTech: Succession Wars", ready: true, routes: successionRoutes, ...GAME_ART["succession-wars"] },
  ],
  unitTypes: (EDITIONS[0]?.unitTypes ?? []).filter((unit) => unit.ready), // the types the edition can build (data/editions.ts)
  eras: ERAS, // the Master Unit List's twelve (data/editions.ts)
  measures: ["hexes"],
  routes: gothicPreviewRoutes,
  // The player's Mordel key (ui/storage.ts).
  privateKeys: ["mordel-key"],
  credits: {
    owner:
      // The non-affiliation notice fan projects for this game commonly carry, word for word, then two lines of our own.
      "BattleTech, 'Mech, BattleMech, and MechWarrior are registered trademarks and/or trademarks of The Topps Company, Inc. " +
      "in the United States and/or other countries. " +
      "Catalyst Game Labs and the Catalyst Game Labs logo are trademarks of InMediaRes Productions, LLC. " +
      "This is an unofficial, non-commercial fan project and is not affiliated with or endorsed by Topps or Catalyst Game Labs. " +
      "The BattleTech name for electronic games is a trademark of Microsoft Corporation, which has not endorsed this project either. " +
      "BattleTech game material is copyright The Topps Company, Inc. All rights reserved.",
    license: "GPL-3.0-or-later",
    notes: [
      "The import from mordel.net uses the API built by MordelBlacknight.",
      "Each imported design is credited to the mordel.net member who created it. The Alpha Strike values we read from mordel.net are shown as Mordel gives them, with the same credit.",
      "The Classic BattleTech section (the import, the editor and the rules checks) was made by the Salvage Rights team.",
      "The BattleTech: Gothic section (the editor and rules check, Abomination units, forces, the Abomination tracker, the rules reference and record sheets) was made by the Salvage Rights team.",
      "The Alpha Strike roster (unit entry, saving and unit files) was made by the Salvage Rights team.",
      "The AeroTech section (the editor, the rules check and the fighter record sheets) was made by the Salvage Rights team. Its record sheets are drawn by us, with no logos or art, following the blank sheets the publishers mark for personal reproduction: AeroTech 2, AeroTech 2: Revised Edition and the Catalyst blank record sheets. The AeroTech (1986) sheet is our own layout. \"OFFICIAL\" on an AeroTech unit is what the player states, and it turns off when the design is changed.",
      "The MechWarrior RPG section (the character to pilot converter and the character builder, with the page of each rule they follow) was made by the Salvage Rights team. Its character sheets are drawn by us, with no logos or art, following the blank sheet the book allows to be photocopied for personal use.",
      "The Aces section (unit cards, command cards, automated units, games and campaigns) was made by the Salvage Rights team.",
      "The shared tables (Classic BattleTech, Alpha Strike, the MechWarrior RPG and Succession Wars) were made by the Salvage Rights team. A table's state is kept on the server so both players see the same one; the dice and the rules are the same module on both devices.",
      "The Succession Wars war-room game (its worlds, its resource points, its attacks and its win condition) is our own small game and our own expression, built for this family. It is not the published board game by that name, and its numbers are not taken from it.",
      "The Succession Wars war packs (Operation Serpent, The Shattered Fortress and The ilClan Trial) are our own small hot-seat games, and they also play on a shared table with one seat for each side. Their worlds and historical owners come from the archive's succession-wars notes; their rules, map and numbers are ours. The counter and token marks on the war-pack counter sheet are our own drawings, not copies of the published pieces.",
      "\"Verified Standard Rules Compliant\" means only that our own rules check, against the rulebooks we cite, found nothing wrong with a Standard-level 'Mech; tournament organisers have the final word. \"OFFICIAL\" is what the player states about a Classic design, and it turns off when the design is changed. For Alpha Strike it depends only on the Master Unit List: a unit imported from the list and not changed is OFFICIAL, and every other unit is NOT OFFICIAL.",
      "The pictures on the BattleTech tile and for each game were generated with an AI image tool (DeviantArt DreamUp, creen.ai for Nova Combat, Campaign play and Succession Wars, and freegen.app for MechWarrior RPG); the picture shown on the Classic BattleTech page when no 'Mech is saved was generated with another (Nano Banana 2). We would rather show work made by a person. If you are an artist, or hold the rights to a piece, and can let us use it legally, we will gladly replace any AI-generated art here and credit you. To offer a piece, start a thread in Discussions on our GitHub repository (https://github.com/salvage-rights-archive/salvage-rights/discussions), or open an issue there.",
    ],
  },
};

export default manifest;
