// One armory of the old Solaris7 site on a page of its own: whose it was, the archived copy, and its designs by type, folded away until opened.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ARMORY_TYPES } from "../../data/solaris7-armories";
import type { ArmoryDesign } from "../../data/solaris7-armory-designs";
import { TEAM_SAMPLES } from "../../data/team-samples";
import { FAN_TRO_HOME, SOLARIS7_HOME, bayHref } from "./archaeology";
import {
  ARMORIES_HOME,
  armoryArchive,
  armoryBay,
  armoryByKey,
  armoryCount,
  armoryMeta,
  armoryName,
  armoryOwner,
  armoryState,
  armoryTypes,
  armoryUrl,
  armoryWords,
} from "./armories";
import { Fields } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { BayEmblem } from "./ArchaeologyTiles";
import ChassisList from "./ChassisList";
import { countText } from "./chassis-groups";
import { armoryUnits, groupFanUnits } from "./fan-units";
import TitleGroups from "./TitleGroups";
import { StateMark } from "./WiringMark";
import { OwnersNote } from "./OwnersNote";
import "../classic.scss";
import "./fan-tro.scss";

type Designs = readonly (readonly ArmoryDesign[])[];

/** "Atlas AS7-D · 100 tons · Inner Sphere". */
const line = ([name, tons, tech]: ArmoryDesign): string => [name, tons === "" ? "" : `${tons} tons`, tech].filter((part) => part !== "").join(" · ");

export default function Solaris7ArmoryPage() {
  const [params] = useSearchParams();
  const row = armoryByKey(params.get("id"));
  const key = row?.[0];
  const [designs, setDesigns] = useState<Designs | undefined>(undefined);
  useEffect(() => {
    if (key === undefined) return;
    let live = true;
    void import("../../data/solaris7-armory-designs").then((module) => {
      if (live) setDesigns(module.ARMORY_DESIGNS[key] ?? []);
    });
    return () => {
      live = false;
    };
  }, [key]);
  if (row === undefined) {
    return (
      <div className="sr-page ft-page">
        <Link className="bt-back" to={ARMORIES_HOME}>
          <span aria-hidden="true">&larr; </span>Armories
        </Link>
        <h1>Armory not found</h1>
        <p>This armory is not in the list.</p>
      </div>
    );
  }
  const bay = armoryBay(row);
  const fields: Field[] = [
    { label: "Owner", value: armoryOwner(row) },
    { label: "Status", value: "No longer online" },
    { label: "Original address", value: armoryUrl(row) },
    { label: "In our games", value: armoryWords(row) },
  ];
  const types = armoryTypes(row);
  // Designs of this armory whose page was never finished, and that we built a version of ourselves.
  const ours = TEAM_SAMPLES.filter((spec) => spec.inspiredBy?.armory === row[0]);
  const built = groupFanUnits(armoryUnits(row[0]));
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={ARMORIES_HOME}>
        <span aria-hidden="true">&larr; </span>Armories
      </Link>
      <div className="ft-banner">
        <BayEmblem author={armoryName(row)} state={armoryState(row)} />
        <div>
          <div className="ft-headed">
            <h1>{armoryName(row)}</h1>
            <StateMark state={armoryState(row)} detail={armoryWords(row)} />
          </div>
          <p className="ft-banner__meta">{`Offline · ${armoryMeta(row)}`}</p>
        </div>
      </div>
      <section className="ft-panel" aria-labelledby="ft-armory-about">
        <h2 id="ft-armory-about">Where it came from</h2>
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={armoryArchive(row)} target="_blank" rel="noreferrer">
            Archived copy
          </a>
          {bay !== undefined && (
            <Link className="bt-button bt-button--secondary" to={bayHref(bay)}>
              Its Solaris7 bay
            </Link>
          )}
          <Link className="bt-button bt-button--secondary" to={SOLARIS7_HOME}>
            Solaris7
          </Link>
        </p>
        <Fields fields={fields} />
        <OwnersNote />
      </section>
      {built.length > 0 && (
        <section aria-labelledby="ft-armory-built">
          <h2 id="ft-armory-built">Built here</h2>
          <p>
            {`${countText(built)}. A link opens a preview: nothing is saved until you press Save. None of these is OFFICIAL.`}
          </p>
          <ChassisList groups={built} noun="chassis" />
        </section>
      )}
      {ours.map((spec) => (
        <p key={spec.id}>
          {`The ${spec.inspiredBy?.original ?? ""} was never finished here. We made our own version, the ${spec.name}: see `}
          <Link to={FAN_TRO_HOME}>the Salvage Rights Archive Team&apos;s TRO</Link>.
        </p>
      ))}
      <section aria-labelledby="ft-armory-designs">
        <h2 id="ft-armory-designs">What is there</h2>
        <ul className="ft-key" aria-labelledby="ft-armory-designs">
          {types.map(([type, count]) => (
            <li key={type}>{`${type}: ${String(count)}`}</li>
          ))}
        </ul>
        {designs === undefined && armoryCount(row) > 0 && <p role="status">Loading designs…</p>}
        {designs !== undefined && (
          <TitleGroups
            groups={types.map(([type, count]) => ({
              key: type,
              label: type,
              count,
              titles: (designs[ARMORY_TYPES.indexOf(type)] ?? []).map(line),
            }))}
          />
        )}
      </section>
    </div>
  );
}
