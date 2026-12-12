import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TableLobby from "./TableLobby";
import type { RoomSnapshot } from "./api";

afterEach(cleanup);

const seat = (name: string, extra: object = {}) => ({ name, joined: name !== "", computer: false, away: false, ...extra });

function room(extra: Partial<RoomSnapshot>): RoomSnapshot {
  return {
    code: "ABCDE",
    game: "war-packs",
    version: 1,
    state: { seed: 1, log: [] },
    seats: [seat("Alice"), seat("")],
    updatedAt: Date.now(),
    started: false,
    joinBy: Date.now() + 4 * 60 * 1000,
    computer: true,
    ...extra,
  };
}

describe("the waiting room", () => {
  it("counts down, and lets only the host start early with the computer", () => {
    const onDo = vi.fn();
    render(<TableLobby room={room({})} seat={0} onDo={onDo} />);
    expect(screen.getByText(/about 4 minutes left/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Start now with the computer" }));
    expect(onDo).toHaveBeenCalledWith("start", undefined);
    cleanup();
    render(<TableLobby room={room({ seats: [seat("Alice"), seat("Bob"), seat("")] })} seat={1} onDo={onDo} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("asks the host, once the time is over, whether to play the computer or wait longer", () => {
    const onDo = vi.fn();
    render(<TableLobby room={room({ joinBy: Date.now() - 1 })} seat={0} onDo={onDo} />);
    expect(screen.getByText(/waiting time is over/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Keep waiting" }));
    expect(onDo).toHaveBeenCalledWith("wait", undefined);
    expect(screen.getByRole("button", { name: "Play against the computer" })).toBeTruthy();
  });

  it("says so where there is no computer player", () => {
    render(<TableLobby room={room({ joinBy: Date.now() - 1, computer: false })} seat={0} onDo={vi.fn()} />);
    expect(screen.getByText(/no computer player/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Play against the computer" })).toBeNull();
  });
});

describe("a dropped player", () => {
  const dropped = { started: true, seats: [seat("Alice"), seat("Bob", { away: true })] };

  it("is reported to the one who stayed, who may continue against the computer or keep waiting", () => {
    const onDo = vi.fn();
    render(<TableLobby room={room(dropped)} seat={0} onDo={onDo} />);
    expect(screen.getByText(/Bob has dropped/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continue against the computer" }));
    expect(onDo).toHaveBeenCalledWith("computer", 1);
    fireEvent.click(screen.getByRole("button", { name: "Keep waiting" }));
    expect(screen.queryByText(/Bob has dropped/)).toBeNull();
  });

  it("shows nothing while everyone is there", () => {
    const { container } = render(<TableLobby room={room({ started: true, seats: [seat("Alice"), seat("Bob")] })} seat={0} onDo={vi.fn()} />);
    expect(container.textContent).toBe("");
  });
});
