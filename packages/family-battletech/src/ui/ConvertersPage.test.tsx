// The Converters page: every reader of old files is on it, and every program links its source or says there is none.
import { cleanup, configure, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { LIVE_CONVERTERS, OLD_CONVERTERS, UNREAD_PROGRAMS } from "../data/converters";
import { AERO_BUILDER_EXTENSIONS, BA_BUILDER_EXTENSIONS, BUILDER_EXTENSIONS, PROTO_BUILDER_EXTENSIONS, VEHICLE_BUILDER_EXTENSIONS } from "../rules/builder-files";
import ConvertersPage from "./ConvertersPage";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

afterEach(cleanup);

describe("the Converters page", () => {
  it("names every extension the file pickers take, under a kind of unit that takes it", () => {
    const rows = [...LIVE_CONVERTERS, ...OLD_CONVERTERS];
    const missing = (
      [
        ["mech", BUILDER_EXTENSIONS],
        ["vehicle", VEHICLE_BUILDER_EXTENSIONS],
        ["aero", AERO_BUILDER_EXTENSIONS],
        ["protomech", PROTO_BUILDER_EXTENSIONS],
        ["battle-armor", BA_BUILDER_EXTENSIONS],
      ] as const
    ).flatMap(([kind, extensions]) => extensions.filter((extension) => !rows.some((row) => row.kinds.includes(kind) && row.files.split(/, /).includes(extension))).map((extension) => `${kind} ${extension}`));
    expect(missing).toEqual([]);
  });

  it("lists each program once, with its links, and the ones it cannot read apart", () => {
    render(
      <MemoryRouter>
        <ConvertersPage />
      </MemoryRouter>,
    );
    const names = [...LIVE_CONVERTERS, ...OLD_CONVERTERS, ...UNREAD_PROGRAMS].map((row) => row.program);
    expect(new Set(names).size).toBe(names.length);
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(names);
    const old = within(screen.getByRole("table", { name: "Old builders" }));
    expect(old.getByRole("link", { name: "BattleMech Designer: Version 10" }).getAttribute("href")).toMatch(/bmd10\.zip$/);
    expect(screen.getAllByText("No page of it that we found")).toHaveLength(2);
    expect(within(screen.getByRole("table", { name: "Not read yet" })).getAllByRole("link")).toHaveLength(UNREAD_PROGRAMS.length);
  });
});
