// The entries on the Archaeology-TRO pages: a fact list, a catalog row, an armor mapping and a saved Solaris7 work.
import { Fragment, type ComponentType } from "react";
import type { ArchaeologyArmorMapping } from "../../data/archaeology-tro";
import type { Solaris7Work } from "../../data/solaris7-bays";
import HexapodRules from "./HexapodRules";
import { BuiltMark } from "./ArchaeologyTiles";
import { rowBuilt, workBuilt } from "./archaeology";
import ExtendableTurretRules from "./ExtendableTurretRules";

/** The team's write-ups that go with a work, where we built its rules into the app: by `author/work id`. */
const HOUSE_RULES: Readonly<Record<string, readonly ComponentType[]>> = {
  "Thunder/6-legged-mechs": [HexapodRules, ExtendableTurretRules],
};
import type { EquipmentRow } from "../../rules/catalog";

const KINDS: Readonly<Record<EquipmentRow["kind"], string>> = {
  weapon: "Weapon",
  ammunition: "Ammunition",
  "heat-sink": "Heat sink",
  "jump-jet": "Jump jet",
  other: "Other",
};

export interface Field {
  readonly label: string;
  readonly value: string;
}

const amount = (value: number | string): string => (typeof value === "number" ? `${String(value)} t` : value);
const slotsText = (slots: number | string): string => (typeof slots === "number" ? `${String(slots)} ${slots === 1 ? "slot" : "slots"}` : slots);
const rulesLevelText = (row: EquipmentRow): string => (row.rulesLevel === "unlimited" ? "Unlimited (highest level)" : "Fan-made (custom)");

export function Fields({ fields }: { fields: readonly Field[] }) {
  return (
    <dl className="ft-fields">
      {fields.map((field) => (
        <Fragment key={field.label}>
          <dt>{field.label}</dt>
          <dd>{field.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

export function EquipmentEntry({ row }: { row: EquipmentRow }) {
  const fields: Field[] = [
    { label: "Kind", value: KINDS[row.kind] },
    { label: "Mass", value: amount(row.tons) },
    { label: "Critical slots", value: slotsText(row.slots) },
    { label: "Tech base", value: row.techBase === "clan" ? "Clan" : "Inner Sphere" },
    { label: "Rules level", value: rulesLevelText(row) },
  ];
  if (row.heat !== undefined) fields.push({ label: "Heat", value: String(row.heat) });
  if (row.damage !== undefined) fields.push({ label: "Damage", value: row.damage });
  if (row.range !== undefined) fields.push({ label: "Range", value: row.range.join("/") });
  if (row.shotsPerTon !== undefined) fields.push({ label: "Shots per ton", value: String(row.shotsPerTon) });
  fields.push({ label: "Source", value: row.cite.book });
  if (row.credit !== undefined) fields.push({ label: "Credit", value: row.credit });
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">
          {row.name}
          {rowBuilt(row.id) && <BuiltMark />}
        </span>
        <span className="ft-entry__meta">{`${KINDS[row.kind]}, ${amount(row.tons)}, ${slotsText(row.slots)}, ${rulesLevelText(row)}`}</span>
      </summary>
      <div className="ft-entry__body">
        <Fields fields={fields} />
        {row.printedNote !== undefined && <p>{row.printedNote}</p>}
      </div>
    </details>
  );
}

export function ArmorEntry({ armor }: { armor: ArchaeologyArmorMapping }) {
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">
          {armor.sourceName}
          <BuiltMark />
        </span>
        <span className="ft-entry__meta">{`Armor type, maps to ${armor.catalogName}`}</span>
      </summary>
      <div className="ft-entry__body">
        <Fields
          fields={[
            { label: "Kind", value: "Armor type" },
            { label: "Human Sphere name", value: armor.sourceName },
            { label: "Catalog armor", value: `${armor.catalogName} (${armor.catalogId})` },
            { label: "Tech base", value: armor.techBase },
            { label: "Rules level", value: "Experimental (existing canon armor type)" },
            { label: "Source", value: "The Human Sphere technology page" },
          ]}
        />
        <p>{armor.note}</p>
      </div>
    </details>
  );
}

export function Solaris7WorkEntry({ work, author }: { work: Solaris7Work; author?: string }) {
  const houseRules = author === undefined ? [] : (HOUSE_RULES[`${author}/${work.id}`] ?? []);
  return (
    <details className="ft-entry ft-bay-work">
      <summary>
        <span className="ft-entry__name">
          {work.title}
          {workBuilt(work) && <BuiltMark />}
        </span>
        <span className="ft-entry__meta">
          {`${work.kinds.join(" · ")}${work.postedWhen === "" ? "" : ` · ${work.postedWhen}`}`}
        </span>
      </summary>
      <div className="ft-entry__body">
        <p>{work.summary}</p>
        {work.built !== undefined && <p className="ft-built-note">{`Built and in the game: ${work.built}`}</p>}
        <Fields
          fields={[
            { label: "Kinds", value: work.kinds.join(", ") },
            { label: "Posted", value: work.postedWhen === "" ? "Unknown" : work.postedWhen },
            { label: "Posts", value: String(work.posts) },
            { label: "Contributors", value: work.contributors.length === 0 ? "None" : work.contributors.join(", ") },
            { label: "Original URL", value: work.originalUrl },
            { label: "Archive file", value: `archive/dead-sites/pages/solaris7/${work.archiveFile}` },
          ]}
        />
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={work.originalUrl} target="_blank" rel="noreferrer">
            Original thread
          </a>
          {work.waybackUrl !== undefined && (
            <a className="bt-button bt-button--secondary" href={work.waybackUrl} target="_blank" rel="noreferrer">
              Archive.org copy
            </a>
          )}
        </p>
        {houseRules.map((HouseRule, i) => (
          <HouseRule key={i} />
        ))}
      </div>
    </details>
  );
}
