// The Fan TROs page: fan-made units and equipment, kept under the maker's name.
// Pleiades Mechworks' designs and homebrew equipment come straight from the Classic ready-made data, so every design
// and item the app offers is listed here. The Salvage Rights Archive Team's own units and transformable samples come
// from data/fan-tro.ts. Nothing here is saved: links open previews, and a preview saves only when Save is pressed.
import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import { PLEIADES_FLUFF, PLEIADES_ITEM_FLUFF, pleiadesPostUrl } from "../../data/pleiades-fluff";
import { PLEIADES_EQUIPMENT, PLEIADES_PILOT_SUIT } from "../../data/pleiades-mechworks";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { teamSamplesForUnit } from "../../data/team-samples";
import type { TeamSampleSpec } from "../../data/team-samples";
import type { FanTroClass, FanTroField, FanTroUnit } from "../../data/fan-tro";
import { expand } from "../../rules/catalog";
import type { EquipmentRow } from "../../rules/catalog";
import GamePicture from "../GamePicture";
import ArchaeologyTro from "./ArchaeologyTro";
import { Paragraphs, PostFluff } from "./PostText";
import "./fan-tro.scss";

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
  return spec.unitType === "industrialmech" ? "IndustrialMech" : "BattleMech";
}

function mechFields(spec: PleiadesMechSpec): FanTroField[] {
  const fields: FanTroField[] = [
    { label: "Type", value: `${mechKind(spec)}, ${String(spec.tons)} tons` },
    { label: "Year", value: String(spec.year) },
    { label: "Battle Value", value: spec.bv.toLocaleString("en-US") },
  ];
  if (spec.cost !== undefined) fields.push({ label: "Cost", value: `${spec.cost.toLocaleString("en-US")} C-bills` });
  fields.push(
    { label: "Engine", value: `${String(spec.engine)}${spec.engineType === undefined ? "" : ` ${spec.engineType.toUpperCase()}`}` },
    { label: "Heat sinks", value: String(spec.heatSinks) + (spec.heatSinkType === undefined ? "" : ` ${spec.heatSinkType}`) },
    { label: "Armour", value: `${spec.armorFactor} points${spec.armorType === undefined ? "" : `, ${spec.armorType}`}` },
    { label: "Jump jets", value: String(spec.jump) },
    { label: "Source post", value: spec.book },
  );
  return fields;
}

function vehicleFields(spec: PleiadesVehicleSpec): FanTroField[] {
  const fields: FanTroField[] = [
    { label: "Type", value: `Combat vehicle, ${motiveLabel(spec.motive).toLowerCase()}, ${String(spec.tons)} tons` },
    { label: "Battle Value", value: spec.bv.toLocaleString("en-US") },
  ];
  if (spec.year !== undefined) fields.push({ label: "Year", value: String(spec.year) });
  if (spec.cost !== undefined) fields.push({ label: "Cost", value: `${spec.cost.toLocaleString("en-US")} C-bills` });
  fields.push(
    { label: "Engine", value: spec.engine === "ice" ? "Internal combustion" : "Standard fusion" },
    { label: "Cruise", value: String(spec.cruise) },
    { label: "Turret", value: spec.turret ? "Yes" : "No" },
    { label: "Armour", value: `${String(spec.armorTons)} tons, ${String(points(spec.armor))} points` },
    { label: "Heat sinks", value: String(spec.heatSinks) },
    { label: "Source post", value: spec.book },
  );
  return fields;
}

