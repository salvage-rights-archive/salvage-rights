import type { TableActionRequest, TableGameId, TableResult, TableStateBase, TableView } from "@salvage-rights/shared";
import { alphaStrikeTable, type AlphaStrikeState } from "./alpha-strike";
import { classicTable, type ClassicState } from "./classic";
import { rpgTable, type RpgState } from "./rpg";
import { successionTable, type SuccessionState } from "./succession";

/**
 * One shape the page can hold for any of the four games. Each game's own module is typed for its own state; the
 * page carries the state as JSON, so it passes it back to the module that made it. Nothing else casts it.
 */
export interface TableRuntime {
  id: TableGameId;
  title: string;
  blurb: string;
  create(seats: [string, string]): TableStateBase;
  view(state: TableStateBase, seat: number): TableView;
  act(state: TableStateBase, action: TableActionRequest): TableResult<TableStateBase>;
}

const classic: TableRuntime = {
  id: "classic",
  title: classicTable.title,
  blurb: classicTable.blurb,
  create: (seats) => classicTable.create(seats),
  view: (state, seat) => classicTable.view(state as ClassicState, seat),
  act: (state, action) => classicTable.act(state as ClassicState, action),
};

const alphaStrike: TableRuntime = {
  id: "alpha-strike",
  title: alphaStrikeTable.title,
  blurb: alphaStrikeTable.blurb,
  create: (seats) => alphaStrikeTable.create(seats),
  view: (state, seat) => alphaStrikeTable.view(state as unknown as AlphaStrikeState, seat),
  act: (state, action) => alphaStrikeTable.act(state as unknown as AlphaStrikeState, action),
};

const rpg: TableRuntime = {
  id: "mechwarrior-rpg",
  title: rpgTable.title,
  blurb: rpgTable.blurb,
  create: (seats) => rpgTable.create(seats),
  view: (state, seat) => rpgTable.view(state as unknown as RpgState, seat),
  act: (state, action) => rpgTable.act(state as unknown as RpgState, action),
};

const succession: TableRuntime = {
  id: "succession-wars",
  title: successionTable.title,
  blurb: successionTable.blurb,
  create: (seats) => successionTable.create(seats),
  view: (state, seat) => successionTable.view(state as unknown as SuccessionState, seat),
  act: (state, action) => successionTable.act(state as unknown as SuccessionState, action),
};

/** The four games that can share a table. */
export const TABLE_GAMES: Record<TableGameId, TableRuntime> = {
  classic,
  "alpha-strike": alphaStrike,
  "mechwarrior-rpg": rpg,
  "succession-wars": succession,
};
