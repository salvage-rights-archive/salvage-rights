import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { ruleHref, unitHref } from "./archaeology";
import { HOUSE_RULES } from "./house-rules";
import { RULE_ROWS } from "./fan-lists";
import { FAN_UNITS, SOLARIS7_MAKER } from "./fan-units";
import { rulesOfUnit } from "./RulesUsed";
import UnitPage from "./UnitPage";

afterEach(cleanup);

describe("the rules a unit uses", () => {
  it("are all pages of the Rules section", () => {
    const pages = new Set(RULE_ROWS.map((row) => row.id));
    const used = new Set(FAN_UNITS.flatMap((unit) => rulesOfUnit(unit).map((rule) => rule.id)));
    expect(used.size).toBeGreaterThan(8);
    expect([...used].filter((id) => !pages.has(id))).toEqual([]);
  });
  it("are linked on the unit's page, not written there again", () => {
    const unit = FAN_UNITS.find((one) => one.maker === SOLARIS7_MAKER && one.type === "'Mech");
    render(
      <MemoryRouter initialEntries={[unitHref(unit?.id ?? "")]}>
        <UnitPage />
      </MemoryRouter>,
    );
    const rules = within(screen.getByRole("region", { name: "Rules it uses" }));
    const house = HOUSE_RULES.find((one) => one.id === "solaris7-mechs");
    expect(rules.getByRole("link", { name: house?.name }).getAttribute("href")).toBe(ruleHref("solaris7-mechs"));
  });
});
