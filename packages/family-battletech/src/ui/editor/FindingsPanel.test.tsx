import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Finding } from "../../rules/checks";
import FindingsPanel from "./FindingsPanel";

afterEach(cleanup);

const finding = (level: Finding["level"], n: number): Finding => ({ check: "x", level, message: `Finding ${String(n)}` });
const summary = (findings: Finding[]) => {
  render(<FindingsPanel findings={findings} targetOf={() => undefined} onChoose={() => undefined} />);
  return screen.getByRole("region", { name: "Rules check" }).querySelector(".bt-findings__summary")?.textContent;
};

describe("The rules check summary", () => {
  it("says one error, one warning and one note in the singular", () => {
    expect(summary([finding("error", 1), finding("warning", 2), finding("note", 3)])).toBe("1 error, 1 warning, 1 note");
  });
  it("says none and several in the plural", () => {
    expect(summary([finding("note", 1), finding("note", 2), finding("warning", 3), finding("warning", 4)])).toBe("0 errors, 2 warnings, 2 notes");
  });
  it("says no problems when there are no findings", () => {
    expect(summary([])).toBe("No problems found.");
  });
});
