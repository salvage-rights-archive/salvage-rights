// Optional Rules Variant 0103-B, "BattleMech Combat in Vacuum", the Vacuum and Heat parts: BattleTechnology Issue 0201 (February 3028, copyright 1988), printed pp. 51 to 53. Figures read on the
// page images: a 'Mech not prepared for vacuum picks up 2 extra heat every turn on level, open ground and 1 on rough terrain (p. 52); a 'Mech painted silver and fitted for vacuum (p. 53) picks up none;
// a 'Mech that runs faster than its normal top speed (which low gravity allows) gains 1 more, and one that jumps 2 more (p. 52); chemical flamers do not work in vacuum, fusion flamers do (p. 53).
//
// What the board plays: the heat added as a turn closes (it counts toward the next turn's hit numbers, p. 118 of Total Warfare), the flamer rule, and the running heat. What it leaves out is named in
// `notModelled`: the shadow die roll and the heat lost in shadow, depressurization and the pilot's pressure suit, and the vehicle limits (internal combustion engines and hovercraft cannot work in
// vacuum), because the board does not know a unit's engine or motive.
import type { Part, PlayOption } from "../play-options";
import { runningMP } from "../move";
import { weaponKind } from "../weapons";

const BOOK = "BattleTechnology Issue 0201";

export const VACUUM_ID = "vacuum-heat-0103-b";

export const VACUUM: PlayOption = {
  id: VACUUM_ID,
  label: "Vacuum: heat builds up, chemical flamers fail",
  note: "On an airless world every 'Mech that is not prepared gains 2 heat as each turn closes on open ground, or 1 on rough ground; one that runs past its normal top speed gains 1 more. A vehicle's flamer is a chemical one and will not fire. Tick the box if the 'Mechs are painted silver and fitted for vacuum.",
  book: BOOK,
  page: 52,
  variant: "0103-B",
  year: 1988,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["mech", "vehicle"],
  settings: [{ id: "prepared", label: "'Mechs are painted silver and fitted for vacuum", min: 0, max: 1, step: 1, default: 0, toggle: true, hint: "A prepared 'Mech gains no heat from the sun (p. 53)." }],
  tables: [
    {
      id: "heat",
      caption: "Heat in vacuum, added as a turn closes",
      columns: ["Case", "Heat", "Page"],
      rows: [
        ["Not prepared, on level open ground", "+2", "p. 52"],
        ["Not prepared, on rough ground (assumed in shadow half the time)", "+1", "p. 52"],
        ["Prepared (silver paint, vacuum heat sinks)", "+0", "p. 53"],
        ["Ran faster than its normal top speed", "+1", "p. 52"],
        ["Jumped (any distance)", "+2", "p. 52"],
      ],
      cite: "pp. 52, 53",
    },
    {
      id: "flamers",
      caption: "Flamers in vacuum",
      columns: ["Flamer", "Works in vacuum"],
      rows: [
        ["Chemical (vehicle)", "no"],
        ["Fusion ('Mech)", "yes"],
      ],
      cite: "p. 53",
    },
  ],
  notModelled:
    "The shadow die roll and the heat a 'Mech loses resting in shadow, depressurization and pressure suits, the freezing of limbs for a 'Mech not prepared, and the limits on internal combustion engines and hovercraft are not played: the board keeps no record of a unit's engine, pilot or limbs. Sunlight is assumed, as the page does for rough ground.",
  effects: {
    turnHeat(unit, ground, settings): Part[] {
      const parts: Part[] = [];
      if ((settings.prepared ?? 0) < 0.5) {
        const rough = ground !== null && (ground.kind === "rough" || ground.kind === "rubble");
        parts.push(rough ? { label: "vacuum, rough ground", value: 1, cite: "p. 52" } : { label: "vacuum, open ground", value: 2, cite: "p. 52" });
      }
      // Running past the normal top speed: the plain Running MP is normal, anything above it is the low-gravity bonus.
      if (unit.jumped === true) parts.push({ label: "jumped", value: 2, cite: "p. 52" });
      else if (unit.spent > runningMP(unit)) parts.push({ label: "ran past its normal top speed", value: 1, cite: "p. 52" });
      return parts;
    },
    weaponBarred(weapon, unit) {
      return weaponKind(weapon) === "flamer" && unit.role !== "mech" ? `${weapon.name} on ${unit.name} is a chemical flamer, and a chemical flamer will not work in vacuum (p. 53).` : null;
    },
  },
};
