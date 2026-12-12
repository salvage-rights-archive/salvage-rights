import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createWarPackTable } from "../../table/games/war-pack-table";
import WarPackTablePage from "./WarPackTablePage";

/** The table server and this tab's kept seat, held out here so a test can say how they answer. */
const server = vi.hoisted(() => ({
  reads: 0,
  joins: 0,
  cleared: 0,
  kept: null as { seat: number; token: string } | null,
  readFailure: null as { error: string; status: number } | null,
  sendFailure: null as { error: string; status: number } | null,
  state: null as unknown,
}));

vi.mock("../../table/api", () => ({
  seatRequest: () => Promise.resolve({ ok: true, value: { ok: true } }),
  createRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  joinRoom: () => {
    server.joins += 1;
    return Promise.resolve({ ok: false, error: "All seats at this table are taken.", status: 409 });
  },
  nameRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  resetRoom: () => Promise.resolve({ ok: false, error: "not in this test", status: 0 }),
  sendAction: () => Promise.resolve(server.sendFailure === null ? { ok: true, value: { version: 2 } } : { ok: false, ...server.sendFailure }),
  readRoom: (code: string) => {
    server.reads += 1;
    if (server.readFailure !== null) return Promise.resolve({ ok: false, ...server.readFailure });
    return Promise.resolve({
      ok: true,
      value: {
        code,
        game: "war-packs",
        version: 1,
        state: server.state,
        seats: [{ name: "Alice", joined: true }, { name: "Bob", joined: true }],
        updatedAt: Date.now(),
        seat: 0,
      },
    });
  },
  seatStore: {
    load: () => server.kept, kept: () => null,
    save: () => undefined,
    clear: () => {
      server.cleared += 1;
    },
  },
  tableServerName: () => "tables.example.org",
}));

const PATH = "/battletech/succession-wars/war-packs/shared-table";
const writeText = vi.fn(() => Promise.resolve());

beforeEach(() => {
  localStorage.clear();
  writeText.mockClear();
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  Object.assign(server, { reads: 0, joins: 0, cleared: 0, kept: null, readFailure: null, sendFailure: null });
  server.state = JSON.parse(JSON.stringify(createWarPackTable("amaris-civil-war", ["Alice", "Bob"], 7))) as unknown;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderPage(address = PATH) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <WarPackTablePage />
    </MemoryRouter>,
  );
}

async function openSeated() {
  server.kept = { seat: 0, token: "a".repeat(64) };
  renderPage(`${PATH}?code=ABCDE`);
  return screen.findByRole("heading", { name: "Room ABCDE" });
}

function joinByCode() {
  fireEvent.change(screen.getByLabelText("Room code"), { target: { value: "ABCDE" } });
  fireEvent.click(screen.getByRole("button", { name: "Join the table" }));
}

describe("the war pack shared table page", () => {
  it("offers every pack with the number of players it seats", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("War packs: shared table");
    const picker = screen.getByLabelText("War pack") as HTMLSelectElement;
    expect(picker.options).toHaveLength(14);
    expect([...picker.options].some((option) => option.textContent?.includes("up to 11 players"))).toBe(true);
    expect(screen.getByRole("button", { name: "Start a table" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Join the table" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Table server" })).toBeTruthy();
  });

  it("opens on the pack in the address", () => {
    renderPage(`${PATH}?pack=shatteredfortress`);
    const picker = screen.getByLabelText("War pack") as HTMLSelectElement;
    expect(picker.value).toBe("shatteredfortress");
    expect(screen.getByText(/11 seats/)).toBeTruthy();
  });

  it("reads the table once on arrival and then on its timer, not in a loop", async () => {
    await openSeated();
    // Well under the 2.5 second timer: a page that restarts its poll on every read would have read many times by now.
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(server.reads).toBe(1);
  });

  it("keeps a refused move's message after the table is read again", async () => {
    server.sendFailure = { error: "Another player moved first.", status: 409 };
    await openSeated();
    fireEvent.click(screen.getByRole("button", { name: "End turn" }));
    await waitFor(() => {
      expect(server.reads).toBeGreaterThan(1);
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole("alert").textContent).toContain("Another player moved first.");
  });

  it("keeps this tab's seat when the table cannot be read just now", async () => {
    server.kept = { seat: 0, token: "a".repeat(64) };
    server.readFailure = { error: "This table is being read too often. Wait a moment.", status: 429 };
    renderPage();
    joinByCode();
    expect(await screen.findByText(/read too often/)).toBeTruthy();
    expect(server.cleared).toBe(0);
    expect(server.joins).toBe(0);
  });

  it("drops a kept seat the server does not know, and joins as a new player", async () => {
    server.kept = { seat: 0, token: "a".repeat(64) };
    server.readFailure = { error: "This device is not at that table.", status: 403 };
    renderPage();
    joinByCode();
    await waitFor(() => {
      expect(server.joins).toBe(1);
    });
    expect(server.cleared).toBe(1);
  });

  it("copies a join link that carries the room code and this table's server", async () => {
    await openSeated();
    fireEvent.click(screen.getByRole("button", { name: "Copy the join link" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    const link = new URL((writeText.mock.calls as unknown as string[][])[0]?.[0] ?? "");
    expect(link.searchParams.get("code")).toBe("ABCDE");
    expect(link.searchParams.get("server")).toBe("none");
  });
});
