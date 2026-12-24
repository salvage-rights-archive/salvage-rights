import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { LIVE_FICTION } from "../../data/live-fiction";
import ArchaeologySitePage from "./ArchaeologySitePage";
import { SOLARIS7_STORIES } from "./fan-lists";
import LiveFictionPage from "./LiveFictionPage";

afterEach(cleanup);

const show = (page: React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{page}</MemoryRouter>);
/** The anthologies have one row each, in place of a row for each issue. */
const ANTHOLOGY_SITES = ["prideanthology", "outreach_fanzine"];
const total = ANTHOLOGY_SITES.length + LIVE_FICTION.filter((site) => !ANTHOLOGY_SITES.includes(site.id)).reduce((n, site) => n + site.works.length, 0);

describe("Fan fiction on live sites", () => {
  it("holds titles, credits and live addresses only: every address is the web, no work is listed twice on a site, and no e-mail address", () => {
    expect(LIVE_FICTION.length).toBeGreaterThan(0);
    for (const site of LIVE_FICTION) {
      expect(site.url, site.id).toMatch(/^https?:\/\//);
      expect(site.works.length, site.id).toBeGreaterThan(0);
      const urls = site.works.map((work) => work[3]);
      expect(new Set(urls).size, site.id).toBe(urls.length);
      for (const [title, , , url] of site.works) {
        expect(url, title).toMatch(/^https?:\/\//);
        expect(title.length, url).toBeLessThanOrEqual(200);
      }
    }
    expect(JSON.stringify(LIVE_FICTION)).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(LIVE_FICTION.map((site) => site.id)).toContain("prideanthology");
  });

  it("links each work on its own site, in a new tab, narrows the list by a search, and adds Solaris7's saved stories", async () => {
    show(<LiveFictionPage />);
    expect(screen.getByText(new RegExp(`^${String(total)} works\\.`))).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Search by title, author, kind or site"), { target: { value: "dark falcons" } });
    const links = within(screen.getByRole("list", { name: "Fan fiction" })).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("target")).toBe("_blank");
    fireEvent.change(screen.getByLabelText("Search by title, author, kind or site"), { target: { value: "" } });
    await waitFor(() => {
      expect(screen.queryByText(/^Loading /)).toBeNull();
    });
    fireEvent.change(screen.getByLabelText("Site"), { target: { value: SOLARIS7_STORIES } });
    for (const link of within(screen.getByRole("list", { name: "Fan fiction" })).getAllByRole("link")) expect(link.getAttribute("href")).toMatch(/web\.archive\.org/);
  });

  it("offers Google Translate beside a page that is not in English, and not beside an English work or a PDF", () => {
    show(<LiveFictionPage />);
    const find = (words: string) => {
      fireEvent.change(screen.getByLabelText("Search by title, author, kind or site"), { target: { value: words } });
      return within(screen.getByRole("list", { name: "Fan fiction" })).getAllByRole("link");
    };
    const [page, english] = find("ecos del pasado");
    expect(page?.textContent).toContain("in Spanish");
    expect(english?.textContent).toBe("Translate");
    expect(english?.getAttribute("href")).toBe(`https://translate.google.com/translate?sl=auto&tl=en&u=${encodeURIComponent(page?.getAttribute("href") ?? "")}`);
    const pdf = find("vita da mercenari");
    expect(pdf).toHaveLength(1);
    expect(pdf[0]?.textContent).toContain("in Italian");
    expect(find("dark falcons")).toHaveLength(1);
  });

  it("lists an anthology once, with a page of its own, and finds it by a story's author", () => {
    show(<LiveFictionPage />);
    for (const [words, id] of [["koponen", "pride-anthology"], ["zander roane", "outreach"]] as const) {
      fireEvent.change(screen.getByLabelText("Search by title, author, kind or site"), { target: { value: words } });
      const links = within(screen.getByRole("list", { name: "Fan fiction" })).getAllByRole("link");
      expect(links.map((link) => link.getAttribute("href"))).toEqual([`/battletech/fan-tros/fiction/anthology?id=${id}`]);
    }
  });

  it("lists a live site's fiction on its lead page as links, with a way to every site's", async () => {
    show(<ArchaeologySitePage />, "/?id=prideanthology");
    const heading = await screen.findByRole("heading", { name: /^Read it on the site \(\d+\)$/ });
    const part = heading.closest("section") as HTMLElement;
    const pride = LIVE_FICTION.find((site) => site.id === "prideanthology");
    expect(within(part).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/battletech/fan-tros/fiction", ...(pride?.works.map((work) => work[3]) ?? [])]);
    await waitFor(() => {
      expect(screen.queryByText(/^Loading /)).toBeNull();
    });
  });
});
