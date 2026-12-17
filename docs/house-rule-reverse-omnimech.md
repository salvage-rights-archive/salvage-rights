# House rule: the reverse OmniMech

**The reverse OmniMech is Pleiades Mechworks' idea.** We only put it into rules and built it into the
app, so that others can use it. If you use this rule, please credit Pleiades Mechworks.

An OmniMech swaps its weapons and keeps its engine. A reverse OmniMech does the opposite. Its
weapons are fixed, and the engine comes out through the back as one pack, jump jets and heat
sinks included. Fit the big engine for a ground fight, or a smaller one with jump jets for a
city.

It comes from the Sparrow post by Pleiades Mechworks (u/PleiadesMechworks) on r/NormalBattletech,
CC BY-NC 4.0. The post tells the story and prints two record sheets and two prices. It gives no
rules, so the Salvage Rights Archive Team wrote these to fit what the post says.

This house rule is optional. It is Fan-made, never OFFICIAL, and offered in the current editions
only. Any player can build a 'Mech with it: set the rules level to Fan-made in the editor and
tick Swappable power packs.

Code: `packages/family-battletech/src/rules/power-packs.ts` (building) and
`packages/family-battletech/src/maps/options/reverse-omnimech.ts` (play).

## 1. What comes from the post and what is ours

| Point | From the post | What we filled in |
| --- | --- | --- |
| What swaps | An engine and its own jump jets, as one pack | Torso heat sinks, UMUs and a supercharger go with it |
| Rear armor | "Had to be compromised" | The limit of a third of the internal structure |
| Jumping | "Slightly more difficult to manoeuvre", a learning curve | +1, and three games to learn it |
| Price of a pack | 546,000 and about 750,000 C-bills | The formula that gives both figures |
| Who swaps it | The 'Mech's support staff, in the field | The time it takes |

The Sparrow's two sheets fit every one of these limits with nothing to spare on the rear armor.

## 2. Building one

**Which 'Mechs.** Any BattleMech of up to 100 tons. Not an OmniMech, IndustrialMech, FrankenMech,
superheavy, Land-Air 'Mech or QuadVee.

**The frame.** Everything that isn't in the pack is the frame, and it never changes: tonnage,
structure, armor, cockpit, type of gyro, weapons, ammunition and equipment, each in its own
critical slots.

**The pack.** A pack is:

- the engine;
- every jump jet and UMU, and any supercharger, all of which must sit in the torsos;
- the heat sinks in the torsos, outside the engine. A heat sink in an arm, a leg or the head
  belongs to the frame, and every pack uses it. So does other cooling gear, such as a Radical Heat
  Sink System.

All the packs of a 'Mech have the same type of engine (standard, XL and so on) and the same type
of heat sink. Ratings and numbers may differ.

**Every pack must work.** Build the 'Mech with each pack in turn. Each time it must be legal:
weight, critical slots, heat sinks, jump limits. A pack may leave the 'Mech under its tonnage, and
the spare weight is wasted. The gyro is trimmed to the engine fitted, so use the gyro weight for
that engine's rating.

**The hatch.** The pack comes out through the rear torso plates, so they can't be thick. The rear
armor of each torso may not be more than a third of that torso's internal structure, rounded down.

| Tons | Center torso, rear | Side torso, rear |
| --- | --- | --- |
| 20 | 2 | 1 |
| 30 | 3 | 2 |
| 50 | 5 | 4 |
| 75 | 7 | 5 |
| 100 | 10 | 7 |

## 3. Price and Battle Value

The 'Mech costs what it would with the installed pack built in. There is no OmniMech surcharge.

Each further pack costs (engine + jump jets and other drive gear + the heat sinks it brings) x
(1 + tons / 100). Heat sinks are priced as for any 'Mech, so the first ten single ones are free.

| Sparrow pack | Parts | x 1.3 | The post says |
| --- | --- | --- | --- |
| Ground, 210 engine | 420,000 | 546,000 | 546,000 |
| Jump, 180 engine and 6 jets | 576,000 | 748,800 | "a staggering 750,000" |

The whole Sparrow package, the SPA-1G with the jump pack beside it, comes to 3,169,140 C-bills.
The post says over 3 million.

Battle Value is worked out for the pack fitted in that game, and the spare adds nothing.

## 4. Playing one

**Choose before the game.** Each side picks its packs when it picks its units, the way it would
pick an OmniMech's configuration. A pack can't be swapped during a game.

**Jumping.** The pack's jump jets push on the pack and not on the frame. In a turn in which the
'Mech jumped, add +1 to every Piloting Skill Roll it makes. A pilot who has played three games in
the 'Mech has learned it and drops the +1. On the map board this is a play option, off until a
table switches it on.

**Damage.** Engine hits, jump jet hits and heat sink hits in the pack go out with the pack. Gyro
hits and everything else stay with the frame. A 'Mech destroyed by engine hits can walk again with
a fresh pack if its frame survived.

## 5. Between games

A swap needs a tech team and something to lift the pack: a 'Mech bay, a repair vehicle or a 'Mech
with hands.

| Where | Time |
| --- | --- |
| 'Mech bay or mobile field base | 60 minutes |
| In the field | 120 minutes |

No roll is needed if the frame's torsos are sound. If a torso has internal damage, the hatch is
bent: repair it first.

A pack weighs what its engine, jets and heat sinks weigh, and has to be carried by something.

## 6. Alpha Strike and Aces

Convert the 'Mech once with each pack. Each card is its own, with its own Move and Point Value.
Choose the card before the game. The +1 isn't used there, since these games have no Piloting Skill
Roll for a jump.

## 7. What the app does

- The editor builds and checks every pack, prices each one, and swaps them.
- The record sheet names the pack fitted and has a button for each pack.
- The map board and the Alpha Strike converter offer the 'Mech once for each of its packs.
- A MegaMek file holds the fitted pack only, and the export says so.
- Swap times and the three games are for the players to keep.
