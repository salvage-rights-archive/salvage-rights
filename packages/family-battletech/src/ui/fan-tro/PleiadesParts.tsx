// What the Fan TROs tell of a Pleiades Mechworks design or item: its figures, its post in its own words, and the notes.
import type { ReactNode } from "react";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { CREDIT_NOTE } from "../../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import { PLEIADES_DIGEST, pleiadesPostUrl } from "../../data/pleiades-fluff";
import type { PleiadesDigest } from "../../data/pleiades-fluff";
import { PLEIADES_EQUIPMENT } from "../../data/pleiades-mechworks";
import type { PleiadesSuitSpec } from "../../data/pleiades-suits";
import type { PleiadesAeroSpec } from "../../data/pleiades-aero";
import type { FanTroField } from "../../data/fan-tro";
import { itemWiring } from "../../data/fan-tro-wiring";
import { expand } from "../../rules/catalog";
import type { EquipmentRow } from "../../rules/catalog";
import { PagePart, PageTabs } from "../frame/PageTabs";
import { Fields } from "./ArchaeologyEntries";
import type { PleiadesAnySpec as AnySpec } from "./fan-units";
import { wiringWords } from "./WiringMark";
import { Paragraphs, PostFluff } from "./PostText";
import "./fan-tro.scss";

/** What the Pleiades posts tell: a Dig Digest. Until it is here the pages show their figures alone. */
export function WithPosts({ children }: { children: (posts: PleiadesDigest) => ReactNode }) {
  const { data, problem, retry } = useDigest<PleiadesDigest>(PLEIADES_DIGEST);
  return (
    <>
      {data === undefined && <DigestStatus what="the post's own words" problem={problem} retry={retry} />}
      {children(data ?? { posts: {}, items: {} })}
    </>
  );
}

/** The homebrew equipment rows, expanded the same way the catalog expands them. */
export const PLEIADES_ROWS = expand(PLEIADES_EQUIPMENT);

export const GEAR_KINDS: Readonly<Record<EquipmentRow["kind"], string>> = {
  weapon: "Weapon",
  ammunition: "Ammunition",
  "heat-sink": "Heat sink",
  "jump-jet": "Jump jet",
  other: "Other",
};

const MOTIVES: Readonly<Record<string, string>> = { tracked: "Tracked", wheeled: "Wheeled", hover: "Hover", vtol: "VTOL", wige: "WiGE" };
const motiveLabel = (motive: string): string => MOTIVES[motive] ?? motive;
export const amount = (value: number | string): string => (typeof value === "number" ? `${String(value)} t` : value);
export const slotsText = (slots: number | string): string => (typeof slots === "number" ? `${String(slots)} ${slots === 1 ? "slot" : "slots"}` : slots);
const points = (armor: Readonly<Record<string, number>>): number => Object.values(armor).reduce((sum, value) => sum + value, 0);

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

export function pleiadesLine(spec: AnySpec): string {
  if (spec.family === "battlearmor") return `Battle armor, PA(L), ${String(spec.year)}, BV ${String(spec.bv.squad)}`;
  if (spec.family === "aero") return `DropShip, ${spec.shape ?? "aerodyne"}, ${spec.tons.toLocaleString("en-US")} t, ${String(spec.year)}, BV ${spec.bv.toLocaleString("en-US")}`;
  const kind = spec.family === "mech" ? mechKind(spec) : `Vehicle, ${motiveLabel(spec.motive)}`;
  const year = spec.year === undefined ? "" : `, ${String(spec.year)}`;
  return `${kind}, ${String(spec.tons)} t${year}${spec.bv === undefined ? "" : `, BV ${spec.bv.toLocaleString("en-US")}`}`;
}


function PostLink({ name, post }: { name: string; post: string }) {
  return (
    <a className="bt-button bt-button--secondary" aria-label={`${name}: Original post`} href={pleiadesPostUrl(post)} target="_blank" rel="noreferrer">
      Original post
    </a>
  );
}

/** The rights line every Pleiades page carries. */
export const PLEIADES_RIGHTS =
  "Used with permission under CC BY-NC 4.0. The idea and the printed figures are Pleiades Mechworks'; the rules work and any figure a post leaves out are the Salvage Rights Archive Team's. The fluff is quoted from the author's posts and comments, spelling and all. Never OFFICIAL.";

/** Where a Pleiades design or item came from: the terms, and the post. */
export function PleiadesSource({ name, book }: { name: string; book: string }) {
  const { data } = useDigest<PleiadesDigest>(PLEIADES_DIGEST);
  const post = data?.posts[book]?.post;
  return (
    <>
      <p>{PLEIADES_RIGHTS}</p>
      {post !== undefined && (
        <p className="ft-links">
          <PostLink name={name} post={post} />
        </p>
      )}
    </>
  );
}

/** A design's post, figures and notes. The base of an OmniMech is the bare chassis: it has no figures of its own. `whole` names an OmniMech's chassis, whose post and note are for all its configurations. */
export function PleiadesDesign({ spec, first, base, whole, posts }: { spec: AnySpec; first: AnySpec; base: boolean; whole: string | undefined; posts: PleiadesDigest }) {
  const fluff = posts.posts[spec.book];
  const name = whole ?? spec.name;
  const figures = (
    <>
      {!base && (
        <section aria-label="Figures">
          <Fields fields={spec.family === "mech" ? mechFields(spec) : spec.family === "vehicle" ? vehicleFields(spec) : spec.family === "aero" ? aeroFields(spec) : suitFields(spec)} />
        </section>
      )}
      <Notes spec={whole === undefined || spec.family !== "mech" || first.family !== "mech" ? spec : { ...first, slips: spec.slips ?? [] }} />
    </>
  );
  // A bare chassis has no figures: its story stands alone.
  if (fluff === undefined || fluff.text.length === 0) return figures;
  const story = <PostFluff name={name} fluff={fluff} />;
  if (base) return <>{story}{figures}</>;
  return (
    <PageTabs label="About this unit">
      <PagePart id="figures" name="Figures">
        {figures}
      </PagePart>
      <PagePart id="story" name="Story">
        {story}
      </PagePart>
    </PageTabs>
  );
}

/** One item: what its post says of it, and its figures. `children` go under the figures. */
export function PleiadesItem({ row, posts, children }: { row: EquipmentRow; posts: PleiadesDigest; children?: ReactNode }) {
  const story = posts.items[row.id];
  const fluff = posts.posts[row.cite.book];
  const figures = (
    <>
      <Fields
        fields={[
          { label: "Kind", value: GEAR_KINDS[row.kind] },
          { label: "Mass", value: amount(row.tons) },
          { label: "Critical slots", value: slotsText(row.slots) },
          { label: "Tech base", value: row.techBase === "clan" ? "Clan" : "Inner Sphere" },
          { label: "Games", value: wiringWords(itemWiring(row.id, row.units)) },
          { label: "Source post", value: row.cite.book },
        ]}
      />
      {row.printedNote !== undefined && <p>{row.printedNote}</p>}
      {children}
    </>
  );
  if (story === undefined && (fluff === undefined || fluff.text.length === 0)) return figures;
  return (
    <PageTabs label="About this item">
      <PagePart id="figures" name="Figures">
        {figures}
      </PagePart>
      <PagePart id="story" name="Story">
        {story !== undefined && (
          <div className="ft-fluff">
            <Paragraphs text={story} />
          </div>
        )}
        {fluff !== undefined && <PostFluff name={row.name} fluff={fluff} />}
      </PagePart>
    </PageTabs>
  );
}
