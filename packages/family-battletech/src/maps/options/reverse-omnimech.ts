// The reverse OmniMech's handling in play: the house rule for a 'Mech with a swappable power pack, Pleiades Mechworks' idea
// put into rules by the Salvage Rights Archive Team (docs/house-rule-reverse-omnimech.md). A house rule, so it is Fan-made, offered only in the current editions, and off
// until a table switches it on. Building such a 'Mech is the editor's part (rules/power-packs.ts).
//
// The pack's jump jets are its own and do not push through the frame, which the Sparrow's post calls slightly harder to
// handle when jumping, with a learning curve and no real danger. So: +1 to each Piloting Skill Roll of a turn it jumps in.
import type { PlayOption } from "../play-options";

export const REVERSE_OMNIMECH_ID = "reverse-omnimech";
export const PACK_JUMP_MODIFIER = 1;

export const REVERSE_OMNIMECH: PlayOption = {
  id: REVERSE_OMNIMECH_ID,
  label: "Reverse OmniMech: a swappable power pack is harder to handle in a jump",
  note: "The reverse OmniMech is Pleiades Mechworks' idea; we only put it into rules so that others can use it. A 'Mech built with swappable power packs adds +1 to every Piloting Skill Roll it makes in a turn in which it jumped. Every other 'Mech is untouched. Choose the pack before the game: the list of units offers the 'Mech once for each of its packs.",
  book: "Reverse OmniMech, an idea by Pleiades Mechworks; house rule written by the Salvage Rights Archive Team",
  page: 1,
  year: 2026,
  level: "fan-made",
  houseRule: true,
  defaultOn: false,
  roles: ["mech"],
  tables: [
    {
      id: "handling",
      caption: "A 'Mech with a swappable power pack",
      columns: ["Event", "Effect"],
      rows: [
        ["Piloting Skill Roll in a turn it jumped", "+1"],
        ["Piloting Skill Roll in any other turn", "none"],
        ["Swapping the pack during a game", "not allowed"],
      ],
      cite: "Team reverse OmniMech rule",
    },
  ],
  notModelled:
    "A pilot who has learned the pack (three games in the 'Mech) drops the +1: use the option's scope to leave that unit out. The time and price of a swap between games are for the campaign to keep.",
  effects: {
    piloting(unit) {
      return unit.powerPack === true && unit.jumped === true ? [{ label: "power pack jump, Reverse OmniMech house rule", value: PACK_JUMP_MODIFIER }] : [];
    },
  },
};
