/**
 * Every address that points a player at the project's GitHub pages, defined once. The About page, the footer, the
 * table notice and the "Host your own table" page all read from here, so a repository that moves, or a category that is
 * renamed, is one edit.
 *
 * Nothing here asks for money: these are places to report a problem, suggest something or ask a question.
 */

/** The public repository. Issues and Discussions are both switched on there. */
export const REPO_URL = "https://github.com/salvage-rights-archive/salvage-rights";

/**
 * Where the "Host your own table" page lives inside the app. It is a route of the host (`/about/host-a-table`), so a
 * link to it is an in-app link, not an address on another site.
 */
export const HOST_A_TABLE_PATH = "/about/host-a-table";

/** "Names, privacy and copyright", a route of the host like the one above. Only a build that keeps old fan sites has it (see `keepsFanArchive`). */
export const RIGHTS_PATH = "/about/rights";

/** The form for someone whose name, words or pictures are in the archive. It is public, and says so. */
export const RIGHTS_REQUEST_URL = `${REPO_URL}/issues/new?template=rights.yml`;

/** The full written steps for running a table server, kept in the repository. */
export const HOSTING_DOC_URL = `${REPO_URL}/blob/main/docs/host-your-own-table.md`;

/** How the app and the table server are published on FreeBuff Sites. */
export const FREEBUFF_DOC_URL = `${REPO_URL}/blob/main/deploy/sites/README.md`;

/** The table server's source: one file, a Cloudflare Worker. */
export const SERVER_SOURCE_URL = `${REPO_URL}/blob/main/deploy/sites/worker.js`;

export type CommunityLinkId = "bug" | "enhancement" | "comment" | "host";

export interface CommunityLink {
  id: CommunityLinkId;
  /** The words on the button or link. */
  label: string;
  /** One line under the button saying when to use it. */
  hint: string;
  /** Where the button goes: a form to fill in, or the page to start a discussion. */
  href: string;
  /** A second, quieter link to what others have already posted, when there is a list worth reading. */
  browse?: { label: string; href: string };
}

/** An issue form the repository offers (`.github/ISSUE_TEMPLATE/<name>.yml`). */
const issueForm = (name: string): string => `${REPO_URL}/issues/new?template=${name}.yml`;

/** The open issues carrying one label. */
const openIssuesLabelled = (label: string): string => `${REPO_URL}/issues?q=${encodeURIComponent(`is:issue is:open label:${label}`)}`;

/** A page for starting a discussion in one category (by its slug). */
const newDiscussion = (category: string): string => `${REPO_URL}/discussions/new?category=${category}`;

/**
 * The four places to go, in the order the pages show them.
 *
 * "Suggest an enhancement" opens the enhancement issue form rather than the Ideas discussion category: an issue form
 * asks the few things we need to act on an idea, carries the `enhancement` label so ideas can be listed and
 * closed when done, and a person who only wants to talk it over can use "Comments and questions" instead.
 *
 * "Comments and questions" and "Host a community server" start a discussion in General. The category is named in the
 * address, so the person lands on the form; the form's own menu lets them move a question to Q&A.
 */
export const COMMUNITY_LINKS: readonly CommunityLink[] = [
  {
    id: "bug",
    label: "Report a bug",
    hint: "Something broke, or does not look right.",
    href: issueForm("bug"),
    browse: { label: "See open bug reports", href: openIssuesLabelled("bug") },
  },
  {
    id: "enhancement",
    label: "Suggest an enhancement",
    hint: "A feature or an improvement you would like.",
    href: issueForm("enhancement"),
    browse: { label: "See suggested enhancements", href: openIssuesLabelled("enhancement") },
  },
  {
    id: "comment",
    label: "Comments and questions",
    hint: "Say hello, ask how something works, or tell us what you think.",
    href: newDiscussion("general"),
    browse: { label: "Read the discussions", href: `${REPO_URL}/discussions` },
  },
  {
    id: "host",
    label: "Host a community server",
    hint: "Offer a table server that other players can use.",
    href: newDiscussion("general"),
  },
];

/** One of the four, by id. */
export function communityLink(id: CommunityLinkId): CommunityLink {
  const found = COMMUNITY_LINKS.find((link) => link.id === id);
  if (found === undefined) throw new Error(`No community link called ${id}`);
  return found;
}
