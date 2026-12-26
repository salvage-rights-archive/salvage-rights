// The Workshop: every kind of unit under its group, each to the page that starts, lists and opens units of that kind.
import { AERO_FIGHTER, AERO_HOME } from "../aero/routes";
import { homeHref, mordelHref } from "../classicTypes";
import { MORDEL_UNITS_PAGE } from "../fan-tro/archaeology";
import { HubPage } from "./HubPage";
import type { HubSection } from "./HubPage";

const SECTIONS: readonly HubSection[] = [
  {
    name: "Ground",
    line: "Units that walk, roll, hover or dig in.",
    links: [
      { name: "BattleMechs and IndustrialMechs", to: homeHref("mech") },
      { name: "ProtoMechs", to: homeHref("protomech") },
      { name: "Combat Vehicles", to: homeHref("vehicle") },
      { name: "Support Vehicles", to: homeHref("support-vehicle") },
      { name: "Infantry", to: homeHref("infantry") },
      { name: "Battle Armor", to: homeHref("battle-armor") },
      { name: "Buildings", to: homeHref("building") },
      { name: "Gothic 'Mechs", to: "/battletech/gothic/home" },
    ],
  },
  {
    name: "Black Navy",
    line: "Units that fight in space.",
    links: [
      { name: "AeroSpace Fighters", to: AERO_HOME },
      { name: "Small Craft", to: AERO_HOME },
      { name: "DropShips", to: AERO_HOME },
      { name: "JumpShips", to: AERO_HOME },
      { name: "WarShips", to: AERO_HOME },
      { name: "Stations", to: AERO_HOME },
      { name: "Simplified fighters", to: AERO_FIGHTER },
    ],
  },
  {
    name: "Air",
    line: "Units that stay in the atmosphere.",
    links: [
      { name: "Conventional Fighters", to: AERO_HOME },
      { name: "Airships", to: homeHref("support-vehicle") },
      { name: "VTOLs", to: homeHref("vehicle") },
      { name: "WiGEs", to: homeHref("vehicle") },
    ],
  },
  {
    name: "Wet Navy",
    line: "Ships and boats, and what goes under them.",
    links: [
      { name: "Surface", to: homeHref("vehicle") },
      { name: "Subsurface", to: homeHref("vehicle") },
    ],
  },
  { name: "Special", line: "Units that change from one group to another.", links: [{ name: "Land-Air 'Mechs", to: homeHref("mech") }] },
  {
    name: "Cards and imports",
    line: "Alpha Strike and Aces cards, and units from other programs.",
    links: [
      { name: "Alpha Strike units", to: "/battletech/alpha-strike/home" },
      { name: "Aces cards", to: "/battletech/aces/cards" },
      { name: "Import from Mordel", to: mordelHref("mech") },
      { name: "Search mordel.net", to: MORDEL_UNITS_PAGE },
      { name: "Converters", to: "/battletech/classic/converters" },
    ],
  },
];

export default function WorkshopPage() {
  return <HubPage title="Workshop" line="Pick a kind of unit to build one, or to open the ones you have saved." sections={SECTIONS} />;
}
