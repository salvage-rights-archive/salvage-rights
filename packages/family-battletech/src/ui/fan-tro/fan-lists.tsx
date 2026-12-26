// The rows of every Fan TROs list, each made from the data itself: a thing in the data is on its list, and a tile counts what its list holds.
import { useDigest } from "@salvage-rights/shared";
import type { ListRow } from "@salvage-rights/shared";
import { ARCHAEOLOGY_LEADS } from "../../data/archaeology-leads";
import type { ArchaeologyLead } from "../../data/archaeology-leads";
import { ARCHAEOLOGY_EQUIPMENT, ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import { DARK_PHOENIX, DARK_PHOENIX_GEAR, DARK_PHOENIX_ID } from "../../data/dark-phoenix";
import { ABER_TRO } from "../../data/aber-tro";
import { BCG3025, BCG3025_ID } from "../../data/bcg3025";
import { CAVALIER_ID, CLAN_2830, CLAN_2830_AUTHOR, CLAN_2830_GEAR } from "../../data/clan-2830";
import { DRAGONS_HOBBIES, DRAGONS_HOBBIES_GEAR, DRAGONS_HOBBIES_ID } from "../../data/dragons-hobbies";
import { VIDEO_GAMES, VIDEO_GAME_GEAR, videoGameThread } from "../../data/video-game-weapons";
import { ORION, ORION_ADDENDUM, ORION_GEAR, ORION_SITE_ID } from "../../data/orion-gear";
import { FROGGIE, FROGGIE_GEAR, FROGGIE_ID, froggiePage } from "../../data/froggie-gear";
import { HEAVY_METAL_GEAR, HEAVY_METAL_MAKER, SSW_LIST_MAKER, isSswItem } from "../../data/heavy-metal-gear";
import { DAMAGE_INC, DAMAGE_INC_GEAR, DAMAGE_INC_ID, DAMAGE_INC_PAGE, GAUSS_BEAR, GAUSS_BEAR_GEAR, GAUSS_BEAR_ID, GAUSS_BEAR_PAGE } from "../../data/old-site-gear";
import { SITE_RULES, rulePageOf, siteRules } from "../../data/site-rules";
import { SITE_SCENARIOS } from "../../data/site-scenarios";
import { DRAGONS_HOBBIES_UNITS } from "../../data/dragons-hobbies-units";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { FANZINES } from "../../data/fanzines";
import type { Fanzine, FanzineIssue } from "../../data/fanzines";
import { familyState, itemWiring, wiringState } from "../../data/fan-tro-wiring";
import { LIVE_FICTION } from "../../data/live-fiction";
import { LIVE_MECH_SITES } from "../../data/live-mechs";
import { PLEIADES_PILOT_SUIT } from "../../data/pleiades-mechworks";
import { TEAM_SAMPLES } from "../../data/team-samples";
import { SOLARIS7_META } from "../../data/solaris7-bays";
import { SOLARIS7_WEAPONS_DIGEST, SOLARIS7_WEAPON_LOST, SOLARIS7_WEAPON_PAGES } from "../../data/solaris7-weapon-figures";
import { SOLARIS7_WRITINGS_DIGEST } from "../../data/solaris7-writings";
import type { Solaris7Writing } from "../../data/solaris7-writings";
import { expand } from "../../rules/catalog";
import type { EquipmentRow } from "../../rules/catalog";
import { SOLARIS7_HOME, creatorHref, fanzineHref, gearHref, leadMeta, leadState, leadWorkCount, ruleHref, scenarioHref, rowWiring, siteHref, siteState, unitHref } from "./archaeology";
import { equipmentLine } from "./ArchaeologyEntries";
import type { BrowseRow } from "./BrowsePage";
import type { ChassisGroup } from "./chassis-groups";
import { matchesUnit } from "./ChassisList";
import { kindOfChassis } from "./unit-homes";
import type { UnitKind } from "./unit-homes";
import { designerOf, FAN_UNITS, entryName, groupFanUnits } from "./fan-units";
import type { FanUnit } from "./fan-units";
import { HOUSE_RULES } from "./house-rules";
import { GEAR_KINDS, PLEIADES_ROWS, amount, slotsText } from "./PleiadesParts";
import { kindOfGear, weaponsOfAmmo } from "./gear-homes";
import type { GearKind } from "./gear-homes";
import { SOLARIS7_AUTHORS, authorHref, authorOfArmory, authorMeta, authorState, solaris7State } from "./solaris7-authors";
import { WEAPON_GROUPS } from "./Solaris7Weapons";
import { translated } from "./translate";
import type { Solaris7WeaponPage } from "./Solaris7Weapons";
import { StateMark, WiringMark } from "./WiringMark";

export const PLEIADES = "Pleiades Mechworks";
export const TEAM = SALVAGE_RIGHTS_PUBLISHER.name;
const SOLARIS7 = "Solaris7";
const count = (n: number, one: string, many: string): string => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

// Units: one row for each chassis (chassis-groups.ts).

/** The types in the order the filter gives them. A test holds every unit to one of them. */
export const UNIT_TYPES: readonly string[] = ["'Mech", "Vehicle", "Support vehicle", "Infantry", "Battle armor", "ProtoMech", "Transforming unit", "Aerospace fighter", "Conventional fighter", "Small craft", "DropShip", "JumpShip", "WarShip", "Space station"];

export interface UnitRow extends BrowseRow {
  readonly group: ChassisGroup<FanUnit>;
  /** Its kind on the Fan units page (unit-homes.ts). */
  readonly kind: UnitKind;
}

/** Our own versions of a fan's design are found by the original's name and its designer too. */
const IDEAS = new Map(TEAM_SAMPLES.map((spec) => [spec.id, spec.inspiredBy?.text]));

export const UNIT_ROWS: readonly UnitRow[] = groupFanUnits(FAN_UNITS)
  .sort((a, b) => a.chassis.localeCompare(b.chassis, "en", { numeric: true }))
  .map((group) => {
    const makers = [...new Set(group.models.map((unit) => unit.maker))];
    const designers = [...new Set(group.models.flatMap((unit) => unit.by ?? []))];
    const models = group.models.filter((unit) => unit.base !== true).length;
    const by = [...(models > 1 ? [`${String(models)} models`] : []), designers.length === 1 ? `${makers.join(", ")}: ${designers[0] ?? ""}` : makers.join(", ")].join(" · ");
    return {
      id: group.key,
      group,
      kind: kindOfChassis(group),
      makers,
      designers,
      name: entryName(group),
      figure: group.mass,
      by,
      meta: `${group.type}, ${group.mass} · ${by}`,
      mark: <StateMark state={familyState(group.models.map((unit) => wiringState(unit.wiring)))} />,
      search: group.models.map((unit) => `${unit.name} ${unit.model} ${designerOf(unit) ?? ""} ${IDEAS.get(unit.id) ?? ""}`).join(" "),
      values: { type: [group.type], maker: makers },
    };
  });

/** A chassis opens on the model the words ask for, and on an Omni's base only when nothing else fits. */
export function unitRowTo(row: ListRow, words: readonly string[]): string | undefined {
  if (!("group" in row)) return undefined;
  const { models } = (row as UnitRow).group;
  const asked = models.filter((unit) => matchesUnit(unit, words));
  return unitHref((asked.find((unit) => unit.base !== true) ?? asked[0] ?? models.find((unit) => unit.base !== true) ?? models[0]).id);
}

// Gear: the catalog rows of the makers and the recovered sites, then the old Solaris7 site's weapon pages, which are fetched.

const BUILT = "Built";
export const PILOT_SUIT = "pilot-suit-interface";
export interface Gear {
  readonly row: EquipmentRow;
  readonly maker: string;
  /** The recovered site it is from. */
  readonly site?: string;
  /** The page or public thread its figures are from, where the item links one of its own. */
  readonly page?: string;
}
const siteRows = new Map(expand(ARCHAEOLOGY_EQUIPMENT).map((row) => [row.id, row]));
export const GEAR: readonly Gear[] = [
  ...PLEIADES_ROWS.map((row) => ({ row, maker: PLEIADES })),
  ...ARCHAEOLOGY_SITES.flatMap((site) =>
    site.itemIds.flatMap((id) => {
      const row = siteRows.get(id);
      return row === undefined ? [] : [{ row, maker: site.title, site: site.id }];
    }),
  ),
  ...expand(CLAN_2830_GEAR).map((row) => ({ row, maker: CLAN_2830, site: CAVALIER_ID })),
  ...expand(DRAGONS_HOBBIES_GEAR).map((row) => ({ row, maker: DRAGONS_HOBBIES, site: DRAGONS_HOBBIES_ID })),
  ...expand(DARK_PHOENIX_GEAR).map((row) => ({ row, maker: DARK_PHOENIX, site: DARK_PHOENIX_ID })),
  ...expand(VIDEO_GAME_GEAR).map((row) => ({ row, maker: VIDEO_GAMES, page: videoGameThread(row.id) })),
  ...expand(FROGGIE_GEAR).map((row) => ({ row, maker: FROGGIE, site: FROGGIE_ID, page: froggiePage(row.id) })),
  ...expand(DAMAGE_INC_GEAR).map((row) => ({ row, maker: DAMAGE_INC, site: DAMAGE_INC_ID, page: DAMAGE_INC_PAGE })),
  ...expand(GAUSS_BEAR_GEAR).map((row) => ({ row, maker: GAUSS_BEAR, site: GAUSS_BEAR_ID, page: GAUSS_BEAR_PAGE })),
  ...expand(ORION_GEAR).map((row) => ({ row, maker: ORION, site: ORION_SITE_ID, page: ORION_ADDENDUM })),
  ...expand(HEAVY_METAL_GEAR).map((row) => ({ row, maker: isSswItem(row.id) ? SSW_LIST_MAKER : HEAVY_METAL_MAKER })),
];
/** Told apart where both tech bases have an item of one name. */
const techOf = (row: EquipmentRow): string => (GEAR.some((one) => one.row !== row && one.row.name === row.name && one.row.techBase !== row.techBase) ? `, ${row.techBase === "clan" ? "Clan" : "Inner Sphere"}` : "");
/** Players' files and lists that name nobody. */
const NO_CREATOR: readonly string[] = [HEAVY_METAL_MAKER, SSW_LIST_MAKER, VIDEO_GAMES];
export interface GearRow extends BrowseRow {
  readonly kind: GearKind;
}
export const GEAR_ROWS: readonly GearRow[] = [
  ...GEAR.map(({ row, maker, site }) => ({
    kind: kindOfGear(row.id),
    makers: [maker],
    designers: NO_CREATOR.includes(maker) ? [] : [maker],
    figure: `${amount(row.tons)}, ${slotsText(row.slots)}`,
    by: `${maker}${techOf(row)}`,
    id: row.id,
    name: row.name,
    meta: `${site === undefined ? `${GEAR_KINDS[row.kind]}, ${amount(row.tons)}, ${slotsText(row.slots)}` : equipmentLine(row)}${techOf(row)} · ${maker}`,
    to: gearHref(row.id),
    mark: <WiringMark wiring={site === undefined || siteRules(site) !== undefined ? itemWiring(row.id, row.units) : rowWiring(row.id)} />,
    values: { maker: [maker], state: [row.rulesLevel === "unlimited" ? "Built at Unlimited" : BUILT] },
  })),
  { kind: kindOfGear(PILOT_SUIT), makers: [PLEIADES], designers: [PLEIADES], figure: "Cockpit", by: PLEIADES, id: PILOT_SUIT, name: "Pilot Suit Interface", meta: `Cockpit · ${PLEIADES}`, to: gearHref(PILOT_SUIT), search: PLEIADES_PILOT_SUIT, values: { maker: [PLEIADES], state: [BUILT] } },
];
/** The weapon each plain ammunition is for. It has no row of its own on the Fan equipment page: its weapon's page has it. */
export const AMMO_WEAPONS = weaponsOfAmmo(GEAR);
const AMMO_NAMES = new Map<string, string[]>();
for (const { row } of GEAR) {
  const weapon = AMMO_WEAPONS.get(row.id);
  if (weapon !== undefined) AMMO_NAMES.set(weapon, [...(AMMO_NAMES.get(weapon) ?? []), row.name]);
}
/** What the Fan equipment page lists of the catalog. A weapon is found by its ammunition's name too. */
export const EQUIPMENT_ROWS: readonly GearRow[] = GEAR_ROWS.filter((row) => !AMMO_WEAPONS.has(row.id)).map((row) => ({ ...row, search: [row.search ?? "", ...(AMMO_NAMES.get(row.id) ?? [])].join(" ") }));
/** Solaris7's experience table: a campaign rule posted among the weapons. */
const EXPERIENCE_TABLE = 2094;
/** The saved weapon pages with a thing on them. The rest keep only their reviews (they are on the Solaris7 page), and one is a rule. */
export const isEquipmentPage = (page: Solaris7WeaponPage): boolean => page.status.kind !== "lost" && page.id !== EXPERIENCE_TABLE;
/** How many the page holds when the weapon pages are here too. */
export const GEAR_COUNT = EQUIPMENT_ROWS.length + SOLARIS7_WEAPON_PAGES - SOLARIS7_WEAPON_LOST - 1;
export const GEAR_STATES: readonly string[] = WEAPON_GROUPS.map((group) => group.title);
const WEAPON_ID = "solaris7-page-";
export const weaponIdOf = (id: string | null): number | undefined => (id?.startsWith(WEAPON_ID) === true ? Number(id.slice(WEAPON_ID.length)) : undefined);
export const weaponRow = (page: Solaris7WeaponPage): GearRow => {
  const id = `${WEAPON_ID}${String(page.id)}`;
  const state = WEAPON_GROUPS.find((group) => group.pick(page))?.title ?? "";
  const designers = [...new Set(page.armories.flatMap((armory) => authorOfArmory(armory.id.replace(/^armory\//, ""))?.name ?? []))];
  return {
    kind: kindOfGear(id),
    makers: [SOLARIS7],
    designers,
    figure: page.printed?.["weight"] ?? "",
    by: [SOLARIS7, ...designers].join(": "),
    id,
    name: page.name ?? `Page ${String(page.id)}`,
    meta: [page.unit ?? "Weapon", state, SOLARIS7].join(" · "),
    to: gearHref(id),
    search: page.armories.map((armory) => armory.title).join(" "),
    values: { maker: [SOLARIS7], state: [state] },
  };
};
export const useWeaponPages = (wanted = true) => useDigest<readonly Solaris7WeaponPage[]>(wanted ? SOLARIS7_WEAPONS_DIGEST : undefined);

// Rules: the team's write-ups of players' ideas and of other sites' table rules, and the rules of the team's own unit classes.

export const RULE_ROWS: readonly ListRow[] = [
  ...HOUSE_RULES.map(({ id, name, line }) => ({ id, name, meta: line, to: ruleHref(id), values: { maker: [SOLARIS7] } })),
  { id: `solaris7-page-${String(EXPERIENCE_TABLE)}`, name: "MechWarrior experience table", meta: "Experience from battles, and what it buys. By a player of Solaris7.", to: gearHref(`solaris7-page-${String(EXPERIENCE_TABLE)}`), values: { maker: [SOLARIS7] } },
  ...SITE_RULES.map((site) => ({ id: rulePageOf(site), name: site.name, meta: site.line, to: ruleHref(rulePageOf(site)), search: site.rules.map((one) => one.title).join(" "), values: { maker: [site.maker] } })),
  ...SALVAGE_RIGHTS_PUBLISHER.classes.map((type) => ({ id: type.id, name: type.name, meta: `Unit class: ${type.short} · ${TEAM}`, to: ruleHref(type.id), search: type.summary, values: { maker: [TEAM] } })),
];

// Scenarios: battles of sites that are still online, in our words.

export const SCENARIO_ROWS: readonly ListRow[] = SITE_SCENARIOS.map(({ id, name, line, maker, parts }) => ({ id, name, meta: `${line} · ${maker}`, to: scenarioHref(id), search: parts.map(([, text]) => text).join(" "), values: { maker: [maker] } }));

// Fiction: anthologies, each with a page of its own; works on sites still online, linked where they live; and the old Solaris7 site's stories that the
// Internet Archive still has.

const zineSearch = ({ about, issues }: Fanzine): string => [about, ...issues.flatMap((issue) => [issue.name, ...(issue.contents ?? []).flatMap(([name, author]) => [name, author])])].join(" ");
const ANTHOLOGIES = FANZINES.filter((zine) => zine.anthology === true);
/** A site whose works are an anthology's issues: those are on the anthology's page. */
const isAnthologySite = (url: string): boolean => ANTHOLOGIES.some((zine) => zine.home?.url === url);
const ANTHOLOGY_ROWS: readonly ListRow[] = ANTHOLOGIES.map((zine) => ({
  id: `anthology ${zine.id}`,
  name: zine.title,
  meta: `Anthology · ${count(zine.issues.length, "book", "books")} · ${zine.by}`,
  to: fanzineHref(zine),
  search: zineSearch(zine),
  values: { site: [zine.title] },
}));
const LIVE_ROWS: readonly ListRow[] = LIVE_FICTION.filter((site) => !isAnthologySite(site.url)).flatMap((site) =>
  site.works.map(([title, credit, kind, url]) => {
    const english = site.language === undefined ? undefined : translated(url);
    return {
      id: `${site.id} ${url}`,
      name: title,
      meta: [kind, ...(site.language === undefined ? [] : [`in ${site.language}`]), credit, site.title].filter((part) => part !== "").join(" · "),
      href: url,
      ...(english === undefined ? {} : { also: { label: "Translate", about: `${title}, in English by Google`, href: english } }),
      values: { site: [site.title] },
    };
  }),
);
export const FICTION_ROWS: readonly ListRow[] = [...ANTHOLOGY_ROWS, ...LIVE_ROWS];
const STORY_KINDS: Readonly<Record<string, string>> = { Novella: "Novella", "Short Stories": "Short story", "Story vault": "Story" };
export const SOLARIS7_STORIES = "Solaris7 (saved copies)";
export const storyRows = (works: readonly Solaris7Writing[]): ListRow[] =>
  works.flatMap((work, i) => {
    const kind = STORY_KINDS[work.kind ?? ""];
    if (kind === undefined || work.read === undefined) return [];
    return [{ id: `solaris7 ${String(i)}`, name: work.title, meta: [kind, ...(work.author === undefined ? [] : [work.author]), "Solaris7, saved copy"].join(" · "), href: work.read, search: work.blurb ?? "", values: { site: [SOLARIS7_STORIES] } }];
  });
export const useWritings = () => useDigest<readonly Solaris7Writing[]>(SOLARIS7_WRITINGS_DIGEST);

// Fanzines: one row for each magazine; its articles and their authors are searched too.

export const ALL_ONLINE = "Online";
export const SOME_ONLINE = "Partly online";
export const NOT_ONLINE = "Not found online";
const onlineState = (issues: readonly FanzineIssue[]): string => {
  const linked = issues.filter((issue) => issue.url !== undefined).length;
  return linked === issues.length ? ALL_ONLINE : linked > 0 ? SOME_ONLINE : NOT_ONLINE;
};
export const FANZINE_ROWS: readonly ListRow[] = FANZINES.filter((zine) => zine.anthology !== true).map((zine) => {
  const { id, title, by, language, run, issues } = zine;
  return {
    id,
    name: title,
    meta: [run ?? count(issues.length, "issue", "issues"), ...(language === "English" ? [] : [`in ${language}`]), ...(onlineState(issues) === ALL_ONLINE ? [] : [onlineState(issues)]), by].join(" · "),
    to: fanzineHref(zine),
    values: { language: [language], online: [onlineState(issues)] },
    search: zineSearch(zine),
  };
});

// Recovered sites: those with a page of their own, those found and saved, and the live fiction sites that are neither.

export const IN_APP = "In the app";
export const FOUND = "Found, not built yet";
export const IMPORTABLE = "Its files import";
export const LINKED = "Linked only";
const leadStanding = (lead: ArchaeologyLead): string => (lead.builtIn !== undefined ? IN_APP : lead.importable !== undefined ? IMPORTABLE : FOUND);
/** The leads with nothing to play yet. */
export const NOT_BUILT = ARCHAEOLOGY_LEADS.filter((lead) => leadStanding(lead) === FOUND);
const LEAD_IDS = new Set(ARCHAEOLOGY_LEADS.map((lead) => lead.id));
export const SITE_ROWS: readonly ListRow[] = [
  { id: "solaris7", name: SOLARIS7_META.title, meta: `Dead site · ${count(SOLARIS7_AUTHORS.length, "author", "authors")}`, to: SOLARIS7_HOME, mark: <StateMark state={solaris7State()} />, values: { state: [IN_APP], kind: ["Units", "Equipment", "Rules", "Factions"] } },
  ...ARCHAEOLOGY_SITES.map((site) => ({
    id: site.id,
    name: site.title,
    meta: site.meta,
    to: siteHref(site.id),
    mark: <StateMark state={siteState(site)} />,
    values: { state: [IN_APP], kind: [...((site.designIds ?? []).length > 0 ? ["Units"] : []), "Equipment"] },
  })),
  ...[...ARCHAEOLOGY_LEADS]
    .sort((a, b) => leadWorkCount(b) - leadWorkCount(a) || a.title.localeCompare(b.title))
    .map((lead) => ({ id: lead.id, name: lead.title, meta: leadMeta(lead), to: siteHref(lead.id), mark: <StateMark state={leadState(lead)} {...(lead.importable === undefined ? {} : { detail: "Its files can be imported" })} />, search: lead.credit, values: { state: [leadStanding(lead)], kind: Object.keys(lead.counts) } })),
  ...LIVE_FICTION.filter((site) => !LEAD_IDS.has(site.id)).map((site) => ({
    id: `live ${site.id}`,
    name: site.title,
    meta: `Online · ${count(site.works.length, "work", "works")} of fiction or lore`,
    href: site.url,
    values: { state: [LINKED], kind: ["Fiction"] },
  })),
];

// Creators.

const chassisOf = (maker: string): string => count(UNIT_ROWS.filter((row) => row.values?.["maker"]?.includes(maker) === true).length, "chassis", "chassis");
export const CREATOR_ROWS: readonly ListRow[] = [
  { id: "pleiades", name: PLEIADES, meta: `${chassisOf(PLEIADES)}, ${count(PLEIADES_ROWS.length, "item", "items")} of equipment`, to: creatorHref("pleiades"), values: { from: ["Reddit posts"] } },
  { id: "team", name: TEAM, meta: `${count(SALVAGE_RIGHTS_PUBLISHER.classes.length, "unit class", "unit classes")}, ${count(SALVAGE_RIGHTS_PUBLISHER.units.length, "unit", "units")}`, to: creatorHref("team"), values: { from: ["Our own team"] } },
  ...ARCHAEOLOGY_SITES.map((site) => ({ id: `site ${site.id}`, name: site.title, meta: `Posted by ${site.postedBy}`, to: siteHref(site.id), values: { from: ["Recovered sites"] } })),
  { id: `site ${CAVALIER_ID}`, name: CLAN_2830_AUTHOR, meta: `${CLAN_2830}: ${chassisOf(CLAN_2830)}`, to: siteHref(CAVALIER_ID), search: CLAN_2830, values: { from: ["Recovered sites"] } },
  { id: `site ${CAVALIER_ID} aber-tro`, name: ABER_TRO, meta: `ABER TRO: ${chassisOf(ABER_TRO)}`, to: siteHref(CAVALIER_ID), search: "ABER TRO", values: { from: ["Recovered sites"] } },
  { id: `site ${BCG3025_ID}`, name: BCG3025, meta: chassisOf(BCG3025), to: siteHref(BCG3025_ID), search: "Battle Commander Guide 3025 Japan", values: { from: ["Recovered sites"] } },
  ...LIVE_MECH_SITES.map(({ id, maker }): ListRow => ({ id: `site ${id}`, name: maker, meta: chassisOf(maker), to: siteHref(id), values: { from: ["Recovered sites"] } })),
  { id: `site ${DRAGONS_HOBBIES_ID}`, name: DRAGONS_HOBBIES, meta: `${chassisOf(DRAGONS_HOBBIES)} by ${count(new Set(DRAGONS_HOBBIES_UNITS.map((row) => row[4])).size, "designer", "designers")}`, to: siteHref(DRAGONS_HOBBIES_ID), search: [...new Set(DRAGONS_HOBBIES_UNITS.map((row) => row[4]))].join(" "), values: { from: ["Recovered sites"] } },
  ...SOLARIS7_AUTHORS.map((author) => ({
    id: `solaris7 ${author.name}`,
    name: author.name,
    meta: authorMeta(author),
    to: authorHref(author.name),
    mark: <StateMark state={authorState(author)} />,
    search: author.armories.map((row) => row[1]).join(" "),
    values: { from: [SOLARIS7] },
  })),
];
