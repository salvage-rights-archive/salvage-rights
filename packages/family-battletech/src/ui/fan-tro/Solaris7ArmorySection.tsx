// One armory of the old Solaris7 site, as a section of its owner's page: the archived copy, what is built, and its designs by type, fetched when it opens.
import { useState } from "react";
import { Link } from "react-router";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { ARMORY_TYPES } from "../../data/solaris7-armories";
import type { ArmoryRow } from "../../data/solaris7-armories";
import { armoryDigest } from "../../data/solaris7-armory-designs";
import type { ArmoryDesign, ArmoryDigest } from "../../data/solaris7-armory-designs";
import { TEAM_SAMPLES } from "../../data/team-samples";
import { creatorHref } from "./archaeology";
import { armoryArchive, armoryCount, armoryMeta, armoryName, armoryState, armoryTypes, armoryUrl, armoryWords } from "./armories";
import { Fields } from "./ArchaeologyEntries";
import ChassisList from "./ChassisList";
import { countText } from "./chassis-groups";
import { armoryUnits, groupFanUnits } from "./fan-units";
import { armoryAnchor, armoryYear } from "./solaris7-authors";
import TitleGroups from "./TitleGroups";
import { SOURCE_WORDS, SourceMark } from "./SourceMark";
import { StateMark } from "./WiringMark";

/** "Atlas AS7-D · 100 tons · Inner Sphere". */
const line = ([name, tons, tech]: ArmoryDesign): string => [name, tons === "" ? "" : `${tons} tons`, tech].filter((part) => part !== "").join(" · ");

/** The designs of the armory's saved list, fetched the first time the list is unfolded (or at once when the page was opened on this armory). */
function Designs({ row, open: openAtStart }: { row: ArmoryRow; open: boolean }) {
  const [open, setOpen] = useState(openAtStart);
  const { data, problem, retry } = useDigest<ArmoryDigest>(open ? armoryDigest(row[0]) : undefined);
  const types = armoryTypes(row);
  return (
    <details
      className="ft-entry"
      open={openAtStart}
      onToggle={(event) => {
        if (event.currentTarget.open) setOpen(true);
      }}
    >
      <summary>
        <span className="ft-entry__name">{`The armory's list (${String(armoryCount(row))})`}</span>
        <span className="ft-entry__meta">{types.map(([type, count]) => `${type}: ${String(count)}`).join(" · ")}</span>
      </summary>
      <div className="ft-entry__body">
        {data === undefined && open && armoryCount(row) > 0 && <DigestStatus what="the designs" problem={problem} retry={retry} />}
        {data !== undefined && (
          <TitleGroups
            groups={types.map(([type, count]) => ({
              key: type,
              label: type,
              count,
              titles: (data.designs[ARMORY_TYPES.indexOf(type)] ?? []).map(line),
            }))}
          />
        )}
      </div>
    </details>
  );
}

export default function Solaris7ArmorySection({ row, open = false }: { row: ArmoryRow; open?: boolean }) {
  const id = armoryAnchor(row[0]);
  // Designs of this armory whose page was never finished, and that we built a version of ourselves.
  const ours = TEAM_SAMPLES.filter((spec) => spec.inspiredBy?.armory === row[0]);
  const built = groupFanUnits(armoryUnits(row[0]));
  return (
    <section id={id} className="ft-panel ft-armory" aria-labelledby={`${id}-title ${id}-meta`}>
      <div className="ft-headed">
        <h3 id={`${id}-title`}>{armoryName(row)}</h3>
        <SourceMark source="old-armory" />
        <StateMark state={armoryState(row)} detail={armoryWords(row)} />
      </div>
      <p id={`${id}-meta`} className="ft-banner__meta">{`${SOURCE_WORDS["old-armory"]}, saved ${armoryYear(row)} · ${armoryMeta(row)}`}</p>
      <p className="ft-links">
        <a className="bt-button bt-button--secondary" href={armoryArchive(row)} target="_blank" rel="noreferrer">
          Archived copy
        </a>
      </p>
      <Fields
        fields={[
          { label: "Status", value: "No longer online" },
          { label: "Original address", value: armoryUrl(row) },
          { label: "In our games", value: armoryWords(row) },
        ]}
      />
      {built.length > 0 && (
        <>
          <h4>Built here</h4>
          <p>{`${countText(built)}. A link opens a preview: nothing is saved until you press Save. None of these is OFFICIAL.`}</p>
          <ChassisList groups={built} noun="chassis" />
        </>
      )}
      {ours.map((spec) => (
        <p key={spec.id}>
          {`The ${spec.inspiredBy?.original ?? ""} was never finished here. We made our own version, the ${spec.name}: see `}
          <Link to={creatorHref("team")}>the Salvage Rights Archive Team&apos;s TRO</Link>.
        </p>
      ))}
      <Designs row={row} open={open} />
    </section>
  );
}
