import "fake-indexeddb/auto";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, openStore, saveSettings } from "@salvage-rights/shared";
import type { FamilyManifest, ImageCredit, Settings } from "@salvage-rights/shared";
import { SettingsProvider } from "../settings-context";
import { fixtureFamily, fixtureGame } from "../test-fixtures";
import { Images } from "./Images";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

afterEach(cleanup);

const picture: ImageCredit = {
  id: "one",
  title: "Picture one",
  file: "one.jpg",
  src: "one.jpg",
  alt: "A walking war machine in a canyon.",
  appears: "The top of the home page.",
  madeBy: "Test team",
  tool: "Test Tool",
  made: "2026-11-24",
  prompt: "A war machine in a canyon, oil painting",
};
const partial: ImageCredit = { ...picture, id: "two", title: "Picture two", src: "two.jpg", tool: "Other Tool", prompt: "Only the start of it", promptPartial: true };
const unknown: ImageCredit = { ...picture, id: "three", title: "Picture three", src: "three.jpg", prompt: undefined, note: "Cut from picture one." };
const icon: ImageCredit = { ...picture, id: "four", title: "Picture four", src: "four.jpg", alt: "" };
const byHand: ImageCredit = { ...picture, id: "five", title: "Picture five", src: "five.jpg", tool: undefined, prompt: undefined, madeBy: "An artist" };
// The art of a game that a player can hide in Settings, with the note that says whose it is.
const keyArt: ImageCredit = { ...picture, id: "key-art", title: "Key art", src: "key.webp", note: "Not David Niemitz's artwork." };

async function renderImages(families: FamilyManifest[], settings: Partial<Settings> = {}) {
  const store = await openStore("host");
  await saveSettings(store, { ...DEFAULT_SETTINGS, ...settings });
  render(
    <MemoryRouter>
      <SettingsProvider>
        <Images families={families} />
      </SettingsProvider>
    </MemoryRouter>,
  );
  // The page lists nothing until the saved settings have been read.
  await screen.findByRole("heading", { level: 2, name: "The site" });
}

function entry(title: string): HTMLElement {
  return screen.getByRole("heading", { level: 3, name: title }).closest("li") as HTMLElement;
}

