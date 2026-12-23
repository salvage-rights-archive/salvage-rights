// The entries on the Archaeology-TRO pages: a fact list, a catalog row, an armor mapping and a saved Solaris7 work.
import { Fragment, useState, type ComponentType } from "react";
import type { ArchaeologyArmorMapping } from "../../data/archaeology-tro";
import type { SampsonDesign, SampsonPage, SampsonTroLine } from "../../data/archaeology-sampson";
import type { Solaris7Work } from "../../data/solaris7-bays";
import { SOLARIS7_MORDEL, mordelPage, mordelRefImport, servedOf } from "../../data/solaris7-mordel";
import type { MordelRef } from "../../data/solaris7-mordel";
import type { Solaris7Command } from "../../data/solaris7-commands";
import HexapodRules from "./HexapodRules";
import { ARMOR_WIRING, designWiring, rowWiring, workWiring } from "./archaeology";
import { WiringMark, wiringWords } from "./WiringMark";
import { SourceMark, workSource } from "./SourceMark";
import { FAN_UNITS } from "./fan-units";
import { Link } from "react-router";
import { sampsonUnitsOf } from "./sampson-records";
import type { SampsonUnitLink } from "./sampson-records";
import type { ChassisGroup } from "./chassis-groups";
import ModelPicker from "./ModelPicker";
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

/** A catalog row's figures and note. */
export function EquipmentBody({ row }: { row: EquipmentRow }) {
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
    <>
      <Fields fields={fields} />
      {row.printedNote !== undefined && <p>{row.printedNote}</p>}
    </>
  );
}

export const equipmentLine = (row: EquipmentRow): string => `${KINDS[row.kind]}, ${amount(row.tons)}, ${slotsText(row.slots)}, ${rulesLevelText(row)}`;

