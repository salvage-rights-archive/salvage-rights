// The Reverse OmniMech play option (docs/house-rule-reverse-omnimech.md): +1 to the piloting skill rolls of a 'Mech with a
// swappable power pack in a turn it jumped.
import { describe, expect, it } from "vitest";
import { REVERSE_OMNIMECH_ID } from "./options/reverse-omnimech";
import { resolvePending } from "./pilot";
import { NO_RULES, withOption } from "./play-options";
import { rulesFor } from "./play-options-registry";
import type { BoardUnit } from "./units";

const sparrow: BoardUnit = {
  id: "mech:s", name: "Sparrow", tons: 30, side: 0, column: 2, row: 2, facing: 0, role: "mech", move: 6, spent: 3, jump: 6, jumped: true, powerPack: true, phaseDamage: 20,
};
const on = rulesFor(withOption({ enabled: [], settings: {} }, REVERSE_OMNIMECH_ID, true), "total-warfare");
const line = (unit: BoardUnit, rules = on): string => resolvePending(unit, 7, false, rules).line;

describe("the Reverse OmniMech play option", () => {
  it("adds 1 to a piloting skill roll in a turn the 'Mech jumped", () => {
    expect(line(sparrow)).toContain("Piloting 5 + 1 + 1 (power pack jump, Reverse OmniMech house rule) = 7");
  });

  it("adds nothing when it did not jump, has no power pack, or the table left the option off", () => {
    for (const text of [line({ ...sparrow, jumped: false }), line({ ...sparrow, powerPack: undefined }), line(sparrow, NO_RULES)]) expect(text).toContain("Piloting 5 + 1 = 6");
  });

  it("is offered only in the current editions", () => {
    const pick = withOption({ enabled: [], settings: {} }, REVERSE_OMNIMECH_ID, true);
    expect([rulesFor(pick, "bcr-tm").length, rulesFor(pick, "master-rules-revised").length]).toEqual([1, 0]);
  });
});
