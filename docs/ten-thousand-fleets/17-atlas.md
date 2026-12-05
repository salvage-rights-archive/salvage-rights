# Atlas — the universe map

Status: **built and re-based on the real sky, 2026-12-01**. The third subtile under Ten Thousand Fleets, after
Tacticalis and Roleplay. It is a data-driven SVG map of the charted universe, a chart per system, a chart per body, and
the infodex that sits beside them. Every system is anchored to the real star David's canon post names for it, and the
map draws that star's catalogue position.

- Routes: `/ten-thousand-fleets/atlas/home`, `…/system?id=<system>`, `…/body?system=<system>&body=<body>`.
- Data: `packages/family-ten-thousand-fleets/src/data/galaxy.ts` (fiction) and `src/data/stars.ts` (the sky).
- Pages: `src/ui/AtlasHomePage.tsx`, `AtlasSystemPage.tsx`, `AtlasBodyPage.tsx`; screen↔plate maths in `src/ui/gmap.ts`,
  astronomy in `src/rules/astro.ts`.
- Catalogue build: `scripts/build-starfield.mjs`.

## 1. Why a subtile and not a page

The map is the naval layer's board. Tacticalis fights on a hex map of one engagement; the atlas is the map one scale up —
where fleets come from, what a system can supply, and which lane they have to cross to get there. Making it its own
subtile means the naval game can be built on top of it without moving the map.

## 2. The data

```ts
GalaxySystem {
  id, name, starId,               // starId points into data/stars.ts; the map uses that star's real position
  polity,                         // imperium | singularity | naxir | pirate | contested
  gate, blurb, chapter?,
  bodies: CelestialBody[]
}

CelestialBody {
  id, name, kind,                 // planet | moon | gas-giant | station | belt | asteroid | ringworld | hive
  orbit,                          // 0–1 of the chart radius
  radiusKm, gravityG?, dayHours?, atmosphere, population?,
  blurb, proposal?,
  sites: AtlasSite[],             // id, name, kind, lat, lon, note, chapter?
  strategic?: { supply, yard, note }
}
```

Twenty-six systems, forty-one bodies, twenty-eight lanes, plus three ringworlds that have no host star and therefore no
place on the plate. The fictional layer comes from the setting reference and David's system post; the positions and
distances are real.

### The canon list, as charted

| System | Host | Distance | Worlds named | Note |
| --- | --- | --- | --- | --- |
| Terra | Sol | 0 ly | Earth, Mars, Luna, Europa | imperial core |
| Proxima Centauri | Proxima Centauri | 4.25 ly | Proxima Centauri II | Cardona dukes |
| Proxima Virginis | Ross 128 | 11 ly | Ross I | New Albion capital, Emonstones |
| Tau Ceti | Tau Ceti | 11.9 ly | Tau Ceti IV | Van Itter |
| Karelia | GJ 1061 (Beaivi) | 12 ly | Karelia II, III | Fjellner |
| Luyten's Star | Luyten's Star | 12.35 ly | Luyten I, II | |
| Teegarden's Star | Teegarden's Star | 12.5 ly | Teegarden I, II | Xiao |
| Morena | GJ 1002 | 15.8 ly | Morena I, II | |
| Shaii'veth | *unknown* (charted at Gliese 581) | 20.3 ly | Shaii'veth Prime | LeShaii home world |
| Hadiqa | Gliese 667 C | 23 ly | Hadiqa II | triple star |
| Wolf 1069 | Wolf 1069 | 31.2 ly | Wolf I | capital Amarok City |
| Bian | Gliese 12 | 39.7 ly | Bian B | Void Skimmer's battle |
| Mikaboshi | TRAPPIST-1 | 40.66 ly | TRAPPIST-1 IV, V, VI | Ashitomi-Solaris |
| Ha'veth | LHS 1140 | 49 ly | LHS 1140 b | ocean world, LeShaii |
| Alu | TOI-700 | 101.4 ly | Alu III, IV | Alu'kan |
| Dusk | LP 890-9 | 105 ly | Dusk II | |
| TOI-715 | TOI-715 | 140 ly | TOI-715 I | Yoruba dukes; system unnamed |
| Aristan | K2-3 | 143 ly | Aristan III | Kazak |
| K2-72 | K2-72 | 217 ly | K2-72 IV | system unnamed |
| Carmine | Kepler-1649 | 303 ly | Carmine II | the Singularity's seat; Shamballa, and the venue of the tournament chs 136–144 describe |
| Vidako | Kepler-296 | 720 ly | Vidako IV, V | binary; academy |
| Hyperborea | Kepler-186 | 579 ly | Hyperborea V | |
| Ranarsalr | Kepler-1652 | 822 ly | Ranarsalr I | RHI |
| Gaia | Kepler-1229 | 875 ly | Gaia I | |
| Zurah | Kepler-62 | 982 ly | Zurah IV, V | silk trade; ch. 87's "three hundred and one parsecs from the core worlds" is the same distance; **Zurah V reaches orbit by Lofstrom loop rather than an elevator** (ch. 90) |
| Senja | Kepler-442 | 1,196 ly | Senja I | Indonesian; the far edge |

