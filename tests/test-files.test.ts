import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

// The scan behind the Vitest projects (vitest.config.mts) and the quick check's disk-reader list.
const files = (await import(pathToFileURL(resolve(process.cwd(), "scripts/lib/test-files.mjs")).href)) as {
  DISK_READER: RegExp;
  MOCKS_A_MODULE: RegExp;
  testFiles: () => string[];
  testFilesMatching: (pattern: RegExp) => string[];
};

describe("the test file scan", () => {
  it("finds the unit tests of every package and the root tests, and not the live check", () => {
    const all = files.testFiles();
    expect(all.length).toBeGreaterThan(500);
    expect(all).toContain("tests/test-files.test.ts");
    expect(all).toContain("packages/host/vite/csp-plugin.test.ts");
    expect(all.some((file) => file.endsWith(".test.tsx"))).toBe(true);
    expect(all.filter((file) => file.startsWith("tests/live/"))).toEqual([]);
  });

  it("finds the files that mock a module, which cannot share a worker with other files", () => {
    expect(files.testFilesMatching(files.MOCKS_A_MODULE)).toContain("packages/family-battletech/src/ui/unitStorage.test.ts");
    expect(files.MOCKS_A_MODULE.test('vi.mock("./x", () => ({}))')).toBe(true);
    expect(files.MOCKS_A_MODULE.test("vi.doMock('./x')")).toBe(true);
    expect(files.MOCKS_A_MODULE.test("vi.spyOn(a, 'b')")).toBe(false);
  });

  it("finds the files that read the repository from disk", () => {
    expect(files.testFilesMatching(files.DISK_READER)).toContain("tests/family-packages.test.ts");
  });
});
