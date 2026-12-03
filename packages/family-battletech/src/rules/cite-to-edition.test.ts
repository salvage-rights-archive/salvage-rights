// `citeToEdition` is not tied to the 'Mech and the vehicle: any unit family passes its own name and the page map is read from that family's part of the edition's rules.
import { afterEach, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_RULES } from "../data/master-rules";
import { citeToEdition } from "./checks";
import type { Finding } from "./checks";

const MR = "master-rules-revised";
const BOOK = MASTER_RULES_REVISED_RULES.book;
const rules = MASTER_RULES_REVISED_RULES as unknown as Record<string, unknown>;
afterEach(() => {
  delete rules["toyunit"];
});

const later = { book: "Tactical Operations", page: 9 };
const found = (check: string, rule?: string): Finding => ({ check, level: "error", message: "m", cite: later, ...(rule === undefined ? {} : { rule }) });

describe("citing a family's findings to the edition's book", () => {
  it("reads a made-up family's pages from that family's part of the rules", () => {
    rules["toyunit"] = { checkPages: { armor: 41, "toy-special": 42 } };
    const cited = citeToEdition([found("armor"), found("other", "toy-special"), found("weight")], MR, "toyunit");
    // A rule's own key wins over the check id; a finding with no entry keeps no cite (a wrong page is worse than none); no finding carries its `rule` on.
    expect(cited).toEqual([
      { check: "armor", level: "error", message: "m", cite: { book: BOOK, page: 41 } },
      { check: "other", level: "error", message: "m", cite: { book: BOOK, page: 42 } },
      { check: "weight", level: "error", message: "m" },
    ]);
  });

  it("drops the cite of a family the edition has no pages for, and leaves the other families' maps alone", () => {
    expect(citeToEdition([found("armor")], MR, "toyunit")).toEqual([{ check: "armor", level: "error", message: "m" }]);
    expect(citeToEdition([found("weight")], MR, "mech")[0]?.cite).toEqual({ book: BOOK, page: 116 });
    expect(citeToEdition([found("weight")], MR, "vehicle")[0]?.cite).toEqual({ book: BOOK, page: 127 });
  });

  it("changes nothing under an edition with no book of its own", () => {
    expect(citeToEdition([found("armor")], "total-warfare", "toyunit")).toEqual([{ check: "armor", level: "error", message: "m", cite: later }]);
  });
});

describe("a book the edition takes only a weight from is not one it builds from", () => {
  // Master Rules, Revised lists the jump pack and the enhanced imaging cockpit at Level Three with the weights of the Tactical Operations and Interstellar Operations rows the catalog holds (Maximum Tech prints none),
  // so those two books are cited on those rows. A finding that cites either one is still re-pointed to the Master Rules page, or loses its cite, as before the edition had a Level Three.
  const toAue = { book: "Tactical Operations: Advanced Units and Equipment", page: 217 };
  const ioAe = { book: "Interstellar Operations: Alternate Eras", page: 213 };
  it("re-points a finding cited to either book, at every level, and keeps one cited to Maximum Tech", () => {
    const cited = citeToEdition([{ ...found("weight"), cite: toAue }, { ...found("weight"), cite: ioAe }, { ...found("weight"), cite: { book: "Maximum Tech, Revised", page: 81 } }, { ...found("other"), cite: toAue }], MR);
    expect(cited.map((f) => f.cite)).toEqual([{ book: BOOK, page: 116 }, { book: BOOK, page: 116 }, { book: "Maximum Tech, Revised", page: 81 }, undefined]);
  });
});
