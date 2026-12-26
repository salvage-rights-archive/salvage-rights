// The five areas of the BattleTech section, and which of them each page is in. The addresses of the pages did not move: an area is worked out from the address.
export const BATTLETECH = "/battletech";
export const FRONT_PAGE = `${BATTLETECH}/home`;
export const WORKSHOP_PAGE = `${BATTLETECH}/workshop`;
export const ROLE_PLAYING_PAGE = `${BATTLETECH}/role-playing`;
export const RULES_AREA_PAGE = `${BATTLETECH}/rules`;
const FAN = `${BATTLETECH}/fan-tros`;

export type AreaId = "games" | "workshop" | "role-playing" | "fan-tros" | "rules";
export interface NavItem {
  readonly name: string;
  readonly to: string;
}
export const AREAS: readonly (NavItem & { readonly id: AreaId })[] = [
  { id: "games", name: "Games", to: FRONT_PAGE },
  { id: "workshop", name: "Workshop", to: WORKSHOP_PAGE },
  { id: "role-playing", name: "Role-playing", to: ROLE_PLAYING_PAGE },
  { id: "fan-tros", name: "Fan TROs", to: `${FAN}/home` },
  { id: "rules", name: "Rules", to: RULES_AREA_PAGE },
];

/** The first match says the area: the pages of a game that are tools or rules come before the game itself. */
const AREA_OF: readonly (readonly [RegExp, AreaId])[] = [
  [/^workshop$|^classic\/(?!home$|shared-table$|map-board$)|^aerotech\/(?!home$)|^gothic\/(editor|sheet)$/, "workshop"],
  [/^rules$|^alpha-strike\/(aids|battlefield)$|^gothic\/aids$|^fan-tros\/rules(\/|$)/, "rules"],
  [/^role-playing(\/|$)|^mechwarrior-rpg\/|^campaign-play\//, "role-playing"],
  [/^fan-tros\//, "fan-tros"],
];
const inside = (pathname: string): string => (pathname.startsWith(`${BATTLETECH}/`) ? pathname.slice(BATTLETECH.length + 1) : "").replace(/\/$/, "");
export const areaOf = (pathname: string): AreaId => AREA_OF.find(([pages]) => pages.test(inside(pathname)))?.[1] ?? "games";

/** The six parts of the Fan TROs. A part of two lists has both, side by side. */
interface FanPart extends NavItem {
  readonly pages: RegExp;
  readonly lists?: readonly (NavItem & { readonly pages: RegExp })[];
}
export const FAN_PARTS: readonly FanPart[] = [
  { name: "Units", to: `${FAN}/units`, pages: /^fan-tros\/units(\/|$)/ },
  { name: "Equipment", to: `${FAN}/gear`, pages: /^fan-tros\/gear(\/|$)/ },
  { name: "Scenarios", to: `${FAN}/scenarios`, pages: /^fan-tros\/scenarios(\/|$)/ },
  { name: "Planets", to: `${FAN}/planets`, pages: /^fan-tros\/planets(\/|$)/ },
  {
    name: "Reading",
    to: `${FAN}/fiction`,
    pages: /^fan-tros\/(fiction|fanzines)(\/|$)/,
    lists: [
      { name: "Fiction", to: `${FAN}/fiction`, pages: /^fan-tros\/fiction(\/|$)/ },
      { name: "Fanzines", to: `${FAN}/fanzines`, pages: /^fan-tros\/fanzines(\/|$)/ },
    ],
  },
  {
    name: "Sites and creators",
    to: `${FAN}/sites`,
    pages: /^fan-tros\/(sites|creators|archaeology)(\/|$)/,
    lists: [
      { name: "Recovered sites", to: `${FAN}/sites`, pages: /^fan-tros\/(sites$|archaeology\/)/ },
      { name: "Creators", to: `${FAN}/creators`, pages: /^fan-tros\/creators(\/|$)/ },
    ],
  },
];
export const isOn = (pages: RegExp, pathname: string): boolean => pages.test(inside(pathname));
