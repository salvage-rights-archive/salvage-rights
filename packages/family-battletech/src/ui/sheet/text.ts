// Type on the sheet: a rough width for a line, so a long name can be squeezed into its column and a long line wrapped.
export const INK = "#000";
/** The lighter ink for what is empty or only a hint; 5.1 to 1 on white. */
export const FAINT = "#6e6e6e";
/** The smallest type on the sheet, in sheet units: 6.6 pt when the sheet prints at Letter width. */
export const MIN_SIZE = 20;

const widthOf = (text: string, size: number, bold: boolean) => text.length * size * (bold ? 0.6 : 0.55);

/** SVG attributes that squeeze a line into `max` units when it would run longer; none when it fits. */
export function squeeze(text: string, size: number, max: number, bold = false): { textLength?: number; lengthAdjust?: "spacingAndGlyphs" } {
  return widthOf(text, size, bold) > max ? { textLength: max, lengthAdjust: "spacingAndGlyphs" } : {};
}

/** The pieces of a word too long for `max` units: broken after its slashes, as in a web address, and by letters where a piece is still too long. */
function pieces(word: string, size: number, max: number, bold: boolean): string[] {
  if (widthOf(word, size, bold) <= max) return [word];
  const fit = Math.max(1, Math.floor(max / (size * (bold ? 0.6 : 0.55))));
  const parts = (word.match(/[^/]*\/+|[^/]+/g) ?? [word]).flatMap((part) => (part.length > fit ? (part.match(new RegExp(`.{1,${String(fit)}}`, "g")) ?? [part]) : [part]));
  const out: string[] = [];
  let piece = "";
  for (const part of parts) {
    if (piece && widthOf(piece + part, size, bold) > max) {
      out.push(piece);
      piece = part;
    } else {
      piece += part;
    }
  }
  if (piece) out.push(piece);
  return out;
}

/** Breaks a line at its spaces into lines of at most `max` units. A word longer than that, such as a web address, is broken after its slashes. */
export function wrap(text: string, size: number, max: number, bold = false): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    pieces(word, size, max, bold).forEach((piece, i) => {
      const next = line ? `${line} ${piece}` : piece;
      if (line && (i > 0 || widthOf(next, size, bold) > max)) {
        lines.push(line);
        line = piece;
      } else {
        line = next;
      }
    });
  }
  if (line) lines.push(line);
  return lines;
}
