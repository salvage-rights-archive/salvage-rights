import type { Dispatch } from "@salvage-rights/shared";

/**
 * Dig Dispatches for Ten Thousand Fleets: what was patched and why, what was found and where, what was added. Newest
 * first. The family tile shows the latest ten. Our own words only: no prose lifted from the story.
 */
export const TEN_THOUSAND_FLEETS_DISPATCHES: Dispatch[] = [
  {
    date: "2026-12-12",
    kind: "patched",
    title: "Pictures say what they are",
    text: "The key art lost its caption, and every picture's alt text now says it is AI-generated. The Images page lists each one with where it appears.",
  },
  {
    date: "2026-12-10",
    kind: "found",
    title: "Codex caught up to chapter 148",
    text: "The codex now covers chapters 145 to 148, with new yards, companies and a tournament. The reader comments on 144 to 148 settled one point the chapters left open.",
  },
  {
    date: "2026-12-10",
    kind: "patched",
    title: "Codex corrections",
    text: "Prize ranks, the ice fraction and one spending figure did not match the chapters. They now say what the story says.",
  },
  {
    date: "2026-12-04",
    kind: "patched",
    title: "One duplicate profile removed",
    text: "A unit profile was in the catalogue twice. The copy is gone, and a check now stops duplicate ids and duplicate people from coming back.",
  },
  {
    date: "2026-12-02",
    kind: "patched",
    title: "Readable on a phone, in both themes, by keyboard",
    text: "The pages had trouble in the dark theme and on small screens. They now read in both themes, fit a phone and work from the keyboard. The paper doll and counters were redrawn.",
  },
  {
    date: "2026-12-01",
    kind: "found",
    title: "Rules gaps closed to chapter 46",
    text: "Reading the story through chapter 46 turned up rules the game did not cover yet. Those gaps are filled.",
  },
  {
    date: "2026-11-30",
    kind: "added",
    title: "Fleet battles, cockpit and convoy",
    text: "Ship sections, breaches and fighting across one light second; the whole lance seated in the cockpit; corridor and convoy play; and a battle can now hand off a contact and take the answer back.",
  },
  {
    date: "2026-11-30",
    kind: "added",
    title: "The atlas charts every known body",
    text: "Every body named so far is on the atlas. The story's own distances win over catalogue parallax, and jump-gate systems get a dashed ring.",
  },
];
