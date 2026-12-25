import type { ImageCredit } from "@salvage-rights/shared";
import tile from "./flatbed-salvage-tile.jpg";
import classic from "./classic-canyon-salvage.jpg";
import classicIcon from "./classic-icon.jpg";
import alphaStrike from "./alpha-strike-combined-arms.jpg";
import alphaStrikeIcon from "./alpha-strike-icon.jpg";
import aces from "./aces-dust-battle.jpg";
import acesIcon from "./aces-icon.jpg";
import acesQuartermaster from "./aces-empty-quartermaster.jpg";
import aerotech from "./aerotech-fighter-dropship.jpg";
import aerotechIcon from "./aerotech-icon.jpg";
import battlespace from "./battlespace-broken-warship.jpg";
import battlespaceIcon from "./battlespace-icon.jpg";
import emptyBay from "./empty-bay.jpg";
import gothic from "./gothic-skull-mech.jpg";
import gothicIcon from "./gothic-icon.jpg";
import fanTros from "./fan-tros-pages.jpg";
import fanTrosIcon from "./fan-tros-icon.jpg";
import nova from "./nova-combat-desert-salvo.jpg";
import novaIcon from "./nova-combat-icon.jpg";
import rpg from "./mechwarrior-rpg-bench-repair.jpg";
import rpgIcon from "./mechwarrior-rpg-icon.jpg";
import campaign from "./campaign-play-salvage-crew.jpg";
import campaignIcon from "./campaign-play-icon.jpg";
import succession from "./succession-wars-war-room.jpg";
import successionIcon from "./succession-wars-icon.jpg";
import fanUnits from "./fan-units.jpg";
import fanGear from "./fan-gear.jpg";
import fanRules from "./fan-rules.jpg";
import fanScenarios from "./fan-scenarios.jpg";
import fanFiction from "./fan-fiction.jpg";
import fanLore from "./fan-lore.jpg";
import fanArtComics from "./fan-art-comics.jpg";
import fanMaps from "./fan-maps.jpg";
import fanSites from "./fan-sites.jpg";
import solaris7Bays from "./solaris7-bays.jpg";

// Every picture in this folder has one entry here, and the test beside this file checks that none is missing. The
// Images page (About) lists the entries; the alt text and the manifest's artwork are made from them. The notice that
// goes with the files, and the terms of each tool, are in ./NOTICE.md.

type Entry = Omit<ImageCredit, "madeBy" | "tool" | "made">;

const TEAM = "Salvage Rights team";

/** A builder for the pictures one tool made on one date. */
function madeWith(tool: string, made: string): (entry: Entry) => ImageCredit {
  return (entry) => ({ madeBy: TEAM, tool, made, ...entry });
}

const dreamUp = madeWith("DeviantArt DreamUp", "on or before 2026-11-25");
const creen = madeWith("creen.ai", "2026-11-26");
const freegen = madeWith("freegen.app", "2026-11-26");
const nanoBanana = madeWith("Nano Banana 2", "2026-11-24");
const nanoBanana3 = madeWith("Nano Banana 3", "2026-12-23");
const freebuff = madeWith("Freebuff image generator", "2026-12-15");

const TILE_ICON = "Beside the game's name in the BattleTech tile on the landing page.";
const NOT_SHOWN = "Not shown on a page yet; kept for the game's own page.";

/** A DreamUp prompt, as DeviantArt saved it in the file name, which cuts it off after about 100 characters. */
const START_ONLY = { promptPartial: true } as const;

