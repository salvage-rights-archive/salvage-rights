import { Link, useInRouterContext } from "react-router";
import { ExternalLink } from "./ExternalLink";
import { TABLE_TTL_MS } from "../table-limits";
import { HOST_A_TABLE_PATH, communityLink } from "./links";

const TABLE_DAYS = Math.round(TABLE_TTL_MS / (24 * 60 * 60 * 1000));

/**
 * What every online table page says where a player starts or joins a table: the free server is very small, a server of
 * your own is the better way to play often, and a host for the community would be welcome. One component, so every
 * game says the same thing in the same words. The words are the constants below, so they are easy to adjust.
 */
export const TABLE_SERVER_NOTICE = {
  lead: "About the free table server.",
  limits: `Online tables run on a free server we set up with the FreeBuff sites. It is extremely limited: it can be slow, full or switched off, and a table is deleted after ${String(TABLE_DAYS)} days without a move.`,
  own: "For regular play, set up a server of your own, on any host you like.",
  ownLink: "How to host your own table",
  community: "If you could host a server for the community, we would appreciate it: ",
  communityLink: "contact the team",
} as const;

/**
 * A short note, not a modal. It sits above the start and join controls. The link to the instructions is an in-app
 * link when the page has a router (every real page does), and a plain address otherwise.
 */
export function TableServerNotice() {
  const routed = useInRouterContext();
  const host = communityLink("host");
  return (
    <div role="note" aria-label="About the free table server" className="sr-notice" data-testid="table-server-notice">
      <p>
        <strong>{TABLE_SERVER_NOTICE.lead}</strong> {TABLE_SERVER_NOTICE.limits} {TABLE_SERVER_NOTICE.own}{" "}
        {routed ? <Link to={HOST_A_TABLE_PATH}>{TABLE_SERVER_NOTICE.ownLink}</Link> : <a href={HOST_A_TABLE_PATH}>{TABLE_SERVER_NOTICE.ownLink}</a>}.{" "}
        {TABLE_SERVER_NOTICE.community}
        <ExternalLink href={host.href}>{TABLE_SERVER_NOTICE.communityLink}</ExternalLink>.
      </p>
    </div>
  );
}
