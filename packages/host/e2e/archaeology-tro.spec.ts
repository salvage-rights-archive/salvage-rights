import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, test } from "./fixtures";

/** A design's entry on the Fan TROs page, found by the name in its summary (another entry's fluff may name it too). */
const entryOf = (page: Page, name: string) => page.locator(".ft-entry", { has: page.locator(".ft-entry__name").getByText(name, { exact: true }) });

// The Archaeology-TRO by its tiles: the Fan TROs page, a site, Solaris7 and one author's bay, each without axe violations in both
// themes and without a sideways scroll at 320 px.
test("the Archaeology-TRO opens site by site and bay by bay, clean in both themes and at 320 px", async ({ page }, info) => {
  test.setTimeout(240_000);
  await page.goto(`${DEV}/battletech/fan-tros/home`);
  await page.getByRole("link", { name: /^Sampson Mechanized Industries/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Sampson Mechanized Industries/ })).toBeVisible();
  await page.getByRole("link", { name: "Fan TROs", exact: true }).first().click();
  await page.getByRole("link", { name: /^Solaris7/ }).click();
  await page.getByRole("link", { name: /^Thunder/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Thunder" })).toBeVisible();
  await page.getByRole("link", { name: "Solaris7 authors" }).click();
  await expect(page.getByRole("heading", { name: /^Authors \(\d+\)$/ })).toBeVisible();

  // The sites found but not built yet: every tile has the orange mark, the filters narrow the list, and a found site opens on its own page.
  await page.goto(`${DEV}/battletech/fan-tros/home`);
  const found = page.getByRole("region", { name: "Found, not built yet" });
  await expect(found.getByText(/^\d+ sites found\./)).toBeVisible();
  const filterBox = await found.getByLabel("Show sites with").boundingBox();
  expect(filterBox?.height ?? 0).toBeGreaterThanOrEqual(44);
  await found.getByLabel("Find a site by name or maker").fill("cartography");
  await expect(found.getByRole("link")).toHaveCount(1);
  await expect(found.getByRole("list").getByRole("img", { name: /^Not in any game yet/ })).toHaveCount(1);
  await found.getByRole("link", { name: /^ISCS Map Archive/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "ISCS Map Archive" })).toBeVisible();
  const linkBox = await page.getByRole("link", { name: "Original page" }).boundingBox();
  expect(linkBox?.height ?? 0).toBeGreaterThanOrEqual(44);

  const pages = {
    home: "/battletech/fan-tros/home",
    units: "/battletech/fan-tros/units",
    fiction: "/battletech/fan-tros/fiction",
    leadWithFiction: "/battletech/fan-tros/archaeology/site?id=prideanthology",
    site: "/battletech/fan-tros/archaeology/site?id=sampson",
    solaris7: "/battletech/fan-tros/archaeology/solaris7",
    bay: "/battletech/fan-tros/archaeology/solaris7/bay?author=Thunder",
    catalog: "/battletech/fan-tros/archaeology/solaris7/bay?author=Nuts%20and%20Bolts%20catalog",
    lionel: "/battletech/fan-tros/archaeology/solaris7/bay?author=LoneWolf",
    lead: "/battletech/fan-tros/archaeology/site?id=iscs",
    leadWithBay: "/battletech/fan-tros/archaeology/site?id=geo-lonewolf",
    fanon: "/battletech/fan-tros/archaeology/site?id=fanonwiki",
    armoryBuilt: "/battletech/fan-tros/archaeology/solaris7/armory?id=new-1610",
  };
  for (const theme of ["Light", "Dark"]) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    for (const [name, path] of Object.entries(pages)) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`${DEV}${path}`);
      await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
      await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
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
  }
});

// // Solaris7's authors, bays and old armories in one list: the list shows its first tiles and filters, and an old armory address opens that armory's section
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

test("the Pleiades Mechworks fluff reads in its entries, clean in both themes and at 320 px", async ({ page }, info) => {
  test.setTimeout(120_000);
  for (const theme of ["Light", "Dark"]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await page.goto(`${DEV}/battletech/fan-tros/home`);
    await page.getByRole("button", { name: /^Pleiades Mechworks/ }).click();
    const bumblebee = page.locator("details", { has: page.getByText("Bumblebee BBB-1", { exact: true }) });
    await bumblebee.locator("summary").click();
    await expect(page.getByRole("region", { name: "Bumblebee BBB-1 fluff" })).toBeVisible();
    await page.getByText("Spitfire LRM", { exact: false }).first().click();
    const hardsuit = entryOf(page, "Hardsuit");
    await hardsuit.locator("summary").click();
    await page.getByLabel("Hardsuit model").selectOption("VTOL");
    await expect(page.getByRole("region", { name: "VTOL Hardsuit fluff" })).toBeVisible();
    const hammerhands = entryOf(page, "Hammerhands");
    await hammerhands.locator("summary").click();
    await page.getByLabel("Hammerhands model").selectOption("HMH-4P");
    expect((await new AxeBuilder({ page }).analyze()).violations, theme).toEqual([]);
    await bumblebee.screenshot({ path: info.outputPath(`fluff-unit-${theme}.png`) });
    await hammerhands.screenshot({ path: info.outputPath(`chassis-${theme}.png`) });
    await page.getByRole("region", { name: "Improved Weaponry", exact: true }).screenshot({ path: info.outputPath(`fluff-equipment-${theme}.png`) });
    await page.setViewportSize({ width: 320, height: 700 });
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll).toBe(widths.client);
  }
});

