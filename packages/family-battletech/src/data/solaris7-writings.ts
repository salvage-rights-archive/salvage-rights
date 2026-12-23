// The stories and articles players posted on the old Solaris7 site. The list is a Dig Digest, fetched when it is opened; the works themselves stay where the
// Internet Archive keeps them.
export interface Solaris7Writing {
  readonly title: string;
  readonly author?: string;
  /** The site's own category; "Story vault" is the collection it had before 2002. */
  readonly kind?: string;
  /** The day it was posted, YYYY-MM-DD. */
  readonly posted?: string;
  /** The line the site's list printed under the title. */
  readonly blurb?: string;
  /** The Internet Archive's copy of the page. Absent: only the title was saved. */
  readonly read?: string;
}

export const SOLARIS7_WRITINGS_DIGEST = "list/solaris7-writings";
export const SOLARIS7_WRITING_COUNT = 1006;
/** Those with a page to read. */
export const SOLARIS7_WRITINGS_TO_READ = 539;
