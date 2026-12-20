// A block of type on a record sheet that breaks at its spaces, and at the line breaks the player typed, into lines of at most `max` sheet units, one tspan a line, so that a long note or a long damage text stays
// on the sheet and a run of spaces is never left to collapse. The sheet's own width estimate is used (sheet/text.ts), the same one `squeeze` reads.
import type { SVGProps } from "react";
import { INK, wrap } from "./text";

/** The lines of `text` for a column `max` units wide: each paragraph wrapped, an empty one kept as a blank line. */
export function wrappedLines(text: string, size: number, max: number, bold = false): string[] {
  return text.split("\n").flatMap((paragraph) => (paragraph.trim() === "" ? [""] : wrap(paragraph, size, max, bold)));
}

/** The largest of `sizes` at which the text takes no more than `height` at 1.2 lines, with its lines; undefined where it takes more at all of them. */
export function fitText(text: string, sizes: readonly number[], width: number, height: number): { size: number; lines: number } | undefined {
  return sizes.map((size) => ({ size, lines: wrappedLines(text, size, width).length })).find((one) => one.lines * one.size * 1.2 <= height);
}

/** The height of `lines` lines at `lineHeight`, for the next block to start below it. */
export const blockHeight = (lines: number, lineHeight: number): number => lines * lineHeight;

export default function WrappedText({ x, y, size, max, lineHeight = Math.round(size * 1.3), text, bold = false, ...rest }: { x: number; y: number; size: number; max: number; lineHeight?: number; text: string; bold?: boolean } & Omit<SVGProps<SVGTextElement>, "x" | "y" | "fontSize">) {
  const lines = wrappedLines(text, size, max, bold);
  return (
    <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : undefined} fill={INK} {...rest}>
      {lines.map((line, i) => (
        <tspan key={`${String(i)}-${line}`} x={x} dy={i === 0 ? 0 : lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
