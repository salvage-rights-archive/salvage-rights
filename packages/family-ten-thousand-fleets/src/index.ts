import type { FamilyManifest } from "@salvage-rights/shared";
import crest from "../content/crest.webp";

const manifest: FamilyManifest = {
  id: "ten-thousand-fleets",
  name: "Ten Thousand Fleets",
  blurb:
    "David Niemitz's combined-arms tabletop game: 'Mechs, vehicles, infantry, aircraft and warships, from knife range to a light-second. Weapon ratings against defensive ratings, battery banks and armour that wears down under fire.",
  accent: "patina",
  // David Niemitz's crest, not ours. Terms: ../content/NOTICE.md.
  artwork: {
    src: crest,
    alt: "A shield crest: a blue spiral around a gold disc, inside a gold border.",
    credit: "Ten Thousand Fleets, David Niemitz. Used with permission.",
    permission: "Supplied by David Niemitz for this app. All rights reserved.",
  },
  games: [
    {
      id: "ten-thousand-fleets",
      shortName: "Ten Thousand Fleets",
      fullName: "Ten Thousand Fleets",
      ready: false,
      routes: [],
    },
  ],
  unitTypes: [],
  eras: [],
  measures: ["kilometers"],
  routes: [],
  credits: {
    owner:
      "Ten Thousand Fleets created by David Niemitz. Tabletop rules, code, and documentation © 2026 Salvage Rights Archive Team, led by Chris Fells. All rights reserved.",
    license: "UNLICENSED — proprietary, all rights reserved (see LICENSE). Not open source.",
    notes: [
      "No copying, modification, distribution, sublicensing, or commercial use without prior written permission.",
      "David Niemitz may license, commercialise, or later open the game in writing.",
    ],
  },
};

export default manifest;

export * from "./rules";
