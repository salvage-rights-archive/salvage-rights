import type { FamilyManifest, FamilyRoute } from "@salvage-rights/shared";
import keyArt from "../content/key-art.webp";
import roleplayIcon from "../content/roleplay-icon.webp";
import tacticalisIcon from "../content/tacticalis-icon.webp";
import "./ui/styles.scss";

// The game's own pages, under /ten-thousand-fleets/tacticalis/<path>. The first route is what the family tile opens.
const tacticalisRoutes: FamilyRoute[] = [
  {
    path: "home",
    label: "Ten Thousand Fleets: Tacticalis",
    section: "workshop",
    load: () => import("./ui/HomePage"),
  },
  {
    path: "rules",
    label: "Rules reference",
    section: "workshop",
    load: () => import("./ui/RulesPage"),
  },
  {
    path: "builder",
    label: "Unit builder",
    section: "workshop",
    load: () => import("./ui/BuilderPage"),
  },
  {
    path: "force",
    label: "Force roster",
    section: "workshop",
    load: () => import("./ui/ForcePage"),
  },
  {
    path: "sheet",
    label: "Record sheet",
    section: "workshop",
    load: () => import("./ui/SheetPage"),
  },
  {
    path: "play",
    label: "Table tracker",
    section: "play",
    load: () => import("./ui/PlayPage"),
  },
  {
    path: "print",
    label: "Print the force",
    section: "play",
    load: () => import("./ui/PrintPage"),
  },
  {
    // The P1 spike for the first-person layer. It is a proof of the stack, not a game: see
    // docs/ten-thousand-fleets/16-first-person.md, and delete this route if the spike gate fails.
    path: "spike",
    label: "Contact (spike)",
    section: "play",
    load: () => import("./ui/ContactSpikePage"),
  },
  {
    // The P2 infantry slice: one yard, two fireteams, one marker. See docs/ten-thousand-fleets/16-first-person.md.
    path: "contact",
    label: "Contact (yard)",
    section: "play",
    load: () => import("./ui/ContactMissionPage"),
  },
  {
    // P4: the cockpit. Armour, batteries, ammunition and criticals read from the battle record, with torso twist.
    path: "cockpit",
    label: "Cockpit",
    section: "play",
    load: () => import("./ui/CockpitPage"),
  },
  {
    // P5: boarding. A zero-G corridor with bulkheads and hull breaches, on the same stand rules.
    path: "boarding",
    label: "Boarding",
    section: "play",
    load: () => import("./ui/BoardingPage"),
  },
  {
    // P6: vehicles and air. A convoy raid driven from the lead Pronghorn, with Sakers fighting from altitude bands.
    path: "convoy",
    label: "Convoy raid",
    section: "play",
    load: () => import("./ui/ConvoyPage"),
  },
  {
    // The fleet layer: sections, breaches, capital criticals, locks and point defence from 01-game-design.md.
    path: "fleet",
    label: "Fleet action",
    section: "play",
    load: () => import("./ui/FleetPage"),
  },
];

// The roleplaying game, under /ten-thousand-fleets/rpg/<path>. It is a second game in this family, not a new family.
const rpgRoutes: FamilyRoute[] = [
  {
    path: "home",
    label: "Ten Thousand Fleets: Roleplay",
    section: "workshop",
    load: () => import("./ui/RpgHomePage"),
  },
  {
    path: "create",
    label: "Create a character",
    section: "workshop",
    load: () => import("./ui/RpgCreatePage"),
  },
  {
    path: "characters",
    label: "Characters",
    section: "workshop",
    load: () => import("./ui/RpgCharactersPage"),
  },
  {
    path: "sheet",
    label: "Character sheet",
    section: "workshop",
    load: () => import("./ui/RpgSheetPage"),
  },
  {
    path: "campaign",
    label: "Campaign",
    section: "play",
    load: () => import("./ui/RpgCampaignPage"),
  },
  {
    path: "bestiary",
    label: "Bestiary",
    section: "workshop",
    load: () => import("./ui/RpgBestiaryPage"),
  },
  {
    path: "codex",
    label: "Codex",
    section: "workshop",
    load: () => import("./ui/RpgCodexPage"),
  },
  {
    path: "rules",
    label: "Roleplay rules",
    section: "workshop",
    load: () => import("./ui/RpgRulesPage"),
  },
];

