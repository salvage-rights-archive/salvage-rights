import { DatabaseSync } from "node:sqlite";
import AxeBuilder from "@axe-core/playwright";
import type { BrowserContext, Page } from "@playwright/test";

import type { TableDatabase, TableServerEnv } from "../../../deploy/sites/worker.js";
import { DEV, expect, expectPage, importMech, routeMordel, test, openTab } from "./fixtures";

const BOARD = `${DEV}/battletech/classic/map-board`;

/** Four columns of open ground, four hexes deep: Red starts along the top row and Blue along the bottom. */
const OPEN_GROUND = {
  name: "Open ground",
  columns: 4,
  rows: 4,
  hexes: Array.from({ length: 16 }, () => ({ terrain: "clear", elevation: 0 })),
  deploy: [
    { name: "Red", hexes: [1, 2, 3, 4].map((column) => ({ column, row: 1 })) },
    { name: "Blue", hexes: [1, 2, 3, 4].map((column) => ({ column, row: 4 })) },
  ],
  notes: "",
};

/** The SQLite handle dressed as the database the Worker is published with. */
function asDatabase(database: DatabaseSync): TableDatabase {
  return {
    prepare(sql: string) {
      const statement = database.prepare(sql);
      let values: unknown[] = [];
      const bound = {
        bind(...next: unknown[]) {
          values = next;
          return bound;
        },
        first: () => Promise.resolve(statement.get(...(values as never[])) ?? null),
        run: () => Promise.resolve({ meta: { changes: Number(statement.run(...(values as never[])).changes) } }),
      };
      return bound as unknown as ReturnType<TableDatabase["prepare"]>;
    },
  };
}

/**
 * The table server, run inside the test: the published Worker's own code on a database in memory. Every request a
 * browser makes for a table goes to it, so the test reaches no real server.
 */
async function serveTables(contexts: BrowserContext[]): Promise<void> {
  const { default: worker } = await import("../../../deploy/sites/worker.js");
  const env: TableServerEnv = { DB: asDatabase(new DatabaseSync(":memory:")), ASSETS: { fetch: () => Promise.resolve(new Response("not found", { status: 404 })) } };
  for (const context of contexts) {
    await context.route("**/api/table/**", async (route) => {
      const asked = route.request();
      const body = asked.postData();
      const answer = await worker.fetch(new Request(asked.url(), { method: asked.method(), headers: await asked.allHeaders(), ...(body === null ? {} : { body }) }), env);
      await route.fulfill({ status: answer.status, headers: Object.fromEntries(answer.headers), body: await answer.text() });
    });
  }
}

/** The map board with a 'Mech of this device's own saved, ready to place. */
async function openBoard(page: Page): Promise<string> {
  await importMech(page, DEV);
  await page.goto(BOARD);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  const mech = page.getByLabel("Unit", { exact: true }).locator("option").nth(1);
  await expectPage(mech).toBeAttached();
  return (await mech.getAttribute("value")) ?? "";
}

const hex = (page: Page, column: number, row: number) => page.locator(`[data-hex="${String(column)},${String(row)}"]`);
const unit = (page: Page, column: number, row: number) => page.locator(`[data-unit="${String(column)},${String(row)}"]`);

