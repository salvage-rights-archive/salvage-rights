import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { FANZINES } from "../../data/fanzines";
import FanzinePage from "./FanzinePage";
import FanzinesPage from "./FanzinesPage";

const show = (page: ReactElement, at = "/") => render(<MemoryRouter initialEntries={[at]}>{page}</MemoryRouter>);

afterEach(cleanup);

/** Those listed under Fanzines: the anthologies are under Fiction. */
const MAGAZINES = FANZINES.filter((zine) => zine.anthology !== true);
const Where = () => {
  const { pathname, search } = useLocation();
  return <output data-testid="where">{pathname + search}</output>;
};

describe("fanzines", () => {
  it("lists every magazine, and finds one by an author in its contents", () => {
    show(<FanzinesPage />);
    const list = screen.getByRole("list", { name: "Fanzines" });
    expect(within(list).getAllByRole("link")).toHaveLength(Math.min(MAGAZINES.length, 12));
    expect(screen.getByRole("status").textContent).toContain(`${String(MAGAZINES.length)} magazines`);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "lutra" } });
    expect(within(list).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/battletech/fan-tros/fanzines/fanzine?id=heat-sink"]);
  });

  it("keeps the story anthologies under Fiction, and sends an old link there", () => {
    expect(FANZINES.filter((zine) => zine.anthology === true).map((zine) => zine.id)).toEqual(["pride-anthology", "outreach"]);
    show(
      <>
        <FanzinePage />
        <Where />
      </>,
      "/battletech/fan-tros/fanzines/fanzine?id=outreach",
    );
    expect(screen.getByTestId("where").textContent).toBe("/battletech/fan-tros/fiction/anthology?id=outreach");
    expect(screen.getByRole("link", { name: /Fan fiction/ }).getAttribute("href")).toBe("/battletech/fan-tros/fiction");
  });

  it("links every Pride Anthology, and its makers' home, where they are read", () => {
    show(<FanzinePage />, "/?id=pride-anthology");
    const links = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    for (const at of ["2023", "2024", "2025", "2026", ""]) expect(links).toContain(`https://prideanthology.itch.io/${at}`);
  });

  it("narrows the list by language and by what is online", () => {
    show(<FanzinesPage />, "/?language=Spanish");
    expect(screen.getByRole("list", { name: "Fanzines" }).textContent).toContain("Perditecnia");
    cleanup();
    show(<FanzinesPage />, "/?online=Not+found+online");
    expect(within(screen.getByRole("list", { name: "Fanzines" })).getAllByRole("link").map((link) => link.querySelector(".sr-row__name")?.textContent)).toEqual([
      "Opifex Bi-Monthly: Random Universes",
      "Armadillo Droppings",
      "SASRA Club News",
    ]);
  });

  it("says which issue was not found online, and links the rest", () => {
    show(<FanzinePage />, "/?id=terra-post");
    const issues = within(screen.getByRole("list", { name: "Issues" }));
    expect(issues.getAllByText("Not found online", { exact: false })).toHaveLength(1);
    expect(issues.getAllByRole("link")).toHaveLength(FANZINES.find((zine) => zine.id === "terra-post")!.issues.length - 1);
    expect(screen.getByText(/We do not hand out ours/)).toBeTruthy();
  });

  it("offers the makers' own page for Magistracy Monthly", () => {
    show(<FanzinePage />, "/?id=magistracy-monthly");
    expect(screen.getByRole("link", { name: "Magestrix Riley on Patreon" }).getAttribute("href")).toBe("https://www.patreon.com/magestrixriley");
  });

  it("links each issue of Magistracy Monthly at its maker's, and says how to import its designs", () => {
    show(<FanzinePage />, "/?id=magistracy-monthly");
    const issues = FANZINES.find((zine) => zine.id === "magistracy-monthly")?.issues ?? [];
    expect(issues).toHaveLength(62);
    expect(issues.every((issue) => issue.url?.startsWith("https://www.patreon.com/"))).toBe(true);
    expect([issues[0], issues[12], issues[56], issues[57], issues[59]].map((issue) => [issue?.name, issue?.date, issue?.url])).toEqual([
      ["Issue 1", "January 2022", "https://www.patreon.com/posts/60687819"],
      ["Issue 13", "January 2023", "https://www.patreon.com/posts/magistracy-issue-77103504"],
      ["Issue 57", "September 2026", "https://www.patreon.com/magestrixriley/posts/magistracy-issue-168433141"],
      ["Issue 58", "October 2026", "https://www.patreon.com/magestrixriley/posts/magistracy-issue-171411681"],
      ["Issue 60", "December 2026", "https://www.patreon.com/magestrixriley/posts/magistracy-issue-177065146"],
    ]);
    expect(screen.getByRole("link", { name: /^Newer issues/ }).getAttribute("href")).toBe("https://www.patreon.com/magestrixriley/posts");
    expect(screen.getByRole("heading", { name: "Bring its designs into the app" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "'Mechs" }).getAttribute("href")).toBe("/battletech/classic/home");
  });

  it("opens a German web page in English, and says how to translate a file", () => {
    show(<FanzinePage />, "/?id=sternenbund-infobrief");
    expect(screen.getAllByRole("link", { name: "No. 9" }).map((link) => link.getAttribute("href")?.startsWith("https://translate.google.com/translate?"))).toEqual([false, true]);
    cleanup();
    show(<FanzinePage />, "/?id=heavy-battle");
    expect(screen.getByRole("link", { name: "Google Translate, Documents" }).getAttribute("href")).toBe("https://translate.google.com/?op=docs");
  });

  it("has every magazine and every address once", () => {
    const ids = FANZINES.map((zine) => zine.id);
    expect(new Set(ids).size).toBe(ids.length);
    const urls = FANZINES.flatMap((zine) => zine.issues.flatMap((issue) => issue.url ?? []));
    expect(new Set(urls).size).toBe(urls.length);
  });

  it.each(FANZINES.map((zine) => [zine.id, zine] as const))("%s hands out no copy of ours", (_, zine) => {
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
