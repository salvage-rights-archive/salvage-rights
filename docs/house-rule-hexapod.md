# House rule: the hexapod (six-legged 'Mech)

**The six-legged 'Mech and its game mechanics are Thunder's idea.** Thunder posted it on the Solaris7
forum on 2 August 2020 ("6 Legged mechs"). If you use this rule, please credit Thunder.

- Original thread: http://solaris7.com/thread/6-legged-mechs/
- Internet Archive copy: https://web.archive.org/web/20260516075618/http://solaris7.com/thread/6-legged-mechs/

We link the thread rather than copy it. Game mechanics are not copyrightable, so the rules below restate
Thunder's mechanics in our own words. Thunder's fluff is Thunder's, so the fluff in the app is our own,
written in Technical Readout style. The fixes where a rule left a gap, and the Alpha Strike and Aces
rules, are ours too.

The entry sits in Thunder's bay (Fan TROs > Archaeology-TRO > Solaris7 > Thunder > 6 Legged mechs).
The rules below keep Thunder's letters. Where we filled a gap or made a choice, the line starts with
**Ours:**. The app reads them from `packages/family-battletech/src/data/hexapod.ts`.

In the app the body is called **Hexapod (six-legged)**. It is Fan-made, so every Classic edition offers it
on the Fan-made (Custom) rules level.

## Classic BattleTech

- **What it is.** A BattleMech or IndustrialMech with six legs and no arms: a front, a middle and a rear
  pair. **Ours:** the post gives no year, so it takes the quad's (prototype 2460, production 2470).
- **Construction (E, N, L).** Build it as a quad with a middle pair of legs. Each leg has 6 slots with
  the hip and the upper leg, lower leg and foot actuators. Each leg has the internal structure of an
  *arm* for the 'Mech's weight, and twice that as its armor limit. Structure weighs the usual amount.
  Leg equipment goes where a quad's may, in any of the six legs. **Ours:** standard structure weight
  (Thunder's own plan; rule N also floated +10 percent). Rule L (12-slot legs) is left out, as Thunder
  expected to drop it.
- **Leg weapons (O).** Front legs fire forward only. Middle legs fire forward, or rearward if marked
  rear-firing when built. Rear legs fire rearward only.
- **Height (A).** One level tall, as a vehicle is. It never takes partial cover from terrain (rule M is
  the exception), and Depth 1 water submerges it. **Ours:** what 1 level tall means for line of sight,
  cover and water.
- **Level changes (C).** Up to 3 levels a hex, each change 1 MP cheaper: 1 level costs nothing extra,
  2 levels cost 1 MP, 3 levels cost 2 MP.
- **Prone and standing (B).** Dropping prone and standing up cost no MP. **Ours:** standing still takes the
  Piloting Skill roll whenever a quad would make one.
- **Attack direction (D).** Use the vehicle attack direction diagram, so more attacks hit its sides.
- **Hit locations (F).** Roll on the quad's column of the 'Mech hit table. A result that names an arm or a
  leg hits a leg on that side: roll 1D6 (1-2 front, 3-4 middle, 5-6 rear). Apply -1 to that roll for an
  attack from the front and +1 for one from the rear. **Ours:** the same roll picks the leg for any
  other table that names a limb (kick, punch, fall).
- **Damage transfer (G).** Damage past a destroyed leg goes into the side torso on that side. **Ours:**
  a destroyed side torso takes the front leg on its side with it, as on a quad.
- **Prone above the attacker (M).** A prone hexapod in a higher level than its attacker counts as in
  partial cover: +1 to hit, and a leg result strikes the terrain. An arm result still goes to the leg
  roll. **Ours:** we spelled out partial cover as the books do.
- **Piloting Skill rolls and lost legs (H, I).** -2 to every Piloting Skill roll until it has lost two
  legs. **Ours:** for every other lost-leg effect, half its destroyed legs (rounded down) count as a
  quad's: two lost legs are one quad leg.
- **Jettisoning a leg (J).** In the End Phase it may jettison one leg with an actuator critical hit. The
  leg is destroyed with all it holds, no damage transfers, and its actuator penalties go. It counts as a
  lost leg for rule I. **Ours:** the End Phase, and the leg counting as destroyed.
- **Falling (K).** A fall from a failed Piloting Skill roll does half damage, rounded up. Any other fall
  (off a cliff, through a building) does full damage.

## Alpha Strike and Aces

Alpha Strike has no hit locations or Piloting Skill rolls, so only the rules that touch its own systems
carry over. The converter gives the card the **HEX** special (our code, not a printed one).

- **Height (A).** 1" (one level) tall, as a vehicle is. Terrain 1" high hides it instead of giving partial
  cover, and water 1" deep submerges it.
- **Level changes (C).** It may climb or drop one level more than a 'Mech may, and pays 1" less of Move
  for each level change.
- **Hull down (B).** Going hull down costs 2" of Move, as a quad pays.
- **Motive hits (I).** Its spare legs absorb the first MP critical hit it takes in a game. Later ones apply
  as usual.

## What the app does with it

- The 'Mech editor, the checks, the cost and the record sheet with its six-legged paper doll build it.
- The Classic map board plays rules A (no partial cover), B, C, D, F, G, H, I, K, M and O. Rule J
  (jettison) is left to the players: mark the leg destroyed.
- Alpha Strike and Aces cards carry HEX. The table applies the hull down cost and the first MP hit.
- MegaMek has no six-legged body, so the app will not download a hexapod for MegaMekLab: the button is
  replaced by a note saying why.
