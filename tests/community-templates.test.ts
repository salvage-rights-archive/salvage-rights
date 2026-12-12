// @vitest-environment node
/**
 * The GitHub issue forms and the app's community links must agree. The addresses live in one module
 * (packages/shared/src/community/links.ts); the YAML cannot import it, so this test reads the YAML and checks it.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMMUNITY_LINKS, communityLink, REPO_URL } from "@salvage-rights/shared";

const root = join(import.meta.dirname, "..");
const read = (name: string): string => readFileSync(join(root, ".github", "ISSUE_TEMPLATE", name), "utf8");

describe("the issue forms", () => {
  it("exist for every form the app links to", () => {
    for (const link of COMMUNITY_LINKS) {
      const form = /\/issues\/new\?template=([\w-]+\.yml)$/.exec(link.href)?.[1];
      if (form !== undefined) expect(existsSync(join(root, ".github", "ISSUE_TEMPLATE", form)), form).toBe(true);
    }
  });

  it("put the label the app's lists look for on each report", () => {
    expect(read("bug.yml")).toContain('labels: ["bug"]');
    expect(read("enhancement.yml")).toContain('labels: ["enhancement"]');
    expect(communityLink("bug").browse?.href).toContain("label%3Abug");
    expect(communityLink("enhancement").browse?.href).toContain("label%3Aenhancement");
  });

  it("ask for the game, the edition or build, the steps, what was expected and what happened, and the browser", () => {
    const bug = read("bug.yml");
    for (const id of ["game", "build", "steps", "expected", "actual", "browser"]) expect(bug).toContain(`id: ${id}`);
  });

  it("send questions and community hosting to the same Discussions pages as the app", () => {
    const config = read("config.yml");
    expect(config).toContain(communityLink("comment").href);
    expect(config).toContain(communityLink("host").href);
    expect(config).toContain("blank_issues_enabled: false");
    expect(config).toContain(REPO_URL);
  });

  it("hold no email address", () => {
    for (const name of ["bug.yml", "enhancement.yml", "config.yml"]) expect(read(name), name).not.toMatch(/\S+@\S+\.\S+/);
  });
});
