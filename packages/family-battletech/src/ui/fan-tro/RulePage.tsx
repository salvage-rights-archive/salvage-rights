// One set of fan rules. A unit class of the team's own also has its fluff and the units built under it.
import { EntryPage } from "@salvage-rights/shared";
import type { ComponentType } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import type { FanTroClass } from "../../data/fan-tro";
import { teamSamplesForUnit } from "../../data/team-samples";
import { FAN_UNITS_PAGE, RULES_PAGE, SOLARIS7_HOME, creatorHref, siteHref, unitHref } from "./archaeology";
import { siteRules } from "../../data/site-rules";
import ExtendableTurretRules from "./ExtendableTurretRules";
import { TEAM } from "./fan-lists";
import HexapodRules from "./HexapodRules";
import { HOUSE_RULES } from "./house-rules";
import NotFound from "./NotFound";
import SiteRulesText from "./SiteRulesText";
import { ArmouryRpgRules, StablesRpgRules } from "./Solaris7CampaignRules";
import Solaris7MechRules from "./Solaris7MechRules";
import Solaris7VehicleRules from "./Solaris7VehicleRules";
import "../classic.scss";
import "./fan-tro.scss";

const BACK = { to: RULES_PAGE, label: "Fan rules" };
const WRITE_UPS: Readonly<Record<(typeof HOUSE_RULES)[number]["id"], ComponentType<{ top?: boolean }>>> = {
  hexapod: HexapodRules,
  "extendable-turret": ExtendableTurretRules,
  "solaris7-mechs": Solaris7MechRules,
  "solaris7-vehicles": Solaris7VehicleRules,
  "armoury-rpg": ArmouryRpgRules,
  "stables-rpg": StablesRpgRules,
};

function ClassPage({ type }: { type: FanTroClass }) {
  const parts = [
    { title: "Fluff", paragraphs: type.fluff },
    { title: "Rules", paragraphs: type.rules },
  ];
  return (
    <EntryPage back={BACK} title={type.name} by={<Link to={creatorHref("team")}>{`By the ${TEAM}`}</Link>} line={type.short} source={<p>{SALVAGE_RIGHTS_PUBLISHER.licence}</p>}>
      <p>{type.summary}</p>
      {parts.map(({ title, paragraphs }) => (
        <section key={title} aria-label={`${type.name} ${title.toLowerCase()}`}>
          <h2>{title}</h2>
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
      ))}
      <h2>Units</h2>
      <p className="ft-links">
        {SALVAGE_RIGHTS_PUBLISHER.units
          .filter((unit) => unit.classId === type.id)
          .map((unit) => (
            <Link key={unit.id} className="bt-button bt-button--secondary" to={unitHref(teamSamplesForUnit(unit.id)[0]?.id ?? unit.id)}>
              {unit.name}
            </Link>
          ))}
      </p>
    </EntryPage>
  );
}

export default function RulePage() {
  const [params] = useSearchParams();
  const id = params.get("id");
  // Rebuilt designs were listed here once. They are units: an old link goes to the team's units.
  if (id === "rebuilt-designs") return <Navigate to={`${FAN_UNITS_PAGE}?maker=${encodeURIComponent(TEAM)}`} replace />;
  const type = SALVAGE_RIGHTS_PUBLISHER.classes.find((one) => one.id === id);
  if (type !== undefined) return <ClassPage type={type} />;
  const site = siteRules(id);
  if (site !== undefined)
    return (
      <EntryPage back={BACK} title={site.name} by={<Link to={siteHref(site.id)}>{`From ${site.maker}`}</Link>} line={site.line}>
        <SiteRulesText site={site} />
      </EntryPage>
    );
  const rule = HOUSE_RULES.find((one) => one.id === id);
  if (rule === undefined) return <NotFound back={BACK} what="rule" />;
  const WriteUp = WRITE_UPS[rule.id];
  return (
    <EntryPage back={BACK} title={rule.name} by={<Link to={SOLARIS7_HOME}>From the players of Solaris7</Link>} line={rule.line}>
      <WriteUp top />
    </EntryPage>
  );
}
