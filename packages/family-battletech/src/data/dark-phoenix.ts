// The C4 network of ReggNet's Dark Phoenix pages, by The Neon Samurai (1998). The site is still online, so the wording here is ours and the page is linked
// (data/site-rules.ts). The page gives the weights, the slots and what the network does; it gives no price, year or Battle Value.
import type { Cite } from "./chassis";
import type { EquipmentGroup } from "../rules/catalog";

/** Its id among the recovered sites (data/archaeology-leads.ts). */
export const DARK_PHOENIX_ID = "reggnet_darkphoenix";
export const DARK_PHOENIX = "ReggNet Dark Phoenix";
export const DARK_PHOENIX_URL = "https://www.geocities.ws/CollegePark/4288/battletech/";
export const C4_CITE: Cite = { book: "ReggNet Dark Phoenix: New Weapons, by The Neon Samurai", page: 1 };
export const C4_MASTER_ID = "c4-command-computer";
export const C4_SLAVE_ID = "c4-slave-unit";
/** The page names no price: these are the C3 computers' own, which the C4 is a copy of. */
export const C4_PRICES = { [C4_MASTER_ID]: 1_500_000, [C4_SLAVE_ID]: 250_000 };

export const DARK_PHOENIX_GEAR: EquipmentGroup[] = [
  {
    defaults: {
      kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", units: ["mech", "vehicle"], yearsInferred: true, cite: C4_CITE, type: "E", heat: 0,
      credit: "The C4 system is The Neon Samurai's idea, published on the ReggNet Dark Phoenix pages; the rules are in the Salvage Rights Archive Team's words.",
    },
    items: [
      { id: `${C4_MASTER_ID}-is`, name: "C4 Command Computer", aliases: ["C4 Master"], tons: 4, slots: 2, availability: [{ from: 3055 }], printedNote: "Works as a C3 network with five slaves to a command computer. A Guardian ECM or a Watchdog does not disturb it; an Angel ECM does (fan-made)." },
      { id: `${C4_SLAVE_ID}-is`, name: "C4 Slave Unit", aliases: ["C4 Slave"], tons: 1, slots: 0, availability: [{ from: 3055 }], printedNote: "Built into the cockpit, so it takes a ton and no slot. A command computer may be the slave of another (fan-made)." },
    ],
  },
];
