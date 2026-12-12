import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { validateManifest } from "@salvage-rights/shared";
import manifest from "./index";
import { TEN_THOUSAND_FLEETS_IMAGES, tenThousandFleetsImage } from "./images";

// The tests run from the repository root.
const content = resolve(process.cwd(), "packages/family-ten-thousand-fleets/content");

describe("the Ten Thousand Fleets image list", () => {
  it("has one entry for each picture made with a tool; the crest is the setting author's own and is not listed", () => {
    const files = readdirSync(content).filter((name) => /\.(jpe?g|png|webp)$/i.test(name) && name !== "crest.webp");
    expect(TEN_THOUSAND_FLEETS_IMAGES.map((image) => image.file).sort()).toEqual(files.sort());
  });

  it("is part of the manifest, which passes its checks, and gives every picture a tool and a prompt", () => {
    expect(manifest.images).toBe(TEN_THOUSAND_FLEETS_IMAGES);
    expect(validateManifest(manifest)).toEqual([]);
    for (const image of TEN_THOUSAND_FLEETS_IMAGES) {
      expect(image.tool, image.id).toBe("DeviantArt DreamUp");
      expect(image.prompt, image.id).toBeTruthy();
    }
  });

  it("ends the key art's alt text with the plain note and shows no label or promise to replace it", () => {
    expect(manifest.artwork?.alt).toBe(
      "A lone 'Mech stands on a jungle cliff above a misty city and a tower, while spacecraft fight in the sky. (AI-generated)",
    );
    expect(manifest.artwork?.src).toBe(tenThousandFleetsImage("key-art").src);
    expect(manifest.artwork?.credit).not.toMatch(/placeholder|replaced|AI-generated/i);
    expect(manifest.games.find((game) => game.id === "tacticalis")?.icon).toBe(tenThousandFleetsImage("tacticalis-icon").src);
  });
});
