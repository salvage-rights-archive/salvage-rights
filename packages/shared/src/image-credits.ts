/**
 * One picture and how it was made. The Images page (About, then Images) shows the list, and each picture's alt text is made
 * from its entry, so a new picture needs one entry and nothing else.
 */
export interface ImageCredit {
  /** Lower case letters, digits and hyphens; unique in the list. */
  id: string;
  /** A short name for the list, such as "Classic BattleTech picture". */
  title: string;
  /** The file's name, so the list and the folder can be compared. */
  file: string;
  /** The picture as the bundler gives it (a thumbnail on the Images page). Absent for a picture that is not part of the app. */
  src?: string;
  /** What the picture shows, in a sentence, without a note about how it was made. Empty for a decorative picture. */
  alt: string;
  /** Where it appears, in plain words. */
  appears: string;
  /** Who made it, such as "Salvage Rights team". */
  madeBy: string;
  /** The tool or model that generated it. Absent for a picture a person made by hand. */
  tool?: string;
  /** When it was made, as best we know: "2026-11-24" or "on or before 2026-11-25". */
  made: string;
  /** The prompt, as far as we have it. Absent when it was not recorded. */
  prompt?: string;
  /** True when `prompt` is only the start of the prompt that was used. */
  promptPartial?: boolean;
  /** Anything else worth knowing: how it was cropped, which picture it came from. */
  note?: string;
}

/** What the alt text of a generated picture ends with. */
export const GENERATED_ALT_NOTE = "(AI-generated)";

/**
 * The alt text for a picture: what it shows and, for a generated picture, the plain note that it was generated.
 * A decorative picture keeps its empty alt text, which is what a screen reader needs for one.
 */
export function imageAlt(image: Pick<ImageCredit, "alt" | "tool">): string {
  if (image.alt === "" || image.tool === undefined) return image.alt;
  return `${image.alt} ${GENERATED_ALT_NOTE}`;
}
