import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { siteImages } from "../image-credits";
import { testGame } from "../test-games";
import { Images } from "./Images";

afterEach(cleanup);

describe("the Images page", () => {
  it("shows each picture of the site with where it appears, its tool and its prompt", () => {
    render(<MemoryRouter><Images modules={[]} /></MemoryRouter>);
    const site = screen.getByRole("region", { name: "The site" });
    expect(within(site).getAllByRole("heading", { level: 3 }).map((one) => one.textContent)).toEqual(siteImages("/").map(({ title }) => title));
    expect(site.textContent).toContain("Nano Banana 2");
    expect(within(site).getByRole("img").getAttribute("alt")).toMatch(/\(AI-generated\)$/);
    expect(screen.queryByRole("region", { name: "The games" })).toBeNull();
  });

  it("credits a game's tile picture and leads to the game's own page", () => {
    render(<MemoryRouter><Images modules={[testGame("mek", { about: "about", picture: { src: "a.jpg", alt: "", credit: "Us" } }), testGame("plain")]} /></MemoryRouter>);
    const games = within(screen.getByRole("region", { name: "The games" }));
    expect(games.getAllByRole("listitem")).toHaveLength(1);
    expect(games.getByRole("listitem").textContent).toContain("is by Us.");
    expect(games.getByRole("link").getAttribute("href")).toBe("/mek/about");
  });
});
