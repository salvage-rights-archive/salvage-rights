import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HOST_A_TABLE_PATH, TABLE_GAME_IDS, communityLink } from "@salvage-rights/shared";
import { TABLE_GAMES } from "./games";
import TablePage from "./TablePage";

/** The table server, held out here so the test can count the reads the page makes. */
const server = vi.hoisted(() => ({ reads: 0, state: null as unknown }));

vi.mock("./api", () => ({
  seatRequest: () => Promise.resolve({ ok: true, value: { ok: true } }),
  createRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  joinRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  nameRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  resetRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  sendAction: () => Promise.resolve({ ok: false, error: "Another player moved first.", status: 409 }),
  readRoom: (code: string) => {
    server.reads += 1;
    return Promise.resolve({
      ok: true,
      value: {
        code,
        game: "classic",
        version: 1,
        state: server.state,
        seats: [{ name: "Alice", joined: true }, { name: "Bob", joined: true }],
        updatedAt: Date.now(),
        seat: 0,
      },
    });
  },
  seatStore: { load: () => ({ seat: 0, token: "a".repeat(64) }), save: () => undefined, clear: () => undefined },
  tableServerName: () => "",
}));

afterEach(cleanup);

describe("the shared table page", () => {
  it("reads the table once on arrival and then on its timer, not in a loop", async () => {
    server.reads = 0;
    server.state = JSON.parse(JSON.stringify(TABLE_GAMES.classic.create(["Alice", "Bob"]))) as unknown;
    render(
      <MemoryRouter initialEntries={["/table?code=ABCDE"]}>
        <TablePage gameId="classic" />
      </MemoryRouter>,
    );
    expect(await screen.findByRole("heading", { name: "Room ABCDE" })).toBeTruthy();
    // Well under the 2.5 second timer: a page that restarts its poll on every read would have read many times by now.
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(server.reads).toBe(1);
  });

  it("keeps a refused move's message after the table is read again", async () => {
    server.reads = 0;
    server.state = JSON.parse(JSON.stringify(TABLE_GAMES.classic.create(["Alice", "Bob"]))) as unknown;
    render(
      <MemoryRouter initialEntries={["/table?code=ABCDE"]}>
        <TablePage gameId="classic" />
      </MemoryRouter>,
    );
    await screen.findByRole("heading", { name: "Room ABCDE" });
    const orders = within(screen.getByRole("region", { name: TABLE_GAMES.classic.view(server.state as never, 0).headline }));
    fireEvent.click(orders.getAllByRole("button")[0] as HTMLElement);
    await waitFor(() => {
      expect(server.reads).toBeGreaterThan(1);
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByText("Another player moved first.")).toBeTruthy();
  });

  for (const gameId of TABLE_GAME_IDS) {
    it(`tells a player starting or joining a ${gameId} table that the free server is extremely limited`, () => {
      render(
        <MemoryRouter>
          <TablePage gameId={gameId} />
        </MemoryRouter>,
      );
      const start = screen.getByRole("region", { name: "Start or join a table" });
      const note = within(start).getByRole("note", { name: "About the free table server" });
      expect(note.textContent).toContain("extremely limited");
      expect(within(note).getByRole("link", { name: "How to host your own table" }).getAttribute("href")).toBe(HOST_A_TABLE_PATH);
      expect(within(note).getByRole("link", { name: /contact the team/ }).getAttribute("href")).toBe(communityLink("host").href);
      // The Table server box sits with it, where a player starts or joins.
      expect(within(start).getByRole("group", { name: "Table server" })).toBeTruthy();
      // The notice sits above the controls, so it is read before a table is started.
      const buttons = within(start).getAllByRole("button");
      expect(note.compareDocumentPosition(buttons[0] as HTMLElement) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  }
});
