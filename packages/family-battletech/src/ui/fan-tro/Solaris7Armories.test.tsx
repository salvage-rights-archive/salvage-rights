import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { loadDigest } from "@salvage-rights/shared";
import { armoryDigest } from "../../data/solaris7-armory-designs";
import type { ArmoryDigest } from "../../data/solaris7-armory-designs";
import { SOLARIS7_AUTHOR_BAYS } from "../../data/solaris7-bays";
import { ARMORY_TYPES, SOLARIS7_ARMORIES } from "../../data/solaris7-armories";
import { SOLARIS7_BUILT, SOLARIS7_FIGHTERS, SOLARIS7_PROTOS, SOLARIS7_SUITS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../../data/solaris7-units";
import { armoriesState, armoryArchive, armoryBay, armoryCount, armoryHref, armoryState, armoryTotalLine, armoryTotals, armoryTypes, armoryWords } from "./armories";
import Solaris7ArmoriesPage from "./Solaris7ArmoriesPage";
import Solaris7ArmoryPage from "./Solaris7ArmoryPage";
import Solaris7Page from "./Solaris7Page";

afterEach(cleanup);

const show = (page: () => React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{createElement(page)}</MemoryRouter>);

const BUILT_UNITS = [...SOLARIS7_UNITS, ...SOLARIS7_VEHICLES, ...SOLARIS7_FIGHTERS, ...SOLARIS7_SUITS, ...SOLARIS7_PROTOS];

describe("The armories of the old Solaris7 site", () => {
  it("has unique keys, sorted by designs then name, with counts that add up and no e-mail address", () => {
    const keys = SOLARIS7_ARMORIES.map((row) => row[0]);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.length).toBeGreaterThan(0);
    for (const row of SOLARIS7_ARMORIES) {
      expect(row[5], row[0]).toHaveLength(ARMORY_TYPES.length);
      expect(armoryCount(row), row[0]).toBeGreaterThan(0);
      expect(row[4], row[0]).toMatch(/^\d{14}$/);
      expect(row[3], row[0]).toMatch(/^https?:\/\//);
      expect(row.join(" "), row[0]).not.toMatch(/\S+@\S+\.\S+/);
    }
    for (let i = 1; i < SOLARIS7_ARMORIES.length; i++) {
      const [a, b] = [SOLARIS7_ARMORIES[i - 1], SOLARIS7_ARMORIES[i]];
      if (a === undefined || b === undefined) continue;
      expect(armoryCount(a) > armoryCount(b) || (armoryCount(a) === armoryCount(b) && a[1].toLowerCase() <= b[1].toLowerCase()), b[0]).toBe(true);
    }
  });

  it("lists designs that add up to the counts, type by type, and leaves out the official collections and Lionel Industries", async () => {
    // An armory's own description was once read as a design: a name is short, and what an owner wrote is theirs.
    for (const row of SOLARIS7_ARMORIES) {
      const { designs: groups } = await loadDigest<ArmoryDigest>(armoryDigest(row[0]));
      for (const group of groups) for (const [name] of group) expect(name.length, row[0]).toBeLessThanOrEqual(100);
      expect(groups.map((group) => group.length), row[0]).toEqual([...row[5]]);
      expect(JSON.stringify(groups), row[0]).not.toMatch(/\S+@\S+\.\S+/);
      expect(row[2], row[0]).not.toMatch(/^(FASA|FanPro)$/i);
      expect(`${row[1]} ${row[2]}`, row[0]).not.toMatch(/lionel/i);
    }
  });

  it("marks an armory green only when every design of its list is in both games, yellow when some are, orange when none is", () => {
    for (const row of SOLARIS7_ARMORIES) {
      const [classic, alphaStrike, unlisted] = SOLARIS7_BUILT[row[0]] ?? [0, 0, 0];
      expect([row[0], alphaStrike <= classic && classic <= armoryCount(row)]).toEqual([row[0], true]);
      expect([row[0], armoryState(row)]).toEqual([row[0], classic + unlisted === 0 ? "none" : alphaStrike === armoryCount(row) ? "all" : "some"]);
      // A mark other than orange has units to show for it, and no unit's armory is left orange.
      expect([row[0], BUILT_UNITS.some((unit) => unit[5].includes(row[0]))]).toEqual([row[0], classic + unlisted > 0]);
    }
    expect(new Set(SOLARIS7_ARMORIES.map((row) => armoryState(row)))).toEqual(new Set(["all", "some", "none"]));
    expect(armoriesState()).toBe("some");
    const keys = new Set(SOLARIS7_ARMORIES.map((row) => row[0]));
    expect(BUILT_UNITS.flatMap((unit) => unit[5]).filter((key) => !keys.has(key))).toEqual([]);
  });

  it("lists an armory's built units on its page, with the count in each game", () => {
    const row = SOLARIS7_ARMORIES.find((one) => armoryState(one) === "some");
    if (row === undefined) throw new Error("no armory with some built");
    show(Solaris7ArmoryPage, armoryHref(row[0]));
    const part = screen.getByRole("region", { name: "Built here" });
    const unit = BUILT_UNITS.find((one) => one[5].includes(row[0]));
    expect(within(part).getAllByRole("link").map((link) => link.getAttribute("href")).join(" ")).toContain("solaris7-");
    expect(unit).toBeDefined();
    expect(screen.getAllByText(armoryWords(row)).length).toBeGreaterThan(0);
  });

  it("links Thunder's armories to Thunder's bay", () => {
    const owned = SOLARIS7_ARMORIES.filter((row) => row[2] === "Thunder");
    expect(owned.length).toBeGreaterThan(0);
    expect(owned.map(armoryBay)).toEqual(owned.map(() => "Thunder"));
  });

  it("links an owner to an author bay only where the names match ignoring case, spaces and punctuation", () => {
    const real = SOLARIS7_AUTHOR_BAYS[0];
    expect(real).toBeDefined();
    const row = ["x", "A", ` ${(real?.author ?? "").toUpperCase()}.`, "http://example.com/", "20070101000000", [1, 0, 0, 0, 0, 0, 0]] as const;
    expect(armoryBay(row)).toBe(real?.author);
    expect(armoryBay([...row.slice(0, 2), "Nobody At All", ...row.slice(3)] as unknown as typeof row)).toBeUndefined();
    for (const one of SOLARIS7_ARMORIES) {
      const bay = armoryBay(one);
      if (bay !== undefined) expect(SOLARIS7_AUTHOR_BAYS.map((b) => b.author)).toContain(bay);
    }
  });

  it("says what it is on the Solaris7 page, with a total line and one link", () => {
    show(Solaris7Page);
    const heading = screen.getByRole("heading", { name: "Armories from the old site" });
    const part = heading.closest("section") as HTMLElement;
    expect(within(part).getByText(/lists of designs players kept in their own armories/)).toBeTruthy();
    expect(within(part).getByText(armoryTotalLine(armoryTotals()))).toBeTruthy();
    expect(within(part).getAllByRole("link")).toHaveLength(1);
  });

  it("draws only the first tiles and shows more on request, and filters by name and type", () => {
    show(Solaris7ArmoriesPage);
    const links = () => screen.getAllByRole("link").filter((link) => link.className.includes("ft-tile"));
    expect(links().length).toBe(Math.min(60, SOLARIS7_ARMORIES.length));
    expect(screen.getByRole("status").textContent).toBe(`Showing ${String(SOLARIS7_ARMORIES.length)} of ${String(SOLARIS7_ARMORIES.length)} armories.`);
    if (SOLARIS7_ARMORIES.length > 60) {
      fireEvent.click(screen.getByRole("button", { name: /^Show more/ }));
      expect(links().length).toBe(Math.min(120, SOLARIS7_ARMORIES.length));
    }
    const first = SOLARIS7_ARMORIES[0];
    if (first === undefined) return;
    fireEvent.change(screen.getByLabelText("Find an armory by name or owner"), { target: { value: first[1].toLowerCase() } });
    expect(links().some((link) => link.getAttribute("href") === armoryHref(first[0]))).toBe(true);
    fireEvent.change(screen.getByLabelText("Find an armory by name or owner"), { target: { value: "" } });
    const [type] = armoryTypes(first)[0] ?? [];
    fireEvent.change(screen.getByLabelText("Show armories with"), { target: { value: type } });
    const expected = SOLARIS7_ARMORIES.filter((row) => armoryTypes(row).some(([one]) => one === type)).length;
    expect(screen.getByRole("status").textContent).toBe(`Showing ${String(expected)} of ${String(SOLARIS7_ARMORIES.length)} armories.`);
  });

  it("opens an armory on a page of its own with the archived copy, the counts and its designs by type", async () => {
    const row = SOLARIS7_ARMORIES.find((one) => armoryState(one) === "none");
    if (row === undefined) return;
    show(Solaris7ArmoryPage, armoryHref(row[0]));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(row[1]);
    expect(screen.getByRole("link", { name: "Archived copy" }).getAttribute("href")).toBe(armoryArchive(row));
    expect(screen.getAllByRole("img", { name: /^Not in any game yet/ }).length).toBeGreaterThan(0);
    const [type, count] = armoryTypes(row)[0] ?? ["BattleMech", 0];
    const group = (await screen.findByText(`${type} (${String(count)})`)).closest("details") as HTMLElement;
    expect(within(group).getAllByRole("listitem")).toHaveLength(count);
    fireEvent.change(screen.getByLabelText("Filter titles"), { target: { value: "zzzqq" } });
    expect(screen.queryByText(new RegExp(`^${type} \\(`))).toBeNull();
  });

  it("says so when an armory is not in the list", () => {
    show(Solaris7ArmoryPage, "/?id=nowhere");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Armory not found");
  });
});
