import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TABLE_GAMES } from "./games";
import TablePage from "./TablePage";

/** The table server, held out here so the test can count the reads the page makes. */
const server = vi.hoisted(() => ({ reads: 0, state: null as unknown }));

vi.mock("./api", () => ({
  createRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  joinRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  nameRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  resetRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  sendAction: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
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
});
