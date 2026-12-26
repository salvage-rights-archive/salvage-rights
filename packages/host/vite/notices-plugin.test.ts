import { describe, expect, it } from "vitest";
import { bundleProblems, noticesText, thirdPartyPackages } from "./notices-plugin";

describe("bundleProblems", () => {
  const packages: Record<string, { name?: string; license?: string }> = {
    "/repo/packages/host/package.json": { name: "@x/host", license: "Apache-2.0" },
    "/repo/packages/gpl-lib/package.json": { name: "@x/gpl-lib", license: "GPL-3.0-or-later" },
    "/repo/node_modules/fine/package.json": { name: "fine", license: "MIT" },
    "/repo/node_modules/fine/dist/package.json": { type: "module" } as { name?: string },
    "/repo/node_modules/copyleft/package.json": { name: "copyleft", license: "GPL-2.0" },
    "/repo/node_modules/unlabeled/package.json": { name: "unlabeled" },
  };
  const read = (file: string) => packages[file];

  it("accepts modules of allowed packages, skipping virtual ids and query suffixes", () => {
    const ids = [
      "\0virtual:modules",
      "\\repo\\packages\\host\\src\\main.tsx",
      "/repo/node_modules/fine/dist/index.js",
    ];
    expect(bundleProblems(ids, read)).toEqual([]);
  });

  it("names a workspace package whose license is not ours to use", () => {
    const id = "/repo/packages/gpl-lib/src/a.ts";
    const problems = bundleProblems([id], read);
    expect(problems.some((p) => p.includes(id) && p.includes("GPL-3.0-or-later"))).toBe(true);
  });

  it("names a third-party package whose license is not allowed or not readable", () => {
    const bad = "/repo/node_modules/copyleft/index.js";
    const none = "/repo/node_modules/unlabeled/index.js";
    const problems = bundleProblems([bad, none], read);
    expect(problems.some((p) => p.includes(bad) && p.includes("GPL-2.0"))).toBe(true);
    expect(problems.some((p) => p.includes(none) && p.includes("no license"))).toBe(true);
  });
});

describe("the notices file", () => {
  it("lists each third-party package once with its license text, then the extra notices", () => {
    const info: Record<string, object> = {
      "/repo/node_modules/lib/package.json": { name: "lib", version: "1.2.3", license: "MIT" },
      "/repo/node_modules/bare/package.json": { name: "bare", license: "ISC" },
      "/repo/packages/host/package.json": { name: "host", license: "Apache-2.0" },
    };
    const packages = thirdPartyPackages(
      ["/repo/node_modules/lib/a.js", "/repo/node_modules/lib/deep/b.js", "/repo/node_modules/bare/i.js", "/repo/packages/host/src/x.ts"],
      (file) => info[file],
      (file) => (file === "/repo/node_modules/lib/LICENSE" ? "Permission is hereby granted" : undefined),
    );
    expect(packages.map((p) => p.name)).toEqual(["bare", "lib"]);
    const text = noticesText(packages, ["Font credits"]);
    expect(text).toContain("lib 1.2.3\nLicense: MIT");
    expect(text).toContain("Permission is hereby granted");
    expect(text).toContain("bare unknown version\nLicense: ISC");
    expect(text).toContain("ships no license file");
    expect(text.indexOf("Font credits")).toBeGreaterThan(text.indexOf("Permission is hereby granted"));
  });
});