export function EquipmentEntry({ row }: { row: EquipmentRow }) {
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">
          {row.name}
          <WiringMark wiring={rowWiring(row.id)} />
        </span>
        <span className="ft-entry__meta">{equipmentLine(row)}</span>
      </summary>
      <div className="ft-entry__body">
        <EquipmentBody row={row} />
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

/** Commands from the old site's list: the name, its faction, its player (unless the page is that player's) and its day. */
export function CommandList({ commands, players = true }: { commands: readonly Solaris7Command[]; players?: boolean }) {
  return (
    <ul className="ft-commands">
      {commands.map((one, i) => (
        <li key={i}>
          <strong>{one.name}</strong>
          {` (${[one.faction, ...(players ? [`by ${one.player}`] : []), one.posted].filter((text) => text !== "").join(", ")})`}
        </li>
      ))}
    </ul>
  );
}

/** A design that is on Mordel too: its page there, and our import with the unit filled in. The import uses the player's own key. */
function OnMordel({ refs }: { refs: readonly MordelRef[] }) {
  return (
    <section aria-label="On Mordel">
      <h3 className="ft-entry__subhead">On Mordel</h3>
      <p>The full design is on mordel.net. The import loads it into your own units with your own Mordel key; if none is saved on this device, the import page asks for it first.</p>
      {refs.map((ref) => (
        <div key={ref.id}>
          <p>{[`${ref.name}, by ${ref.designer}.`, ...(ref.note === undefined ? [] : [ref.note])].join(" ")}</p>
          <p className="ft-links">
            <a className="bt-button bt-button--secondary" aria-label={`${ref.name}: Mordel page`} href={mordelPage(ref)} target="_blank" rel="noreferrer">
              Mordel page
            </a>
            <Link className="bt-button bt-button--secondary" aria-label={`${ref.name}: Import from Mordel`} to={mordelRefImport(ref)}>
              Import from Mordel
            </Link>
          </p>
        </div>
      ))}
    </section>
  );
}

/** The unit a work is built as, with its links: open it, its record sheet, its Alpha Strike card. */
function BuiltAs({ id }: { id: string }) {
  const served = servedOf(id);
  const unit = FAN_UNITS.find((one) => one.id === (served?.row[0] ?? id));
  if (unit === undefined) return null;
  const open = unit.mordel === undefined ? "Open" : "Import from Mordel";
  return (
    <p className="ft-links">
      <Link className="bt-button" to={unit.editor} aria-label={`${unit.name}: ${open}`}>
        {open}
      </Link>
      {unit.mordel !== undefined && (
        <a className="bt-button bt-button--secondary" aria-label={`${unit.name}: Mordel page`} href={unit.mordel} target="_blank" rel="noreferrer">
          Mordel page
        </a>
      )}
      {unit.sheet !== undefined && (
        <Link className="bt-button bt-button--secondary" to={unit.sheet} aria-label={`${unit.name}: Record sheet`}>
          Record sheet
        </Link>
      )}
      {unit.card !== undefined && (
        <Link className="bt-button bt-button--secondary" to={unit.card} aria-label={`${unit.name}: Alpha Strike card`}>
          Alpha Strike card
        </Link>
      )}
    </p>
  );
}

/** One saved thread: what it holds, the facts about it, its links and our write-ups. */
function WorkBody({ work, author }: { work: Solaris7Work; author: string }) {
  const houseRules = HOUSE_RULES[`${author}/${work.id}`] ?? [];
  const onMordel = SOLARIS7_MORDEL[`${author}/${work.id}`];
  return (
    <>
      <p>{work.summary}</p>
      {work.built !== undefined && <p className="ft-built-note">{`Built and in the game: ${work.built}`}</p>}
      {work.builtAs !== undefined && <BuiltAs id={work.builtAs} />}
      <Fields
        fields={[
          { label: "Kinds", value: work.kinds.join(", ") },
          { label: "Games", value: wiringWords(workWiring(work)) },
          { label: "Posted", value: work.postedWhen === "" ? "Unknown" : work.postedWhen },
          ...(work.posts === 0 ? [] : [{ label: "Posts", value: String(work.posts) }]),
          { label: "Contributors", value: work.contributors.length === 0 ? "None" : work.contributors.join(", ") },
          { label: "Original URL", value: work.originalUrl },
          ...(work.archiveFile === undefined ? [] : [{ label: "Archive file", value: work.archiveFile.includes("/") ? work.archiveFile : `archive/dead-sites/pages/solaris7/${work.archiveFile}` }]),
        ]}
      />
      <p className="ft-links">
        <a className="bt-button bt-button--secondary" href={work.originalUrl} target="_blank" rel="noreferrer">
          {work.originalUrl.includes("/thread/") ? "Original thread" : "Original page"}
        </a>
        {work.waybackUrl !== undefined && (
          <a className="bt-button bt-button--secondary" href={work.waybackUrl} target="_blank" rel="noreferrer">
            Archive.org copy
          </a>
        )}
      </p>
      {onMordel !== undefined && <OnMordel refs={onMordel} />}
      {houseRules.map((HouseRule, i) => (
        <HouseRule key={i} />
      ))}
    </>
  );
}

const workModel = (work: Solaris7Work): string => work.unit?.model ?? work.title;

/** A work, or the models of one chassis the author posted in threads of their own: one entry, with the model to choose. */
export function Solaris7WorkEntry({ group: { chassis, mass, models }, author }: { group: ChassisGroup<Solaris7Work>; author: string }) {
  const [picked, setPicked] = useState(models[0].id);
  const work = models.find((one) => one.id === picked) ?? models[0];
  const several = models.length > 1;
  const about = several ? `${mass} · models: ${models.map(workModel).join(", ")}` : [mass, work.postedWhen].filter((text) => text !== "").join(" · ");
  return (
    <details className="ft-entry ft-bay-work">
      <summary>
        <span className="ft-entry__name">
          {several ? chassis : work.title}
          <WiringMark wiring={workWiring(work)} />
          {workSource(work) === "old-armory" && <SourceMark source="old-armory" />}
        </span>
        <span className="ft-entry__meta">{[...work.kinds, about].filter((text) => text !== "").join(" · ")}</span>
      </summary>
      <div className="ft-entry__body">
        {several && (
          <>
            <ModelPicker chassis={chassis} options={models.map((one) => ({ id: one.id, label: workModel(one) }))} value={work.id} onChange={setPicked} />
            <h3 className="ft-entry__subhead">{work.title}</h3>
          </>
        )}
        <WorkBody work={work} author={author} />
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

/** The units built from a design entry: the links of one of them, and the model to choose where there are several. */
function BuiltUnits({ units }: { units: readonly [SampsonUnitLink, ...SampsonUnitLink[]] }) {
  const [picked, setPicked] = useState(units[0].id);
  const unit = units.find((one) => one.id === picked) ?? units[0];
  const several = units.length > 1;
  return (
    <>
      <p className="ft-built-note">{`Built and in the game: ${several ? `${String(units.length)} models, each` : "one unit,"} with our corrections and what we read from the page in its notes.`}</p>
      {several && <ModelPicker chassis={unit.chassis} options={units.map((one) => ({ id: one.id, label: one.model }))} value={unit.id} onChange={setPicked} />}
      <p>{`${unit.name} (${unit.where})`}</p>
      <p className="ft-links">
        <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Open`} to={unit.editor}>
          Open
        </Link>
        <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Record sheet`} to={unit.sheet}>
          Record sheet
        </Link>
        {unit.card !== undefined && (
          <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Alpha Strike card`} to={unit.card}>
            Alpha Strike card
          </Link>
        )}
      </p>
    </>
  );
}

/** `items`: the site's own catalog rows the design's units carry, shown inside its entry so that everything of the design is in one place. */
export function DesignEntry({ design, page, items = [] }: { design: SampsonDesign; page?: SampsonPage; items?: readonly EquipmentRow[] }) {
  const mass = design.tons === null ? "mass not printed" : `${design.tons.toLocaleString("en")} t`;
  const fields: Field[] = [
    { label: "Catalogue", value: design.catalogClass },
    { label: "Kind", value: design.kind },
    { label: "Mass", value: mass },
    { label: "By", value: design.by },
    { label: "Games", value: wiringWords(designWiring(design.id)) },
  ];
  if (design.mark !== undefined) fields.push({ label: "Catalogue mark", value: `${design.mark} ${MARKS[design.mark]}` });
  if (design.mordel !== undefined) fields.push({ label: "On Mordel", value: design.mordel });
  const [firstUnit, ...otherUnits] = sampsonUnitsOf(design.id);
  if (firstUnit === undefined) fields.push({ label: "Built", value: "Not yet: the record is still to be built and checked." });
  return (
    <details className="ft-entry" id={`ft-design-${design.id}`}>
      <summary>
        <span className="ft-entry__name">
          {design.name}
          <WiringMark wiring={designWiring(design.id)} />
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
        {firstUnit !== undefined && <BuiltUnits units={[firstUnit, ...otherUnits]} />}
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
