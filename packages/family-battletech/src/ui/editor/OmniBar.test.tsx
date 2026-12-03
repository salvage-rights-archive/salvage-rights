import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { gladiator } from "../../rules/fixtures";
import { CompareView } from "./OmniBar";

afterEach(cleanup);

const rowLabels = () => screen.getAllByRole("rowheader").map((h) => h.textContent);

describe("The OmniMech comparison table", () => {
  it("has a rules level row, and says so in its caption, under an edition that asks for levels", async () => {
    render(<CompareView chassis={gladiator()} catalog={await loadCatalog()} />);
    expect(rowLabels()).toContain("Rules level");
    expect(screen.getByRole("table").querySelector("caption")?.textContent).toContain("rules level");
  });
  it("has neither under an edition that asks no levels", async () => {
    render(<CompareView chassis={{ ...gladiator(), editionId: "master-rules-revised" }} catalog={await loadCatalog()} />);
    expect(rowLabels()).not.toContain("Rules level");
    expect(screen.getByRole("table").querySelector("caption")?.textContent).not.toMatch(/level/i);
  });
});
