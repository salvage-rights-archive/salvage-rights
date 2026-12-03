# Ten Thousand Fleets — terrain and map tiles

Status: proposal, 2026-11-30. Companion to [`RULES.md`](../../packages/family-ten-thousand-fleets/RULES.md) and
[`01-game-design.md`](01-game-design.md). The data tables behind this plan are in
`packages/family-ten-thousand-fleets/src/data/terrain.ts`; the plan covers what has to be *decided and drawn*
before the table has maps to play on.

## 1. What a tile has to answer

A player needs three things from a map: where a unit can stand, what is between it and the enemy, and what the
light is doing. Every tile therefore carries the same record, whether it is printed or drawn on a screen:

| Field | Why it is on the tile |
| --- | --- |
| Terrain type | Sets cover, movement cost and whether line of sight is blocked |
| Star class | Sets the colour and quality of the light, and therefore how far a unit can see and be seen |
| Time of day | Day, dusk or night; night costs a band of visibility without sensors |
| Elevation or depth | A ridge, a rooftop, a seabed: what can see over or under what |
| Water state | Shallow (crossable), deep (impassable to most ground units), or dry |
| Special feature | A bridge, a fuel dump, a landing pad: an objective hook, not a rule |

The first three are already modelled in code. Elevation, water state and special features are tile metadata for the
map layer; they do not change a unit's record.

## 2. The ground set

Nine terrain types, which is enough for a first box and keeps a table's reference card to one side.

| Terrain | Cover | MP per hex | Blocks sight | What it is for |
| --- | --- | --- | --- | --- |
| Countryside | +0 | 1 | No | The fast lane; almost nothing to hide behind |
| Rural | +1 | 1 | No | Fields, hedges, outbuildings; light cover with open lanes |
| Urban | +2 | 1 | Yes | Streets and blocks; hard cover, short sight lines, rubble as rough ground |
| Industrial | +2 | 2 | Yes | Tanks, gantries, pipework; cover for infantry, rough for vehicles |
| Hilly | +1 | 2 | Yes | Crest lines; hull-down positions and sight over low ground |
| Woody | +2 | 2 | Yes | Trees break sight at range and slow everything; infantry's ground |
| Mountainous | +2 | 3 | Yes | Passes and ridges; slowest ground, best cover |
| Shallow water | +0 | 2 | No | Crossable by 'Mechs and vehicles; infantry exposed and slow |
| Deep water | +0 | 4 | No | Impassable to most ground units; a map edge or a bridge decides the battle |

Two notes for the artists and the tile builder:

- **Cover is a target-number modifier, not a save.** A tile's cover adds to the attacker's number; a unit does not
  "stand in cover" as a separate state.
- **Deep water is a boundary, not a slow lane.** Treat it as impassable unless a scenario says otherwise (bridges,
  fords, amphibious units). The 4 MP figure exists so a hover or amphibious unit has a price, not so a 'Mech can wade.
- **Gravity is a scenario setting, not a tile.** Chel fights at just under a sixth of a g, and ch. 48 shows what that
  does to the ground game: a Tyro that pushes off to *run* instead rises **ten metres** and hangs there, comes down
  slowly enough to be shot at, and tumbles "like a skipping stone" when a near miss throws it. Three modifiers follow
  from a low-gravity surface rather than a new tile: a jump carries a unit up instead of forward, a fall takes long
  enough for everyone to shoot at it, and **missile range increases while direct-fire range does not** — Cassie opens
  the ch. 48 match at thirty-six kilometres for exactly that reason. Ch. 48 also fixes the limit of the fix: a Tyro has
  no thrusters and no chaff, so once it is off the ground it cannot steer or decoy.
- **Ch. 55 supplies the ambush ground the nine types cannot build.** A road cut through rising foothills: sheared rock
  faces "perhaps ten meters" high on both sides with wooded tops, and a road "only twenty four meters across". The
  heights give infantry cover and a firing line; the cut is a killing zone with a hard ceiling that stops flyers
  scattering. That is what a **defile** tile would be for, and it is recorded here as the argument for adding one in a
  later set rather than as a tenth type slipped into this one.
