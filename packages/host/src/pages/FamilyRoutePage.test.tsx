import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import type { FamilyManifest } from "@salvage-rights/shared";
import { afterEach, describe, expect, it } from "vitest";
import { fixtureFamily, fixtureRoute } from "../test-fixtures";
import { FamilyRoutePage } from "./FamilyRoutePage";

afterEach(cleanup);

const show = (family: FamilyManifest, at: string) =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route path="/:family/*" element={<FamilyRoutePage families={[family]} />} />
      </Routes>
    </MemoryRouter>,
  );
const framed = (load: FamilyManifest["routes"][number]["load"]) =>
  fixtureFamily("alpha", { routes: [{ ...fixtureRoute, path: "home", load }], frame: ({ children }) => <div data-testid="frame">{children}</div> });

describe("a family's frame", () => {
  it("is there while a page loads, and goes around it", async () => {
    let arrive: () => void = () => undefined;
    const waiting = new Promise<void>((resolve) => { arrive = resolve; });
    show(framed(() => waiting.then(() => ({ default: () => <h1>Here</h1> }))), "/alpha/home");
    const frame = screen.getByTestId("frame");
    expect(frame.textContent).toBe("Loading…");
    arrive();
    expect(frame.contains(await screen.findByRole("heading", { name: "Here" }))).toBe(true);
  });

  it("is not put around an address the family does not have", () => {
    show(framed(fixtureRoute.load), "/alpha/nowhere");
    expect(screen.queryByTestId("frame")).toBeNull();
  });
});
