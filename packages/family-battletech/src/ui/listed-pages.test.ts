// The screens and sheets of the fixed book entries take every page and every book fact from the entry data, the cost table and the Battle Value table, never from a number typed on a screen: a page printed in
// a string or passed to a helper as a literal would drift from the data it describes. This reads the source of the four screens and the new-unit form, with comments left out.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const code = (file: string): string => readFileSync(new URL(file, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const FILES = ["battlearmor/ListedBaEditor.tsx", "battlearmor/ListedBaSheet.tsx", "infantry/ListedInfantryEditor.tsx", "infantry/ListedInfantrySheet.tsx"];

describe("the screens and sheets of the book's entries", () => {
  it("print no page and no book fact that is typed in the screen's own source", () => {
    for (const file of FILES) {
      const source = code(file);
      expect([file, source.match(/\bpp?\. ?\d+/g)]).toEqual([file, null]);
      expect([file, source.match(/page\(\d+\)/g)]).toEqual([file, null]);
      expect([file, source.match(/\?\? 15\d/g)]).toEqual([file, null]);
      expect([file, source.match(/five times|is 25 troopers/g)]).toEqual([file, null]);
    }
  });
  it("name no page of the book on the new-unit form", () => {
    expect(code("HomePage.tsx").match(/pp\. 63-71/g)).toBeNull();
  });
});
