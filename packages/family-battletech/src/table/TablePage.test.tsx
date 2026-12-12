import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { HOST_A_TABLE_PATH, TABLE_GAME_IDS, communityLink } from "@salvage-rights/shared";
import TablePage from "./TablePage";

afterEach(cleanup);

describe("the shared table page", () => {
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
