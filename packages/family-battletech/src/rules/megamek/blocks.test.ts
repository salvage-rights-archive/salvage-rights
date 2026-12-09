import { describe, expect, it } from "vitest";
import { readBlocks } from "./blocks";

describe("readBlocks", () => {
  it("reads each block by its tag in lower case, trimmed, empty lines dropped, comments outside blocks skipped", () => {
    const blocks = readBlocks("# a comment\n<Name>\n  Harasser \n\n</Name>\n<Tonnage>\n25.0\n</Tonnage>\n");
    expect(blocks.get("name")).toEqual(["Harasser"]);
    expect(blocks.get("tonnage")).toEqual(["25.0"]);
  });

  it("keeps the first of two blocks with one tag, as MegaMek's reader does", () => {
    const blocks = readBlocks("<Model>\nFirst\n</Model>\n<model>\nSecond\n</model>\n");
    expect(blocks.get("model")).toEqual(["First"]);
  });
});