describe("Images page", () => {
  it("has a heading, a way back to About, and a group with a list for the site and for each family that has pictures", async () => {
    await renderImages([fixtureFamily("alpha", { name: "Alpha Family", images: [picture] }), fixtureFamily("beta", { name: "Beta Family" })]);
    expect(screen.getByRole("heading", { level: 1, name: "Images" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to About" }).getAttribute("href")).toBe("/about");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["The site", "Alpha Family"]);
    for (const name of ["The site", "Alpha Family"]) {
      const group = screen.getByRole("region", { name });
      expect(within(group).getByRole("list")).toBeTruthy();
    }
    expect(screen.queryByRole("region", { name: "Beta Family" })).toBeNull();
  });

  it("lists the site's own pictures with their prompts", async () => {
    await renderImages([]);
    const icon512 = entry("Site icon");
    expect(within(icon512).getByText("Nano Banana 2")).toBeTruthy();
    expect(within(icon512).getByText(/Site icon and logo mark: a simple emblem/)).toBeTruthy();
    expect(within(icon512).getByRole("img", { name: /robot's head and shoulders between a wrench and a crane hook.* \(AI-generated\)$/ })).toBeTruthy();
    // The share card is not part of the app, so it has no thumbnail.
    expect(within(entry("Share card")).queryByRole("img")).toBeNull();
  });

  it("shows where a picture appears, the tool, who made it and when, and its prompt in quotation marks", async () => {
    await renderImages([fixtureFamily("alpha", { name: "Alpha Family", images: [picture] })]);
    const item = entry("Picture one");
    expect(within(item).getByText("The top of the home page.")).toBeTruthy();
    expect(within(item).getByText("Test Tool")).toBeTruthy();
    expect(within(item).getByText("Test team, 2026-11-24")).toBeTruthy();
    expect(within(item).getByText("“A war machine in a canyon, oil painting”")).toBeTruthy();
  });

  it("says not recorded when there is no prompt, and says when only the start was kept", async () => {
    await renderImages([fixtureFamily("alpha", { name: "Alpha Family", images: [partial, unknown] })]);
    expect(within(entry("Picture three")).getByText("Not recorded.")).toBeTruthy();
    expect(within(entry("Picture three")).getByText("Cut from picture one.")).toBeTruthy();
    expect(within(entry("Picture two")).getByText("“Only the start of it…” Only the start of the prompt was kept.")).toBeTruthy();
  });

  it("gives a picture its alt text with the plain note at the end, a decorative one an empty alt, and a hand-made one its alt as written", async () => {
    await renderImages([fixtureFamily("alpha", { name: "Alpha Family", images: [picture, icon, byHand] })]);
    expect(within(entry("Picture one")).getByRole("img").getAttribute("alt")).toBe("A walking war machine in a canyon. (AI-generated)");
    expect(entry("Picture four").querySelector("img")?.getAttribute("alt")).toBe("");
    expect(within(entry("Picture five")).getByRole("img").getAttribute("alt")).toBe("A walking war machine in a canyon.");
  });

  it("names no tool and no prompt for a picture made by hand", async () => {
    await renderImages([fixtureFamily("alpha", { name: "Alpha Family", images: [byHand] })]);
    const item = entry("Picture five");
    expect(within(item).queryByText("Generated with")).toBeNull();
    expect(within(item).queryByText("Prompt")).toBeNull();
    expect(within(item).getByText("An artist, 2026-11-24")).toBeTruthy();
  });

  it("carries no label or apology in its words", async () => {
    await renderImages([fixtureFamily("alpha", { name: "Alpha Family", images: [picture] })]);
    expect(document.body.textContent).not.toMatch(/sorry|apolog|replace|rather show/i);
  });
});

describe("Images page and the setting that shows or hides a game", () => {
  const tkf = () => fixtureFamily("ten-thousand-fleets", { name: "Ten Thousand Fleets", images: [keyArt] });
  const other = () => fixtureFamily("other", { name: "Other Family", images: [picture] });

  it("lists a family's art and what is said about it while the family is shown", async () => {
    await renderImages([other(), tkf()]);
    const group = screen.getByRole("region", { name: "Ten Thousand Fleets" });
    expect(within(group).getByRole("heading", { level: 3, name: "Key art" })).toBeTruthy();
    expect(within(group).getByText("Not David Niemitz's artwork.")).toBeTruthy();
    expect(screen.queryByText(/Games you have hidden in Settings/)).toBeNull();
  });

  it("leaves a family's art and its credit out once the family is hidden, and keeps the others", async () => {
    await renderImages([other(), tkf()], { hiddenFamilies: ["ten-thousand-fleets"] });
    expect(screen.queryByRole("region", { name: "Ten Thousand Fleets" })).toBeNull();
    expect(screen.queryByRole("heading", { level: 3, name: "Key art" })).toBeNull();
    expect(screen.queryByText("Not David Niemitz's artwork.")).toBeNull();
    expect(screen.getByRole("img", { name: /^A walking war machine in a canyon\. \(AI-generated\)$/ })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Other Family" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "The site" })).toBeTruthy();
    expect(screen.getByText("Games you have hidden in Settings are left out of this list.")).toBeTruthy();
  });

  it("leaves a family's art out once every game of it is hidden one by one, as its tile goes then too", async () => {
    const two = fixtureFamily("ten-thousand-fleets", {
      name: "Ten Thousand Fleets",
      images: [keyArt],
      games: [fixtureGame("tacticalis", "Tacticalis"), fixtureGame("rpg", "Roleplay")],
    });
    await renderImages([two], { hiddenGames: ["ten-thousand-fleets/tacticalis"] });
    expect(screen.getByRole("heading", { level: 3, name: "Key art" })).toBeTruthy();
    cleanup();
    await renderImages([two], { hiddenGames: ["ten-thousand-fleets/tacticalis", "ten-thousand-fleets/rpg"] });
    expect(screen.queryByRole("heading", { level: 3, name: "Key art" })).toBeNull();
  });

  it("still lists the art of a family with no ready game, shown on the landing page as coming soon", async () => {
    const soon = fixtureFamily("ten-thousand-fleets", { name: "Ten Thousand Fleets", images: [keyArt], games: [fixtureGame("main", "Main", { ready: false })] });
    await renderImages([soon]);
    expect(screen.getByRole("heading", { level: 3, name: "Key art" })).toBeTruthy();
    cleanup();
    await renderImages([soon], { hiddenFamilies: ["ten-thousand-fleets"] });
    expect(screen.queryByRole("heading", { level: 3, name: "Key art" })).toBeNull();
  });
});
