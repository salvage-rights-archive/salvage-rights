import { artworkOf } from "@salvage-rights/shared";
import type { Artwork } from "@salvage-rights/shared";
import { battletechImage } from "./images";

// The pictures themselves, their alt text and how each was made are listed in ./images.ts. Terms and source: ./NOTICE.md.

/** A game's picture, made from its entry in the list, and the entry of its square icon. */
function game(id: string): { artwork: Artwork; icon: string } {
  return { artwork: artworkOf(battletechImage(id)), icon: battletechImage(`${id}-icon`).src };
}

export const FAMILY_ART: Artwork = artworkOf(battletechImage("family-tile"));

/** A game's picture and its square icon. */
export const GAME_ART: Record<string, { artwork: Artwork; icon: string }> = {
  classic: game("classic"),
  "alpha-strike": game("alpha-strike"),
  aces: game("aces"),
  aerotech: game("aerotech"),
  gothic: game("gothic"),
  "fan-tros": game("fan-tros"),
  // Coming soon: these tiles have no pages yet (the MechWarrior RPG tile has its first page now; it is listed here with its picture).
  "nova-combat": game("nova-combat"),
  "mechwarrior-rpg": game("mechwarrior-rpg"),
  "campaign-play": game("campaign-play"),
  "succession-wars": game("succession-wars"),
};

/**
 * The pictures of AeroTech's editions that have their own card on the AeroTech home, and the home's picture while no
 * unit is saved. Only BattleSpace has one so far.
 */
export const AERO_EDITION_ART: Record<string, { artwork: Artwork; icon: string }> = {
  battlespace: game("battlespace"),
};

/** The picture shown on the Classic BattleTech home while no 'Mech is saved, and the Aces home while nothing is saved. */
export const EMPTY_BAY = battletechImage("empty-bay");
export const ACES_QUARTERMASTER = battletechImage("aces-quartermaster");