// The atlas: a universe map from data, its system charts and body charts. It is the subtile the naval layer will read
// its strategic map from, so the routes stay flat and every page is deep-linkable by query string.
const atlasRoutes: FamilyRoute[] = [
  {
    path: "home",
    label: "Ten Thousand Fleets: Atlas",
    section: "workshop",
    load: () => import("./ui/AtlasHomePage"),
  },
  {
    path: "system",
    label: "System chart",
    section: "workshop",
    load: () => import("./ui/AtlasSystemPage"),
  },
  {
    path: "body",
    label: "Body chart",
    section: "workshop",
    load: () => import("./ui/AtlasBodyPage"),
  },
];

const manifest: FamilyManifest = {
  id: "ten-thousand-fleets",
  name: "Ten Thousand Fleets",
  blurb:
    "David Niemitz's combined-arms tabletop game: 'Mechs, vehicles, infantry, aircraft and warships, from knife range to a light-second. Weapon ratings against defensive ratings, battery banks and armour that wears down under fire. The same family holds a roleplaying layer for the people who crew them.",
  accent: "patina",
  // Placeholder key art made for this app; not David Niemitz's final artwork. Terms: ../content/NOTICE.md.
  artwork: {
    src: keyArt,
    alt: "A lone 'Mech stands on a jungle cliff above a misty city and a tower, while spacecraft fight in the sky.",
    credit:
      "AI-generated placeholder art (DeviantArt DreamUp), made by the Salvage Rights team. To be replaced with David Niemitz's artwork.",
    permission:
      "Placeholder art made for this app by the Salvage Rights team. All rights reserved.",
  },
  games: [
    {
      id: "tacticalis",
      shortName: "Tacticalis",
      fullName: "Ten Thousand Fleets: Tacticalis",
      ready: true,
      icon: tacticalisIcon,
      routes: tacticalisRoutes,
    },
    {
      id: "rpg",
      shortName: "Roleplay",
      fullName: "Ten Thousand Fleets: Roleplay",
      ready: true,
      icon: roleplayIcon,
      routes: rpgRoutes,
    },
    {
      id: "atlas",
      shortName: "Atlas",
      fullName: "Ten Thousand Fleets: Atlas",
      ready: true,
      routes: atlasRoutes,
    },
  ],
  unitTypes: [
    { id: "mech", name: "'Mech", ready: true },
    { id: "vehicle", name: "Ground vehicle", ready: true },
    { id: "infantry", name: "Infantry", ready: true },
    { id: "air", name: "VTOL / air", ready: true },
    { id: "spacecraft", name: "Spacecraft", ready: true },
  ],
  eras: [{ id: "singularity-war", name: "The Singularity War" }],
  measures: ["hexes", "kilometers"],
  routes: [],
  credits: {
    owner:
      "Ten Thousand Fleets created by David Niemitz. Tabletop rules, code, and documentation © 2026 Salvage Rights Archive Team, led by Chris Fells. All rights reserved.",
    license:
      "UNLICENSED — proprietary, all rights reserved (see LICENSE). Not open source.",
    notes: [
      "No copying, modification, distribution, sublicensing, or commercial use without prior written permission.",
      "David Niemitz may license, commercialise, or later open the game in writing.",
      "The four pilot peoples (Human, Torean, Alu'kan, LeShaii) and the Na'xir come from the serial; the class lists, racial traits, threat profiles, psychic powers and cybernetics are provisional until David supplies the setting's rules.",
      "The roleplaying characteristics, human baseline, racial modifiers and skill list are ours and provisional.",
    ],
  },
};

export default manifest;

export * from "./rules";
export * from "./data/pilots";
export * from "./data/terrain";
export * from "./data/galaxy";
export * from "./data/formations";
export * from "./data/counters";
export * from "./data/rpg";
export * from "./data/campaign";
export * from "./data/bestiary";
export * from "./data/lore";
export * from "./rules/advancement";
export * from "./rules/campaign";
export * from "./rules/encounter";