test("two players set up a shared map board, and both see the move and the shot", async ({ page, context, browser }) => {
  test.setTimeout(180_000);
  const other = await browser.newContext();
  const guest = await other.newPage();
  const guestProblems: string[] = [];
  guest.on("pageerror", (error) => guestProblems.push(error.message));
  await routeMordel(guest);
  await serveTables([context, other]);
  try {
    const hostMech = await openBoard(page);
    const guestMech = await openBoard(guest);

    // The host loads a map and opens a table on it; the guest joins by its code.
    await page.getByLabel("Load a map file").setInputFiles({ name: "open.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(OPEN_GROUND)) });
    await expectPage(page.getByLabel("Map", { exact: true })).toHaveValue("Open ground");
    await openTab(page, "Shared table");
    await page.getByLabel("Your name", { exact: true }).fill("Kai");
    await page.getByRole("button", { name: "Start a shared table" }).click();
    const opened = page.getByText(/^Table [2-9A-HJ-NP-Z]{5}, seat 1\.$/);
    await expectPage(opened).toBeVisible();
    const code = /Table (\w{5})/.exec((await opened.textContent()) ?? "")?.[1] ?? "";
    await expect(page.getByRole("region", { name: "Waiting for players" })).toBeVisible();

    await openTab(guest, "Shared table");
    await guest.getByLabel("Your name", { exact: true }).fill("Rin");
    await guest.getByLabel("Room code", { exact: true }).fill(code);
    await guest.getByRole("button", { name: "Join a table" }).click();
    await expectPage(guest.getByText(`Table ${code}, seat 2.`, { exact: true })).toBeVisible();
    await expect(guest.getByLabel("Map", { exact: true })).toHaveValue("Open ground");
    await expectPage(page.getByRole("region", { name: "Waiting for players" })).toHaveCount(0);

    // Each places one unit, facing the other.
    await openTab(page, "Units");
    await page.getByLabel("Unit", { exact: true }).selectOption(hostMech);
    await page.getByLabel("Facing", { exact: true }).selectOption("3");
    await hex(page, 2, 1).click();
    await expectPage(unit(page, 2, 1)).toHaveCount(1);
    await expectPage(unit(guest, 2, 1)).toHaveCount(1);
    await openTab(guest, "Units");
    await guest.getByLabel("Unit", { exact: true }).selectOption(guestMech);
    await guest.getByLabel("Facing", { exact: true }).selectOption("0");
    await hex(guest, 2, 4).click();
    await expectPage(unit(guest, 2, 4)).toHaveCount(1);
    await expectPage(unit(page, 2, 4)).toHaveCount(1);

    // The setup list fits a phone, with nothing for axe to report.
    await page.setViewportSize({ width: 320, height: 700 });
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    const wide = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).slice(0, 8).map((e) => `${e.tagName}#${e.id}.${String(e.getAttribute("class"))} ${String(Math.round(e.getBoundingClientRect().width))}:${(e.textContent ?? "").slice(0, 30)}`));
    expect(widths.scroll, wide.join(" | ")).toBe(widths.client);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.getByRole("button", { name: "Accept both forces" }).click();
    await expectPage(guest.getByText("Red has accepted.")).toBeVisible();
    await guest.getByRole("button", { name: "Accept both forces" }).click();
    for (const seat of [page, guest]) await expectPage(seat.getByRole("list", { name: "What happened at the table" })).toContainText("The game begins.");

    // Red has the first turn and rolls for it; whichever side then has the turn (a tie leaves it with Red) moves one hex and fires.
    await page.getByRole("button", { name: "Roll initiative" }).click();
    const rolled = page.getByText(/^Red rolled \d+, Blue rolled \d+\./).first();
    await expectPage(rolled).toBeVisible();
    const redWon = !/Blue won the initiative\./.test((await rolled.textContent()) ?? "");
    const [mover, waiter] = redWon ? [page, guest] : [guest, page];
    const [from, to] = redWon ? [1, 2] : [4, 3];
    await expectPage(mover.getByText(redWon ? "Red's turn, turn 1." : "Blue's turn, turn 1.")).toBeVisible();

    await mover.getByRole("button", { name: /^Move / }).click();
    await hex(mover, 2, to).click();
    for (const seat of [mover, waiter]) {
      await expectPage(unit(seat, 2, to)).toHaveCount(1);
      await expect(unit(seat, 2, from)).toHaveCount(0);
    }

    await mover.getByRole("button", { name: /^Fire / }).click();
    await hex(mover, 2, redWon ? 4 : 1).click();
    for (const seat of [mover, waiter]) await expectPage(seat.getByRole("list", { name: "What happened at the table" })).toContainText(/fires its .+ at /);

    // In play the page still fits a phone, with nothing for axe to report.
    await waiter.setViewportSize({ width: 320, height: 700 });
    const narrow = await waiter.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(narrow.scroll).toBe(narrow.client);
    expect((await new AxeBuilder({ page: waiter }).analyze()).violations).toEqual([]);
    expect(guestProblems).toEqual([]);
  } finally {
    await other.close();
  }
});