function Notes({ spec }: { spec: PleiadesMechSpec | PleiadesVehicleSpec }) {
  const note = spec.family === "vehicle" ? spec.note : undefined;
  return (
    <>
      {note !== undefined && note !== "" && <p className="bt-hint">{note}</p>}
      {spec.slips?.map((slip) => (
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

function DesignEntry({ spec }: { spec: PleiadesMechSpec | PleiadesVehicleSpec }) {
  const fluff = PLEIADES_FLUFF[spec.book];
  const kind = spec.family === "mech" ? mechKind(spec) : `Vehicle, ${motiveLabel(spec.motive)}`;
  const year = spec.year === undefined ? "" : `, ${String(spec.year)}`;
  const id = encodeURIComponent(pleiadesDesignId(spec));
  const classicHref = spec.family === "mech" ? `/battletech/classic/editor?id=${id}` : `/battletech/classic/vehicle-editor?id=${id}`;
  const alphaStrikeHref = `/battletech/alpha-strike/unit?id=${id}`;
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">{spec.name}</span>
        <span className="ft-entry__meta">{`${kind}, ${String(spec.tons)} t${year}, BV ${spec.bv.toLocaleString("en-US")}`}</span>
      </summary>
      <div className="ft-entry__body">
        <p className="ft-links">
          <Link className="bt-button bt-button--secondary" aria-label={`${spec.name}: Open in Classic`} to={classicHref}>
            Open in Classic
          </Link>
          <Link className="bt-button bt-button--secondary" aria-label={`${spec.name}: Alpha Strike card`} to={alphaStrikeHref}>
            Alpha Strike card
          </Link>
          {fluff !== undefined && <PostLink name={spec.name} post={fluff.post} />}
        </p>
        {fluff !== undefined && <PostFluff name={spec.name} fluff={fluff} />}
        <h5>Figures</h5>
        <Fields fields={spec.family === "mech" ? mechFields(spec) : vehicleFields(spec)} />
        <Notes spec={spec} />
      </div>
    </details>
  );
}

function EquipmentEntry({ row }: { row: EquipmentRow }) {
  const story = PLEIADES_ITEM_FLUFF[row.id];
  return (
    <details className="ft-entry">
      <summary>
        <span className="ft-entry__name">{row.name}</span>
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
      <h3 id={`ft-class-${type.id}`}>{type.name}</h3>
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
      <h5 id={`ft-unit-${unit.id}`}>{unit.name}</h5>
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

function TroCard({ id, title, meta, children }: { id: string; title: string; meta: string; children: ReactNode }) {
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
          <span className="ft-tro__name">{title}</span>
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
  const mechs = PLEIADES_DESIGNS.filter((spec): spec is PleiadesMechSpec => spec.family === "mech");
  const vehicles = PLEIADES_DESIGNS.filter((spec): spec is PleiadesVehicleSpec => spec.family === "vehicle");
  const designers = mechs.length + vehicles.length;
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
        links to its built-out Classic unit and to its Alpha Strike card; every settled sample and the Gabion also links
        to its record sheet. A link opens a preview: nothing is saved until you press Save.
      </p>

      <div className="ft-tros">
        <TroCard
          id="pleiades"
          title="Pleiades Mechworks"
          meta={`${String(designers)} designs, ${String(PLEIADES_ROWS.length)} equipment rows`}
        >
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

            <h3 id="ft-pleiades-designs">{`Designs (${String(designers)})`}</h3>
            <h4 className="ft-kind">{`BattleMechs (${String(mechs.length)})`}</h4>
            <ul className="ft-entries" aria-labelledby="ft-pleiades-designs">
              {mechs.map((spec) => (
                <li key={spec.name}>
                  <DesignEntry spec={spec} />
                </li>
              ))}
            </ul>
            <h4 className="ft-kind">{`Vehicles (${String(vehicles.length)})`}</h4>
            <ul className="ft-entries">
              {vehicles.map((spec) => (
                <li key={spec.name}>
                  <DesignEntry spec={spec} />
                </li>
              ))}
            </ul>

            <h3 id="ft-pleiades-equipment">{`Equipment (${String(PLEIADES_ROWS.length)})`}</h3>
            {PLEIADES_EQUIPMENT_POSTS.map(({ book, title, rows }) => {
              const fluff = PLEIADES_FLUFF[book];
              return (
                <section key={book} className="ft-post" aria-label={title}>
                  <h4 className="ft-kind">{title}</h4>
                  {fluff !== undefined && (
                    <>
                      <p className="ft-links">
                        <PostLink name={title} post={fluff.post} />
                      </p>
                      <PostFluff name={title} fluff={fluff} />
                    </>
                  )}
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
        </TroCard>

        <TroCard
          id="srat"
          title={SALVAGE_RIGHTS_PUBLISHER.name}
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
