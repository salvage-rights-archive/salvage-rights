// How the equipment picker sorts equipment into groups. The groups are derived from each row's id, not assigned row by row:
// a row's id stem (its id without `-is`/`-clan`, and without `ammo-` for ammunition) is tested against the patterns below, in
// order, and the first that matches names its group. A row that matches none falls to OTHER_GROUP. Ammunition is grouped by the
// weapon family it feeds, so it has its own, shorter list. Plain data: nothing here runs. The wording of the labels is ours.

export interface GroupRule {
  id: string;
  label: string;
  /** Tested against the id stem; whole hyphen-separated words, so `ac` matches `ultra-ac-5` and not `chaff`. */
  match: RegExp;
}

const words = (list: string): RegExp => new RegExp(`(^|-)(${list})(-|$)`);

/** The groups for everything that is not ammunition, in the order the picker lists them (and the order the patterns are tried,
 * except that the picker lists weapons first: see GROUP_ORDER). */
export const EQUIPMENT_GROUPS: GroupRule[] = [
  { id: "infantry", label: "Conventional infantry weapons", match: words("inf|underwater") },
  { id: "mech-turret", label: "BattleMech turrets", match: words("battlemech-turret-shoulder|battlemech-turret-head|battlemech-turret-quad") },
  { id: "vehicle", label: "Vehicle equipment", match: words("turret|vehicular-jump-jets|mast-mount|flotation-hull|limited-amphibious|fully-amphibious|dune-buggy|vacuum-sealing|drone-carrier-control-system|combat-vehicle-escape-pod|trailer-hitch|smart-robotic-control-system|off-road-chassis|armored-chassis|advanced-fire-control|vtol-jet-booster|vtolam-jet-booster|tandem-rotor|mobile-field-base|minesweeper|additional-crew|amphibious-equipment|dune-buggy-equipment|snowmobile-equipment|coolant-system|vehicle-jump-jets|mobile-hq|drone-carrier-package|drone-remote-equipment|drone-sensor-equipment") },
  { id: "capital", label: "Capital weapons", match: words("heavy-rapid-fire-npc|naval-rail-gun|npdc-heavy|npdc-medium|npdc-light|leviathan-capital-missile|yamato-cannon|capweapon-aimer|overheater|200cm-hellbore|subspatial-wave-cannon|autocanon-400|elf-cannon|flanka|nac|nl|n-ppc|n-gauss|mass-driver|killer-whale|killer-whale-t|white-shark|white-shark-t|barracuda|barracuda-t|ar-10-launcher|kraken-t|screen-launcher|light-scc|medium-scc|heavy-scc|scl-1|scl-2|scl-3|piranha|stingray|swordfish|manta-ray") },
  { id: "battlearmor", label: "Battle armor equipment", match: words("ba") },
  { id: "artillery", label: "Artillery", match: words("naval-gun|crusader-sphere|arrow-iv|arrow-vi|thumper|sniper(?!-rifle)|long-tom|cruise-missile-50|cruise-missile-70|cruise-missile-90|cruise-missile-120") },
  { id: "industrial", label: "Industrial equipment", match: words("hand-held-weapon|backhoe|chainsaw|combine|dual-saw|pile-driver|mining-drill|rock-cutter|spot-welder|nail-rivet|wrecking-ball|salvage-arm|sprayer|fluid-suction|lift-hoist|ladder|bridgelayer|remote-sensor-dispenser|searchlight|ejection-seat|tracks|wheels|environmental-sealing|bulldozer|field-kitchen|mash|dumper|paramedic-equipment|quarters|seating|lifeboat|escape-pod|extended-fuel-tank|communications-equipment|communications-fire-direction-equipment|cargo|external-stores-hardpoint|manipulator|refueling-drogue") },
  { id: "pilot-interface", label: "Cockpit and pilot interfaces", match: words("cockpit-cooler|battlemech-air-conditioning|dual-cockpit-seat|dual-combat-cockpit|damage-interrupt-circuit|direct-neural-interface-modification|sldf-advanced-neurohelmet-mech|sldf-advanced-neurohelmet-fighter|enhanced-imaging-interface|battlemech-neural-interface-unit") },
  { id: "large-craft", label: "Large-craft systems", match: words("assault-boarding-hatch|quantum-jump-engine|bopper-transit-drive|naval-c3-computer|dropshuttle-bay|docking-collar-post-boom|docking-collar-pre-boom|sldf-sds-jammer-system|wob-super-jump-drive|dragons-breath-launch-system|sds-drone-control-system|caspar-ii-control-system|autonomous-tactical-analysis-computer|direct-tactical-analysis-control-system|sds-self-destruct-system|improved-shielded-aerospace-srcs|mobile-hpg|ground-mobile-hpg|small-ncss|large-ncss|naval-tug-adaptor") },
  { id: "carrying", label: "Carrying and transport equipment", match: words("structural-bracing|hospital-equipment|sensor-comm-gear|drone-carrying-bay|scout-sensors|rescue-pod|foot-infantry-carrier|jump-infantry-carrier|loading-equipment|passenger-compartment|passenger-bay|medical-bay|magnetic-clamp|vdc|compartment-infantry|bay-vehicle-light|bay-vehicle-heavy|bay-vehicle-super-heavy|bay-mech|bay-fighter|bay-small-craft|bay-infantry-foot|bay-infantry-jump|bay-infantry-motorized|bay-infantry-mechanized|bay-protomech|bay-battle-armor-4|bay-battle-armor-5|bay-battle-armor-6") },
  { id: "actuators", label: "Actuator enhancement", match: words("aes-arm|aes-leg") },
  { id: "stealth", label: "Stealth and signature systems", match: words("enigma-cloaking-device|fear-factor|shadowcamo-paint|chameleon-lps|null-signature-system|void-signature-system|stealth-cloak") },
  { id: "command", label: "Command consoles and modules", match: words("cockpit-command-console|collapsible-command-module|remote-drone-command-console") },
  { id: "defensive", label: "Defensive equipment", match: words("blow-chunks-armor|armor-plate|chain-drape|smoke-launcher|ams|case|shield|laser-anti-missile|pds|armored-component|canister-armor|modular-armor|armored-motive-system|harjel|harjel-ii|harjel-iii|full-head-ejection-system|aquatic-survival-system") },
  { id: "heat", label: "Heat and movement equipment", match: words("aquamech-propulsion|icewind-cooling|heat-sink|jump-jet|jump-pack|mechanical-jump-booster|partial-wing|umu|supercharger|masc|tsm|triple-strength|super-cooled|coolant|laser-insulator|lam|conversion-gear|ground-effect-jump-jets") },
  { id: "electronics", label: "Electronics and targeting", match: words("fire-degradation-circuit|modular-weapon-integration|aircraft-tracking-computer|cypher-communications-system|outrider-recon-gear|hls-unit|gunnery-targeting-equipment|c3|c4|comnet|ecm|probe|imager|tag|cews|electronic-warfare|recon-(?:camera|pod)|remote-sensor|remote-sensors|apollo|targeting-computer|long-range-targeting|short-range-targeting|variable-range-targeting|anti-aircraft-targeting|multi-trac|enhanced-satellite-uplink|artemis|viral-jammer|chaff|drone-operating-system|alcyone|blue-saviour|recon-drone|spider-drone|athena-fcs") },
  { id: "aerospace", label: "Bombs and aerospace equipment", match: words("paveway-lgb|bomb|bay-door|look-down-radar|flight-deck|helipad|landing-deck|service-refueling-arm") },
  { id: "special", label: "Anti-personnel and special weapons", match: words("fire-blossom-small|fire-blossom-large|pdlm|aies|boom-mines|meltdown-self-destruct|force-hypercharge-module|mk-19p|daisy-cutter|booby-trap|machine-gun|machine-gun-array|a-pods|b-pods|grenade|demolition-charge|mine|mine-dispenser|taser|fluid-gun|m-pod") },
  { id: "physical", label: "Physical weapons", match: words("torso-scabbard|ram-kick|ram-fist|mech-drill|vehicle-ram|katana-ii|apocalypse-battle-guard|electric-shock-upgrade|fusion-torch|flamer-sword|chaos-factor-beam-saber|holy-avenger|melee|claws|battleclaw-mk4|mace|lance|talons|hatchet|spear|sword|retractable-blade|chain-whip|myomer-whip|flail|spikes|ram-plate|vibroblade") },
  { id: "missile", label: "Missile weapons", match: words("apollo-elite-amm-iv|tsunami-anti-ship-missile|particle-projection-torpedo|anti-protomech-missile|micro-missile-launcher-5|firebolt-missile-launcher|big-bad-boa|fusillade|lrm|srm|srt|lrt|mrm|mml|atm|rocket-launcher|narc|thunderbolt|mortar") },
  { id: "energy", label: "Energy weapons", match: words("atom-displacement-wave|lightning-blaster|hfmla|medium-naval-ion-cannon|event-horizon-cannon|hellfire-photon-torpedo|thermal-nuclear-fusion-cannon|armageddon|energy-extractor|recoil-mk-1-1|heavy-pulsar-cannon|ion-cannon|decapitating-sword-particle-cannon|heavy-toaster|ion-beam|pulse-cannon|mech-disruptor|stunner|field-blaster|arctic-beam-cannon|laser|ppc|plasma|flamer|tsemp|emp|binary|blazer|bombast|coil|centurion|capacitor|chemical") },
  { id: "ballistic", label: "Ballistic weapons", match: words("support-weapon-mount|arcblast-siege-cannon|ac|haac|rac|lb|gauss|rail-gun|captain-railgun|hedgehog|rifle|rotary|ultra|magshot|advanced-ammunition-feed|mech-buster|antimatter-cannon|mech-needler|chain-gun|gatling-gun|shotgun|ragnarok-cannon|macro-quark-beam|the-one|antimater-canon|quick-cannon|annihilator-autocannon|vulcan-fury") },
];
export const OTHER_GROUP = { id: "other", label: "Other equipment" };