- **Ch. 68 supplies three Chel surfaces** the nine types cannot build either, each offered as a duel site and each with a rule the chapter states outright: the **Great Polar Fault**, a canyon over four hundred kilometres long and three deep, opened about forty years ago by a meteor strike and still unstable enough that the mining briefs think missiles might be banned on it, and narrow enough that "he'd basically have to get over it and aim straight down at you. No indirect fire"; the **Astra Resources bastnäsite mines**, shafts and pits a couple of hundred metres deep, tight enough that the fight becomes knife-range and nothing but a bunker-buster or a nuclear warhead reaches the bottom — and the commandant will not licence either; and **the Deeps**, gaps between huge rock faces exposed by a collapse a decade after Chel was assembled, unmapped, possibly running to the moon's core, where "who knows where the two of you end up" Ch. 75 is the choice made: Arc picks **the Deeps**, and has Pika send it to Radecki's second and to the commandant. His reasoning is the terrain's own — the Fault "still lets him fly above and take pot-shots down at me", the mines are "mapped—he could study the layout", and in the Deeps "he's going to be forced to get in close, and he can't plan ahead". Pika's counter-argument is that it is "the most dangerous option": nobody knows "just how far down those fissures go", and "you could both be trapped, and never come out". Arc answers "Yeah. Tell them." For a table the Deeps are a **counter-map** — the one surface where pre-game study buys nothing and the fight has to be run by contact.

## 3. The space set

| Terrain | Cover | MP per hex | Blocks sight | What it is for |
| --- | --- | --- | --- | --- |
| Open space | +0 | 1 | No | Range and thrust decide everything |
| Debris field | +1 | 1 | No | Light cover against sensors and missiles; Piloting check at high thrust |
| Asteroid field | +2 | 2 | Yes | Hard cover and collision risk; the ambush ground |
| Nebula | +2 | 1 | Yes | Blocks sensors beyond Short; no lock, no long-range fire without a scout |
| Planetary ring | +1 | 2 | Yes | Cover from above and below, none along the ring |
| Gravity well | +0 | 2 | No | Thrust spent holding orbit; a failed Piloting check drops a unit a band |

Ch. 53 supplies a real example the table should be able to build: the *Vitellius* fights a Na'xir fleet "on the
outskirts of the Tau Ceti system, in the star's extensive debris disk" — a debris field at fleet scale, with the
cover and the sensor noise the row already describes (`12-` §5).

Space needs one more decision before tiles are drawn: whether a fleet action is played on a **plane** (a hex mat,
ring and gravity well as terrain) or in **three dimensions** (dorsal and ventral arcs imply a volume). The record
model supports six arcs, but a flat mat can only show four of them honestly. Proposal for release one: flat mat with
the six arcs treated as four sides plus "above" and "below" markers. A true 3D map is a later digital feature.

## 4. Light: most suns are not yellow

This matters more for the digital map, but a printed tile should say what light it is under, because visibility and
colour are part of the setting. The distribution below is the ordinary main-sequence one, and it is deliberately not
"yellow by default".

| Class | Colour | Rough share | Light on the table |
| --- | --- | --- | --- |
| M | Red dwarf | ~76% | Dim red-orange, long shadows, muted colour, poor visibility at range |
| K | Orange dwarf | ~12% | Warm orange; the usual habitable light |
| G | Yellow dwarf | ~8% | The familiar yellow-white; uncommon, not the default |
| F | White | ~3% | Bright white, hard shadows, glare |
| A | Blue-white | ~0.6% | Cold and very bright |
| B | Blue | ~0.13% | Harsh blue, rare |
| O | Blue giant | ~0.003% | Blinding at close range |

**Vidako's own suns have names.** Ch. 71 gives them as **K'in**, orange, and **Neto**, red — a binary that makes the sea the wrong shade of green or blue to an eye raised under a single yellow star, while the whitecaps and the sound of the surf are exactly the same. The same chapter puts **Chel** in that sky as "a crescent-shaped sliver" overhead at night, so Chel is close enough to Vidako to show a disc: a body in the same sky, not a name on a distant chart.

Consequences for the plan:

- **Default tile light is M.** A box of tiles that is mostly yellow is wrong for this setting; the ordinary map is
  lit by a red or orange star.
- **The digital map tints from the star.** A renderer takes the star's colour, not a fixed daylight white, and shifts
  the terrain palette toward it. A red-dwarf jungle is not the same green as a G-star jungle.
