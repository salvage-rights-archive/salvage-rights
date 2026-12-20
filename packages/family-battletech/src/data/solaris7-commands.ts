// The commands players listed on the old Solaris7 site. The list is a Dig Digest, fetched when it is opened; an author's own commands come with the bay.
export interface Solaris7Command {
  readonly name: string;
  readonly player: string;
  readonly faction: string;
  /** The day it was posted, YYYY-MM-DD. */
  readonly posted: string;
}

export const SOLARIS7_COMMANDS_DIGEST = "list/solaris7-commands";
export const SOLARIS7_COMMAND_COUNT = 472;
