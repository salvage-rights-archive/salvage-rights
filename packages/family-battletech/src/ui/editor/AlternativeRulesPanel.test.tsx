// The Alternative rules section of the 'Mech editor: one checkbox for each rule the edition's book does not print, off by default, with the earlier book, the page and the level it needs.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { REAR_ARMOR_OWN_MAXIMUM } from "../../data/alternative-rules";
import { LEGACY_EDITIONS } from "../../data/editions";
import { THIRD_EDITION, registerEditionForTest } from "../../data/rulesets";
import { bipedRecord } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import AlternativeRulesPanel, { alternativeRuleChoices } from "./AlternativeRulesPanel";

afterEach(cleanup);
const mech = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: "total-warfare", year: 3025, rulesLevel: "licensed-noncanon", ...patch });
const LABEL = /Rear torso armor up to the front's maximum \(Licensed non-canon; The BattleTech Manual: The Rules of Warfare, p\. 80\)/;

describe("the choices", () => {
  it("are the rules the edition's book does not print, for a 'Mech or an OmniMech", () => {
    expect(alternativeRuleChoices(mech()).map((r) => r.id)).toEqual([REAR_ARMOR_OWN_MAXIMUM]);
    expect(alternativeRuleChoices(mech({ editionId: "third-edition" })).map((r) => r.id)).toEqual([REAR_ARMOR_OWN_MAXIMUM]);
    expect(alternativeRuleChoices(mech({ unitType: "omnimech" })).map((r) => r.id)).toEqual([REAR_ARMOR_OWN_MAXIMUM]);
    expect(alternativeRuleChoices(mech({ editionId: "compendium-1990" })).map((r) => r.id)).toEqual([REAR_ARMOR_OWN_MAXIMUM]);
    expect(alternativeRuleChoices(mech({ editionId: "manual-1987" }))).toEqual([]);
    expect(alternativeRuleChoices(mech({ editionId: "gothic" }))).toEqual([]);
  });
  it("are none under an edition whose book prints the rule: the section is not shown", () => {
    const third = LEGACY_EDITIONS.find((e) => e.id === "third-edition");
    if (third === undefined || THIRD_EDITION.rules === undefined) throw new Error("the Third Edition is missing");
    const undo = registerEditionForTest({ ...third, id: "test-prints-panel", name: "Prints it" }, { ...THIRD_EDITION, edition: "test-prints-panel", rules: { ...THIRD_EDITION.rules, rearArmorOwnMaximum: { page: 40 } } });
    try {
      expect(alternativeRuleChoices(mech({ editionId: "test-prints-panel" }))).toEqual([]);
      const { container } = render(<AlternativeRulesPanel record={mech({ editionId: "test-prints-panel" })} onEdit={vi.fn()} />);
      // The earlier-book section is gone; the magazine's optional rules are a section of their own and stay.
      expect(container.innerHTML).not.toContain("Rear torso armor");
    } finally {
      undo();
    }
  });
});

describe("the panel", () => {
  it("is a section named Alternative rules with the rule off, its source and what it changes", () => {
    render(<AlternativeRulesPanel record={mech()} onEdit={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Alternative rules" })).toBeTruthy();
    const box = screen.getByLabelText(LABEL) as HTMLInputElement;
    expect(box.checked).toBe(false);
    expect(box.disabled).toBe(false);
    expect(screen.getByText(/Printed in Battledroids \(1984\), BattleTech Second Edition \(1985\) and The BattleTech Manual \(1987\); later books dropped it\.$/)).toBeTruthy();
  });
  it("switches the rule on and off on the record, leaving no empty list behind", () => {
    const onEdit = vi.fn();
    render(<AlternativeRulesPanel record={mech()} onEdit={onEdit} />);
    fireEvent.click(screen.getByLabelText(LABEL));
    const d = mech({ alternativeRules: ["a-later-rule"] });
    (onEdit.mock.calls[0]?.[0] as (d: MechRecord) => void)(d);
    expect(d.alternativeRules).toEqual(["a-later-rule", REAR_ARMOR_OWN_MAXIMUM]);
    cleanup();
    render(<AlternativeRulesPanel record={mech({ alternativeRules: [REAR_ARMOR_OWN_MAXIMUM] })} onEdit={onEdit} />);
    expect((screen.getByLabelText(LABEL) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByLabelText(LABEL));
    const e = mech({ alternativeRules: [REAR_ARMOR_OWN_MAXIMUM] });
    (onEdit.mock.calls[1]?.[0] as (d: MechRecord) => void)(e);
    expect(e.alternativeRules).toBeUndefined();
  });
  it.each(["introductory", "standard", "experimental", undefined] as const)("is not shown at %s, below Licensed non-canon", (rulesLevel) => {
    expect(alternativeRuleChoices(mech({ rulesLevel }))).toEqual([]);
    const { container } = render(<AlternativeRulesPanel record={mech({ rulesLevel })} onEdit={vi.fn()} />);
    expect(container.innerHTML).toBe("");
  });
  it("shows a rule that is on below that level, and says which level it needs", () => {
    render(<AlternativeRulesPanel record={mech({ rulesLevel: "standard", alternativeRules: [REAR_ARMOR_OWN_MAXIMUM] })} onEdit={vi.fn()} />);
    expect((screen.getByLabelText(LABEL) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText(/Set the rules level to Licensed non-canon or higher to use it\.$/)).toBeTruthy();
  });
  it("lets a rule that is on be cleared at any level, and nothing be changed on a fixed record", () => {
    render(<AlternativeRulesPanel record={mech({ rulesLevel: "standard", alternativeRules: [REAR_ARMOR_OWN_MAXIMUM] })} onEdit={vi.fn()} />);
    expect((screen.getByLabelText(LABEL) as HTMLInputElement).disabled).toBe(false);
    cleanup();
    render(<AlternativeRulesPanel record={mech()} onEdit={vi.fn()} readOnly />);
    expect((screen.getByLabelText(LABEL) as HTMLInputElement).disabled).toBe(true);
  });
});
