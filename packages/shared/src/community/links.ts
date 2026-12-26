/**
 * Every address that points a player at the project's GitHub pages, defined once. The About page and the footer read from here, so a repository that moves, or a category that is
 * renamed, is one edit.
 *
 * Nothing here asks for money: these are places to report a problem, suggest something or ask a question.
 */

/** The public repository. Issues and Discussions are both switched on there. */
export const REPO_URL = "https://github.com/salvage-rights-archive/salvage-rights";

export type CommunityLinkId = "bug" | "enhancement" | "comment";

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
 * The three places to go, in the order the pages show them.
 *
 * "Suggest an enhancement" opens the enhancement issue form rather than the Ideas discussion category: an issue form
 * asks the few things we need to act on an idea, carries the `enhancement` label so ideas can be listed and
 * closed when done, and a person who only wants to talk it over can use "Comments and questions" instead.
 *
 * "Comments and questions" starts a discussion in General. The category is named in the address, so the person lands on
 * the form; the form's own menu lets them move a question to Q&A. A game with online tables asks for table servers itself.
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
];

/** One of the three, by id. */
export function communityLink(id: CommunityLinkId): CommunityLink {
  const found = COMMUNITY_LINKS.find((link) => link.id === id);
  if (found === undefined) throw new Error(`No community link called ${id}`);
  return found;
}
