import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, expectPage, test } from "./fixtures";

// The MechWarrior RPG tile opens six cards, one for each book; each card opens that book's own page with its Character to pilot converter.
// Every page passes axe in both themes and fits a 320 px screen with touch targets of 44 px.

const BASE = `${DEV}/battletech/mechwarrior-rpg`;
const BOOKS = [
  { id: "mw1", title: "MechWarrior, First Edition", publisher: "FASA", year: "1986" },
  { id: "mw2", title: "MechWarrior, Second Edition", publisher: "FASA", year: "1991" },
  { id: "mw3", title: "MechWarrior, Third Edition", publisher: "FASA", year: "1999" },
  { id: "classic-rpg", title: "Classic BattleTech RPG", publisher: "FanPro", year: "2006" },
  { id: "atow", title: "A Time of War", publisher: "Catalyst Game Labs", year: "2009" },
  { id: "destiny", title: "MechWarrior: Destiny", publisher: "Catalyst Game Labs", year: "2020" },
];
const PAGES = [{ where: "the tile page", url: `${BASE}/home`, heading: "MechWarrior RPG" }, ...BOOKS.map((b) => ({ where: `the ${b.title} page`, url: `${BASE}/${b.id}`, heading: b.title }))];

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

async function scan(page: Page, theme: string, where: string, heading: string) {
  await expectPage.poll(() => page.evaluate(() => document.body.className.split(" ").filter((c) => c !== "bt-gothic").join(" ")), { message: `${theme} theme kept on ${where}` }).toBe(theme.toLowerCase());
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, `${theme} theme, ${where}`).toEqual([]);
}

test("the tile opens six book cards and each opens its own page with the book's facts and its converter", async ({ page }) => {
  test.setTimeout(150_000);
  const cards = page.locator("main").getByRole("list").getByRole("listitem");
  for (const [i, book] of BOOKS.entries()) {
    // Each pass starts on the tile page: the cards are looked up there, since the last pass left on a book's page.
    await page.goto(`${BASE}/home`);
    await expect(cards).toHaveCount(6);
    await expect(cards.nth(i).getByRole("heading", { level: 3 })).toHaveText(book.title);
    await page.getByRole("link", { name: `Open ${book.title}` }).click();
    await expect(page).toHaveURL(new RegExp(`/battletech/mechwarrior-rpg/${book.id}$`));
    await expectPage(page.getByRole("heading", { level: 1 })).toHaveText(book.title);
    const about = page.getByRole("region", { name: "About this book" });
    await expect(about).toContainText(book.publisher);
    await expect(about).toContainText(book.year);
    await expect(page.getByRole("region", { name: "Character to pilot" })).toBeVisible();
    await expect(page.getByRole("region", { name: "What the wargame uses" })).toContainText("Source:");
    await expect(page.getByLabel("Which book is the character from?")).toHaveCount(0);
  }
});

test("the tile page and each book page pass axe in both themes", async ({ page }) => {
  test.setTimeout(240_000);
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const p of PAGES) {
      await page.goto(p.url);
      await scan(page, theme, p.where, p.heading);
    }
  }
});

test("the tile page and each book page fit a 320 px screen and their controls are big enough to touch", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 320, height: 700 });
  for (const p of PAGES) {
    await page.goto(p.url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.heading);
    const wider = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(wider, `no sideways scrolling at 320 px on ${p.where}`).toBe(false);
    for (const control of await page.locator("main select, main input[type=number], main button, main a.bt-button").all()) {
      const box = await control.boundingBox();
      if (box) expect(box.height, `touch target height on ${p.where}`).toBeGreaterThanOrEqual(44);
    }
  }
});
