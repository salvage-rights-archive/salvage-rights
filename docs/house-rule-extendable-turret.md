# House rule: the extendable turret

**The extendable turret and its game mechanics are Thunder's idea.** Thunder posted it on the Solaris7
forum on 3 August 2020, in the "6 Legged mechs" thread. If you use this rule, please credit Thunder.

- Original thread: http://solaris7.com/thread/6-legged-mechs/
- Internet Archive copy: https://web.archive.org/web/20260516075618/http://solaris7.com/thread/6-legged-mechs/

Thunder gave the mechanics: the turret's weapons fire as though one level higher, the 'Mech is fired on
as though that location stood one level higher, under partial cover only a location the attacker can see
can be hit, and the turret weighs 20 percent of its weapons and takes 2 critical slots. The wording below,
the fixes where a rule left a gap (marked **Ours:**), the fluff and the Alpha Strike and Aces rules are
ours. The app reads them from `packages/family-battletech/src/data/extendable-turret.ts`.

## Classic BattleTech

- **A. What it is.** A mast that lifts a group of weapons one level above the 'Mech. Fan-made, for
  BattleMechs and IndustrialMechs of any body, Inner Sphere or Clan, in every edition. **Ours:** from 3060.
- **B. Construction.** In the head or a torso; 2 critical slots; 20 percent of the weapons it holds, rounded
  up to the half ton. Its weapons sit in the same location and are linked to it in the editor. Ammunition
  stays in ordinary slots and does not count. One per location; no split weapons. Price 10,000 C-bills a
  ton; no Battle Value of its own. **Ours:** the rounding, the locations, the limit, the price and the BV.
- **C. Raising and lowering.** It starts lowered. At the end of the 'Mech's movement its player says
  raised or lowered; it stays so until the 'Mech next moves. A prone 'Mech cannot raise it, and a fall
  lowers it. **Ours:** all of the timing.
- **D. Firing while raised.** The turret's weapons trace line of sight and fire as though the 'Mech stood
  one level higher, in the arc of their location. **Ours:** keeping the location's arc.
- **E. Being fired on.** Attackers trace line of sight to the turret's location as though it stood one
  level higher. An attacker that sees only the turret may still fire, with the partial cover modifier.
  In partial cover only a location the attacker can see can be hit. **Ours:** the partial cover modifier.
- **F. Critical hits.** A hit on either slot jams it as it is, raised or lowered. Its weapons still fire.
  **Ours:** all of it.

## Alpha Strike and Aces (all ours)

- **The card.** Convert as a unit without the turret and add **XTUR** (Extendable Turret, unofficial) by
  hand; the converter does not add it yet.
- **Play.** At the end of its movement the unit raises or lowers the turret. Raised, it counts as 1" taller
  for line of sight both ways. An attack that has line of sight only because of the turret deals half
  damage (rounded down, minimum 0*), and the target gets the partial cover modifier. A weapons critical
  hit jams the turret as it is.

## What the app does with it

- The 'Mech editor offers it at the Fan-made level. Add it, then open each weapon's Actions and choose
  the turret under "is in". The checks, the weight, the cost and the record sheet follow.
- The Classic map board plays rules C to F. Pick the 'Mech in its turn and press **Raise turret** or
  **Lower turret**; a raised turret shows as a mast on the token. Moving or falling lowers it unless it is
  jammed, and a placed unit starts with it lowered.
- **Ours, the board's reading of "one level higher":** the board's line of sight is flat (a building, cliff,
  cave or third woods hex blocks it whatever the levels). A raised turret sees over any hex whose ground is
  no higher than the ground its 'Mech stands on; with raised turrets at both ends, the higher ground counts.
  A shot that needs the shooter's turret fires a turret weapon only. A shot that sees only the target's
  turret takes +1 for partial cover, and any hit on another location misses.
- MegaMek has no extendable turret, so the app will not download a 'Mech that mounts one for MegaMekLab.
