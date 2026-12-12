import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CUSTOM_SERVER_KEY } from "@salvage-rights/shared";
import TablePage from "./TablePage";

/** A table the page is already seated at, so the page shows the room and its buttons. */
vi.mock("./api", () => ({
  createRoom: vi.fn(),
  joinRoom: vi.fn(),
  nameRoom: vi.fn(),
  resetRoom: vi.fn(),
  sendAction: vi.fn(),
  readRoom: async () => {
    const { TABLE_GAMES } = await import("./games");
    return {
      ok: true,
      value: {
        code: "ABCDE",
        game: "classic",
        version: 1,
        state: TABLE_GAMES.classic.create(["Kai", "Rin"]),
        seats: [
          { name: "Kai", joined: true },
          { name: "Rin", joined: true },
        ],
        updatedAt: Date.now(),
        seat: 0,
      },
    };
  },
  seatStore: { load: () => ({ seat: 0, token: "token" }), save: () => undefined, clear: () => undefined },
  tableServerName: () => "tables.example.org",
}));

const writeText = vi.fn(() => Promise.resolve());

beforeEach(() => {
  localStorage.clear();
  writeText.mockClear();
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(cleanup);

async function openSeated() {
  render(
    <MemoryRouter initialEntries={["/battletech/classic/shared-table?code=ABCDE"]}>
      <TablePage gameId="classic" />
    </MemoryRouter>,
  );
  return screen.findByRole("button", { name: "Copy the join link" });
}

describe("the join link of a shared table", () => {
  it("carries the room code and the server this device uses, so a friend gets both", async () => {
    localStorage.setItem(CUSTOM_SERVER_KEY, "https://group.example.org");
    fireEvent.click(await openSeated());
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    const link = new URL((writeText.mock.calls as unknown as string[][])[0]?.[0] ?? "");
    expect(link.searchParams.get("code")).toBe("ABCDE");
    expect(link.searchParams.get("server")).toBe("https://group.example.org");
    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain("Join link copied");
    });
  });

  it("names our free server as none, so a friend with a server of their own is brought to this table's", async () => {
    fireEvent.click(await openSeated());
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(new URL((writeText.mock.calls as unknown as string[][])[0]?.[0] ?? "").searchParams.get("server")).toBe("none");
  });

  it("shows which server holds the table, and no Table server box while seated", async () => {
    await openSeated();
    const room = screen.getByRole("region", { name: /Room ABCDE/ });
    expect(within(room).getByText("Kept on tables.example.org.")).toBeTruthy();
    expect(screen.queryByRole("group", { name: "Table server" })).toBeNull();
  });
});
