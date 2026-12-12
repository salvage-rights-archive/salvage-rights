// The NPC record: reading, the two blocks printed in BattleTechnology Issue 0102 p. 51, and what a module says about them.
import { describe, expect, it } from "vitest";
import { BASE_SKILL_TARGET } from "../mw1/data";
import { MW1 } from "../mw1/module";
import { MW2 } from "../mw2/module";
import { NPC_BLOCKS, npcBlocksFor } from ".";
import { newNpc, npcBlock, npcFile, npcFindings, npcStanding, readNpc, readNpcBlocks } from "./npc";

const hanzo = NPC_BLOCKS.find((n) => n.name === "Hanzo Lee") as (typeof NPC_BLOCKS)[number];

describe("reading an NPC", () => {
  it("mends junk, keeps keys it does not know, and gives undefined for what is not an NPC", () => {
    const read = readNpc({ edition: "mw1", name: 5, attributes: { dex: 7, body: "x" }, skills: [{ skill: "pistol", level: 2 }, { skill: 3 }], gear: [{ name: "Knife", count: 0 }, 4], later: { a: 1 } }, "fallback");
    expect(read).toMatchObject({ id: "fallback", name: "", attributes: { dex: 7 }, skills: [{ skill: "pistol", level: 2 }], gear: [{ name: "Knife", count: 1 }], later: { a: 1 } });
    expect(readNpc({ edition: "nope" }, "x")).toBeUndefined();
    expect(readNpc("text", "x")).toBeUndefined();
  });

  it("reads a saved NPC file and a file of blocks, leaving out what is not an NPC", () => {
    const one = readNpcBlocks(JSON.stringify(npcFile(hanzo)));
    expect(one?.npcs.map((n) => n.name)).toEqual(["Hanzo Lee"]);
    const many = readNpcBlocks(JSON.stringify({ app: "salvage-rights", kind: "rpg-npc-blocks", version: 1, blocks: [newNpc("mw2", "a"), { edition: "?" }, "junk"] }));
    expect(many).toMatchObject({ skipped: 2 });
    expect(many?.npcs).toHaveLength(1);
    expect(readNpcBlocks("not json")).toBeUndefined();
    expect(readNpcBlocks(JSON.stringify({ app: "other" }))).toBeUndefined();
  });
});

describe("the Nightshadow blocks", () => {
  it("ship for the First Edition only, each citing issue 0102 p. 51 and canon there", () => {
    expect(npcBlocksFor("mw1").map((n) => n.name)).toEqual(["Hanzo Lee", "Horst household guard"]);
    expect(npcBlocksFor("mw2")).toEqual([]);
    expect(NPC_BLOCKS.every((n) => n.source?.page === "p. 51" && n.source.year === 1987 && npcStanding(n) === "canon")).toBe(true);
  });

  it("Hanzo Lee's printed modified targets follow from his scores with the book's table (Bow/Blade 2, Brawling 4, Mechanical 5)", () => {
    const level = (id: string) => hanzo.skills.find((s) => s.skill === id)?.level ?? 0;
    const target = (attr: string, id: string) => (BASE_SKILL_TARGET[hanzo.attributes[attr] ?? 0] ?? 0) - level(id);
    expect([target("dex", "bow-blade"), target("body", "brawling"), target("lrn", "mechanical")]).toEqual([2, 4, 5]);
  });

  it("every id in both blocks is one of the First Edition's, so the module has nothing to flag", () => {
    for (const npc of npcBlocksFor("mw1")) expect(npcFindings(npc, MW1)).toEqual([]);
  });

  it("is laid out in the module's own names, with the recipe's either-or lines and attribute note", () => {
    const block = npcBlock(hanzo, MW1);
    expect(block.title).toBe("Hanzo Lee, Typical Nekekami Warrior");
    expect(block.attributes).toEqual([["BODY", "9"], ["DEX", "10"], ["LRN", "11"], ["CHA", "9"], ["PIB", "+3"], ["HTK", "100"]]);
    expect(block.skills).toContain("Bow/Blade 5");
    const guard = npcBlock(npcBlocksFor("mw1")[1] as typeof hanzo, MW1);
    expect(guard.skills).toContain("Diplomacy or Streetwise 2");
    expect(guard.attributes).toEqual([]);
  });
});

describe("what a module says about an NPC", () => {
  it("advises, never refuses: another book's scheme, an unknown skill, a level off the scale, apocryphal and reconstructed", () => {
    expect(npcFindings(hanzo, MW2).map((f) => f.message)[0]).toMatch(/written for MechWarrior, First Edition/);
    const odd = { ...newNpc("mw1", "o"), attributes: { dex: 20, luck: 3 }, skills: [{ skill: "juggling", level: 2 }, { skill: "pistol", level: 12 }], gear: [{ name: "Gun", count: 1, item: "no-such" }], reconstructed: true as const };
    const text = npcFindings(odd, MW1).map((f) => f.message).join(" | ");
    expect(text).toMatch(/"luck" is not an attribute/);
    expect(text).toMatch(/DEX is 20/);
    expect(text).toMatch(/"juggling" is not a skill/);
    expect(text).toMatch(/Pistol is level 12/);
    expect(text).toMatch(/"no-such" is not in this book/);
    expect(text).toMatch(/Licensed non-canon.*completed from the rules and outside references/);
    expect(npcStanding(odd)).toBe("apocryphal");
  });
});
