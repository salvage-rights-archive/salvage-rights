// What Maximum Tech, Revised (FanPro 35013) lists as Level Three under Master Rules, Revised, of the one equipment catalog: each catalog row its Level 3 Weapons and Equipment tables print (printed p. 85 Inner
// Sphere, p. 86 Clan, read against the page images), the ammunition each weapon that table gives an Ammo figure uses, and the improved jump jets of the construction text (p. 81). Every item of the book is
// Level Three unless it says otherwise (p. 6). The rows here are the ones the catalog already holds with the book's own figures (audit A section 2); a row whose figures differ is `editions` overlay work
// and joins the list with it. A row not listed here is not offered at Level Three. Plain data, no book text.

const page = (printed: number, ids: string[]): [id: string, page: number][] => ids.map((id) => [id, printed]);

export const MAXIMUM_TECH_REVISED_LIST: readonly (readonly [id: string, page: number])[] = [
  // The improved jump jets: twice the weight, two slots a point, jump heat halved (p. 81).
  ...page(81, ["improved-jump-jet-is", "improved-jump-jet-clan"]),
  // Component armor: half a ton a slot, a ton for the cockpit (p. 62), priced 150,000 a slot (p. 87).
  ...page(62, ["armored-component-is", "armored-component-clan"]),
  // The Inner Sphere table (p. 85).
  ...page(85, [
    "x-pulse-laser-large-is", "x-pulse-laser-medium-is", "x-pulse-laser-small-is", "vehicular-grenade-launcher-is",
    "light-ac-2-is", "ammo-light-ac-2-is", "light-ac-5-is", "ammo-light-ac-5-is",
    "long-tom-cannon-is", "ammo-long-tom-cannon-is", "sniper-cannon-is", "ammo-sniper-cannon-is",
    "thunderbolt-5-is", "ammo-thunderbolt-5-is", "thunderbolt-10-is", "ammo-thunderbolt-10-is", "thunderbolt-15-is", "ammo-thunderbolt-15-is", "thunderbolt-20-is", "ammo-thunderbolt-20-is",
    "laser-anti-missile-system-is", "heavy-flamer-is", "ammo-heavy-flamer-is", "thumper-cannon-is", "ammo-thumper-cannon-is", "null-signature-system-is",
    "angel-ecm-is", "bloodhound-active-probe-is", "case-ii-is", "compact-heat-sink-is", "coolant-pod-is", "ppc-capacitor-is", "supercharger-is",
  ]),
  // The Clan table (p. 86).
  ...page(86, [
    "er-pulse-laser-large-clan", "er-pulse-laser-medium-clan", "er-pulse-laser-small-clan", "vehicular-grenade-launcher-clan",
    "streak-lrm-5-clan", "ammo-streak-lrm-5-clan", "streak-lrm-10-clan", "ammo-streak-lrm-10-clan", "streak-lrm-15-clan", "ammo-streak-lrm-15-clan", "streak-lrm-20-clan", "ammo-streak-lrm-20-clan",
    "laser-anti-missile-system-clan", "angel-ecm-clan",
    "artemis-v-clan", "case-ii-clan", "coolant-pod-clan", "laser-heat-sink-clan", "supercharger-clan",
  ]),
];

/** Items Maximum Tech lists as Level Three that the catalog already holds from a current book, whose weight and slots this edition takes from the catalog row (the owner's ruling of 2026-12-03: "use what we have
 * now for the weights"). Maximum Tech prints none for them: the jump pack's weight and slots read "*" and "4*" with no rule that gives the figures (pp. 80-81, 85, 86), and the enhanced imaging cockpit's weight
 * and slots are not stated (pp. 60-61). Each is cited to the book the catalog row comes from, so its page is that book's; a test holds each cite equal to the row's own. */
export const MAXIMUM_TECH_REVISED_ON_CATALOG_WEIGHTS: readonly { id: string; book: string; page: number }[] = [
  { id: "jump-pack-is", book: "Tactical Operations: Advanced Units and Equipment", page: 217 },
  { id: "jump-pack-clan", book: "Tactical Operations: Advanced Units and Equipment", page: 217 },
  { id: "enhanced-imaging-interface-clan", book: "Interstellar Operations: Alternate Eras", page: 213 },
];
