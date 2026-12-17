// What each special pilot ability (ASCE pp. 92-101, with errata v7.02) does, in our own words, for the play view; and which part of it the app
// works out. `applied` lists the numbers the app computes (the attack calculator in rules/as-spa.ts, the play state in rules/as-play.ts);
// everything else in an entry is a table-top procedure the player carries out, which `summary` reminds them of. No book text is copied.

export interface AsSpaInfo {
  /** Our own short statement of the rule. */
  summary: string;
  /** The numbers the app applies for it, as short phrases (empty: nothing is computed). */
  applied: string[];
  /** The player picks something for it: a range band, or a condition. */
  choice?: "range" | "condition";
}

export const AS_SPA_INFO: Record<string, AsSpaInfo> = {
  "animal-mimicry": { summary: "A four-legged unit pays 2 inches less per inch in ultra-heavy woods, ultra-heavy jungle and buildings, and in the Combat Phase may try to intimidate one enemy in sight within Medium range: 2D6 against 8 + its Skill - its Size. An intimidated unit loses 2 inches of Move and 1 TMM (down to 2 inches and 0) and attacks against the intimidator take +1, from this End Phase through the next.", applied: [] },
  antagonizer: { summary: "In place of its attack, the unit may try to enrage one enemy within Short range: 2D6 against 5 + its Skill. An enraged unit must close on the Antagonizer and may attack only it, from this End Phase through the next; it ends if the enemy begins a phase over 24 inches away or out of sight. No effect on aerospace units.", applied: [] },
  "blood-stalker": { summary: "Name one chosen enemy at the start of the game. Attacks on it take -1; attacks on any other enemy take +2, until it is destroyed. If the chosen enemy is out of sight or destroyed at the start of the Movement Phase, pick a new one.", applied: ["Target Number: -1 on the chosen enemy, +2 on any other"] },
  "cluster-hitter": { summary: "If the unit did not move, a successful attack with FLK, LRM or SRM deals 1 more damage.", applied: ["Damage +1 for a FLK, LRM or SRM attack after standing still"] },
  "combat-intuition": { summary: "If the force wins Initiative, the unit may move and make all its attacks in the Movement Phase, with the damage applied at once. Usable once every 3 turns.", applied: [] },
  "cross-country": { summary: "A ground vehicle may enter woods, rough, rubble and water up to 1 inch deep even if its type bars them, at double the cost a 'Mech would pay.", applied: [] },
  demoralizer: { summary: "In the Combat Phase the unit may try to intimidate one enemy in sight within Medium range: 2D6 against 8 + its Skill - its Size. An intimidated unit loses 2 inches of Move and 1 TMM (down to 2 inches and 0) and attacks against the Demoralizer take +1, from this End Phase through the next; it ends if the enemy begins a phase over 24 inches away or out of sight. No effect on aerospace units.", applied: [] },
  dodge: { summary: "Enemy physical attacks on the unit take +2.", applied: ["Target Number +2 for a physical attack against it"] },
  "dust-off": { summary: "On a landing or liftoff roll, the Inappropriate Landing Area modifier is +1 instead of +2.", applied: [] },
  "eagles-eyes": { summary: "Adds 2 inches to its probe abilities, gives it RCN, finds hidden units within 2 inches even through ECM, and adds +2 to avoid minefield attacks.", applied: [] },
  "environmental-specialist": { summary: "For one environmental condition chosen beforehand, the unit's extra Move costs from that condition drop by 2 inches (to 0) and its Target Number modifiers from it drop by 1 (to 0).", applied: [], choice: "condition" },
  "fist-fire": { summary: "A successful standard or melee physical attack adds half the unit's Short damage (rounded up). Not with Street Fighter, and not for charges or Death from Above.", applied: ["Physical damage + half Short damage (standard or melee)"] },
  "float-like-a-butterfly": { summary: "For each point bought, the player may make an opponent reroll one attack roll or critical effect roll against this unit. The second roll stands.", applied: [] },
  "forward-observer": { summary: "May spot for several artillery attacks on one target; when it also attacks, the indirect attacks it spots for do not take the +1 for the spotter attacking.", applied: ["Indirect attack it spots for drops the spotter-also-attacks +1"] },
  "golden-goose": { summary: "Air-to-ground strafing and striking attacks take -1, bombing -2.", applied: [] },
  "ground-hugger": { summary: "May make a double strafe (two strafe lines, at least 2 inches each, 10 inches in all) or a double strike in one pass; the attacks must lie along its flight path.", applied: [] },
  headhunter: { summary: "Knows which enemy units are command units, and gains +1 Initiative (up to +3) for each opposing command unit killed or disabled.", applied: [] },
  "heavy-lifter": { summary: "Counts external cargo one Size larger, and loses only 2 inches of Move for cargo more than 3 Sizes smaller than itself.", applied: [] },
  hopper: { summary: "Ignores the effects of the first MP hit (it still counts as a critical hit). It does not move a unit that is immobilised for another reason.", applied: ["Move and TMM: the first MP hit has no effect"] },
  "hot-dog": { summary: "Counts as one heat level lower and shuts down at heat 5, not 4. At heat 4 it loses 6 inches of ground Move and 1 TMM and attacks take +3, instead of shutting down.", applied: ["Heat counts one level lower for Move, TMM and the attack modifier"] },
  "human-tro": { summary: "With Concealing Unit Data in play, identifies any non-hidden unit within 12 inches. Once per game, may declare a weak-spot attack before rolling; if it hits, roll once on the critical table as well.", applied: [] },
  "iron-will": { summary: "Adds +2 to the roll to resist intimidation or enrage effects, and -2 to the target number for Morale checks.", applied: [] },
  "jumping-jack": { summary: "When the unit jumps, its attacker movement modifier is +1, not +2.", applied: ["Attacker jumped: +1 instead of +2"] },
  lucky: { summary: "For each point bought, once per scenario, reroll one failed attack roll or Control Roll. The second roll stands.", applied: [] },
  "maneuvering-ace": { summary: "Pays 1 inch less per inch in all woods and jungle. Aerospace units use +1 rather than +2 for atmospheric Control Rolls.", applied: ["Atmospheric Control Roll +1, not +2"] },
  marksman: { summary: "If the unit stood still, a successful weapon attack deals half damage (rounded down, at least 1), but a margin of success of 3 or more also makes an extra critical check, even through armor.", applied: ["Damage halved after standing still", "Extra critical check at margin 3+"] },
  "melee-master": { summary: "A successful physical attack of any kind adds damage equal to half the unit's Size (rounded up).", applied: ["Physical damage + half Size, rounded up"] },
  "melee-specialist": { summary: "Physical attacks take -1.", applied: ["Target Number -1 for a physical attack"] },
  "multi-tasker": { summary: "May attack two targets in the same Combat Phase with no extra modifier; each successful attack deals half its damage (rounded down, at least 1).", applied: ["Damage halved for each divided attack"] },
  "natural-grace": { summary: "Attacks as if it had a 360-degree arc (a hit from the rear still takes 1 extra damage) and pays 1 inch less per inch in ultra-heavy woods, ultra-heavy jungle and buildings.", applied: [] },
  "oblique-artilleryman": { summary: "Indirect and off-board attacks with ART take -1. Counter-battery fire misses by 1 still deal full damage, by 2 or 3 half, and by 4 or more none.", applied: ["Target Number -1 for an indirect artillery attack"] },
  "oblique-attacker": { summary: "Indirect IF attacks take -1, and may be made with no spotter, but then take +2 in place of every spotter modifier.", applied: ["Target Number -1 for indirect IF; +2 with no spotter, replacing the spotter terms"] },
  "range-master": { summary: "Pick one range band other than Short or Horizon: attacks in it take -2, and attacks at Short take +2.", applied: ["Range modifier: -2 in the chosen band, +2 at Short"], choice: "range" },
  "ride-the-wash": { summary: "Airborne: atmospheric Control Roll modifiers drop from +2 to 0. An aerospace fighter tailing another at Short range may forgo its attack to force a second Control Roll at +3.", applied: ["No +2 on atmospheric Control Rolls"] },
  sandblaster: { summary: "A standard weapon attack by a unit that has AC, FLK, IATM, LRM, SRM or TOR deals 1 more damage, 2 more at Short range. Not for aerospace units.", applied: ["Damage +1 (+2 at Short) for a standard attack with a missile or autocannon special"] },
  "shaky-stick": { summary: "Attacks on the airborne unit from ground-based units take +1.", applied: [] },
  sharpshooter: { summary: "If the unit stood still and the attack succeeds by 3 or more, it makes an extra critical check even through armor, and still deals full damage.", applied: ["Extra critical check at margin 3+"] },
  slugger: { summary: "By spending 2 extra inches in woods, jungle, rubble or a building, the unit finds a weapon and may make physical attacks as if it had MEL (no effect if it already has MEL).", applied: [] },
  sniper: { summary: "Range modifiers at Medium, Long and Extreme become +1, +2 and +3 (Short and Horizon unchanged). No effect on IF or ART attacks.", applied: ["Range modifier: +1 Medium, +2 Long, +3 Extreme (not for IF or ART)"] },
  "speed-demon": { summary: "Ground units (VTOLs and WiGE too) get 2 more inches of Move and 4 more when sprinting, with no change to TMM. Aerospace units count Thrust as 1 higher.", applied: ["Move +2 inches, sprint +4", "Thrust +1"] },
  "stand-aside": { summary: "May move through enemy units for 1 extra inch, with no damage; also ignores the Zone of Control command ability.", applied: [] },
  "street-fighter": { summary: "If an enemy in base contact would attack first, the unit may strike first at +1: its Short damage plus its physical damage in one attack, resolved before the enemy's. Two Street Fighters cancel out.", applied: [] },
  "sure-footed": { summary: "Gets 2 more inches of Move on a turn spent entirely on pavement or ice (4 more if sprinting), and -2 on its Control Roll when skidding.", applied: [] },
  swordsman: { summary: "On a successful physical attack using MEL, choose 1 extra damage or one extra critical check even through armor. Nothing without MEL.", applied: ["Physical damage +1 with MEL (or an extra critical check)"] },
  "tactical-genius": { summary: "If it is its side's command unit, the player may reroll a lost Initiative, once every 2 turns. With Battlefield Intelligence it counts as MHQ4.", applied: [] },
  "terrain-master-drag-racer": { summary: "A tracked or wheeled vehicle gets 4 more inches of Move on a turn spent entirely on pavement or ice (6 more if sprinting) and -2 on its skid Control Roll.", applied: [] },
  "terrain-master-forest-ranger": { summary: "Pays 1 inch less per inch in woods and jungle, heavy and ultra-heavy included (to 0), and attacks on it take +1 while it ends its move in woods or jungle.", applied: ["Target Number +1 when it stands in woods or jungle"] },
  "terrain-master-frogman": { summary: "Pays 1 inch less per inch of fully submerged movement (to 0).", applied: [] },
  "terrain-master-mountaineer": { summary: "Pays 1 inch less per inch for level changes, climbing, rough and rubble (to 0).", applied: [] },
  "terrain-master-nightwalker": { summary: "Ignores darkness modifiers with no searchlight needed.", applied: ["No darkness modifier"] },
  "terrain-master-sea-monster": { summary: "Pays 1 inch less per inch in water (to 0). Attacks on it take +1 while it stands in water 1 to 2 inches deep, and it ignores the +1 underwater modifier when attacking.", applied: ["Target Number +1 when it stands in water 1 to 2 inches deep", "No underwater attacker modifier"] },
  "terrain-master-swamp-beast": { summary: "Pays 1 inch less per inch in swamp (to 0), ignores bogging down in mud or swamp, and attacks on it take +1 while it stands in mud or swamp.", applied: ["Target Number +1 when it stands in mud or swamp"] },
  "weapon-specialist": { summary: "A standard weapon attack that misses by exactly 1 deals half damage (rounded down, at least 1).", applied: ["Half damage on a miss by 1"] },
  "wind-walker": { summary: "Ignores the +2 atmospheric Control Roll modifier and gets -1 on every landing and liftoff roll.", applied: ["No +2 on atmospheric Control Rolls"] },
  zweihander: { summary: "A successful standard or melee physical attack deals 1 more damage (not charges or Death from Above), on top of MEL or TSM.", applied: ["Physical damage +1 (standard or melee)"] },
  "light-horseman": { summary: "Beast-mounted infantry get 2 more inches of Move and pay 1 inch less per inch in woods and rough terrain (to 0).", applied: [] },
  "heavy-horse": { summary: "Beast-mounted infantry deal 1 more damage on any successful attack against a unit in base contact.", applied: ["Damage +1 against a unit in base contact"] },
  "foot-cavalry": { summary: "Foot infantry get 2 more inches of Move, pay 1 inch less per inch in woods, jungle, rough, rubble and buildings, and halve level-change costs.", applied: [] },
  "urban-guerrilla": { summary: "Attacks on the infantry unit take +1 and deal 1 less damage while it stands in a building, rough, rubble or paved terrain. Once per urban scenario it may spawn a second infantry unit in the End Phase.", applied: ["Target Number +1 against it", "Damage -1 against it in buildings, rough, rubble or paved terrain"] },
};
