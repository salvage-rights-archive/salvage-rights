import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, expectPage, importMech, openTab, test } from "./fixtures";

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
  const cards = page.locator("main").getByRole("listitem").filter({ has: page.getByRole("heading", { level: 3 }) });
  for (const [i, book] of BOOKS.entries()) {
    // Each pass starts on the tile page: the cards are looked up there, since the last pass left on a book's page.
    await page.goto(`${BASE}/home`);
    await expect(cards).toHaveCount(6);
    await expect(cards.nth(i).getByRole("heading", { level: 3 })).toHaveText(book.title);
    await page.getByRole("link", { name: `Open ${book.title}` }).click();
    await expect(page).toHaveURL(new RegExp(`/battletech/mechwarrior-rpg/${book.id}$`));
    await expectPage(page.getByRole("heading", { level: 1 })).toHaveText(book.title);
    const about = page.getByRole("region", { name: "About this book" });
    await openTab(page, "About this book");
    await expect(about).toContainText(book.publisher);
    await expect(about).toContainText(book.year);
    await openTab(page, "Character to pilot");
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

/** Starts a new First Edition character and builds a MechWarrior: a name, DEX 8, the Academy and a 'Mech roll; saved. */
async function buildMechWarrior(page: Page) {
  await page.goto(`${BASE}/mw1`);
  await page.getByRole("button", { name: "New character" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Unnamed character");
  await page.getByLabel("Name", { exact: true }).fill("Ann Lee");
  const next = (step: string) => page.getByRole("button", { name: `Next: ${step}` }).click();
  await next("Character type");
  await expect(page.getByRole("radio", { name: /^MechWarrior/ })).toBeChecked();
  await next("Character points to spend");
  await next("Attributes");
  await page.getByRole("button", { name: "Raise DEX" }).click();
  await page.getByRole("button", { name: "Raise DEX" }).click();
  await next("Skills");
  await next("Skill package");
  await page.getByRole("radio", { name: /^Academy/ }).check();
  await next("Handedness");
  await next("Inborn abilities");
  await next("Backup 'Mech");
  await next("'Mech assignment");
  await page.getByLabel("'Mech assignment, die 1").fill("3");
  await page.getByLabel("'Mech assignment, die 2").fill("4");
  await expect(page.getByText(/^Rolled 3 and 4: 7\./)).toBeVisible();
  await next("Personal equipment");
  await next("Review");
  // 150 less DEX 8 (30) and the Academy (75).
  await expect(page.getByRole("group", { name: "Points" })).toContainText("45 left");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.", { exact: true })).toBeVisible();
}

test("a MechWarrior is built step by step, its record sheet prints on one page, and it pilots a saved 'Mech", async ({ page, browserName }) => {
  test.setTimeout(180_000);
  await importMech(page, DEV);
  await buildMechWarrior(page);

  await page.getByRole("link", { name: "View the record sheet" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Ann Lee record sheet");
  const sheet = page.getByRole("article", { name: "MechWarrior character record sheet" });
  await expect(sheet).toContainText("Gunnery/Mech");
  await expect(sheet.getByRole("img", { name: "Lethal HTK: 60 boxes", exact: true })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Print" })).toBeHidden();
  await expect(sheet).toBeVisible();
  if (browserName === "chromium") {
    for (const format of ["Letter", "A4"] as const) {
      const pdf = await page.pdf({ format, preferCSSPageSize: true, printBackground: true });
      expect((pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length, format).toBe(1);
    }
  }
  await page.emulateMedia({ media: "screen" });

  await page.getByRole("link", { name: "Your characters" }).click();
  await expectPage(page.getByRole("link", { name: "Ann Lee", exact: true })).toBeVisible();
  await openTab(page, "Character to pilot");
  await page.getByLabel("From a saved character").selectOption({ label: "Ann Lee" });
  await expect(page.getByLabel("DEX (Dexterity)")).toHaveValue("8");
  await expect(page.getByLabel("Pilot's name (optional)")).toHaveValue("Ann Lee");
  await page.getByLabel("Which 'Mech").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Use as pilot" }).click();
  // DEX 8 is a base target of 8, less Gunnery 2; DEX 8 and LRN 6 average 7, also 8, less Piloting 2.
  await expect(page.getByTestId("rpg-status")).toContainText("now has Gunnery 6 and Piloting 6 (Ann Lee) as its pilot");
});

test("the builder's steps and the record sheet pass axe in both themes and fit a 320 px screen", async ({ page }) => {
  test.setTimeout(300_000);
  await buildMechWarrior(page);
  const builder = page.url();
  const sheet = builder.replace("/character?", "/character-sheet?");
  const steps = ["Name and notes", "Character type", "Character points to spend", "Attributes", "Skills", "Skill package", "Inborn abilities", "'Mech assignment", "Personal equipment", "Review", "Advancement"];
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(builder);
    for (const step of steps) {
      await page.getByRole("navigation", { name: "Steps" }).getByRole("button", { name: step, exact: true }).click();
      await scan(page, theme, `the builder at ${step}`, "Ann Lee");
    }
    await page.goto(sheet);
    await scan(page, theme, "the record sheet", "Ann Lee record sheet");
    await page.goto(`${BASE}/mw1`);
    await expectPage(page.getByRole("link", { name: "Ann Lee", exact: true })).toBeVisible();
    await scan(page, theme, "the book page with a saved character", "MechWarrior, First Edition");
  }

  await page.setViewportSize({ width: 320, height: 700 });
  const fits = async (where: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), `no sideways scrolling at 320 px on ${where}`).toBe(false);
    for (const control of await page.locator("main select, main input[type=number], main input[type=text], main button, main a.bt-button, main label.bt-check").all()) {
      const box = await control.boundingBox();
      if (box) expect(box.height, `touch target height on ${where}: ${await control.evaluate((e) => e.outerHTML.slice(0, 120))}`).toBeGreaterThanOrEqual(44);
    }
  };
  await page.goto(builder);
  for (const step of steps) {
    // At this width the steps are a select, worked by keyboard like any other.
    await page.getByLabel("Step", { exact: true }).selectOption({ label: step });
    await fits(`the builder at ${step}`);
  }
  await page.goto(sheet);
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Ann Lee record sheet");
  await fits("the record sheet");
  await page.goto(`${BASE}/mw1`);
  await expectPage(page.getByRole("link", { name: "Ann Lee", exact: true })).toBeVisible();
  await fits("the book page");
});
