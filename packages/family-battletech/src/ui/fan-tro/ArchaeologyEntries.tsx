// The entries on the Archaeology-TRO pages: a fact list, a catalog row, an armor mapping and a saved Solaris7 work.
import { Fragment, type ComponentType } from "react";
import type { ArchaeologyArmorMapping } from "../../data/archaeology-tro";
import type { SampsonDesign, SampsonPage, SampsonTroLine } from "../../data/archaeology-sampson";
import type { Solaris7Work } from "../../data/solaris7-bays";
import HexapodRules from "./HexapodRules";
import { ARMOR_WIRING, designWiring, rowWiring, workWiring } from "./archaeology";
import { WiringMark, wiringWords } from "./WiringMark";
import { Link } from "react-router";
import { sampsonUnitsOf } from "./sampson-records";
import ExtendableTurretRules from "./ExtendableTurretRules";
import { sampsonFigureFields } from "../../data/archaeology-sampson-figures";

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
    { label: "Games", value: wiringWords(rowWiring(row.id)) },
  ];
  if (row.heat !== undefined) fields.push({ label: "Heat", value: String(row.heat) });
  if (row.damage !== undefined) fields.push({ label: "Damage", value: row.damage });
  if (row.range !== undefined) fields.push({ label: "Range", value: row.range.join("/") });
  if (row.shotsPerTon !== undefined) fields.push({ label: "Shots per ton", value: String(row.shotsPerTon) });
  fields.push(...sampsonFigureFields(row.id));
  fields.push({ label: "Source", value: row.cite.book });
  if (row.credit !== undefined) fields.push({ label: "Credit", value: row.credit });
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">
          {row.name}
          <WiringMark wiring={rowWiring(row.id)} />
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
          <WiringMark wiring={ARMOR_WIRING} />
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
            { label: "Games", value: wiringWords(ARMOR_WIRING) },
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
          <WiringMark wiring={workWiring(work)} />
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
            { label: "Games", value: wiringWords(workWiring(work)) },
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

/** The original and archive links of one recovered page. */
export function PageLinks({ page }: { page: SampsonPage }) {
  return (
    <p className="ft-links">
      <a className="bt-button bt-button--secondary" href={page.originalUrl} target="_blank" rel="noreferrer">
        Original page
      </a>
      <a className="bt-button bt-button--secondary" href={page.archiveUrl} target="_blank" rel="noreferrer">
        {`Archive capture, ${page.archivedWhen}`}
      </a>
    </p>
  );
}

export function PageEntry({ page }: { page: SampsonPage }) {
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">{page.title}</span>
        <span className="ft-entry__meta">{page.file}</span>
      </summary>
      <div className="ft-entry__body">
        <p>{page.holds}</p>
        <PageLinks page={page} />
      </div>
    </details>
  );
}

/** A design page's TRO header as the page prints it: each label and value, with the armament listed under its label. */
function TroHeader({ name, lines }: { name: string; lines: readonly SampsonTroLine[] }) {
  return (
    <dl className="ft-fields ft-tro" aria-label={`${name}: technical readout`}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          <dt>{line.label}</dt>
          <dd>
            {line.value}
            {line.items !== undefined && (
              <ul className="ft-tro__items">
                {line.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            )}
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

const MARKS = { "*": "uses Tactical Handbook equipment", "#": "uses special equipment from the R+D page or another site" } as const;

/** `items`: the site's own catalog rows the design's units carry, shown inside its entry so that everything of the design is in one place. */
export function DesignEntry({ design, page, items = [] }: { design: SampsonDesign; page?: SampsonPage; items?: readonly EquipmentRow[] }) {
  const mass = design.tons === null ? "mass not printed" : `${design.tons.toLocaleString("en")} t`;
  const fields: Field[] = [
    { label: "Catalogue", value: design.catalogClass },
    { label: "Kind", value: design.kind },
    { label: "Mass", value: mass },
    { label: "By", value: design.by },
    { label: "Games", value: wiringWords(designWiring(design)) },
  ];
  if (design.mark !== undefined) fields.push({ label: "Catalogue mark", value: `${design.mark} ${MARKS[design.mark]}` });
  if (design.mordel !== undefined) fields.push({ label: "On Mordel", value: design.mordel });
  const units = sampsonUnitsOf(design.id);
  if (units.length === 0) fields.push({ label: "Built", value: "Not yet: the record is still to be built and checked." });
  return (
    <details className="ft-entry" id={`ft-design-${design.id}`}>
      <summary>
        <span className="ft-entry__name">
          {design.name}
          <WiringMark wiring={designWiring(design)} />
        </span>
        <span className="ft-entry__meta">{`${design.kind}, ${mass}`}</span>
      </summary>
      <div className="ft-entry__body">
        {design.tro !== undefined && <TroHeader name={design.name} lines={design.tro} />}
        {design.fluff.length > 0 ? (
          design.fluff.map((text, i) => <p key={i}>{text}</p>)
        ) : design.ourFluff !== undefined ? (
          <>
            <p className="ft-entry__ours">The page prints the design without a description. The text below is ours, written by the Salvage Rights Archive Team in Technical Readout style.</p>
            {design.ourFluff.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </>
        ) : (
          <p>The page prints the design without a description.</p>
        )}
        <Fields fields={fields} />
        {units.length > 0 && (
          <>
            <p className="ft-built-note">{`Built and in the game: ${units.length === 1 ? "one unit" : `${String(units.length)} units`}, each with our corrections and what we read from the page in its notes.`}</p>
            <ul className="ft-units">
              {units.map((unit) => (
                <li key={unit.id}>
                  <span>{`${unit.name} (${unit.where})`}</span>{" "}
                  <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Open`} to={unit.editor}>
                    Open
                  </Link>{" "}
                  <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Record sheet`} to={unit.sheet}>
                    Record sheet
                  </Link>
                  {unit.card !== undefined && (
                    <>
                      {" "}
                      <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Alpha Strike card`} to={unit.card}>
                        Alpha Strike card
                      </Link>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
        {items.length > 0 && (
          <section aria-label={`${design.name}: special equipment`}>
            <h4 className="ft-entry__subhead">Special equipment it carries</h4>
            <ul className="ft-entries">
              {items.map((row) => (
                <li key={row.id}>
                  <EquipmentEntry row={row} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {page !== undefined && <PageLinks page={page} />}
      </div>
    </details>
  );
}
