// The metallic smoke of Stardate Vol. 3 No. 6 (1987, p. 474): smoke full of metal that stops beams, for any projectile that can carry it. Figures only, read on the page image; the wording is ours. The page
// names grenades, shells from cannon, rockets and dropped bombs, and says a smoke round weighs what an ordinary one does. The app has it for autocannons, SRMs, LRMs and the vehicular grenade launcher.
export const METALLIC_SMOKE_CITE = { book: "Stardate Vol. 3 No. 6", page: 474 } as const;

/** The rounds a weapon fires, by id stem. Each counts as a ton of the weapon's standard ammunition for Battle Value: the page prints no value (ours). An autocannon bin has to say which gun it feeds. */
export const METALLIC_SMOKE_AMMO: readonly string[] = ["ammo-metallic-smoke-srm", "ammo-metallic-smoke-lrm", "ammo-metallic-smoke-ac"];

export const METALLIC_SMOKE_RULES = [
  "The smoke fills the hex it lands in and the six around it, two levels high, for 1D6 turns; a strong wind halves that.",
  "Lasers and particle beam weapons do nothing when fired into or out of it. Every other weapon has +2 to hit into or out of it.",
  "Infantry cannot fire into, out of or through it, except at an adjacent target, and then at +2.",
  "Each smoke hex costs every unit the movement of heavy woods. Vehicles, and fighters that strafe, are affected as a 'Mech is.",
].join(" ");
