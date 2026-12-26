import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, openTab, test } from "./fixtures";

const FAN = `${DEV}/battletech/fan-tros`;
const exactly = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Finds a chassis on the Fan units list, opens its page and chooses one of its models. */
const openUnit = async (page: Page, words: string, name: string, model?: string) => {
  await page.goto(`${FAN}/units`);
  await page.getByRole("searchbox").fill(words);
  await page.getByRole("list", { name: "Fan units" }).getByRole("link", { name: new RegExp(`^${exactly(name)} `) }).first().click();
  await expect(page.getByRole("heading", { level: 1, name, exact: true })).toBeVisible();
  if (model !== undefined) await page.getByRole("combobox").selectOption(model);
};

// Once the offline worker runs, WebKit lets it fetch the Dig Digests past the fixture, from the live site, which has no new ones yet.
test.use({ serviceWorkers: "block" });

// The Fan TROs by its tiles: each opens a list, a row opens its page, and Back returns to the list as it was left.
test("the Fan TROs open tile by tile, and an entry goes back to the list as it was left", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto(`${FAN}/home`);
  await page.getByRole("link", { name: /^Recovered sites/ }).click();
  await page.getByRole("link", { name: /^Sampson Mechanized Industries/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Sampson Mechanized Industries/ })).toBeVisible();
  await page.locator(".sr-back").click();

  // The sites found but not built yet have the orange mark, and a found site opens on its own page.
  await page.getByLabel("In the app").selectOption({ index: 3 });
  await page.getByLabel("Search by site or maker").fill("cartography");
  const rows = page.getByRole("list", { name: "Recovered sites" });
  await expect(rows.getByRole("link")).toHaveCount(1);
  await expect(rows.getByRole("img", { name: /^Not in any game yet/ })).toHaveCount(1);
  for (const label of ["In the app", "Search by site or maker"]) expect((await page.getByLabel(label).boundingBox())?.height ?? 0, label).toBeGreaterThanOrEqual(44);
  await rows.getByRole("link", { name: /^ISCS Map Archive/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "ISCS Map Archive" })).toBeVisible();
  expect((await page.getByRole("link", { name: "Original page" }).boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  await page.locator(".sr-back").click();
  await expect(page.getByLabel("Search by site or maker")).toHaveValue("cartography");

  // Solaris7 is one of the recovered sites, with no tile of its own.
  await page.goto(`${FAN}/home`);
  await expect(page.getByRole("link", { name: /^Solaris7/ })).toHaveCount(0);
  // Eight tiles, four to a row.
  await expect(page.getByRole("list", { name: "Fan TROs" }).getByRole("listitem")).toHaveCount(8);
  const tops = await page.getByRole("list", { name: "Fan TROs" }).getByRole("listitem").evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
  expect([...new Set(tops)].map((top) => tops.filter((one) => one === top).length)).toEqual([4, 4]);
  await page.getByRole("link", { name: /^Recovered sites/ }).click();
  await page.getByRole("list", { name: "Recovered sites" }).getByRole("link", { name: /^Solaris7/ }).click();
  await expect(page.getByRole("link", { name: "Recovered sites", exact: true }).first()).toBeVisible();
  await page.getByRole("link", { name: /^Thunder/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Thunder" })).toBeVisible();
  await page.getByRole("link", { name: "Solaris7 authors" }).click();
  await expect(page.getByRole("heading", { name: /^Authors \(\d+\)$/ })).toBeVisible();

  await page.goto(`${FAN}/home`);
  await page.getByRole("searchbox").fill("bumblebee");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("link", { name: /^Bumblebee/ }).first()).toBeVisible();
});

const PAGES = {
  lists: {
    home: "/home",
    units: "/units",
    gear: "/gear",
    rules: "/rules",
    fiction: "/fiction",
    fanzines: "/fanzines",
    sites: "/sites",
    creators: "/creators",
    search: "/search?q=atlas",
    mordel: "/units/mordel",
  },
  entries: {
    creator: "/creators/creator?id=pleiades",
    team: "/creators/creator?id=team",
    fanzine: "/fanzines/fanzine?id=legionnaire",
    anthology: "/fiction/anthology?id=pride-anthology",
    unit: "/units/unit?id=pleiades-sparrow-spa-1g",
    leadWithFiction: "/archaeology/site?id=prideanthology",
    site: "/archaeology/site?id=sampson",
    lead: "/archaeology/site?id=iscs",
    leadWithBay: "/archaeology/site?id=geo-lonewolf",
    fanon: "/archaeology/site?id=fanonwiki",
  },
  solaris7: {
    solaris7: "/archaeology/solaris7",
    bay: "/archaeology/solaris7/bay?author=Thunder",
    catalog: "/archaeology/solaris7/bay?author=Nuts%20and%20Bolts%20catalog",
    lionel: "/archaeology/solaris7/bay?author=LoneWolf",
    armoryBuilt: "/archaeology/solaris7/armory?id=new-1610",
  },
};
for (const theme of ["Light", "Dark"]) {
  for (const [part, pages] of Object.entries(PAGES)) {
    test(`the Fan TROs ${part} are clean in the ${theme.toLowerCase()} theme and at 320 px`, async ({ page }, info) => {
      test.setTimeout(120_000);
      await page.goto(`${DEV}/settings`);
      await page.getByRole("radio", { name: theme }).check();
      for (const [name, path] of Object.entries(pages)) {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(`${FAN}${path}`);
        await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        await expect(page.getByText(/^Loading /)).toHaveCount(0);
        if (name === "fanon" || name === "lead") {
          // The titles load on their own; open the first group so its list is checked and seen.
          const group = page.locator("details.ft-titles").first();
          await expect(group).toBeVisible();
          await group.locator("summary").click();
          await expect(group.getByRole("listitem").first()).toBeVisible();
          await expect(page.getByLabel("Filter titles")).toBeVisible();
          expect((await page.getByLabel("Filter titles").boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
          expect((await group.locator("summary").boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
        }
        expect((await new AxeBuilder({ page }).analyze()).violations, `${theme} theme, ${path}`).toEqual([]);
        await page.screenshot({ path: info.outputPath(`${name}-${theme}.png`), fullPage: true });
        await page.setViewportSize({ width: 320, height: 700 });
        const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
        expect(widths.scroll, name).toBe(widths.client);
        if (theme === "Light") await page.screenshot({ path: info.outputPath(`${name}-320.png`), fullPage: true });
      }
    });
  }
}

// Solaris7's authors, bays and old armories in one list: the list shows its first tiles and filters, and an old armory address opens that armory's section
// on its owner's page, tagged as an old armory, with its designs.
test("the Solaris7 authors list and an armory on its owner's page are clean in both themes and at 320 px, with 44 px controls", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const theme of ["Light", "Dark"]) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${DEV}/battletech/fan-tros/archaeology/solaris7`);
    const part = page.getByRole("region", { name: /^Authors \(\d+\)$/ });
    await expect(part.getByText(/^\d+ armories\./)).toBeVisible();
    await part.getByText("How the authors are listed").click();
    await expect(part.getByRole("list", { name: "Where the content came from" }).getByText("Old armory")).toBeVisible();
    await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
    const tiles = part.locator("a.ft-tile");
    expect(await tiles.count()).toBeLessThanOrEqual(60);
    for (const label of ["Find an author or an armory by name", "Show authors with"]) {
      expect((await page.getByLabel(label).boundingBox())?.height ?? 0, label).toBeGreaterThanOrEqual(44);
    }
    const more = page.getByRole("button", { name: /^Show more/ });
    if ((await more.count()) > 0) {
      expect((await more.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
      const before = await tiles.count();
      await more.click();
      expect(await tiles.count()).toBeGreaterThan(before);
    }
    expect((await new AxeBuilder({ page }).analyze()).violations, `${theme} theme, authors`).toEqual([]);
    await page.screenshot({ path: info.outputPath(`authors-${theme}.png`) });
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    if (theme === "Light") await page.screenshot({ path: info.outputPath("authors-320.png") });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${DEV}/battletech/fan-tros/archaeology/solaris7/armory?id=new-1610`);
    await expect(page).toHaveURL(/\/solaris7\/bay\?author=.*#armory-new-1610$/);
    const armory = page.locator("#armory-new-1610");
    await expect(armory.getByText("Old armory").first()).toBeVisible();
    await expect(armory.getByRole("link", { name: "Archived copy" })).toBeVisible();
    const group = armory.locator("details.ft-titles").first();
    await expect(group).toBeVisible();
    await group.locator("summary").click();
    await expect(group.getByRole("listitem").first()).toBeVisible();
    expect((await group.locator("summary").boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect((await armory.getByLabel("Filter titles").boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect((await armory.getByRole("link", { name: "Archived copy" }).boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect((await new AxeBuilder({ page }).analyze()).violations, `${theme} theme, armory`).toEqual([]);
    await page.screenshot({ path: info.outputPath(`armory-${theme}.png`), fullPage: true });
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    if (theme === "Light") await page.screenshot({ path: info.outputPath("armory-320.png"), fullPage: true });
  }
});

test("a Sampson design opens from the Alpha Strike home, saves, and joins the player's units; the list is clean in both themes and at 320 px", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const theme of ["Light", "Dark"]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await page.goto(`${DEV}/battletech/alpha-strike/home`);
    await openTab(page, "Ready-made");
    await page.getByText("Sampson Mechanized Industries (31 chassis, 38 models)").click();
    await expect(page.getByRole("link", { name: "Gunslinger GUN-3R: open the card" })).toBeVisible();
    await page.getByLabel("Avenger model").selectOption("AVG-4");
    await expect(page.getByRole("link", { name: "Avenger AVG-4: open the card" })).toBeVisible();
    await page.screenshot({ path: info.outputPath(`as-home-${theme}.png`), fullPage: true });
    expect((await new AxeBuilder({ page }).analyze()).violations, theme).toEqual([]);
    await page.setViewportSize({ width: 320, height: 700 });
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, theme).toBe(widths.client);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("link", { name: "Halifax Exploratory Cruiser: open the card" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.goto(`${DEV}/battletech/alpha-strike/home`);
  await expect(page.getByRole("link", { name: /^Open Halifax/ })).toBeVisible();
});

test("the Pleiades Mechworks fluff reads on its pages, clean in both themes and at 320 px", async ({ page }, info) => {
  test.setTimeout(120_000);
  const clean = async (what: string) => {
    expect((await new AxeBuilder({ page }).analyze()).violations, what).toEqual([]);
    await page.screenshot({ path: info.outputPath(`${what}.png`), fullPage: true });
    await page.setViewportSize({ width: 320, height: 700 });
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, what).toBe(widths.client);
    await page.setViewportSize({ width: 1280, height: 900 });
  };
  for (const theme of ["Light", "Dark"]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await openUnit(page, "bumblebee pleiades", "Bumblebee BBB-1");
    await openTab(page, "Story");
    await expect(page.getByRole("region", { name: "Bumblebee BBB-1 fluff" })).toBeVisible();
    await clean(`bumblebee-${theme}`);
    await openUnit(page, "hardsuit pleiades", "Hardsuit", "VTOL");
    await openTab(page, "Story");
    await expect(page.getByRole("region", { name: "VTOL Hardsuit fluff" })).toBeVisible();
    await clean(`hardsuit-${theme}`);
    await openUnit(page, "hammerhands pleiades", "Hammerhands", "HMH-4P");
    await openTab(page, "Story");
    await clean(`hammerhands-${theme}`);
    await page.goto(`${FAN}/gear`);
    await page.getByRole("searchbox").fill("spitfire");
    await page.getByRole("list", { name: "Fan equipment" }).getByRole("link", { name: /^Spitfire LRM/ }).first().click();
    await expect(page.getByRole("heading", { level: 1, name: /^Spitfire LRM/ })).toBeVisible();
    await clean(`spitfire-${theme}`);
  }
});

test("a new Pleiades 'Mech, vehicle and suit each open their record sheet and their editor preview", async ({ page }, info) => {
  test.setTimeout(120_000);
  // A chassis with several models (an OmniMech's configurations too) has one page, named by the chassis, with the model to choose.
  for (const [name, chassis = name, model] of [["Gotterdammerung GDM-1"], ["Piranha IIC L", "Piranha IIC", "L"], ["BattleLoader"], ["VTOL Hardsuit", "Hardsuit", "VTOL"], ["Thagomizer 2.5"], ["Dart SCT-I", "Dart", "SCT-I"]] as [string, string?, string?][]) {
    await openUnit(page, `${chassis} pleiades`, chassis, model);
    await page.getByRole("link", { name: `${name}: Record sheet` }).click();
    await expect(page.getByRole("heading", { level: 1, name: /record sheet/i })).toBeVisible();
    await page.locator("svg").first().waitFor();
    await page.screenshot({ path: info.outputPath(`sheet-${name}.png`), fullPage: true });
    // Back returns to the unit's page with the same model chosen.
    await page.goBack();
    await page.getByRole("link", { name: `${name}: Open` }).click();
    await expect(page.getByText(/is not saved yet/)).toBeVisible();
  }
});

// A player's 'Mech from an armory of the old Solaris7 site: its unit file is loaded when one of its three pages opens.
test("a Solaris7 armory's 'Mech opens its record sheet, its editor preview and its Alpha Strike card", async ({ page }, info) => {
  const open = async (link: string) => {
    await openUnit(page, "aggressor solaris7", "Aggressor", "AGG-O-D");
    await page.getByRole("link", { name: `Aggressor AGG-O-D: ${link}` }).click();
  };
  await open("Record sheet");
  await expect(page.getByRole("heading", { level: 1, name: "Aggressor AGG-O-D record sheet" })).toBeVisible();
  await page.locator("svg").first().waitFor();
  await page.screenshot({ path: info.outputPath("solaris7-sheet.png"), fullPage: true });
  await open("Open");
  await expect(page.getByText(/is not saved yet/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-editor.png"), fullPage: true });
  await open("Alpha Strike card");
  await expect(page.getByRole("heading", { level: 1, name: /Aggressor/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-card.png"), fullPage: true });
});

// A player's vehicle from an armory: a configuration of an OmniVehicle, which is one entry with its base.
test("a Solaris7 armory's vehicle opens its record sheet, its editor preview and its Alpha Strike card", async ({ page }, info) => {
  const open = async (link: string) => {
    await openUnit(page, "perun solaris7", "Perun", "B2");
    await page.getByRole("link", { name: `Perun B2: ${link}` }).click();
  };
  await open("Record sheet");
  await expect(page.getByRole("heading", { level: 1, name: "Perun B2 record sheet" })).toBeVisible();
  await page.locator("svg").first().waitFor();
  // The sheet prints who designed it, and the editor says it too.
  await expect(page.locator("[data-note-line]").filter({ hasText: "Designed by Thunder." })).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("solaris7-vehicle-sheet.png"), fullPage: true });
  await open("Open");
  await expect(page.getByText(/is not saved yet/)).toBeVisible();
  await expect(page.getByText(/Designed by Thunder\./)).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-vehicle-editor.png"), fullPage: true });
  await open("Alpha Strike card");
  await expect(page.getByRole("heading", { level: 1, name: /Perun/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-vehicle-card.png"), fullPage: true });
});

// A player's OmniFighter from an armory: one entry, whose base and configurations open the same chassis.
test("a Solaris7 armory's OmniFighter opens its base, a configuration's record sheet, its editor and its Alpha Strike card", async ({ page }, info) => {
  const open = async (model: string, link: string) => {
    await openUnit(page, "ute solaris7", "Ute", model);
    await page.getByRole("link", { name: `Ute ${model}: ${link}` }).click();
  };
  for (const model of ["Base", "B"]) {
    await open(model, "Record sheet");
    await expect(page.getByRole("heading", { level: 1, name: `Ute ${model} record sheet` })).toBeVisible();
    await page.locator("svg").first().waitFor();
    await expect(page.getByTestId("sheet-note")).toContainText("From the");
    await expect(page.getByTestId("aero-note")).toContainText("From the");
    await page.screenshot({ path: info.outputPath(`solaris7-fighter-${model}.png`), fullPage: true });
  }
  await open("B", "Open");
  await expect(page.getByText(/is not saved yet/)).toBeVisible();
  await expect(page.getByTestId("aero-note")).toContainText("Source: ");
  await page.screenshot({ path: info.outputPath("solaris7-fighter-editor.png"), fullPage: true });
  await open("B", "Alpha Strike card");
  await expect(page.getByRole("heading", { level: 1, name: /Ute/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-fighter-card.png"), fullPage: true });
});

// A player's ship from an armory: a monitor, which has no K-F drive.
test("a Solaris7 armory's ship opens its record sheet, its editor and its Alpha Strike card", async ({ page }, info) => {
  const open = async (link: string) => {
    await openUnit(page, "langston solaris7", "Langston");
    await page.getByRole("link", { name: `Langston: ${link}` }).click();
  };
  await open("Record sheet");
  await expect(page.getByRole("heading", { level: 1, name: "Langston record sheet" })).toBeVisible();
  await page.locator("svg").first().waitFor();
  await expect(page.getByTestId("aero-note")).toContainText("It is a monitor");
  await page.screenshot({ path: info.outputPath("solaris7-ship-sheet.png"), fullPage: true });
  await open("Open");
  await expect(page.getByText(/is not saved yet/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-ship-editor.png"), fullPage: true });
  await open("Alpha Strike card");
  await expect(page.getByRole("heading", { level: 1, name: /Langston/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-ship-card.png"), fullPage: true });
});

// A player's battle armor from an armory, with a weapon of its designer's own.
test("a Solaris7 armory's battle armor opens its record sheet and its editor", async ({ page }, info) => {
  const open = async (link: string) => {
    await openUnit(page, "juggernaught solaris7", "Juggernaught Assault Battle Armor Lyran");
    await page.getByRole("link", { name: `Juggernaught Assault Battle Armor Lyran: ${link}` }).click();
  };
  await open("Record sheet");
  await expect(page.getByRole("heading", { level: 1, name: "Juggernaught Assault Battle Armor Lyran record sheet" })).toBeVisible();
  await page.locator("svg").first().waitFor();
  await expect(page.getByTestId("suit-note")).toContainText("Designed by Doc.");
  // The printed sheet says whose design it is too.
  await expect(page.getByTestId("sheet-note")).toContainText("Designed by Doc.");
  await page.screenshot({ path: info.outputPath("solaris7-suit-sheet.png"), fullPage: true });
  // A suit with a long note, and two with many small items.
  for (const id of ["223", "12", "51"]) {
    await page.goto(`${DEV}/battletech/classic/battlearmor-sheet?id=solaris7-suit-${id}`);
    await page.locator("svg").first().waitFor();
    await page.screenshot({ path: info.outputPath(`solaris7-suit-sheet-${id}.png`), fullPage: true });
  }
  await open("Open");
  await expect(page.getByText(/is not saved yet/)).toBeVisible();
  await expect(page.getByTestId("suit-note")).toContainText("Source: ");
  await page.screenshot({ path: info.outputPath("solaris7-suit-editor.png"), fullPage: true });
  expect((await new AxeBuilder({ page }).include("main").analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 700 });
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

// A player's ProtoMech from an armory: the sheet of a Point of one, and the editor.
test("a Solaris7 armory's ProtoMech opens its record sheet and its editor", async ({ page }, info) => {
  const open = async (link: string) => {
    await openUnit(page, "orthros solaris7", "Orthros");
    await page.getByRole("link", { name: `Orthros: ${link}` }).click();
  };
  await open("Record sheet");
  await expect(page.getByRole("heading", { level: 1, name: "ProtoMech record sheet" })).toBeVisible();
  await page.locator("svg").first().waitFor();
  await expect(page.getByTestId("proto-note")).toContainText("Designed by truegrit.");
  await expect(page.getByTestId("sheet-note")).toContainText("Designed by truegrit.");
  await page.screenshot({ path: info.outputPath("solaris7-proto-sheet.png"), fullPage: true });
  await open("Open");
  await expect(page.getByText(/is not saved yet/)).toBeVisible();
  await expect(page.getByTestId("proto-note")).toContainText("Source: ");
  await page.screenshot({ path: info.outputPath("solaris7-proto-editor.png"), fullPage: true });
  expect((await new AxeBuilder({ page }).include("main").analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 700 });
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

// The reverse OmniMech (docs/house-rule-reverse-omnimech.md): one sheet for each power pack, and the editor's panel trades them.
test("the Sparrow prints with either power pack and trades them in the editor", async ({ page }, info) => {
  await page.goto(`${DEV}/battletech/classic/sheet?id=pleiades-sparrow-spa-1g`);
  await expect(page.getByRole("heading", { level: 1, name: "Sparrow SPA-1G record sheet" })).toBeVisible();
  await page.getByRole("link", { name: "Jump", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sparrow SPA-1J record sheet" })).toBeVisible();
  await page.screenshot({ path: info.outputPath("sparrow-sheet.png"), fullPage: true });
  await page.goto(`${DEV}/battletech/classic/editor?id=pleiades-sparrow-spa-1g`);
  const panel = page.getByRole("region", { name: "Reverse OmniMech" });
  await panel.getByRole("button", { name: "Install Jump" }).click();
  await expect(panel.getByRole("button", { name: "Install Ground" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /Sparrow SPA-1J/ })).toBeVisible();
  await panel.screenshot({ path: info.outputPath("sparrow-panel.png") });
  expect((await new AxeBuilder({ page }).include("main").analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 700 });
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

test("the Dragon's Hobbies designs open from their site's page, and Atlas7D says how to import; the pages are clean at 320 px and on a laptop", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const [name, path] of [
    ["dragons", "/archaeology/site?id=dragonshobbies"],
    ["atlas7d", "/archaeology/site?id=atlas7d"],
    ["rules", "/rules/rule?id=dragonshobbies"],
    ["hedgehog", "/gear/item?id=hedgehog-remote-detonation-system-is"],
    ["tower", "/units/unit?id=dragonshobbies-tower-a"],
  ] as const) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${FAN}${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  }
  await page.goto(`${FAN}/archaeology/site?id=dragonshobbies`);
  await page.getByRole("link", { name: "Its 61 'Mechs" }).click();
  await page.getByRole("searchbox").fill("gentle ben");
  await page.getByRole("list", { name: "Fan units" }).getByRole("link", { name: /^Gentle Ben/ }).click();
  await page.getByRole("link", { name: "Gentle Ben 101A: Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /record sheet/i })).toBeVisible();
  await page.locator("svg").first().waitFor();
  await page.screenshot({ path: info.outputPath("gentle-ben-sheet.png"), fullPage: true });
  // A configuration of an OmniMech opens on its chassis, with the other one to choose.
  await page.goto(`${FAN}/units/unit?id=dragonshobbies-bastage-alpha`);
  await page.getByRole("link", { name: "Bastage Alpha: Open" }).click();
  await expect(page.getByText(/Alpha/).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("bastage-editor.png"), fullPage: true });
  await page.goto(`${FAN}/units/unit?id=dragonshobbies-bastage-alpha`);
  await page.getByRole("link", { name: "Bastage Alpha: Alpha Strike card" }).click();
  await expect(page.getByText(/Bastage/).first()).toBeVisible();
});

test("Technical Readout 2830's vehicles open from their site's page with a sheet and a card, and Operation Red Array reads; clean at 320 px and on a laptop", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const [name, path] of [
    ["cavalier", "/archaeology/site?id=cavalier_cavalry"],
    ["red-array", "/scenarios/scenario?id=operation-red-array"],
    ["hexless", "/rules/rule?id=cavalier_cavalry"],
    ["agr", "/gear/item?id=assault-gauss-rifle-clan"],
    ["kanga", "/units/unit?id=clan2830-kanga-2"],
  ] as const) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${FAN}${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  }
  await page.goto(`${FAN}/archaeology/site?id=cavalier_cavalry`);
  await page.getByRole("link", { name: "The 50 vehicles of its Technical Readout 2830" }).click();
  await page.getByRole("searchbox").fill("hell fire");
  await page.getByRole("list", { name: "Fan units" }).getByRole("link", { name: /^Hell Fire/ }).click();
  const unit = page.url();
  await page.getByRole("link", { name: /: Record sheet$/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /record sheet/i })).toBeVisible();
  await page.locator("svg").first().waitFor();
  await page.screenshot({ path: info.outputPath("hell-fire-sheet.png"), fullPage: true });
  await page.goto(unit);
  await page.getByRole("link", { name: /: Alpha Strike card$/ }).click();
  await expect(page.getByText(/Hell Fire/).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("hell-fire-card.png"), fullPage: true });
  await page.goto(unit);
  await page.getByRole("link", { name: /: Open$/ }).click();
  await expect(page.getByText(/Assault Gauss Rifle/).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("hell-fire-editor.png"), fullPage: true });
});

test("the ABER TRO's tank, 'Mech and WarShip open from their site's page, each with its sheet and card", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.goto(`${FAN}/archaeology/site?id=cavalier_cavalry`);
  await page.getByRole("link", { name: "The 7 designs of its ABER TRO" }).click();
  await expect(page.getByRole("list", { name: "Fan units" }).getByRole("link")).toHaveCount(7);
  for (const id of ["aber-system", "aber-last-rites-lst-47rt", "aber-indianapolis"]) {
    const unit = `${FAN}/units/unit?id=${id}`;
    await page.goto(unit);
    await page.getByRole("link", { name: /: Record sheet$/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /record sheet/i })).toBeVisible();
    await page.locator("svg").first().waitFor();
    await page.screenshot({ path: info.outputPath(`${id}-sheet.png`), fullPage: true });
    await page.goto(unit);
    await page.getByRole("link", { name: /: Alpha Strike card$/ }).click();
    await expect(page.getByText(/^PV \d/).first()).toBeVisible();
    await page.goto(unit);
    await page.getByRole("link", { name: /: Open$/ }).click();
    await expect(page.getByText(/The book is still online/).first()).toBeAttached();
    await page.screenshot({ path: info.outputPath(`${id}-editor.png`), fullPage: true });
  }
});

test("a WarShip, two DropShips, a fighter and the submarine of tro42.com open with their sheets, and with a card where the books have one", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const [id, card] of [
    ["tro42-aerotech-dread1", true],
    ["tro42-aerotech-sabre", true],
    ["tro42-dsca-is-seeker2", false],
    ["tro42-aerotech-dragonfly1", true],
    ["tro42-dsca-is-barracuda1", false],
  ] as const) {
    const unit = `${FAN}/units/unit?id=${id}`;
    await page.goto(unit);
    await expect(page.getByRole("link", { name: /: Alpha Strike card$/ })).toHaveCount(card ? 1 : 0);
    await expect(page.getByText("Designer: unknown")).toHaveCount(id === "tro42-aerotech-sabre" ? 1 : 0);
    await page.getByRole("link", { name: /: Record sheet$/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /record sheet/i })).toBeVisible();
    // A BattleSpace sheet is made of tables; the others are drawn.
    if (id === "tro42-dsca-is-seeker2") await expect(page.getByRole("heading", { name: "Armor data" })).toBeVisible();
    else await page.locator("svg").first().waitFor();
    await page.screenshot({ path: info.outputPath(`${id}-sheet.png`), fullPage: true });
    await page.goto(unit);
    await page.getByRole("link", { name: /: Open$/ }).click();
    await expect(page.getByText(/It is still online/).first()).toBeAttached();
    await page.screenshot({ path: info.outputPath(`${id}-editor.png`), fullPage: true });
  }
});

test("the four-legged Land-Air 'Mechs, an UrbanMech OmniMech and the Osiris of tro42.com open with their sheets, cards and editors", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const id of ["tro42-pub-uberurbie", "tro42-pub-rac-of-lam1", "tro42-pub-umr2-omni-prime", "tro42-industries-osiris"]) {
    const flies = id === "tro42-pub-uberurbie" || id === "tro42-pub-rac-of-lam1";
    const unit = `${FAN}/units/unit?id=${id}`;
    await page.goto(unit);
    await page.getByRole("link", { name: /: Record sheet$/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /record sheet/i })).toBeVisible();
    await page.locator("svg").first().waitFor();
    await expect(page.getByText(/A fan-made four-legged Land-Air 'Mech/)).toHaveCount(flies ? 1 : 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${id} sheet`).toBe(0);
    await page.screenshot({ path: info.outputPath(`${id}-sheet.png`), fullPage: true });
    await page.goto(unit);
    await page.getByRole("link", { name: /: Alpha Strike card$/ }).click();
    await expect(page.getByText(/^PV \d/).first()).toBeVisible();
    await page.screenshot({ path: info.outputPath(`${id}-card.png`), fullPage: true });
    await page.goto(unit);
    await page.getByRole("link", { name: /: Open$/ }).click();
    await expect(page.getByText(/It is still online/).first()).toBeAttached();
    for (const width of flies ? [320, 1280] : [1280]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${id} editor at ${String(width)}`).toBe(0);
    }
    await page.screenshot({ path: info.outputPath(`${id}-editor.png`), fullPage: true });
  }
});

test("table rules of sites still online, the C4 parts and the import pages are clean at 320 px and on a laptop, and an older MegaMek 'Mech file imports", async ({ page }, info) => {
  test.setTimeout(240_000);
  for (const [name, path] of [
    ["zhukov", "/archaeology/site?id=zhukov_au"],
    ["oldbattletech", "/archaeology/site?id=oldbattletech"],
    ["reggnet", "/archaeology/site?id=reggnet_darkphoenix"],
    ["reggnet-rules", "/rules/rule?id=reggnet_darkphoenix"],
    ["memorial-rules", "/rules/rule?id=battletechmemorial"],
    ["sundered-rules", "/rules/rule?id=sunderedepoch"],
    ["c4", "/gear/item?id=c4-slave-unit-is"],
    ["scenarios", "/scenarios"],
    ["scenario", "/scenarios/scenario?id=lamento-del-oso"],
    ["planets", "/planets"],
    ["star on the map", "/planets?q=draconis+3025&at=ulysses"],
    ["system", "/planets/system?id=ulysses"],
    ["official system", "/planets/system?id=addicks"],
    ["arjade", "/archaeology/site?id=arjadesrangers"],
    ["instant action", "/scenarios/scenario?id=instant-action"],
    ["renegade", "/rules/rule?id=ourbattletech"],
    ["jeremylt", "/archaeology/site?id=jeremylt"],
    ["comstar", "/archaeology/site?id=comstar_home_blog"],
    ["tro42", "/archaeology/site?id=tro42"],
    ["new earth", "/scenarios/scenario?id=new-earth"],
  ] as const) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${FAN}${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  }
  const slots = (name: string, lines: string[]) => `${name}:\n${[...lines, ...Array<string>(12 - lines.length).fill("-Empty-")].join("\n")}\n`;
  const arm = ["Shoulder", "Upper Arm Actuator", "Lower Arm Actuator", "Hand Actuator"];
  const leg = ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
  const engine = ["Fusion Engine", "Fusion Engine", "Fusion Engine"];
  const text = [
    "Version:1.0", "Oldtimer", "OLD-1", "", "Config:Biped", "techbase:Inner Sphere", "era:3025", "rules level:1", "", "mass:40", "engine:160 Fusion Engine(IS)", "structure:IS Standard", "myomer:Standard", "", "heat sinks:10 Single",
    "walk mp:4", "jump mp:0", "", "armor:Standard(Inner Sphere)", "LA armor:6", "RA armor:6", "LT armor:8", "RT armor:8", "CT armor:12", "HD armor:9", "LL armor:8", "RL armor:8", "RTL armor:3", "RTR armor:3", "RTC armor:4", "", "Weapons:0", "",
    slots("Left Arm", arm), slots("Right Arm", arm), slots("Left Torso", []), slots("Right Torso", []), slots("Center Torso", [...engine, "Gyro", "Gyro", "Gyro", "Gyro", ...engine]),
    slots("Head", ["Life Support", "Sensors", "Cockpit", "-Empty-", "Sensors", "Life Support"]), slots("Left Leg", leg), slots("Right Leg", leg),
  ].join("\n");
  await page.goto(FAN.replace("fan-tros", "classic/home"));
  await page.locator("input[type=file]").first().setInputFiles({ name: "Oldtimer.mtf", mimeType: "text/plain", buffer: Buffer.from(text) });
  await expect(page.getByText(/Oldtimer/).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("oldtimer.png"), fullPage: true });
});

test("Tales From The Periphery, Campanha Histórias, the Singaporean blog and Orion Aerospace: site, rules and missions are clean at 320 px and on a laptop", async ({ page }, info) => {
  test.setTimeout(240_000);
  for (const [name, path] of [
    ["tales", "/archaeology/site?id=talesperiphery"],
    ["tales-rules", "/rules/rule?id=talesperiphery"],
    ["crown", "/scenarios/scenario?id=periphery-crown-tourney"],
    ["assault", "/scenarios/scenario?id=periphery-assault"],
    ["historias", "/archaeology/site?id=campbthist"],
    ["historias-rules", "/rules/rule?id=campbthist"],
    ["davion", "/scenarios/scenario?id=historias-davion-returns"],
    ["singapore", "/archaeology/site?id=battletechsg"],
    ["singapore-rules", "/rules/rule?id=battletechsg"],
    ["singapore-raids", "/scenarios/scenario?id=singapore-raids"],
    ["singapore-early", "/scenarios/scenario?id=singapore-early"],
    ["orion-rules", "/rules/rule?id=fanonwiki"],
    ["laser-cannon", "/gear/item?id=laser-cannon-is"],
  ] as const) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${FAN}${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  }
});

test("Outworlds Wastes, Operation Lancaster, Froggie and Open-TRO: site, league rules and scenarios are clean at 320 px and on a laptop", async ({ page }, info) => {
  test.setTimeout(240_000);
  for (const [name, path] of [
    ["wastes", "/archaeology/site?id=outworlds_wastes"],
    ["wastes-rules", "/rules/rule?id=outworlds_wastes"],
    ["renorsal", "/scenarios/scenario?id=outworlds-renorsal"],
    ["lancaster", "/archaeology/site?id=operation_lancaster"],
    ["froggie", "/archaeology/site?id=ajfroggie"],
    ["froggie-rules", "/rules/rule?id=ajfroggie"],
    ["open-tro", "/archaeology/site?id=aanhet"],
    ["open-tro-rules", "/rules/rule?id=aanhet"],
  ] as const) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${FAN}${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  }
});

test("Built for War is a link to its book, and none of its designs is kept", async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${FAN}/archaeology/site?id=builtforwar`);
    await expect(page.getByRole("link", { name: "The book (PDF)" })).toHaveAttribute("href", /mediafire/);
    await expect(page.getByText("Loading.")).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
  await page.goto(`${FAN}/units?maker=${encodeURIComponent("Built for War")}`);
  await expect(page.getByText("Ironclad")).toHaveCount(0);
});

test("BCG3025 and the Memorial's rules: the site, a 'Mech, a vehicle and the rules are clean at 320 px and on a laptop", async ({ page }, info) => {
  test.setTimeout(240_000);
  for (const [name, path] of [
    ["site", `${FAN}/archaeology/site?id=bcg3025`],
    ["units", `${FAN}/units?maker=BCG3025`],
    ["hamster", `${DEV}/battletech/classic/sheet?id=bcg3025-hamster-ham-10`],
    ["hamster-card", `${DEV}/battletech/alpha-strike/unit?id=bcg3025-hamster-ham-10`],
    ["dollhouse", `${DEV}/battletech/classic/vehicle-sheet?id=bcg3025-dollhouse-heavy-support-vehicle-lrm`],
    ["cherry-blossom-editor", `${DEV}/battletech/classic/vehicle-editor?id=bcg3025-cherry-blossom-assault-tank`],
    ["memorial-rules", `${FAN}/rules/rule?id=battletechmemorial`],
  ] as const) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByText("Loading.")).toHaveCount(0);
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  }
});

test("Mechworld and the ComStar prototypes: site, rules, campaigns and sheets are clean at 320 px and on a laptop", async ({ page }, info) => {
  test.setTimeout(240_000);
  for (const [name, path] of [
    ["mechworld", `${FAN}/archaeology/site?id=mechworld`],
    ["mechworld-rules", `${FAN}/rules/rule?id=mechworld`],
    ["hesperus", `${FAN}/scenarios/scenario?id=mechworld-hesperus`],
    ["bithinia", `${FAN}/scenarios/scenario?id=mechworld-bithinia`],
    ["ragnarok", `${DEV}/battletech/classic/sheet?id=comstar-rnk-1d`],
    ["tantrum", `${DEV}/battletech/classic/sheet?id=comstar-tnt-1a`],
  ] as const) {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByText("Loading.")).toHaveCount(0);
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  }
});

// One test for each page, so the workers share them.
for (const [name, path] of [
  ["oldbattletech", `${FAN}/archaeology/site?id=oldbattletech`],
  ["oldbattletech-units", `${FAN}/units?maker=${encodeURIComponent("Old BattleTech")}`],
  ["hades", `${DEV}/battletech/classic/sheet?id=mfuk-hades&c=mfuk-hades-d`],
  ["hades-editor", `${DEV}/battletech/classic/editor?id=mfuk-hades&c=mfuk-hades-d`],
  ["lung-yen", `${DEV}/battletech/classic/sheet?id=oldbt-lu-5-yn`],
  ["comstar-units", `${FAN}/units?maker=${encodeURIComponent("ComStar blog")}`],
  ["carrier", `${DEV}/battletech/classic/vehicle-sheet?id=comstar-mic-tracked-flamer`],
  ["trailer-editor", `${DEV}/battletech/classic/vehicle-editor?id=comstar-field-gun-trailer-ac10`],
  ["aldebaran", `${FAN}/scenarios/scenario?id=aldebaran`],
  ["eruptio", `${FAN}/scenarios/scenario?id=eruptio-3`],
  ["pride", `${FAN}/archaeology/site?id=prideanthology`],
  ["crab", `${DEV}/battletech/classic/sheet?id=pride-crb-57`],
  ["militia", `${DEV}/battletech/classic/infantry-sheet?id=comstar-122nd-militia`],
  ["militia-editor", `${DEV}/battletech/classic/infantry-editor?id=comstar-122nd-militia`],
  ["minimod", `${FAN}/scenarios/scenario?id=minimod-outreach`],
  ["polar-fox", `${DEV}/battletech/classic/sheet?id=btbooks-plx-01`],
  ["epicyon", `${DEV}/battletech/classic/sheet?id=btbooks-epicyon-b`],
  ["theia", `${DEV}/battletech/aerotech/sheet?id=btbooks-the-ii-01`],
  ["piranha-card", `${DEV}/battletech/alpha-strike/unit?id=btbooks-pnh-3r`],
  ["slingshot", `${DEV}/battletech/classic/support-vehicle-sheet?id=btbooks-slingshot`],
  ["gato", `${DEV}/battletech/aerotech/sheet?id=btbooks-gato`],
  ["kc-25", `${DEV}/battletech/aerotech/sheet?id=froggie-kc-25`],
  ["kc-25-card", `${DEV}/battletech/alpha-strike/unit?id=froggie-kc-25`],
  ["intruder-ba", `${DEV}/battletech/aerotech/sheet?id=froggie-intruder-ba`],
  ["intruder-ba-card", `${DEV}/battletech/alpha-strike/unit?id=froggie-intruder-ba`],
  ["dragons-teeth", `${FAN}/archaeology/site?id=dragons-teeth`],
  ["dragons-teeth-valkyrie-ii-story", `${FAN}/units/unit?id=dragons-teeth-valkyrie-ii`],
  ["dragons-teeth-valkyrie-ii", `${DEV}/battletech/classic/sheet?id=dragons-teeth-valkyrie-ii`],
  ["dragons-teeth-lightning-editor", `${DEV}/battletech/classic/editor?id=dragons-teeth-lightning`],
  ["dragons-teeth-lightning-card", `${DEV}/battletech/alpha-strike/unit?id=dragons-teeth-lightning`],
  ["champ-lam-story", `${FAN}/units/unit?id=henderson-chp-3x-lam`],
  ["champ-lam", `${DEV}/battletech/classic/sheet?id=henderson-chp-3x-lam`],
  ["henderson", `${FAN}/archaeology/site?id=henderson`],
  ["card-game-rules", `${FAN}/rules/rule?id=gaussbear-cards`],
  ["dragons-teeth-istari-story", `${FAN}/units/unit?id=dragons-teeth-istari`],
  ["dragons-teeth-istari", `${DEV}/battletech/aerotech/sheet?id=dragons-teeth-istari`],
  ["dragons-teeth-onigumi-card", `${DEV}/battletech/alpha-strike/unit?id=dragons-teeth-onigumi`],
  ["dragons-teeth-starfire-printed", `${DEV}/battletech/aerotech/sheet?id=dragons-teeth-starfire-printed`],
  ["dragons-teeth-starfire-editor", `${DEV}/battletech/aerotech/editor?id=dragons-teeth-starfire-printed`],
  ["courier", `${DEV}/battletech/aerotech/sheet?id=froggie-courier`],
  ["courier-card", `${DEV}/battletech/alpha-strike/unit?id=froggie-courier`],
  ["backfire", `${DEV}/battletech/aerotech/sheet?id=mex-bk-f1r`],
  ["backfire-card", `${DEV}/battletech/alpha-strike/unit?id=mex-bk-f1r`],
  ["spectre", `${DEV}/battletech/aerotech/sheet?id=mex-spectre-ii-mk-i`],
  ["spectre-card", `${DEV}/battletech/alpha-strike/unit?id=mex-spectre-ii-mk-i`],
  ["odysseus", `${DEV}/battletech/aerotech/sheet?id=opentro-odysseus-14`],
  ["odysseus-card", `${DEV}/battletech/alpha-strike/unit?id=opentro-odysseus-14`],
  ["dystopia-card", `${DEV}/battletech/alpha-strike/unit?id=btbooks-naga-dystopia-2`],
  ["lionheart", `${DEV}/battletech/classic/vehicle-sheet?id=btbooks-lionheart-f`],
  ["void-walker", `${DEV}/battletech/classic/battlearmor-sheet?id=btbooks-vwl-01`],
  ["schuetzenpanzer", `${DEV}/battletech/classic/vehicle-sheet?id=comstar-sd-kfz-12a`],
  ["war-of-3039", `${FAN}/scenarios/scenario?id=war-of-3039`],
] as const) {
  test(`a page of a site still online is clean at 320 px and on a laptop: ${name}`, async ({ page }, info) => {
    test.setTimeout(120_000);
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByText("Loading.")).toHaveCount(0);
      if (name.startsWith("hades")) await expect(page.getByText("Ultra AC/20").first()).toBeAttached();
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    }
  });
}

test("the star map of the Fan planets answers to the mouse, the search, the date and the creators, and is clean at 320 px and on a laptop", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const [width, height] of [[1366, 768], [320, 800]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(`${FAN}/planets`);
    const map = page.getByRole("group", { name: "Star map" });
    const card = page.getByRole("region", { name: "The star you picked" });
    const names = map.locator("text");
    const clean = async (name: string) => {
      expect((await new AxeBuilder({ page }).analyze()).violations, name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), name).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}-${String(width)}.png`), fullPage: true });
    };
    await expect(names.filter({ hasText: /^Terra$/ })).toBeVisible();
    await clean("map");

    // From the list to the map, and from there to a star beside it.
    // Key by key: the search box keeps the focus while the address follows it.
    await page.getByRole("searchbox").pressSequentially("solaris 3025");
    await expect(page.getByRole("searchbox")).toHaveValue("solaris 3025");
    await expect(page.getByRole("searchbox")).toBeFocused();
    await page.getByRole("button", { name: /^Solaris / }).first().click();
    await expect(card.getByRole("heading", { name: "Solaris", exact: true })).toBeVisible();
    await expect(card.getByText("In 3025: Lyran Commonwealth.")).toBeVisible();
    await page.getByRole("searchbox").fill("");
    await page.getByRole("button", { name: "Zoom in" }).click();
    await map.scrollIntoViewIfNeeded();
    const label = (await names.filter({ hasNotText: /^Solaris$/ }).first().boundingBox())!;
    const other = (await names.filter({ hasNotText: /^Solaris$/ }).first().textContent())!;
    await page.mouse.click(label.x - 7, label.y + label.height / 2);
    await expect(card.getByRole("heading", { level: 2 })).not.toHaveText("Solaris");
    info.annotations.push({ type: "picked beside Solaris", description: other });

    // The wheel zooms and a drag moves the sky, and neither picks a star.
    const picked = await card.getByRole("heading", { level: 2 }).textContent();
    const sky = map.locator("g").first();
    const box = (await map.boundingBox())!;
    const at = [box.x + box.width / 2, box.y + box.height / 2] as const;
    const before = await sky.getAttribute("transform");
    await page.mouse.move(...at);
    await page.mouse.wheel(0, 300);
    await expect(sky).not.toHaveAttribute("transform", before!);
    const zoomed = await sky.getAttribute("transform");
    await page.mouse.down();
    await page.mouse.move(at[0] + 60, at[1] + 30, { steps: 5 });
    await page.mouse.up();
    await expect(sky).not.toHaveAttribute("transform", zoomed!);
    await expect(card.getByRole("heading", { level: 2 })).toHaveText(picked!);

    // Another date, then a fan's own system: opened, and back to the map as it was.
    await page.getByRole("searchbox").fill("capellan dark age");
    await page.getByRole("button", { name: "Inner Sphere", exact: true }).click();
    await clean("dark-age");
    await page.getByRole("searchbox").fill("luna tourism");
    await page.getByRole("button", { name: /^Normandy / }).click();
    await clean("normandy");
    await card.getByRole("link", { name: "Open Normandy" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Normandy" })).toBeVisible();
    await page.getByRole("link", { name: "Fan planets" }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("luna tourism");
    await expect(card.getByRole("heading", { name: "Normandy" })).toBeVisible();

    await page.getByRole("button", { name: /^Choose creators/ }).click();
    const dialog = page.getByRole("dialog", { name: "Whose planets to show" });
    await dialog.getByRole("checkbox", { name: /^James the Dark/ }).uncheck();
    await clean("creators");
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(card.getByText(/whose planets are hidden/)).toBeVisible();
    await card.getByRole("button", { name: "Show them" }).click();
    await page.getByText("Key to the map").click();
    await clean("key");
  }
});
