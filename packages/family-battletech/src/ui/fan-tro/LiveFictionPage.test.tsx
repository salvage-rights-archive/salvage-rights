import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { LIVE_FICTION } from "../../data/live-fiction";
import ArchaeologySitePage from "./ArchaeologySitePage";
import LiveFictionPage from "./LiveFictionPage";

afterEach(cleanup);

const show = (page: React.JSX.Element, at = "/") => render(<MemoryRouter initialEntries={[at]}>{page}</MemoryRouter>);
const total = LIVE_FICTION.reduce((n, site) => n + site.works.length, 0);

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

  it("links every work on its own site, in a new tab, and narrows the list by a search", () => {
    show(<LiveFictionPage />);
    expect(screen.getByRole("status").textContent).toBe(`${String(total)} works on ${String(LIVE_FICTION.length)} sites.`);
    const pride = LIVE_FICTION.find((site) => site.id === "prideanthology");
    if (pride === undefined) throw new Error("no Pride Anthology");
    const list = screen.getByRole("list", { name: `${pride.title}: works` });
    const links = within(list).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(pride.works.map((work) => work[3]));
    for (const link of links) expect(link.getAttribute("target")).toBe("_blank");
    expect(screen.getByRole("link", { name: `${pride.title}: its Archaeology-TRO page` }).getAttribute("href")).toBe("/battletech/fan-tros/archaeology/site?id=prideanthology");
    fireEvent.change(screen.getByLabelText("Search by title, author, kind or site"), { target: { value: "pride 2024" } });
    expect(screen.getByRole("status").textContent).toBe("1 work on 1 site.");
    fireEvent.change(screen.getByLabelText("Search by title, author, kind or site"), { target: { value: "zzzqq" } });
    expect(screen.getByRole("status").textContent).toBe("No work matches.");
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
