// The Fan TROs page: fan-made units and equipment, kept under the maker's name.
// Pleiades Mechworks' designs and homebrew equipment come straight from the Classic ready-made data, so every design
// and item the app offers is listed here. The Salvage Rights Archive Team's own units and transformable samples come
// from data/fan-tro.ts. Nothing here is saved: links open previews, and a preview saves only when Save is pressed.
import { Fragment, createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { CREDIT_NOTE, PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import { PLEIADES_DIGEST, pleiadesPostUrl } from "../../data/pleiades-fluff";
import type { PleiadesDigest } from "../../data/pleiades-fluff";
import { PLEIADES_EQUIPMENT, PLEIADES_PILOT_SUIT } from "../../data/pleiades-mechworks";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import type { PleiadesSuitSpec } from "../../data/pleiades-suits";
import { PLEIADES_AERO } from "../../data/pleiades-aero";
import type { PleiadesAeroSpec } from "../../data/pleiades-aero";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { teamSamplesForUnit } from "../../data/team-samples";
import type { TeamSampleSpec } from "../../data/team-samples";
import type { FanTroClass, FanTroField, FanTroUnit } from "../../data/fan-tro";
import { expand } from "../../rules/catalog";
import type { EquipmentRow } from "../../rules/catalog";
import GamePicture from "../GamePicture";
import ArchaeologyTro from "./ArchaeologyTro";
import { FAN_UNITS_PAGE, LIVE_FICTION_PAGE } from "./archaeology";
import { countText, groupByChassis } from "./chassis-groups";
import type { ChassisGroup } from "./chassis-groups";
import { entryName, modelOf, pleiadesBaseLinks, pleiadesKey, pleiadesLinks } from "./fan-units";
import type { PleiadesAnySpec as AnySpec } from "./fan-units";
import ModelPicker from "./ModelPicker";
import { familyState, itemWiring, pleiadesWiring, wiringState } from "../../data/fan-tro-wiring";
import type { Wiring, WiringState } from "../../data/fan-tro-wiring";
import { MarkKey, StateMark, WiringMark, wiringWords } from "./WiringMark";
import { Paragraphs, PostFluff } from "./PostText";
import "./fan-tro.scss";

/** What the Pleiades posts tell: a Dig Digest, fetched when the card is opened. Until it is here the entries show their figures and links alone. */
const Posts = createContext<PleiadesDigest>({ posts: {}, items: {} });
function WithPosts({ children }: { children: ReactNode }) {
  const { data, problem, retry } = useDigest<PleiadesDigest>(PLEIADES_DIGEST);
  return (
    <>
      {data === undefined && <DigestStatus what="the posts' own words" problem={problem} retry={retry} />}
      {data === undefined ? children : <Posts value={data}>{children}</Posts>}
    </>
  );
}

/** The homebrew equipment rows, expanded the same way the catalog expands them. */
const PLEIADES_ROWS = expand(PLEIADES_EQUIPMENT);
/** The equipment posts, each with the rows it gave the catalog. The Pilot Suit gave a cockpit, not a row. */
const PLEIADES_EQUIPMENT_POSTS = [...new Set([...PLEIADES_ROWS.map((row) => row.cite.book), PLEIADES_PILOT_SUIT])].map((book) => ({
  book,
  title: book.replace(/^Pleiades Mechworks: /, "").replace(/ \(r\/NormalBattletech.*$/, ""),
  rows: PLEIADES_ROWS.filter((row) => row.cite.book === book),
}));

const KINDS: Readonly<Record<EquipmentRow["kind"], string>> = {
  weapon: "Weapon",
  ammunition: "Ammunition",
  "heat-sink": "Heat sink",
  "jump-jet": "Jump jet",
  other: "Other",
};

const MOTIVES: Readonly<Record<string, string>> = { tracked: "Tracked", wheeled: "Wheeled", hover: "Hover", vtol: "VTOL", wige: "WiGE" };
const motiveLabel = (motive: string): string => MOTIVES[motive] ?? motive;
const amount = (value: number | string): string => (typeof value === "number" ? `${String(value)} t` : value);
const slotsText = (slots: number | string): string => (typeof slots === "number" ? `${String(slots)} ${slots === 1 ? "slot" : "slots"}` : slots);
const points = (armor: Readonly<Record<string, number>>): number => Object.values(armor).reduce((sum, value) => sum + value, 0);

function Fields({ fields }: { fields: readonly FanTroField[] }) {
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

function mechKind(spec: PleiadesMechSpec): string {
  return spec.omni === true ? "OmniMech" : spec.unitType === "industrialmech" ? "IndustrialMech" : "BattleMech";
}

/** What the part ids of the figures are called. */
const PART_NAMES: Readonly<Record<string, string>> = {
  xl: "XL", "xl-clan": "Clan XL", single: "single", double: "double", "double-clan": "Clan double", "ferro-fibrous": "ferro-fibrous", "ferro-fibrous-clan": "Clan ferro-fibrous", hardened: "hardened",
  standard: "Standard fusion", ice: "Internal combustion", "fuel-cell": "Fuel cell",
};
const partName = (id: string): string => PART_NAMES[id] ?? id;

function mechFields(spec: PleiadesMechSpec): FanTroField[] {
  const fields: FanTroField[] = [
    { label: "Type", value: `${mechKind(spec)}, ${String(spec.tons)} tons` },
    { label: "Year", value: String(spec.year) },
  ];
  if (spec.bv !== undefined) fields.push({ label: "Battle Value", value: spec.bv.toLocaleString("en-US") });
  if (spec.cost !== undefined) fields.push({ label: "Cost", value: `${spec.cost.toLocaleString("en-US")} C-bills` });
  fields.push(
    { label: "Engine", value: `${String(spec.engine)}${spec.engineType === undefined ? "" : ` ${partName(spec.engineType)}`}` },
    { label: "Heat sinks", value: String(spec.heatSinks) + (spec.heatSinkType === undefined ? "" : ` ${partName(spec.heatSinkType)}`) },
    { label: "Armour", value: `${spec.armorFactor} points${spec.armorType === undefined ? "" : `, ${partName(spec.armorType)}`}` },
    { label: "Jump jets", value: String(spec.jump) },
    ...(spec.umu === undefined ? [] : [{ label: "Underwater MP (UMU)", value: String(spec.umu) }]),
    { label: "Source post", value: spec.book },
  );
  return fields;
}

function vehicleFields(spec: PleiadesVehicleSpec): FanTroField[] {
  const fields: FanTroField[] = [
    { label: "Type", value: `Combat vehicle, ${motiveLabel(spec.motive).toLowerCase()}, ${String(spec.tons)} tons` },
  ];
  if (spec.bv !== undefined) fields.push({ label: "Battle Value", value: spec.bv.toLocaleString("en-US") });
  if (spec.year !== undefined) fields.push({ label: "Year", value: String(spec.year) });
  if (spec.cost !== undefined) fields.push({ label: "Cost", value: `${spec.cost.toLocaleString("en-US")} C-bills` });
  fields.push(
    { label: "Engine", value: partName(spec.engine) },
    { label: "Cruise", value: String(spec.cruise) },
    { label: "Turret", value: spec.turret ? "Yes" : "No" },
    { label: "Armour", value: `${String(spec.armorTons)} tons, ${String(points(spec.armor))} points` },
    { label: "Heat sinks", value: String(spec.heatSinks) },
    { label: "Source post", value: spec.book },
  );
  return fields;
}

function suitFields(spec: PleiadesSuitSpec): FanTroField[] {
  return [
    { label: "Type", value: `Battle armor, PA(L), squad of ${String(spec.troopers)}` },
    { label: "Year", value: String(spec.year) },
    { label: "Battle Value", value: `${String(spec.bv.squad)} the squad, ${String(spec.bv.suit)} a suit` },
    { label: "Ground MP", value: String(spec.ground) },
    { label: spec.motive.kind === "vtol" ? "VTOL MP" : "Jumping MP", value: String(spec.motive.mp) },
    { label: "Armour", value: `${String(spec.armor)} points a suit, standard (basic)` },
    { label: "Equipment", value: `Two armored gloves, ${spec.fuelTank === true ? "a fuel tank, " : ""}${String(spec.missionKg)} kg of mission equipment storage` },
    { label: "Source post", value: spec.book },
  ];
}

function aeroFields(spec: PleiadesAeroSpec): FanTroField[] {
  const sheet = spec.notes?.sheet;
  return [
    { label: "Type", value: `DropShip, ${spec.shape ?? "aerodyne"}, ${spec.tons.toLocaleString("en-US")} tons` },
    { label: "Year", value: String(spec.year) },
    { label: "Battle Value", value: spec.bv.toLocaleString("en-US") },
    { label: "Thrust", value: `Safe ${String(spec.safe)}, Max ${String(Math.ceil(spec.safe * 1.5))}` },
    { label: "Structural integrity", value: String(spec.si ?? 0) },
    { label: "Armour", value: `${String(spec.armor.tons)} tons, ${String(points(spec.armor.points))} points, ${spec.armor.type}` },
    { label: "Heat sinks", value: String(spec.heatSinks.count) + " added, single" },
    ...(sheet === undefined ? [] : [{ label: "The sheet", value: sheet }]),
    ...Object.entries(spec.notes ?? {}).filter(([key]) => key !== "sheet").map(([key, value]) => ({ label: `${key.charAt(0).toUpperCase()}${key.slice(1)}`, value })),
    { label: "Source post", value: spec.book },
  ];
}

/** The designs, one entry for each chassis (chassis-groups.ts); an OmniMech's configurations are its models. */
const DESIGN_GROUPS = groupByChassis<AnySpec>([...PLEIADES_DESIGNS, ...PLEIADES_SUITS, ...PLEIADES_AERO], pleiadesKey);
const DESIGN_KINDS = [
  { family: "mech", title: "BattleMechs" },
  { family: "vehicle", title: "Vehicles" },
  { family: "battlearmor", title: "Battle armor" },
  { family: "aero", title: "DropShips" },
] as const;

/** A team unit: each mode's own game (Classic, or AeroTech for a shuttle), and Alpha Strike, whose cards the samples carry (rules/team-samples.ts). */
function teamWiring(unitId: string): Wiring {
  const variants = teamSamplesForUnit(unitId);
  if (variants.length === 0) return [{ game: "Classic", wired: false }, { game: "Alpha Strike", wired: false }];
  const games = [...new Set(variants.map((variant) => (variant.family === "aero" ? ("AeroTech" as const) : ("Classic" as const))))];
  return [...games.map((game) => ({ game, wired: true })), { game: "Alpha Strike", wired: true }];
}
const classState = (classId: string): WiringState => familyState(SALVAGE_RIGHTS_PUBLISHER.units.filter((unit) => unit.classId === classId).map((unit) => wiringState(teamWiring(unit.id))));
const TEAM_STATE = familyState(SALVAGE_RIGHTS_PUBLISHER.classes.map((type) => classState(type.id)));
const PLEIADES_STATE = familyState([
  ...[...PLEIADES_DESIGNS, ...PLEIADES_SUITS, ...PLEIADES_AERO].map((spec) => wiringState(pleiadesWiring(spec))),
  ...PLEIADES_ROWS.map((row) => wiringState(itemWiring(row.id, row.units))),
]);

function Notes({ spec }: { spec: AnySpec }) {
  const own = spec.family === "mech" ? spec.overview : spec.note;
  // Every design carries the credit line; the page has said it above, so only what a note adds to it is shown.
  const note = own?.replace(CREDIT_NOTE, "").trim();
  const slips = spec.family === "battlearmor" ? undefined : spec.slips;
  return (
    <>
      {note !== undefined && note !== "" && <p className="bt-hint">{note}</p>}
      {slips?.map((slip) => (
        <p key={slip} className="bt-hint">
          {slip}
        </p>
      ))}
    </>
  );
}

function PostLink({ name, post }: { name: string; post: string }) {
  return (
    <a className="bt-button bt-button--secondary" aria-label={`${name}: Original post`} href={pleiadesPostUrl(post)} target="_blank" rel="noreferrer">
      Original post
    </a>
  );
}

function metaOf(spec: AnySpec): string {
  if (spec.family === "battlearmor") return `Battle armor, PA(L), ${String(spec.year)}, BV ${String(spec.bv.squad)}`;
  if (spec.family === "aero") return `DropShip, ${spec.shape ?? "aerodyne"}, ${spec.tons.toLocaleString("en-US")} t, ${String(spec.year)}, BV ${spec.bv.toLocaleString("en-US")}`;
  const kind = spec.family === "mech" ? mechKind(spec) : `Vehicle, ${motiveLabel(spec.motive)}`;
  const year = spec.year === undefined ? "" : `, ${String(spec.year)}`;
  return `${kind}, ${String(spec.tons)} t${year}${spec.bv === undefined ? "" : `, BV ${spec.bv.toLocaleString("en-US")}`}`;
}

/** The choice that is an OmniMech's base. */
const BASE = "base";
const isOmni = (spec: AnySpec): spec is PleiadesMechSpec => spec.family === "mech" && spec.omni === true;

/** The links of one design, or of one configuration or the base of an OmniMech. */
function DesignLinks({ name, links: { editor, sheet, card }, game = "Classic" }: { name: string; links: { editor: string; sheet: string; card?: string }; game?: string }) {
  return (
    <>
      <Link className="bt-button bt-button--secondary" aria-label={`${name}: Open in ${game}`} to={editor}>
        {`Open in ${game}`}
      </Link>
      <Link className="bt-button bt-button--secondary" aria-label={`${name}: Record sheet`} to={sheet}>
        Record sheet
      </Link>
      {card !== undefined && (
        <Link className="bt-button bt-button--secondary" aria-label={`${name}: Alpha Strike card`} to={card}>
          Alpha Strike card
        </Link>
      )}
    </>
  );
}

/** What an entry's summary says: the facts its models share, and their names. A chassis with one model gives that model's own line. */
function groupMeta(group: ChassisGroup<AnySpec>): string {
  const first = group.models[0];
  if (group.models.length === 1) return metaOf(first);
  const kind = first.family === "mech" ? mechKind(first) : first.family === "vehicle" ? `Vehicle, ${motiveLabel(first.motive)}` : group.type;
  return `${kind}, ${group.mass}, ${isOmni(first) ? "configurations" : "models"}: ${group.models.map(modelOf).join(", ")}`;
}

/** One chassis: its model to choose, where it has several, then that model's links, its post's fluff and its figures. */
function ChassisEntry({ group }: { group: ChassisGroup<AnySpec> }) {
  const first = group.models[0];
  const [picked, setPicked] = useState(pleiadesDesignId(first));
  const spec = group.models.find((one) => pleiadesDesignId(one) === picked) ?? first;
  // An OmniMech's base is one of its choices; it is the bare chassis, so it has no figures or card of its own.
  const base = picked === BASE;
  const name = entryName(group);
  const fluff = useContext(Posts).posts[spec.book];
  // An OmniMech's post and note are the whole chassis's; any other model has its own.
  const omni = isOmni(spec) && isOmni(first);
  const told = omni ? name : spec.name;
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">
          {name}
          <WiringMark wiring={pleiadesWiring(spec)} />
        </span>
        <span className="ft-entry__meta">{groupMeta(group)}</span>
      </summary>
      <div className="ft-entry__body">
        {group.models.length > 1 && (
          <>
            <ModelPicker
              chassis={group.chassis}
              word={omni ? "configuration" : "model"}
              options={[...(omni ? [{ id: BASE, label: "Base" }] : []), ...group.models.map((one) => ({ id: pleiadesDesignId(one), label: modelOf(one) }))]}
              value={base ? BASE : pleiadesDesignId(spec)}
              onChange={setPicked}
            />
            <h5>{base ? `${name} Base` : spec.name}</h5>
          </>
        )}
        <p className="ft-links">
          {base && isOmni(spec) ? <DesignLinks name={`${name} Base`} links={pleiadesBaseLinks(spec)} /> : <DesignLinks name={spec.name} links={pleiadesLinks(spec)} game={spec.family === "aero" ? "AeroTech" : "Classic"} />}
          {fluff !== undefined && <PostLink name={told} post={fluff.post} />}
        </p>
        {fluff !== undefined && <PostFluff name={told} fluff={fluff} />}
        {!base && (
          <>
            <h5>Figures</h5>
            <Fields fields={spec.family === "mech" ? mechFields(spec) : spec.family === "vehicle" ? vehicleFields(spec) : spec.family === "aero" ? aeroFields(spec) : suitFields(spec)} />
          </>
        )}
        <Notes spec={omni ? { ...first, slips: spec.slips ?? [] } : spec} />
      </div>
    </details>
  );
}

/** The post a group of equipment came from, in its own words. */
function EquipmentPost({ book, title }: { book: string; title: string }) {
  const fluff = useContext(Posts).posts[book];
  if (fluff === undefined) return null;
  return (
    <>
      <p className="ft-links">
        <PostLink name={title} post={fluff.post} />
      </p>
      <PostFluff name={title} fluff={fluff} />
    </>
  );
}

function EquipmentEntry({ row }: { row: EquipmentRow }) {
  const story = useContext(Posts).items[row.id];
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">
          {row.name}
          <WiringMark wiring={itemWiring(row.id, row.units)} />
        </span>
        <span className="ft-entry__meta">{`${KINDS[row.kind]}, ${amount(row.tons)}, ${slotsText(row.slots)}`}</span>
      </summary>
      <div className="ft-entry__body">
        {story !== undefined && (
          <div className="ft-fluff">
            <Paragraphs text={story} />
          </div>
        )}
        <Fields
          fields={[
            { label: "Kind", value: KINDS[row.kind] },
            { label: "Mass", value: amount(row.tons) },
            { label: "Critical slots", value: slotsText(row.slots) },
            { label: "Tech base", value: row.techBase === "clan" ? "Clan" : "Inner Sphere" },
            { label: "Games", value: wiringWords(itemWiring(row.id, row.units)) },
            { label: "Source post", value: row.cite.book },
          ]}
        />
        {row.printedNote !== undefined && <p>{row.printedNote}</p>}
      </div>
    </details>
  );
}

const classicHrefOf = (variant: TeamSampleSpec): string => {
  const id = encodeURIComponent(variant.id);
  if (variant.family === "mech") return `/battletech/classic/editor?id=${id}`;
  if (variant.family === "vehicle") return `/battletech/classic/vehicle-editor?id=${id}`;
  return `/battletech/aerotech/editor?id=${id}`;
};

function ClassEntry({ type }: { type: FanTroClass }) {
  const chassis = SALVAGE_RIGHTS_PUBLISHER.units.filter((unit) => unit.classId === type.id);
  return (
    <section className="ft-class" aria-labelledby={`ft-class-${type.id}`}>
      <div className="ft-headed">
        <h3 id={`ft-class-${type.id}`}>{type.name}</h3>
        <StateMark state={classState(type.id)} />
      </div>
      <p className="ft-class__line">{type.short}</p>
      <p>{type.summary}</p>
      <section className="ft-class__writeup" aria-label={`${type.name} fluff`}>
        <h4>Fluff</h4>
        {type.fluff.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </section>
      <section className="ft-class__writeup" aria-label={`${type.name} rules`}>
        <h4>Rules</h4>
        {type.rules.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </section>
      <h4 className="ft-kind">{`Chassis (${String(chassis.length)})`}</h4>
      {chassis.map((unit) => (
        <UnitEntry key={unit.id} unit={unit} />
      ))}
    </section>
  );
}

function UnitEntry({ unit }: { unit: FanTroUnit }) {
  const variants = teamSamplesForUnit(unit.id);
  return (
    <article className="ft-unit" aria-labelledby={`ft-unit-${unit.id}`}>
      <div className="ft-headed">
        <h5 id={`ft-unit-${unit.id}`}>{unit.name}</h5>
        <WiringMark wiring={teamWiring(unit.id)} />
      </div>
      <p className="ft-unit__line">{unit.line}</p>
      <p>{unit.summary}</p>
      {variants.map((variant) => {
        const suffix = variants.length > 1 ? ` (${variant.mode})` : "";
        const key = variant.id;
        return (
          <p key={key} className="ft-links">
            <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Open in Classic${suffix}`} to={classicHrefOf(variant)}>
              {`Open in Classic${suffix}`}
            </Link>
            <Link
              className="bt-button bt-button--secondary"
              aria-label={`${unit.name}: Alpha Strike card${suffix}`}
              to={`/battletech/alpha-strike/unit?id=${encodeURIComponent(variant.id)}`}
            >
              {`Alpha Strike card${suffix}`}
            </Link>
            {variant.recordSheet === true && (
              <Link
                className="bt-button bt-button--secondary"
                aria-label={`${unit.name}: Record sheet${suffix}`}
                to={`${variant.family === "mech" ? "/battletech/classic/sheet" : variant.family === "vehicle" ? "/battletech/classic/vehicle-sheet" : "/battletech/aerotech/sheet"}?id=${encodeURIComponent(variant.id)}`}
              >
                {`Record sheet${suffix}`}
              </Link>
            )}
          </p>
        );
      })}
      {unit.source !== undefined && (
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={unit.source.url} target="_blank" rel="noreferrer">
            {unit.source.label}
          </a>
        </p>
      )}
      <Fields fields={unit.fields} />
      {unit.sections?.map((section) => (
        <section key={section.heading} className="ft-unit__section">
          <h4>{section.heading}</h4>
          <p>{section.text}</p>
        </section>
      ))}
      {unit.notes !== undefined && (
        <ul className="ft-notes">
          {unit.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function TroCard({ id, title, meta, state, children }: { id: string; title: string; meta: string; state: WiringState; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const titleId = `ft-tro-${id}-title`;
  const bodyId = `ft-tro-${id}-body`;
  return (
    <section className="ft-tro" aria-labelledby={titleId}>
      <h2 className="ft-tro__title" id={titleId}>
        <button
          type="button"
          className="ft-tro__toggle"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => {
            setOpen(!open);
          }}
        >
          <span className="ft-tro__name">
            {title}
            <StateMark state={state} />
          </span>
          <span className="ft-tro__meta">{meta}</span>
          <span className="ft-tro__action" aria-hidden="true">
            {open ? "Close" : "Open"}
          </span>
        </button>
      </h2>
      {open && (
        <div className="ft-tro__body" id={bodyId}>
          {children}
        </div>
      )}
    </section>
  );
}

export default function FanTroHomePage() {
  return (
    <div className="sr-page ft-page">
      <h1>Fan TROs</h1>
      <GamePicture game="fan-tros" />
      <p className="ft-lead">
        Fan technical readouts: units and equipment made by the community, kept under the name of the maker. Everything
        here is fan work, not an official BattleTech book or unit. Open a TRO subcard to see its contents; in the
        Archaeology-TRO every recovered site has a page of its own. The Salvage
        Rights Archive Team section describes each new unit class with its own fluff and rules, then lists the chassis
        built under them with their figures and links. Every Pleiades design and every Salvage Rights Archive Team sample
        links to its built-out Classic unit and to its Alpha Strike card (battle armor has none yet, and three 'Mechs' cards are incomplete); every Pleiades
        design, every settled sample and the Gabion also links to its record sheet. Models of one chassis share an entry: choose the
        model inside it. A link opens a preview: nothing is saved until you press Save.
      </p>
      <p className="ft-links ft-all">
        <Link className="bt-button bt-button--secondary" to={FAN_UNITS_PAGE}>
          All fan units, from every maker
        </Link>
        <Link className="bt-button bt-button--secondary" to={LIVE_FICTION_PAGE}>
          Fan fiction on live sites
        </Link>
      </p>

      <MarkKey />

      <div className="ft-tros">
        <TroCard
          id="pleiades"
          title="Pleiades Mechworks"
          state={PLEIADES_STATE}
          meta={`${countText(DESIGN_GROUPS)}, ${String(PLEIADES_ROWS.length)} equipment rows`}
        >
          <WithPosts>
            <div className="ft-publisher">
              <p>
                Homebrew equipment and ready-made designs from the r/NormalBattletech posts by u/PleiadesMechworks. The
                Classic BattleTech home offers the same designs as ready-made units under the two current editions.
              </p>
              <p className="bt-hint">
                Used with permission under CC BY-NC 4.0. The idea and the printed figures are Pleiades Mechworks'; the
                rules work and any figure a post leaves out are the Salvage Rights Archive Team's. The fluff is quoted from
                the author's posts and comments, spelling and all. Never OFFICIAL.
              </p>

              <h3 id="ft-pleiades-designs">{`Designs (${countText(DESIGN_GROUPS)})`}</h3>
              {DESIGN_KINDS.map(({ family, title }) => {
                const groups = DESIGN_GROUPS.filter((group) => group.models[0].family === family);
                return (
                  <Fragment key={family}>
                    <h4 className="ft-kind" id={`ft-pleiades-${family}`}>{`${title} (${countText(groups)})`}</h4>
                    <ul className="ft-entries" aria-labelledby={`ft-pleiades-${family}`}>
                      {groups.map((group) => (
                        <li key={group.key}>
                          <ChassisEntry group={group} />
                        </li>
                      ))}
                    </ul>
                  </Fragment>
                );
              })}

              <h3 id="ft-pleiades-equipment">{`Equipment (${String(PLEIADES_ROWS.length)})`}</h3>
              {PLEIADES_EQUIPMENT_POSTS.map(({ book, title, rows }) => {
                return (
                  <section key={book} className="ft-post" aria-label={title}>
                    <h4 className="ft-kind">{title}</h4>
                    <EquipmentPost book={book} title={title} />
                    {rows.length === 0 ? (
                      <p>The Classic editor offers it as a cockpit: Pilot Suit Interface.</p>
                    ) : (
                      <ul className="ft-entries">
                        {rows.map((row) => (
                          <li key={row.id}>
                            <EquipmentEntry row={row} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>
          </WithPosts>
        </TroCard>

        <TroCard
          id="srat"
          title={SALVAGE_RIGHTS_PUBLISHER.name}
          state={TEAM_STATE}
          meta={`${String(SALVAGE_RIGHTS_PUBLISHER.classes.length)} classes, ${String(SALVAGE_RIGHTS_PUBLISHER.units.length)} units`}
        >
          <div className="ft-publisher">
            <p>{SALVAGE_RIGHTS_PUBLISHER.intro}</p>
            <p className="bt-hint">{SALVAGE_RIGHTS_PUBLISHER.licence}</p>
            {SALVAGE_RIGHTS_PUBLISHER.classes.map((type) => (
              <ClassEntry key={type.id} type={type} />
            ))}
          </div>
        </TroCard>

        <ArchaeologyTro />
      </div>
    </div>
  );
}
