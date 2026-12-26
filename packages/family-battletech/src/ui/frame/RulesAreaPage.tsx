// The Rules: the play aids of the games, the rules of the team's own unit classes, and every other fan rule.
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { RULES_PAGE, ruleHref } from "../fan-tro/archaeology";
import { HubPage } from "./HubPage";
import type { HubSection } from "./HubPage";

const SECTIONS: readonly HubSection[] = [
  {
    name: "Play aids",
    line: "Tables and dice for a game in progress.",
    links: [
      { name: "Alpha Strike play aids", to: "/battletech/alpha-strike/aids" },
      { name: "Alpha Strike battlefield rules", to: "/battletech/alpha-strike/battlefield" },
      { name: "Gothic rules reference", to: "/battletech/gothic/aids" },
    ],
  },
  {
    name: "Unit rules",
    line: "Fan-made classes of unit, each with the rules to build and play it.",
    links: SALVAGE_RIGHTS_PUBLISHER.classes.map(({ id, name }) => ({ name, to: ruleHref(id) })),
  },
  { name: "Fan rules", line: "House rules and write-ups from fan sites.", links: [{ name: "All fan rules", to: RULES_PAGE }] },
];

export default function RulesAreaPage() {
  return <HubPage title="Rules" line="Play aids, and the rules that fan units and equipment use." sections={SECTIONS} />;
}
