import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { CommunityButtons } from "./CommunityButtons";
import { ExternalLink } from "./ExternalLink";
import { COMMUNITY_LINKS, HOST_A_TABLE_PATH, REPO_URL, communityLink } from "./links";
import { TableServerNotice } from "./TableServerNotice";

afterEach(cleanup);

describe("the community links", () => {
  it("point at the project's GitHub pages and nowhere else", () => {
    expect(REPO_URL).toBe("https://github.com/salvage-rights-archive/salvage-rights");
    for (const link of COMMUNITY_LINKS) {
      expect(link.href.startsWith(`${REPO_URL}/`)).toBe(true);
      if (link.browse !== undefined) expect(link.browse.href.startsWith(`${REPO_URL}/`)).toBe(true);
    }
  });

  it("send a bug and an enhancement to their issue forms, and the rest to Discussions", () => {
    expect(communityLink("bug").href).toBe(`${REPO_URL}/issues/new?template=bug.yml`);
    expect(communityLink("enhancement").href).toBe(`${REPO_URL}/issues/new?template=enhancement.yml`);
    expect(communityLink("comment").href).toBe(`${REPO_URL}/discussions/new?category=general`);
    expect(communityLink("host").href).toBe(`${REPO_URL}/discussions/new?category=general`);
  });

  it("list the open bugs, the enhancements and the discussions", () => {
    expect(communityLink("bug").browse?.href).toBe(`${REPO_URL}/issues?q=is%3Aissue%20is%3Aopen%20label%3Abug`);
    expect(communityLink("enhancement").browse?.href).toBe(`${REPO_URL}/issues?q=is%3Aissue%20is%3Aopen%20label%3Aenhancement`);
    expect(communityLink("comment").browse?.href).toBe(`${REPO_URL}/discussions`);
  });

  it("carry no email address and ask for no money", () => {
    const text = JSON.stringify(COMMUNITY_LINKS).toLowerCase();
    expect(text).not.toContain("mailto:");
    expect(text).not.toContain("@");
    for (const word of ["donate", "sponsor", "pay", "price", "buy"]) expect(text).not.toContain(word);
  });
});

describe("an external link", () => {
  it("opens in a new tab with no opener, and tells a screen reader", () => {
    render(<ExternalLink href="https://example.org/x">Go there</ExternalLink>);
    const link = screen.getByRole("link", { name: "Go there (opens in a new tab)" });
    expect(link.getAttribute("href")).toBe("https://example.org/x");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });
});

describe("the community buttons", () => {
  it("show four buttons with the right addresses and names", () => {
    render(<CommunityButtons />);
    const expected: [string, string][] = [
      ["Report a bug", communityLink("bug").href],
      ["Suggest an enhancement", communityLink("enhancement").href],
      ["Comments and questions", communityLink("comment").href],
      ["Host a community server", communityLink("host").href],
    ];
    for (const [name, href] of expected) {
      const link = screen.getByRole("link", { name: `${name} (opens in a new tab)` });
      expect(link.getAttribute("href")).toBe(href);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
      expect(link.className).toContain("sr-button");
    }
  });

  it("add a quieter link to what others have posted", () => {
    render(<CommunityButtons />);
    expect(screen.getByRole("link", { name: "See open bug reports (opens in a new tab)" }).getAttribute("href")).toBe(
      communityLink("bug").browse?.href,
    );
    expect(screen.getByRole("link", { name: "See suggested enhancements (opens in a new tab)" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Read the discussions (opens in a new tab)" })).toBeTruthy();
  });

  it("can show only some of them", () => {
    render(<CommunityButtons links={[communityLink("host")]} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Host a community server/ })).toBeTruthy();
  });

  it("make a plain row of links for the footer", () => {
    render(<CommunityButtons variant="links" />);
    const list = screen.getByRole("list", { name: "Feedback and community" });
    const links = within(list).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(COMMUNITY_LINKS.map((link) => link.href));
    for (const link of links) expect(link.className).not.toContain("sr-button");
  });
});

describe("the table server notice", () => {
  it("says the free server is extremely limited, and where to learn more", () => {
    render(
      <MemoryRouter>
        <TableServerNotice />
      </MemoryRouter>,
    );
    const note = screen.getByRole("note", { name: "About the free table server" });
    expect(note.textContent).toContain("extremely limited");
    expect(note.textContent).toContain("FreeBuff");
    expect(note.textContent).toContain("14 days");
    expect(within(note).getByRole("link", { name: "How to host your own table" }).getAttribute("href")).toBe(HOST_A_TABLE_PATH);
    expect(note.textContent).toContain("host a server for the community");
    const contact = within(note).getByRole("link", { name: "contact the team (opens in a new tab)" });
    expect(contact.getAttribute("href")).toBe(communityLink("host").href);
    expect(contact.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("still shows a working address on a page that has no router", () => {
    render(<TableServerNotice />);
    expect(screen.getByRole("link", { name: "How to host your own table" }).getAttribute("href")).toBe(HOST_A_TABLE_PATH);
  });
});
