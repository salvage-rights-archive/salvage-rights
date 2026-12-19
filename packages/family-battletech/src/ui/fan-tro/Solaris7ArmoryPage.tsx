// One armory of the old Solaris7 site on a page of its own: whose it was, the archived copy, and its designs by type, folded away until opened.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ARMORY_TYPES } from "../../data/solaris7-armories";
import type { ArmoryDesign } from "../../data/solaris7-armory-designs";
import { SOLARIS7_HOME, bayHref } from "./archaeology";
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
  armoryWiring,
} from "./armories";
import { Fields } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { BayEmblem } from "./ArchaeologyTiles";
import TitleGroups from "./TitleGroups";
import { StateMark, wiringWords } from "./WiringMark";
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
    { label: "In our games", value: wiringWords(armoryWiring()) },
  ];
  const types = armoryTypes(row);
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={ARMORIES_HOME}>
        <span aria-hidden="true">&larr; </span>Armories
      </Link>
      <div className="ft-banner">
        <BayEmblem author={armoryName(row)} state={armoryState()} />
        <div>
          <div className="ft-headed">
            <h1>{armoryName(row)}</h1>
            <StateMark state={armoryState()} />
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
      </section>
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
