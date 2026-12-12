import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { validateManifest } from "@salvage-rights/shared";
import manifest from "../index";
import { AERO_EDITION_ART, FAMILY_ART, GAME_ART } from "./games";
import { BATTLETECH_IMAGES, battletechImage } from "./images";

// The tests run from the repository root.
const folder = resolve(process.cwd(), "packages/family-battletech/src/artwork");

describe("the BattleTech image list", () => {
  it("has one entry for each picture file in the artwork folder, and none for a file that is not there", () => {
    const files = readdirSync(folder).filter((name) => /\.(jpe?g|png|webp)$/i.test(name));
    expect(BATTLETECH_IMAGES.map((image) => image.file).sort()).toEqual(files.sort());
  });

  it("is part of the manifest and passes its checks", () => {
    expect(manifest.images).toBe(BATTLETECH_IMAGES);
    expect(validateManifest(manifest)).toEqual([]);
  });

  it("names the tool of every picture, and gives a prompt or leaves it out, never a stand-in", () => {
    for (const image of BATTLETECH_IMAGES) {
      expect(image.tool, image.id).toBeTruthy();
      expect(image.src, image.id).toBeTruthy();
      if (image.prompt !== undefined) expect(image.prompt.trim(), image.id).not.toBe("");
      expect(image.prompt ?? "", image.id).not.toMatch(/not recorded/i);
    }
    // The empty bay is the one picture whose prompt was never kept.
    expect(BATTLETECH_IMAGES.filter((image) => image.prompt === undefined).map((image) => image.id)).toEqual(["empty-bay"]);
  });

  it("ends the alt text of every picture shown on a page with the plain note, and leaves an icon's empty", () => {
    const shown = [FAMILY_ART, ...Object.values(GAME_ART).map((game) => game.artwork), ...Object.values(AERO_EDITION_ART).map((game) => game.artwork)];
    for (const art of shown) expect(art.alt.endsWith(" (AI-generated)"), art.alt).toBe(true);
    expect(GAME_ART["classic"]?.artwork.alt).toBe(
      "Two soldiers cutting up a squat walking war machine with a torch in a rocky canyon, tools scattered on the ground. (AI-generated)",
    );
    for (const image of BATTLETECH_IMAGES.filter((entry) => entry.id.endsWith("-icon"))) expect(image.alt, image.id).toBe("");
    expect(battletechImage("empty-bay").alt).not.toBe("");
    expect(battletechImage("aces-quartermaster").alt).toMatch(/quartermaster/);
  });

  it("gives every game's icon from its own entry", () => {
    expect(GAME_ART["classic"]?.icon).toBe(battletechImage("classic-icon").src);
    expect(AERO_EDITION_ART["battlespace"]?.icon).toBe(battletechImage("battlespace-icon").src);
  });

  it("puts no label, apology or promise to replace in any text of an entry", () => {
    for (const image of BATTLETECH_IMAGES) {
      const text = [image.title, image.appears, image.note ?? "", image.alt].join(" ");
      expect(text, image.id).not.toMatch(/sorry|apolog|replace|rather show/i);
    }
  });
});