- **Print carries the light in words, not ink.** A caption strip on each tile ("M — red dwarf, day") is enough;
  tinting whole print runs by star class multiplies the SKUs for little gain. If tinted tiles are wanted later, do it
  as an optional overlay pack, not the base set.
- **Dusk and night are tile states, not new art.** Dusk raises the defender's cover by one; night costs a band of
  visibility without sensors or illumination.

**Ch. 55 is the worked example of M-class light.** Ha'veth — LHS 1140 to the Imperium until the LeShaii joined —
orbits a red dwarf, and Arc's map of it reads as "distinctly unnatural": "every leaf, every bit of flora evolved to
drink in sunlight, was pitch black", blue and green "practically non-existent", and the sea fades "from a dark brown in
the deeps to a sort of light orange just offshore". That is the palette rule for a red-dwarf tile — black
vegetation, warm water, no green at all unless a scenario says otherwise — and it is why the renderer keys off the
star class rather than a fixed daylight white.

**Ch. 89 states the distribution in the narration.** "So many of the Imperium Stellarum's settled worlds orbited
red dwarf stars, or, perhaps, an orange sun at best, such as Vidako's K'in, one half of the binary pair. That sort
of light tended to make everything muddy and brown." The chapter then uses a yellow sun as the exception that
proves the palette: on Stellar Abyss "the blue of the sea and the sky were almost overwhelming". A G-class tile is
a deliberate contrast, not the default.

The sun's colour is also a cheap way to make two maps of the same terrain feel like different worlds, which is the
point of a setting with ten thousand fleets.

## 5. Scale: the open question the tiles depend on

The range bands run from 100 m to 40 km on the ground and from 100 km to a light-second in space. No single hex size
serves both ends of that.

Proposal: **two table scales**, with the same tiles used at either.

- **Tactical scale — 1 hex = 100 m.** Knife and close bands are playable; short range is 15 hexes. Good for duels,
  boarding actions and city fights.
- **Engagement scale — 1 hex = 1 km.** Short to extreme bands are playable; 40 km is 40 hexes. Good for combined
  arms and artillery.

A tile is therefore **scale-free art plus scale-specific rules text**. The printed tile carries no range numbers; the
reference card says what a hex is worth in the scenario. That keeps one box usable for both.

## 6. Map sizes and tile mix

First box, proposal:

- **Two 17×22-hex maps** (roughly A1 at 5 cm hexes), printed double-sided: one rural/urban side, one hilly/woody side.
  Two maps side by side give a 34×22 field, enough for a lance-scale engagement at tactical scale.
- **A space mat** 22×17 hexes, with ring, debris and gravity-well overlays rather than separate printed sheets.
- **Overlay pack**: bridges, fords, buildings, fuel dumps, landing pads, and objective markers. Overlays are cheaper
  than more base maps and let a scenario change without new art.

A workable tile mix for a generic ground map, by count: 35% countryside/rural, 20% urban/industrial, 20%
hilly/woody, 10% mountainous, 10% water, 5% special. A water-heavy or city-heavy scenario is an overlay or a second
map, not a different base box.

For the digital map, the same mix becomes a weighted random fill with a guaranteed passable route between
deployment zones. A map that cannot be crossed is not a map.

## 7. What the digital map needs from the data

The tile record is already the contract. A renderer needs, per hex: terrain id, elevation, water state, and the
scenario's star class and time of day. From those it can derive cover, movement cost, line of sight and the light
palette. No art asset is required for a first pass: flat colours per terrain, a hex grid, and a star-tinted light
gradient are enough to play on.

What is deliberately **not** in release one: a map editor, fog of war, destructible terrain, and 3D space. Those are
digital-game features, and the delivery plan keeps release one a workshop and play aid.

## 8. Open questions for David

1. Which worlds and star classes do the starter scenarios use? A name and a star class per world is enough to draw
   the first maps.
2. Are the biomes above the ones the setting actually has, or are there others (crystal deserts, ocean worlds,
   orbital habitats) that should replace some of them?
3. Does the setting play fleet actions on a plane or in a volume? That decides whether the space mat is a hex mat or
   a layered board.
