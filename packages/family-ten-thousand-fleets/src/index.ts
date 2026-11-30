import type { FamilyManifest } from "@salvage-rights/shared";
import crest from "../content/crest.webp";

const manifest: FamilyManifest = {
  id: "ten-thousand-fleets",
  name: "Ten Thousand Fleets",
  blurb: "Fleet battles across the kilometers.",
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
      "Ten Thousand Fleets is the work of David Niemitz. Setting, art and data are used with his permission. All rights reserved.",
    license: "Apache-2.0 (code)",
    notes: [],
  },
};

export default manifest;

export * from "./rules";
