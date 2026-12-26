import { afterEach, expect, it, vi } from "vitest";
import { addProblem, freeSpace, megabytes, spaceWords } from "./space";

afterEach(() => {
  vi.unstubAllGlobals();
});

const MB = 1_000_000;

it("gives a size as a reader would", () => {
  expect([10_894_125, 400_000, 1000, 2_345 * MB].map(megabytes)).toEqual(["11 MB", "0.4 MB", "0.1 MB", "2.3 GB"]);
});

it("tells what adding takes, and warns when there is too little room", () => {
  expect(spaceWords(11 * MB, 2_300 * MB)).toBe("It needs 11 MB of space. About 2.3 GB is free for this site.");
  expect(spaceWords(11 * MB, 5 * MB)).toBe("It needs 11 MB of space, but only 5 MB is free for this site. Make some room on the device first.");
  expect(spaceWords(11 * MB, undefined)).toBe("It needs 11 MB of space.");
});

it("blames the space only when the space is short", () => {
  expect(addProblem("Mek", 11 * MB, 5 * MB, true)).toContain("only 5 MB is free");
  expect(addProblem("Mek", 11 * MB, 2_300 * MB, true)).toContain("part of the download did not arrive");
  expect(addProblem("Mek", undefined, undefined, true)).toContain("part of the download did not arrive");
  expect(addProblem("Mek", 11 * MB, 5 * MB, false)).toContain("offline");
});

it("does without the browser's estimate where there is none", async () => {
  vi.stubGlobal("navigator", { storage: { estimate: () => Promise.resolve({ quota: 100, usage: 40 }) } });
  expect(await freeSpace()).toBe(60);
  vi.stubGlobal("navigator", {});
  expect(await freeSpace()).toBeUndefined();
});