test("a new Pleiades 'Mech, vehicle and suit each open their record sheet and their editor preview", async ({ page }, info) => {
  test.setTimeout(120_000);
  // A chassis with several models (an OmniMech's configurations too) has one entry, named by the chassis, with the model to choose.
  for (const [name, entryName = name, choice] of [["Gotterdammerung GDM-1"], ["Piranha IIC L", "Piranha IIC", "L"], ["BattleLoader"], ["VTOL Hardsuit", "Hardsuit", "VTOL"], ["Thagomizer 2.5"], ["Dart SCT-I", "Dart", "SCT-I"]] as [string, string?, string?][]) {
    await page.goto(`${DEV}/battletech/fan-tros/home`);
    await page.getByRole("button", { name: /^Pleiades Mechworks/ }).click();
    const entry = entryOf(page, entryName);
    await entry.locator("summary").click();
    if (choice !== undefined) await entry.getByRole("combobox").selectOption(choice);
    await entry.screenshot({ path: info.outputPath(`entry-${name}.png`) });
    await page.getByRole("link", { name: `${name}: Record sheet` }).click();
    await expect(page.getByRole("heading", { level: 1, name: /record sheet/i })).toBeVisible();
    await page.locator("svg").first().waitFor();
    await page.screenshot({ path: info.outputPath(`sheet-${name}.png`), fullPage: true });
    await page.goBack();
    await page.getByRole("button", { name: /^Pleiades Mechworks/ }).click();
    await entryOf(page, entryName).locator("summary").click();
    if (choice !== undefined) await entryOf(page, entryName).getByRole("combobox").selectOption(choice);
    await page.getByRole("link", { name: `${name}: Open in Classic` }).click();
    await expect(page.getByText(/is not saved yet/)).toBeVisible();
  }
});

// A player's 'Mech from an armory of the old Solaris7 site: its unit file is loaded when one of its three pages opens.
test("a Solaris7 armory's 'Mech opens its record sheet, its editor preview and its Alpha Strike card", async ({ page }, info) => {
  const open = async (link: string) => {
    await page.goto(`${DEV}/battletech/fan-tros/units`);
    await page.getByRole("searchbox").fill("pisces solaris7");
    await page.getByRole("combobox", { name: "Pisces configuration" }).selectOption("PIC-XII Configuration Electronic");
    await page.getByRole("link", { name: `Pisces PIC-XII Configuration Electronic: ${link}` }).click();
  };
  await open("Record sheet");
  await expect(page.getByRole("heading", { level: 1, name: "Pisces PIC-XII Configuration Electronic record sheet" })).toBeVisible();
  await page.locator("svg").first().waitFor();
  await page.screenshot({ path: info.outputPath("solaris7-sheet.png"), fullPage: true });
  await open("Open");
  await expect(page.getByText(/is not saved yet/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-editor.png"), fullPage: true });
  await open("Alpha Strike card");
  await expect(page.getByRole("heading", { level: 1, name: /Pisces/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("solaris7-card.png"), fullPage: true });
});

// A player's vehicle from an armory: a configuration of an OmniVehicle, which is one entry with its base.
test("a Solaris7 armory's vehicle opens its record sheet, its editor preview and its Alpha Strike card", async ({ page }, info) => {
  const open = async (link: string) => {
    await page.goto(`${DEV}/battletech/fan-tros/units`);
    await page.getByRole("searchbox").fill("perun solaris7");
    await page.getByRole("combobox", { name: "Perun configuration" }).selectOption("B2");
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
    await page.goto(`${DEV}/battletech/fan-tros/units`);
    await page.getByRole("searchbox").fill("ute solaris7");
    await page.getByRole("combobox", { name: "Ute configuration" }).selectOption(model);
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
    await page.goto(`${DEV}/battletech/fan-tros/units`);
    await page.getByRole("searchbox").fill("langston solaris7");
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
    await page.goto(`${DEV}/battletech/fan-tros/units`);
    await page.getByRole("searchbox").fill("juggernaught solaris7");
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
    await page.goto(`${DEV}/battletech/fan-tros/units`);
    await page.getByRole("searchbox").fill("cthulhu solaris7");
    await page.getByRole("link", { name: `Cthulhu: ${link}` }).click();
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