export const BATTLETECH_IMAGES: ImageCredit[] = [
  dreamUp({
    id: "family-tile",
    title: "BattleTech tile picture",
    file: "flatbed-salvage-tile.jpg",
    src: tile,
    alt: "A huge battered walking war machine riding a flatbed trailer through red desert dust, a crew member beside it and a truck behind.",
    appears: "The BattleTech tile on the landing page.",
    prompt: "1980s retro sci fi oil painting set in the battletech universe of a heavily combat damaged light ba",
    ...START_ONLY,
  }),
  dreamUp({
    id: "classic",
    title: "Classic BattleTech picture",
    file: "classic-canyon-salvage.jpg",
    src: classic,
    alt: "Two soldiers cutting up a squat walking war machine with a torch in a rocky canyon, tools scattered on the ground.",
    appears: "The top of the Classic BattleTech home page.",
    prompt: "cinematic sci fi book cover art battle worn mercenary war mech in a desert canyon heavy salvage to",
    ...START_ONLY,
  }),
  dreamUp({
    id: "classic-icon",
    title: "Classic BattleTech icon",
    file: "classic-icon.jpg",
    src: classicIcon,
    alt: "",
    appears: TILE_ICON,
    prompt: "cinematic sci fi book cover art battle worn mercenary war mech in a desert canyon heavy salvage to",
    ...START_ONLY,
    note: "Cut from the same original as the Classic BattleTech picture.",
  }),
  dreamUp({
    id: "alpha-strike",
    title: "Alpha Strike picture",
    file: "alpha-strike-combined-arms.jpg",
    src: alphaStrike,
    alt: "Two tall walking war machines, a tank, a truck and foot soldiers advancing through smoke across a ruined plain.",
    appears: "The top of the Alpha Strike home page, and its card on the Campaign play page.",
    prompt: "military sci fi concept art wide battlefield aftermath set in battletech but at large scale sleek",
    ...START_ONLY,
    note: "The same prompt as the Aces picture; a different result.",
  }),
  dreamUp({
    id: "alpha-strike-icon",
    title: "Alpha Strike icon",
    file: "alpha-strike-icon.jpg",
    src: alphaStrikeIcon,
    alt: "",
    appears: TILE_ICON,
    prompt: "military sci fi concept art wide battlefield aftermath set in battletech but at large scale sleek",
    ...START_ONLY,
    note: "Cut from the same original as the Alpha Strike picture.",
  }),
  dreamUp({
    id: "aces",
    title: "Aces picture",
    file: "aces-dust-battle.jpg",
    src: aces,
    alt: "A walking war machine and tanks in a dust storm, with soldiers on foot, under a heavy plume of smoke.",
    appears: "The top of the Aces home page, and its card on the Campaign play page.",
    prompt: "military sci fi concept art wide battlefield aftermath set in battletech but at large scale sleek",
    ...START_ONLY,
    note: "The same prompt as the Alpha Strike picture; a different result. A third-party watermark in the original's corner was cropped off.",
  }),
  dreamUp({
    id: "aces-icon",
    title: "Aces icon",
    file: "aces-icon.jpg",
    src: acesIcon,
    alt: "",
    appears: TILE_ICON,
    prompt: "military sci fi concept art wide battlefield aftermath set in battletech but at large scale sleek",
    ...START_ONLY,
    note: "Cut from the same original as the Aces picture.",
  }),
  dreamUp({
    id: "aerotech",
    title: "AeroTech picture",
    file: "aerotech-fighter-dropship.jpg",
    src: aerotech,
    alt: "A winged fighter craft flying beside a round, armoured spacecraft high above a cloudy planet.",
    appears: "The top of the AeroTech home page.",
    prompt: "hard sci fi space art upper atmosphere above a planet curve bulky industrial tug spacecraft using",
    ...START_ONLY,
  }),
  dreamUp({
    id: "aerotech-icon",
    title: "AeroTech icon",
    file: "aerotech-icon.jpg",
    src: aerotechIcon,
    alt: "",
    appears: TILE_ICON,
    prompt: "hard sci fi space art upper atmosphere above a planet curve bulky industrial tug spacecraft using",
    ...START_ONLY,
    note: "Cut from the same original as the AeroTech picture.",
  }),
  dreamUp({
    id: "battlespace",
    title: "BattleSpace picture",
    file: "battlespace-broken-warship.jpg",
    src: battlespace,
    alt: "A long, broken spaceship adrift in orbit above a planet, trailing wreckage, with small craft among the debris.",
    appears: "The BattleSpace card on the AeroTech home page.",
    prompt: "hard sci fi space art upper atmosphere above a planet curve heavily damaged warship in orbit with",
    ...START_ONLY,
  }),
  dreamUp({
    id: "battlespace-icon",
    title: "BattleSpace icon",
    file: "battlespace-icon.jpg",
    src: battlespaceIcon,
    alt: "",
    appears: "Not shown on a page yet.",
    prompt: "hard sci fi space art upper atmosphere above a planet curve heavily damaged warship in orbit with",
    ...START_ONLY,
    note: "Cut from the same original as the BattleSpace picture.",
  }),
  dreamUp({
    id: "gothic",
    title: "Gothic picture",
    file: "gothic-skull-mech.jpg",
    src: gothic,
    alt: "A spiked, skull-faced walking war machine standing over a fanged beast under a blood-red sky.",
    appears: "The top of the Gothic pages.",
    prompt: "dark grimdark gothic sci fi art set in battletech gothic with a menacing war mech with ornate cathe",
    ...START_ONLY,
  }),
  dreamUp({
    id: "gothic-icon",
    title: "Gothic icon",
    file: "gothic-icon.jpg",
    src: gothicIcon,
    alt: "",
    appears: TILE_ICON,
    prompt: "dark grimdark gothic sci fi art set in battletech gothic with a menacing war mech with ornate cathe",
    ...START_ONLY,
    note: "Cut from the same original as the Gothic picture.",
  }),
  freebuff({
    id: "fan-tros",
    title: "Fan TROs picture",
    file: "fan-tros-pages.jpg",
    src: fanTros,
    alt: "A desk lamp lights a stack of binder-clipped technical readout sheets with machine sketches, beside a small weathered model of a walking war machine on a cluttered workshop bench.",
    appears: "A band at the top of the Fan TROs page, on a wide screen.",
    prompt:
      "1980s retro sci-fi painted book cover art: a cluttered salvage workshop bench with a stack of worn binder-clipped technical readout sheets and blueprints, a small painted model of a custom battle machine beside them, desk lamp glow, warm rust, cream and teal tones, cinematic, no text, no logos, no readable lettering.",
    note: "Cropped from 3:2 to 4:3 and resized.",
  }),
  freebuff({
    id: "fan-tros-icon",
    title: "Fan TROs icon",
    file: "fan-tros-icon.jpg",
    src: fanTrosIcon,
    alt: "",
    appears: TILE_ICON,
    prompt:
      "Square painted icon, 1980s retro sci-fi style: a single worn technical readout binder with a simple stamped emblem of a walking war machine on its cover, resting on a scratched metal desk, warm rust and cream tones, bold simple shapes that read small, no text, no logos, no readable lettering.",
    note: "Made as its own square picture and resized to 128 by 128.",
  }),
  creen({
    id: "nova-combat",
    title: "Nova Combat picture",
    file: "nova-combat-desert-salvo.jpg",
    src: nova,
    alt: "A huge four-limbed walking war machine firing missile salvos from both shoulder pods across a desert canyon, seen past a soldier's weapon.",
    appears: NOT_SHOWN,
    prompt:
      "A cinematic, first-person ground-level perspective looking across a vast, arid rocky desert canyon at a massive 70-ton BattleMech",
    ...START_ONLY,
  }),
  creen({
    id: "nova-combat-icon",
    title: "Nova Combat icon",
    file: "nova-combat-icon.jpg",
    src: novaIcon,
    alt: "",
    appears: TILE_ICON,
    prompt:
      "A cinematic, first-person ground-level perspective looking across a vast, arid rocky desert canyon at a massive 70-ton BattleMech",
    ...START_ONLY,
    note: "Cut from the same original as the Nova Combat picture.",
  }),
  freegen({
    id: "mechwarrior-rpg",
    title: "MechWarrior RPG picture",
    file: "mechwarrior-rpg-bench-repair.jpg",
    src: rpg,
    alt: "A grease-stained technician in a leather jacket, magnifier lenses down, soldering a circuit board while another mechanic passes him a wrench, the legs of a giant war machine behind them.",
    appears: "The top of the MechWarrior RPG home page.",
    prompt:
      "Tight over-the-shoulder close-up of a rugged sci-fi salvage technician in a worn leather vest over a sweat-stained jumpsuit, squinting through flipped-down magnifying lenses while soldering",
    ...START_ONLY,
    note: "Photographed from the screen, so the picture was cropped to the image area and shrunk.",
  }),
  freegen({
    id: "mechwarrior-rpg-icon",
    title: "MechWarrior RPG icon",
    file: "mechwarrior-rpg-icon.jpg",
    src: rpgIcon,
    alt: "",
    appears: TILE_ICON,
    prompt:
      "Tight over-the-shoulder close-up of a rugged sci-fi salvage technician in a worn leather vest over a sweat-stained jumpsuit, squinting through flipped-down magnifying lenses while soldering",
    ...START_ONLY,
    note: "Cut from the same original as the MechWarrior RPG picture.",
  }),
  creen({
    id: "campaign-play",
    title: "Campaign play picture",
    file: "campaign-play-salvage-crew.jpg",
    src: campaign,
    alt: "A salvage crew with cranes and flatbed haulers stripping a fallen, one-armed walking war machine at sunset on a smoking battlefield, a command tent with glowing maps and a grounded drop ship behind.",
    appears: "The top of the Campaign play page.",
    prompt: "Classic 1980s sci-fi painted book cover art, retro-futuristic military logistics and battlefield salvage scene",
    ...START_ONLY,
  }),
  creen({
    id: "campaign-play-icon",
    title: "Campaign play icon",
    file: "campaign-play-icon.jpg",
    src: campaignIcon,
    alt: "",
    appears: TILE_ICON,
    prompt: "Classic 1980s sci-fi painted book cover art, retro-futuristic military logistics and battlefield salvage scene",
    ...START_ONLY,
    note: "Cut from the same original as the Campaign play picture.",
  }),
  creen({
    id: "succession-wars",
    title: "Succession Wars picture",
    file: "succession-wars-war-room.jpg",
    src: succession,
    alt: "An overhead view of a war-room table with a glowing star map split into red, blue, green, purple and yellow territories, small walking war machine figures, hex counters and red arrows on the contested borders, with ledgers, brass dividers, dice and a mug of coffee around it under a desk lamp.",
    appears: NOT_SHOWN,
    prompt: "Overhead angled perspective of a grand-strategy sci-fi war room table during an interstellar galactic campaign",
    ...START_ONLY,
  }),
  creen({
    id: "succession-wars-icon",
    title: "Succession Wars icon",
    file: "succession-wars-icon.jpg",
    src: successionIcon,
    alt: "",
    appears: TILE_ICON,
    prompt: "Overhead angled perspective of a grand-strategy sci-fi war room table during an interstellar galactic campaign",
    ...START_ONLY,
    note: "Cut from the same original as the Succession Wars picture.",
  }),
  nanoBanana({
    id: "empty-bay",
    title: "Empty repair bay",
    file: "empty-bay.jpg",
    src: emptyBay,
    alt: "An empty repair bay: steel scaffolding either side, overhead cranes with hooks and a grabbing claw, and hoses coiled on a bare floor.",
    appears: "The Classic BattleTech home page, under Your 'Mechs, while no 'Mech is saved.",
  }),
  creen({
    id: "aces-quartermaster",
    title: "Aces quartermaster",
    file: "aces-empty-quartermaster.jpg",
    src: acesQuartermaster,
    alt: "A weary quartermaster in grease-stained coveralls checking a lit clipboard beside a workbench of tagged salvaged parts, while mechanics with torches strip a battered walking war machine next to a round dropship in a dusty hangar.",
    appears: "The Aces home page, while no Aces card and no campaign is saved.",
    prompt: "Classic 1980s sci-fi painted book cover art, retro-futuristic military logistics and salvage depot scene",
    ...START_ONLY,
  }),
  nanoBanana3({
    id: "fan-units",
    title: "Fan units picture",
    file: "fan-units.jpg",
    src: fanUnits,
    alt: "Five walking war machines of different sizes and colours lined up in a salvage yard at dusk, under gantry cranes.",
    appears: "The Units tile on the Fan TROs page.",
    prompt: "A row of five mismatched walking war machines of different sizes parked in a salvage yard at dusk, each painted by a different owner, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-gear",
    title: "Fan gear picture",
    file: "fan-gear.jpg",
    src: fanGear,
    alt: "Big gun barrels and clusters of missile tubes, each with a paper tag, on a riveted steel workbench in a repair shed.",
    appears: "The Gear tile on the Fan TROs page.",
    prompt: "A workshop bench covered with oversized cannon barrels, missile tubes and ammunition drums, tagged and laid out for inspection, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-rules",
    title: "Fan rules picture",
    file: "fan-rules.jpg",
    src: fanRules,
    alt: "An open spiral notebook of hexagon sketches on a scratched steel table, with dice, a mechanical pencil and a small metal war machine.",
    appears: "The Rules tile on the Fan TROs page.",
    prompt: "A worn open notebook with hexagon sketches, dice and a mechanical pencil on a scratched steel table, small metal robot miniature beside it, unreadable scribbles, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-scenarios",
    title: "Fan scenarios picture",
    file: "fan-scenarios.jpg",
    src: fanScenarios,
    alt: "Officers in a field tent leaning over a round table where a glowing map of hills shows small walking war machines.",
    appears: NOT_SHOWN,
    prompt: "Commanders leaning over a glowing tabletop terrain map with small machine markers in a dark field tent, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-fiction",
    title: "Fan fiction picture",
    file: "fan-fiction.jpg",
    src: fanFiction,
    alt: "A pilot sitting on the foot of a giant war machine at night, reading a paperback by the light of a lantern.",
    appears: "The Fiction tile on the Fan TROs page.",
    prompt: "A pilot sitting on the foot of a giant war machine at night, reading a battered paperback by lantern light, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-lore",
    title: "Fan lore picture",
    file: "fan-lore.jpg",
    src: fanLore,
    alt: "An old historian holding a lantern to a cracked war machine pilot's helmet in a glass case, in a vaulted library hung with banners.",
    appears: "The By creator tile on the Fan TROs page.",
    prompt: "A dusty archive hall with faded banners, a cracked war machine helmet in a glass case and an old historian with a lamp, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-art-comics",
    title: "Fan art and comics picture",
    file: "fan-art-comics.jpg",
    src: fanArtComics,
    alt: "A drawing desk under a lamp, with inked comic pages of a walking war machine, brushes, ink and pinned sketches.",
    appears: "The Fanzines tile on the Fan TROs page, until it has a picture of its own.",
    prompt: "An artist's drawing desk with blank comic panels and ink sketches of a giant robot, brushes and a warm desk lamp, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-maps",
    title: "Fan maps picture",
    file: "fan-maps.jpg",
    src: fanMaps,
    alt: "A hand-drawn map of hills, rivers and ruins spread over crates, with a compass, brass dividers and small metal markers.",
    appears: "The Planets tile on the Fan TROs page, until it has a picture of its own.",
    prompt: "A large hand-drawn terrain map of hills, rivers and ruins spread on crates, compass and brass dividers on top, no lettering, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "fan-sites",
    title: "Recovered sites picture",
    file: "fan-sites.jpg",
    src: fanSites,
    alt: "A digger brushing sand off a half-buried old computer in a desert, with a giant robot hand rising from the sand behind.",
    appears: "The Recovered sites tile on the Fan TROs page.",
    prompt: "An archaeologist brushing sand off a half-buried 1990s computer terminal in a desert dig, a giant robot hand rising from the sand behind, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
  nanoBanana3({
    id: "solaris7-bays",
    title: "Solaris7 bays picture",
    file: "solaris7-bays.jpg",
    src: solaris7Bays,
    alt: "A long repair hangar with a different war machine in each bay on both sides, and floodlights at the far end.",
    appears: "The Solaris7 tile on the Fan TROs page.",
    prompt: "Long underground hangar with numbered-style repair bays on both sides, a different custom war machine in each, arena lights at the far end, cinematic retro sci-fi book cover art, oil painting texture, rust orange and verdigris green palette, dramatic side light, one clear subject in the centre, uncluttered background, no text, no logo, no watermark",
  }),
];

const BY_ID = new Map(BATTLETECH_IMAGES.map((image) => [image.id, image]));

/** An entry of the list, with its `src` (every picture in this folder has one). */
export function battletechImage(id: string): ImageCredit & { src: string } {
  const image = BY_ID.get(id);
  if (image?.src === undefined) throw new Error(`The BattleTech image list has no picture "${id}"`);
  return { ...image, src: image.src };
}
