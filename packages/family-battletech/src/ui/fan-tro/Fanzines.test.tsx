import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { FANZINES } from "../../data/fanzines";
import { LIVE_FICTION } from "../../data/live-fiction";
import FanzinePage from "./FanzinePage";
import FanzinesPage from "./FanzinesPage";

const show = (page: ReactElement, at = "/") => render(<MemoryRouter initialEntries={[at]}>{page}</MemoryRouter>);

afterEach(cleanup);

describe("fanzines", () => {
  it("lists every magazine, and finds one by an author in its contents", () => {
    show(<FanzinesPage />);
    const list = screen.getByRole("list", { name: "Fanzines" });
    expect(within(list).getAllByRole("link")).toHaveLength(FANZINES.length);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "koponen" } });
    expect(within(list).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/battletech/fan-tros/fanzines/fanzine?id=pride-anthology"]);
  });

  it("links every Pride Anthology, and its makers' home, where they are read", () => {
    show(<FanzinePage />, "/?id=pride-anthology");
    const links = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    for (const at of ["2023", "2024", "2025", "2026", ""]) expect(links).toContain(`https://prideanthology.itch.io/${at}`);
  });

  it.each(FANZINES.map((zine) => [zine.id, zine] as const))("%s links issues the survey found online, and hands out no copy of ours", (_, zine) => {
    const surveyed = new Set(LIVE_FICTION.flatMap((site) => site.works.map((work) => work[3])));
    for (const issue of zine.issues) expect(surveyed, issue.url).toContain(issue.url);
    show(<FanzinePage />, `/?id=${zine.id}`);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(zine.title);
    for (const link of screen.getAllByRole("link")) expect(link.getAttribute("href")).toMatch(/^(https:\/\/(?!.*salvage-rights)|\/battletech\/)/);
  });

  it("says so when there is no such magazine", () => {
    show(<FanzinePage />, "/?id=nothing");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toContain("/battletech/fan-tros/fanzines");
    expect(screen.queryByText(/still online/)).toBeNull();
  });
});
