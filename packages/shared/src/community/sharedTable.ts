import type { FamilyManifest } from "../family";
import { COMMUNITY_LINKS } from "./links";
import type { CommunityLink } from "./links";

/**
 * The route a game gives its shared (online) table page. The host reads it to learn whether an edition has any online
 * play at all, so that only an edition with a shared table talks about table servers. A game that adds a shared table
 * names its page this way; nothing else is needed, and no edition is named anywhere.
 */
export const SHARED_TABLE_ROUTE = "shared-table";

/**
 * Does any page this build serves keep a shared table? Only a game that is ready has its routes served, so a game that
 * is still on its way does not count. A family-wide route counts too.
 */
export function hasSharedTable(families: readonly FamilyManifest[]): boolean {
  return families.some(
    (family) =>
      family.routes.some((route) => route.path === SHARED_TABLE_ROUTE) ||
      family.games.some((game) => game.ready && game.routes.some((route) => route.path === SHARED_TABLE_ROUTE)),
  );
}

/**
 * The feedback links this build offers. The bug, enhancement and comment links are for every edition. "Host a community
 * server" is about table servers, so it is offered only where there is a shared table to host.
 */
export function communityLinksFor(families: readonly FamilyManifest[]): readonly CommunityLink[] {
  return hasSharedTable(families) ? COMMUNITY_LINKS : COMMUNITY_LINKS.filter((link) => link.id !== "host");
}
