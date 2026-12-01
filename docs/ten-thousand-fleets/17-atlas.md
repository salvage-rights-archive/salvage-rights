# Atlas — the universe map

Status: **built, 2026-12-01**. The third subtile under Ten Thousand Fleets, after Tacticalis and Roleplay. It is a
data-driven SVG map of the charted universe, a chart per system, a chart per body, and the infodex that sits beside
them. Everything on it is either a name the serial states or is marked **proposal**.

- Routes: `/ten-thousand-fleets/atlas/home`, `…/system?id=<system>`, `…/body?system=<system>&body=<body>`.
- Data: `packages/family-ten-thousand-fleets/src/data/galaxy.ts`.
- Pages: `src/ui/AtlasHomePage.tsx`, `AtlasSystemPage.tsx`, `AtlasBodyPage.tsx`; map maths in `src/ui/gmap.ts`.

## 1. Why a subtile and not a page

The map is the naval layer's board. Tacticalis fights on a hex map of one engagement; the atlas is the map one scale
up — where fleets come from, what a system can supply, and which lane they have to cross to get there. Making it its
own subtile means the naval game can be built on top of it without moving the map, and the Tacticalis and Roleplay
tiles are untouched.

## 2. The data

```ts
GalaxySystem {
  id, name, x, y,                 // chart coordinates on a 1000 × 640 plate — a diagram, not a projection
  polity,                         // imperium | singularity | naxir | pirate | contested
  starClass,                      // the same star table the ground maps use (terrain.ts)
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

Sixteen systems, twenty-two bodies, eighteen lanes. The names come from `11-setting-reference.md` §1–§3 — Terra,
Vidako, Zurah, Mikaboshi, Karelia, Teegarden's Star, Proxima Centauri, Proxima Virginis, Morena, Tau Ceti, Ha'veth,
Shaii'veth, Bian, Shamballa, Ranarsalr and Senja's Kuiper Belt — and the sites from §3 (Auctoritas Station, Fleet
Station Chel, San Teodoro, Silk City, Sargasso City, Nightside City, the Shamballa compound). Three entries are
marked `proposal`: Luna's sensor net, Wai's Anchorage at Ha'veth, and the Sabran seat on Teegarden b.

Nothing is invented to fill a page. A body the story does not populate has an empty site list, and its chart says so
in as many words.

## 3. Interaction

- **Galaxy map.** Drag to pan, wheel to zoom about the cursor, buttons for zoom in/out and recentre. Zoom is clamped
  0.6×–6×. Panning is clamped to half the plate, so the map cannot be lost. Every system is a focusable
  `role="button"` with its polity and body count in the accessible name, so the map is usable without a mouse; Enter
  or Space opens it.
- **Infodex.** A filter by polity and one card per system: star class, body count, gate, blurb, chapter, and a link to
  each body.
- **System chart.** The star at the centre, each body on its own orbit at a radius derived from its `orbit` figure,
  each body a focusable button that opens its chart. Below it, the body list with radius, gravity, day, atmosphere,
  population and strategic value.
- **Body chart.** An equirectangular plate — longitude across, latitude up — with a graticule and a pin per site at the
  latitude and longitude in the data. Below it, the site list with kind, position and chapter.

Deep links are query strings, not path segments, so a system or a body can be linked from anywhere (a campaign note, the
RPG, a future fleet roster) without the host gaining nested routes.

## 4. The naval hook

`strategic` is the seam. Each body that a fleet could use carries a supply figure 0–6, whether a hull can be repaired
there, and a one-line reason:

| Body | Supply | Yard | Why |
| --- | --- | --- | --- |
| Terra | 6 | yes | Imperial core; full repair |
| Vidako | 4 | yes | Academy world; escorts only |
| Morena | 5 | yes | Fortified core world |
| Tau Ceti IV | 2 | no | Contested: supply falls while the hive is in the system |
| Ha'veth Giant | 4 | no | Fuel skimming, no repair |
| Wai's Anchorage (proposal) | 2 | yes | Patches a carrier, slowly |
| Shamballa | 4 | yes | Corporate yard; drones, not Imperial hulls |
| Ranarsalr / Senja | 1 | no | Pirate anchorages; fuel at a price |

(Lanes carry a kind as well — `gate`, `trade`, `military` — which is the graph the naval layer will path along.)

The naval game has not been written yet, so nothing reads these numbers. They are a contract, not a rule: a campaign
turn can spend supply and Requisition, and a hull out of supply is how a fleet gets stranded. The lane graph plus the
supply figures is enough for a first strategic layer — move a squadron along lanes, spend supply at each stop, roll
for a Na'xir interception in contested systems.

## 5. Tests

- `data/galaxy.test.ts` — unique ids, systems inside the plate, every body with a blurb and an orbit in range, lanes
  that name real systems with no duplicates, supply in 0–6, lookup by system and by body alone, orbit ordering.
- `ui/gmap.test.ts` — the zoom anchor stays under the cursor, clamping at both ends (and returning the same object
  once it cannot move), pan clamping, screen↔plate conversion round-trip, orbit points inside the maximum radius,
  latitude/longitude projection at the corners.
- `ui/atlas.test.tsx` — sixteen system buttons, a click navigating to that system's chart, the zoom control changing
  the readout, the polity filter narrowing the infodex, a system chart opening a body, and both "not charted" paths.

## 6. What is not done

- **The naval game itself.** No squadrons, no movement, no interception. The data and the map are ready for it.
- **Real phone hardware.** The plate is 22 rem tall below 640 px and every system is a 16 px target inside a pannable
  SVG; it has not been measured on a handset.
- **An actual star map.** Positions are diagrammatic. A real projection would need distances the story never gives.
- **Search across the infodex.** The filter is by polity only; a name search is the obvious next step once the body
  count grows.
