// What a page that opens a unit just made (an import, or a copy to another edition) tells the editor it opens: the notes to show under the unit and what to call them. Read from the router state.

/** What the notes under the unit are called: "Import notes", or the title the page that opened this one gave them (a copy's). */
export function notesTitleOf(state: unknown): string {
  const title = typeof state === "object" && state !== null && "notesTitle" in state ? (state as { notesTitle: unknown }).notesTitle : undefined;
  return typeof title === "string" && title !== "" ? title : "Import notes";
}

/** The notes the page that opened this one passed, each a line of text. */
export function importNotes(state: unknown): string[] {
  const notes = typeof state === "object" && state !== null && "notes" in state ? (state as { notes: unknown }).notes : undefined;
  return Array.isArray(notes) ? notes.filter((n): n is string => typeof n === "string") : [];
}

/** Whether the unit was opened by a copy, so the editor starts at its heading. */
export const cameFromCopy = (state: unknown): boolean => (state as { copied?: unknown } | null)?.copied === true;

/** What a page says when the copy to another edition cannot be made (the saved unit is as it was; a failed save is `STORAGE_WRITE_FAILED`). One sentence for every family. */
export const COPY_FAILED = "We could not make that copy, so nothing was saved.";