/** Ammunition, by the weapon family it feeds. The stem is the id without `ammo-`. */
export const AMMO_GROUPS: GroupRule[] = [
  { id: "ammo-other", label: "Ammunition: machine guns, flamers and other", match: words("support-weapon-mount|plasma|chemical|flamer|machine-gun|mg|nail-rivet|fluid-gun|taser|ams|c3-remote-sensor-launcher|pds|tear-gas|remote-sensor-dispenser") },
  { id: "ammo-artillery", label: "Ammunition: artillery", match: words("naval-gun|crusader-sphere|arrow-iv|arrow-vi|thumper|sniper(?!-rifle)|long-tom|artillery|air-defense-arrow|inferno-iv|active-iv|vibrabomb-iv|cruise-missile-50|cruise-missile-70|cruise-missile-90|cruise-missile-120") },
  { id: "ammo-missile", label: "Ammunition: missile", match: words("hyper-velocity-lrm|amber-missile|arctic-srm|probe-lrm|apollo-elite-amm-iv|tsunami-anti-ship-missile|particle-projection-torpedo|anti-protomech-missile|micro-missile-launcher-5|firebolt-missile-launcher|big-bad-boa|fusillade|lrm|srm|srt|lrt|mrm|mml|atm|narc|thunder|thunderbolt|inferno|swarm|swarm-i|semi-guided|harpoon|artemis|mortar|streak|rocket|spitfire|beehive") },
  { id: "ammo-ballistic", label: "Ammunition: ballistic", match: words("arcblast-siege-cannon|ac|haac|rac|lb|gauss|rail-gun|captain-railgun|hedgehog|rifle|rotary|ultra|magshot|armor-piercing|flechette|precision|fragmentation|boosted|mech-buster|antimatter-cannon|mech-needler|chain-gun|chaff-gun|gatling-gun|shotgun|ragnarok-cannon|macro-quark-beam|mk-19p|the-one|quick-cannon|annihilator-autocannon|vulcan-fury") },
];
export const AMMO_OTHER_GROUP = { id: "ammo-other", label: "Ammunition: machine guns, flamers and other" };

/** The order the picker lists the groups in. */
export const GROUP_ORDER: string[] = ["battlearmor", "infantry", "vehicle", "mech-turret", "capital", "energy", "ballistic", "missile", "artillery", "physical", "special", "electronics", "aerospace", "stealth", "command", "defensive", "carrying", "actuators", "heat", "industrial", "ammo-ballistic", "ammo-missile", "ammo-artillery", "ammo-other", "other"];
