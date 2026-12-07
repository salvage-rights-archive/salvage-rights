// BattleTech, Fourth Edition (FASA 1604, 1996) prints no Battle Value, Combat Value, point cost or other balance figure: its only method is an agreed
// tonnage limit (r.p38, audit 7), and it may not match exactly. So the edition answers nothing where a later book answers BV1 or BV2 (plan
// fourth-edition, task 5; owner rulings 16 and 22), and no screen prints a figure, or a stand-in for one, under it; the screens are tested where they
// live (`ui/sheet/fourth-edition-bv.test.tsx`, `ui/editor/fourth-edition-calculator.test.tsx`, `ui/HomePage.test.tsx`). Figures from
// `edition-4th-1996-audit.md`; plan `fourth-edition-plan.md`, task 5.
import { describe, expect, it } from "vitest";
import { bvHint, bvLabel, bvSpelled, bvWord } from "../data/editions";

const EDITION = "fourth-edition";

describe("the Fourth Edition's Battle Value", () => {
  it("answers nothing at all, where the editions that print one answer BV1 or BV2, and no list hint names a label", () => {
    expect(bvLabel(EDITION)).toBeUndefined();
    expect(bvLabel(EDITION, "mech")).toBeUndefined();
    expect(bvSpelled(EDITION, "mech")).toBeUndefined();
    // The hint under a saved list names each label it shows; with none to name it says nothing.
    expect(bvHint([EDITION, EDITION], "mech")).toBe("");
    expect(bvHint([EDITION, "master-rules-1998"], "mech")).toBe("BV1 is Battle Value 1, the system of this edition's own book.");
    // A screen of a unit family the book never builds still has a word for the figure, and it is never the empty one.
    expect(bvWord(EDITION, "vehicle")).toBe("Battle Value");
    // The editions that print a figure keep their own words.
    expect(bvLabel("master-rules-1998", "mech")).toBe("BV1");
    expect(bvLabel("total-warfare", "mech")).toBe("BV2");
  });
});