Three entries are marked `proposal`: Luna's sensor net, Wai's Anchorage at Ha'veth, and the Sabran seat on Teegarden b.
Every body the catalogue knows is present, inhabited or not: Sol carries all eight planets, the main belt, Ceres and
the major moons; the exoplanet hosts carry the planets their discovery papers give them (TRAPPIST-1's seven,
Kepler-186's five, Kepler-62's five, Kepler-296's five, and so on). An uninhabited world gets an empty site list and a
line saying nothing is charted there — it is never dropped from the chart because nobody lives on it.

Nothing is invented to fill a page: a body the story does not populate has an empty site list, and its chart says so.

## 3. The projection

Stars are converted from J2000 equatorial coordinates to galactic Cartesian, with `x` toward the galactic centre, `y`
toward `l = 90°` and `z` toward the north galactic pole. The plate plots `x`/`y` with the SVG y flipped, so bearings are
true: Barnard's Star lands at `l ≈ 31°`, Proxima at `l ≈ 313.9°`, which is where the catalogues put them.

Distance is **logarithmic**, because the chart runs from Ross 128 at 11 light years to Senja at 1,196. `mapPoint` keeps
the bearing from the in-plane vector and sets the radius to `104 · ln(1 + d/10)` pixels: 11 ly sits 79 px from Sol,
40 ly 151 px, 300 ly 358 px, 1,196 ly 498 px — inside the 520 px half-plate. A linear plate would have put every near
system inside one pixel. Rings mark 10, 30, 100, 300 and 1,000 ly.

A top-down plate cannot show height, so the system card and the system chart state how far the star sits above or below
the galactic plane: LHS 1140 is 48.9 ly out but almost under the south pole, which is why it draws near the centre.

The 8,187 plotted stars go down as three stroked paths — one per brightness band, each a run of zero-length segments
with a round cap — rather than 8,000 SVG circles. The whole plate is three path nodes and 1,981 DOM nodes, so panning
and zooming stay cheap. `vector-effect: non-scaling-stroke` keeps the dots visible when the plate is drawn at a third
of its size on a phone.

## 4. Interaction

- **Galaxy map.** Drag to pan, wheel to zoom about the cursor, **two-finger pinch to zoom** (anchored between the
  fingers, 0.6×–6×), buttons for zoom in/out and recentre, panning clamped to half the plate. Every system is a focusable `role="button"` whose accessible name carries the
  star, polity and body count; Enter or Space opens it. Labels are HTML in screen space, culled greedily so no two
  overlap, because SVG text at plate scale would be four pixels tall on a phone.
- **Uncharted stars.** Any dot that is not a system is a catalogued star, and clicking one opens a card with its
  catalogue designation (HIP, then HD, then Gliese, then its HYG row), position, distance, magnitude, spectral type,
  constellation, galactic `l`/`b` and height over the plane — and nothing else. No system, no worlds, no polity is
  invented for it; the card says so in as many words. The dots are paths, not elements, so the click is resolved
  against a 24-unit grid of their plate positions (`ui/fieldIndex.ts`) rather than by hit-testing SVG nodes.
- **Infodex.** Filter by polity and one card per system: host star, distance, spectral type, height above the plane,
  body count, gate, blurb, chapter, and a link to each body.
- **System chart.** The star at the centre with its catalogue facts, each body on its own orbit at a radius from its
  `orbit` figure, each body a focusable button. The chart scrolls sideways on a phone rather than shrinking to labels
  under nine pixels. Below it, the body list with radius, gravity, day, atmosphere,
  population and strategic value.
- **Body chart.** An equirectangular plate — longitude across, latitude up — with a graticule and a pin per site at the
  latitude and longitude in the data, and the site list below.

Deep links are query strings, not path segments, so a system or a body can be linked from a campaign note or the RPG
without nested routes.

## 5. The sky, and where it comes from

- **HYG v4.1** (Hipparcos + Yale Bright Star + Gliese), CC BY-SA 4.0: every star inside 55 ly down to magnitude 11.5,
  plus anything inside 20 ly however faint, primaries only. 613 of the 632 named-table entries are HYG.
- **The far sky**, 55 to 1,200 ly: 7,555 more HYG primaries, banded by brightness so the density reads evenly on a
  logarithmic plate — magnitude 9 out to 100 ly, 7.5 to 200, 6.5 to 400, 5.9 to 700 and 5.5 to 1,200. HYG holds
  85,646 primaries in that volume, which no map can draw; these bands keep the bright stars that would actually be
  visible at each range and are kept as flat `[ra, dec, ly, magnitude]` quads in `src/data/deepfield.ts`.
- **NASA Exoplanet Archive**, `pscomppars` table (Gaia parallaxes, ICRS J2000): the nineteen faint host stars HYG does
  not reach — Kepler-1649/186/296/62/442/1229/1652, K2-3, K2-72, TOI-700, TOI-715, LP 890-9, Wolf 1069, Gliese 12,
  Gliese 667 C, GJ 1061, LHS 1140, TRAPPIST-1, Teegarden's Star.
- Only factual fields — position, distance, magnitude, spectral type, constellation — are kept, in a 632-entry table
  generated by `scripts/build-starfield.mjs`. The database itself is not shipped. Provenance and licence are recorded
  in `THIRD_PARTY.md`.

Which real star a fictional world orbits is our reading of David's list, stated in the table above and in the UI.
**Distances are canon**: `CANON_DISTANCE_LY` in `galaxy.ts` carries the figures from his post, and they win wherever
the catalogue parallax disagrees (Kepler-296: the post says 720 ly, Gaia's parallax gives 545 ly — the plate and the
system chart use 720, and the star card says so). Only Terra and Shaii'veth, for which the post gives no figure, fall
back to the measured distance.

## 6. The naval hook

`strategic` is the seam. Each body a fleet could use carries a supply figure 0–6, whether a hull can be repaired there,
and a one-line reason:

| Body | Supply | Yard | Why |
| --- | --- | --- | --- |
| Terra | 6 | yes | Imperial core; full repair |
| Morena I | 5 | yes | Fortified core world |
| Vidako IV | 4 | yes | Academy world; escorts only. Classified a **death world** — a classification the local dukes dispute for the sake of tourism and investment (ch. 11) |
| Carmine II | 4 | yes | Corporate yard; drones, not Imperial hulls |
| Tau Ceti IV | 2 | no | Contested: supply falls while the hive is in the system |
| Ha'veth | 4 | no | Ocean world: food and water, no yard |
| Wai's Anchorage (proposal) | 2 | yes | Patches a carrier, slowly |
| Ranarsalr / Senja | 1 | no | Frontier anchorages; fuel at a price |

Lanes carry a kind as well — `gate`, `trade`, `military` — which is the graph a naval layer will path along. Nothing
reads these numbers yet; they are a contract, not a rule.

## 7. Tests

- `data/stars.test.ts` — the table is generated and sorted, Sol first, every star inside the plate at the logarithmic
  radius, the manual hosts present, RA in degrees not hours (Barnard's Star at `l ≈ 31°`).
- `rules/astro.test.ts` — galactic coordinates against the catalogue, bearings preserved under the log projection,
  1,194 ly inside the plate, 11 ly still tens of pixels out, spectral-class reading.
- `data/galaxy.test.ts` — unique ids, every system on a catalogued star, every body with a blurb and an orbit in range,
  lanes that name real systems with no duplicates, supply in 0–6, lookup by system and by body alone, orbit ordering.
- `ui/gmap.test.ts` — zoom anchor stays under the cursor, clamping, pan clamping, screen↔plate round-trip, orbit points
  inside the maximum radius, latitude/longitude corners.
- `ui/fieldIndex.test.ts` — the grid finds the star under a click, prefers the nearer of two, respects its reach and
  searches across cell boundaries.
- `ui/atlas.test.tsx` — twenty-six system buttons, the gate marks, a click navigating to that system's chart, the zoom
  readout, the polity filter, a system chart opening a body, and both "not charted" paths.

## 8. What is not done

- **The ringworlds are not on the map.** Stellar Abyss, Indigo Nebula and Nova Expanse are named without a host star, so
  they sit in the infodex as entries rather than as plotted megastructures. Ch. 89 sets an entire chapter on Stellar Abyss and still names no star for it, which is the pattern holding rather than a gap being closed.
- **Two systems have no name.** K2-72 and TOI-715 are charted under their star designation until David names them.
- **Shaii'veth's star is unknown.** It is charted at Gliese 581 because the earlier draft did; the system card marks it
  as our reading. Every other system is on the star the canon post names.
- **Shaii'veth is not a Na'xir world.** Its row used to read "Na'xir home"; ch. 91 makes it the LeShaii home
  world that still stands, and ch. 93 has the Imperium admit it does not know where the Na'xir come from, so the
  label was corrected rather than kept.
- **The naval game itself.** No squadrons, no movement, no interception.
- **Real phone hardware.** Verified at 390 px in a desktop browser, not on a handset.
- **Search across the infodex.** The filter is by polity only.
- **The tournament's nine arenas are not on the map.** Ch. 144 fixes the count — fights "across nine different
  arenas and dueling grounds, each a different environment" — but names none of them, so they cannot be given
  coordinates. Shamballa is charted as the venue; the arena list waits on the chapters.
- **K2-155d is not charted, and the ruling is not to hand-edit it in.** The expedition's world, where the
  entity came from and which ch. 143 places under quarantine, is named but has no entry in the sky data. The
  star table is generated by `scripts/build-starfield.mjs`, and K2-155 is in neither HYG nor the nineteen faint
  hosts the generator carries, so a hand-written row would be overwritten by the next build. The chart waits on
  a generator run that adds the host, not on an edit to `stars.ts`.
- **Height on the plate.** The map is a top-down projection; `z` is reported in text, never drawn.
