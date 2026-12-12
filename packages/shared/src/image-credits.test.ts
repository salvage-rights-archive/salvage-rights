import { describe, expect, it } from "vitest";
import { artworkOf, GENERATED_ALT_NOTE, imageAlt } from "./image-credits";
import type { ImageCredit } from "./image-credits";

const generated: ImageCredit = {
  id: "pic",
  title: "Picture",
  file: "pic.jpg",
  src: "/pic.jpg",
  alt: "A walking war machine in a canyon.",
  appears: "The home page.",
  madeBy: "Salvage Rights team",
  tool: "A Tool",
  made: "2026-11-24",
};

describe("imageAlt", () => {
  it("ends a generated picture's alt text with the plain note", () => {
    expect(GENERATED_ALT_NOTE).toBe("(AI-generated)");
    expect(imageAlt(generated)).toBe("A walking war machine in a canyon. (AI-generated)");
  });

  it("leaves a decorative picture empty and a picture made by hand as written", () => {
    expect(imageAlt({ alt: "", tool: "A Tool" })).toBe("");
    expect(imageAlt({ alt: "A drawing." })).toBe("A drawing.");
  });
});

describe("artworkOf", () => {
  it("makes the manifest's artwork record from a picture's entry", () => {
    expect(artworkOf(generated)).toEqual({
      src: "/pic.jpg",
      alt: "A walking war machine in a canyon. (AI-generated)",
      credit: "Salvage Rights team (A Tool)",
      permission: "Generated with A Tool; made by Salvage Rights team",
    });
  });

  it("refuses a picture that is not part of the app", () => {
    expect(() => artworkOf({ ...generated, src: undefined })).toThrow(/no src/);
  });
});