4. Should a printed tile name its world, or stay generic so one box serves every world?
5. **Can a duel be fought in the Deeps** (ch. 75)? Arc chooses them and has the choice sent to Radecki's second and the commandant, on the grounds that the Fault lets a Kestrel shoot down from above and the mines are mapped enough to study. Ch. 68 has the commandant refusing to licence the mines' heavier weapons and ch. 41 requires the ground to be reasonable; nothing says the Deeps were accepted, or what an unmapped surface does to that rule. **Partly answered by ch. 77:** Naku brings Fletcher the word that it is "Duel site confirmed and approved by the commandant. It's The Deeps" — so the commandant does accept the ground Arc chose. What an unmapped site does to the "reasonable location" rule is untouched; the Radecki side reads the choice as "probably the worst option for us", with no map of the place "past the entrance", and argues tactics rather than law.


**The first chamber of the Deeps (ch. 82).** The whole formation is "a jumble of rocks that had settled into an only somewhat stable arrangement", still settling, with oddly shaped gaps where stone faces do not line up. The chamber the duel is fought in has **three entrances from the surface** and is the roomiest ground available: **nearly a hundred and thirty metres at its longest point**, "covering about two acres", and just over **thirty-six metres tall** — barely enough height for a thirty-metre Kestrel to fly, which is "practically knife fighting range for two mechs". Below it the fight becomes a chase through tunnels and crevices, where any turn can lead to a dead end. Ch. 82 has the duel actually beginning there, so the question of whether the Deeps can be fought in is answered by events as well as by the commandant's approval.

**Below the first chamber (ch. 83).** From outside, the Deeps are a **sinkhole**: the surface has collapsed into a roughly circular depression broken by cracks and crevices, with **three entrances** to the caverns, each large enough for a twenty-two-metre, fifty-five-ton mech. The duel works down through survey names — the sloped cavern Arc crosses first and leaves by **Exley Gap**, a crevice named for an explorer who went in and never came back; **Buried Mountain Cavern**, split by an enormous rock shaped like a rounded pyramid that gives cover on whichever side a pilot passes; and **Dead Man's Drop**, a shaft into a barely mapped maze of dead ends and shrinking crevices. In low light the machines see in monochrome outlines, and the fighting is inside about an acre and a half of sloped cavern before it drops. The whole site sits inside a **thirty-six-kilometre** closure (see `11-` §4), which Arc notes is "exactly the range of a short-range missile".

**The bottom of Dead Man's Drop (ch. 84).** The shaft's last fifty metres open into a chamber "shaped like a distorted diamond", and the fight's end happens in crevices tighter than the mechs: too tight for guided missiles, and tight enough that a heavy laser brings thousands of tons of rock down. Below that is a **yawning abyss** of unknown depth, where Arc suspects **Robin Exley** — the explorer the crevice is named for — met her end, and the Karabela falls into it when the duel ends. The lower Deeps are effectively unmapped; Arc flies out on Iceni's mapping rather than a survey. The rock is also a **signal problem**: ch. 85 has the mech's feed to the hangar breaking up as soon as Arc went into the second chamber, freezing and skipping at the drop, and returning only where there was "a lot less rock between them and the surface" — granite and basalt, Pika's word for it — so a subsurface map needs a comms rule as well as a movement one.

6. **How deep do the Deeps go, and what is under the abyss below Dead Man's Drop** (chs 83–84)? A duel has been fought down to passages too tight for guided missiles; below that is a drop of unknown depth, and the survey stops. A tile set for the Deeps needs a floor, and the story has not given one. **Partly answered by ch. 85:** Radecki's escape pod bounced off a rock face and fell "nearly two-thousand meters" to the floor of the fissure, so there is a floor at roughly that depth below the drop.

**Settled from the capture since this list was written.** Chel is an **artificial moon** — ch. 49's news broadcast calls it "the artificial moon of Chel", and ch. 60 repeats it when a cadet-crewed ship is routed from Pinnacle Station to Chel before the gate at L2. So Chel is a body in Vidako's sky and not a distant world of its own; who built it, and whether there are others, is not stated. Ch. 77 separately confirms that the commandant **approved the Deeps** as the duel's ground, which closes the first half of item 5.

Until these are answered, the tables in `src/data/terrain.ts` are the authority and the printed tiles stay generic.
