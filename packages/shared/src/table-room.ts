/**
 * The room rules of a shared table: the code a table is known by, the seat a player takes, and the version
 * check that stops two devices writing over each other. Pure, so the server and its tests share one copy.
 */
import { TABLE_SEATS } from "./table";

/** No 0 or 1, and no I or O: a code is read aloud and typed on a phone. */
export const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const CODE_LENGTH = 5;
/** A seat's token: 32 random bytes as hex. */
export const TOKEN_LENGTH = 64;
/** A room's state may not grow past this, so one table cannot fill the database. */
export const MAX_STATE_BYTES = 64 * 1024;
export const MAX_NAME_LENGTH = 24;

export interface RoomSeat {
  name: string;
  /** The SHA-256 of the seat's token. The token itself is never stored. */
  tokenHash: string;
  joined: boolean;
}

/** A code from whatever random source the caller has. `pick` returns an integer below its argument. */
export function makeCode(pick: (max: number) => number): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i += 1) code += CODE_ALPHABET[pick(CODE_ALPHABET.length)];
  return code;
}

export function isCode(value: unknown): value is string {
  return typeof value === "string" && value.length === CODE_LENGTH && /^[2-9A-HJ-NP-Z]{5}$/.test(value);
}

export function isToken(value: unknown): value is string {
  return typeof value === "string" && value.length === TOKEN_LENGTH && /^[a-f0-9]{64}$/.test(value);
}

/** A player's name, cut to length; null when there is no name worth showing. */
export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  if (name === "") return null;
  return name.slice(0, MAX_NAME_LENGTH);
}

/**
 * The seat a new player takes, or null when every seat is taken. A room's seats array says how many seats it has;
 * a room that has not made its seats yet gets the usual two.
 */
export function freeSeat(seats: RoomSeat[]): number | null {
  for (let i = 0; i < Math.max(seats.length, TABLE_SEATS); i += 1) {
    if (!seats[i]?.joined) return i;
  }
  return null;
}

/** The seat the token belongs to, or null when the token belongs to nobody. */
export function seatOf(seats: RoomSeat[], tokenHash: string): number | null {
  for (let i = 0; i < seats.length; i += 1) {
    const entry = seats[i];
    if (entry?.joined === true && entry.tokenHash === tokenHash) return i;
  }
  return null;
}

/** Why an action cannot be written, or null when it can. */
export function actionProblem(room: { seats: RoomSeat[]; version: number }, seat: number, version: number): string | null {
  if (!Number.isInteger(seat) || seat < 0 || seat >= room.seats.length) return "There is no such seat at this table.";
  if (!room.seats[seat]?.joined) return "That seat has not been taken.";
  if (!Number.isInteger(version) || version < 1) return "This table has no version.";
  if (version !== room.version) return "Another player moved first. The table has been brought up to date.";
  return null;
}

/** The size of a state as the database stores it. */
export function stateSize(state: unknown): number {
  return new TextEncoder().encode(JSON.stringify(state)).length;
}

export function stateTooLarge(state: unknown): boolean {
  return stateSize(state) > MAX_STATE_BYTES;
}
