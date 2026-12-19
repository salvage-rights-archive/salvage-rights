// Sampson Mechanized Industries (Nic's BattleTech Page, infoweb.magi.com/~chopla/nicholas/): every page of the site the
// Wayback Machine kept, with its original address and archive copy, the history and design-philosophy text, and each design's
// own words. Generated from the 2026-12-17 crawl; the text is the authors' as printed (spelling included), reproduced with credit
// under the owner's ruling that the site shares its designs (see `ARCHAEOLOGY_SAMPSON_SHARING`). Mechanics are restated in
// our words elsewhere. Personal pages on the same host (Nic's home page, an HTML tutorial, family photos) are left out.

export interface SampsonPage {
  readonly file: string;
  readonly title: string;
  readonly holds: string;
  readonly originalUrl: string;
  readonly archiveUrl: string;
  /** The day the Wayback Machine first captured it (the capture `archiveUrl` names). */
  readonly archivedWhen: string;
  /** The day the page itself prints (its "Last Updated" line), where it prints one: an earlier date than the capture. */
  readonly printedWhen?: string;
  /** The page is where the site's equipment comes from: the site page lists it under Equipment, beside the rows. */
  readonly equipment?: true;
}

/** One line of a page's TRO header: the label and value as printed, and the lines listed under it (the armament). */
export interface SampsonTroLine {
  readonly label: string;
  readonly value: string;
  readonly items?: readonly string[];
}

export interface SampsonDesign {
  readonly id: string;
  readonly name: string;
  /** The catalogue heading it is listed under. */
  readonly catalogClass: string;
  readonly kind: string;
  /** Tons as printed; null where the page prints none. */
  readonly tons: number | null;
  /** The page file it is on (a `SampsonPage.file`). */
  readonly page: string;
  readonly by: string;
  /** The catalogue's mark: * Tactical Handbook equipment, # special equipment from the R+D page or another site. */
  readonly mark?: "*" | "#";
  /** The TRO header the page prints above its equipment table (chassis, power plant, armor, armament, manufacturer, systems), as printed. Absent where the page prints none (the Net Mechs pages). */
  readonly tro?: readonly SampsonTroLine[];
  /** The page's own description, paragraph by paragraph. */
  readonly fluff: readonly string[];
  /** Where the page prints no description: a Technical Readout text of our own (the Salvage Rights Archive Team's), paragraph by
   * paragraph, shown under a line that says so. Where the design is a rebuild of a canon chassis, the text is still ours: it names the
   * canon frame and copies none of its readout. */
  readonly ourFluff?: readonly string[];
  /** Where Mordel already has a design of the same name: what that is. */
  readonly mordel?: string;
}

const ORIGIN = "http://infoweb.magi.com/~chopla/nicholas/";
const page = (file: string, title: string, holds: string, stamp: string, archivedWhen: string, printedWhen?: string): SampsonPage => ({
  file, title, holds, originalUrl: ORIGIN + file, archiveUrl: `https://web.archive.org/web/${stamp}/${ORIGIN}${file}`, archivedWhen, ...(printedWhen === undefined ? {} : { printedWhen }),
});

export const SAMPSON_PAGES: readonly SampsonPage[] = [
  page("NIC2.html", "Sampson Mechanized Industries: main page", "Welcome text, links to the history, catalogue and R+D pages, the link list of other sites, the FASA trademark line and the legal note.", "19981203043232", "3 December 1998"),
  page("samphist.html", "The History of Sampson and Sampson Design Philosophies", "The founding of the Warhammer system and how Sampson designs its machines. Printed: Last Updated: February 7, 1997.", "19990221214144", "21 February 1999", "7 February 1997"),
  page("catalog2.html", "Sampson Industries Catalog (no frames)", "The catalogue: 28 links by class. * marks Tactical Handbook equipment, # special equipment from the R+D page or other sites.", "19990220113423", "20 February 1999"),
  page("framecat.html", "Sampson Mechanized Industries Catalog (frames)", "The framed catalogue: a frameset of menu.html, catalog.html and music.html.", "19990220180757", "20 February 1999"),
  page("menu.html", "Sampson Catalog (frame menu)", "The same catalogue links as the no-frames page.", "20000119160843", "19 January 2000"),
  page("catalog.html", "Sampson Frames Catalog (frame welcome)", "Welcome text for the framed catalogue and the jukebox play list.", "20000119144532", "19 January 2000"),
  page("music.html", "Sampson Midi Jukebox (frame)", "A MIDI jukebox of film and TV tunes (Batman, Indiana Jones and others). Not Sampson's work; not reproduced.", "20000119172958", "19 January 2000"),
  { ...page("equip.html", "New Equipment Page (R+D Special Equipment)", "Nine sections of special equipment: the 22 catalog rows on this page.", "19990220164930", "20 February 1999"), equipment: true },
  page("hud-5q.html", "HUD-5Q Hudson", "Stat page and notes: Hudson HUD-5Q.", "19981206045746", "6 December 1998"),
  page("lct-6f.html", "LCT-6F Flyswatter", "Stat page and notes: Flyswatter LCT-6F.", "19981205233652", "5 December 1998"),
  page("blsn-63.html", "BLSN-63 Black Sunshine", "Stat page and notes: Black Sunshine BLSN-63.", "19981206042529", "6 December 1998"),
  page("blsn-64.html", "BLSN-64 Black Sunshine II", "Stat page and notes: Black Sunshine II BLSN-64.", "19981202103016", "2 December 1998"),
  page("wh7-ax.html", "WH-7AX War Axe", "Stat page and notes: War Axe WH-7AX.", "19990222134429", "22 February 1999"),
  page("grg-83.html", "GRG-83 Gargoyle", "Stat page and notes: Gargoyle GRG-83.", "19981207015625", "7 December 1998"),
  page("hnt-03h.html", "HNT-03H Hunter", "Stat page and notes: Hunter HNT-03H.", "19981202181135", "2 December 1998"),
  page("hnt-03j.html", "HNT-03J Jaeger", "Stat page and notes: Jaeger HNT-03J.", "19981202140815", "2 December 1998"),
  page("crd-8g.html", "CRD-8G Crusader", "Stat page and notes: Crusader CRD-8G.", "19981201223701", "1 December 1998"),
  page("vlh-34a.html", "VLH-34A Valhalla", "Stat page and notes: Valhalla VLH-34A.", "19981205072340", "5 December 1998"),
  page("blwd-03.html", "BLWD-03 Black Widow", "Stat page and notes: Black Widow BLWD-03.", "19990220105717", "20 February 1999"),
  page("sph-aw3b.html", "SPH-AW3B Sparrow Hawk", "Stat page and notes: Sparrow Hawk SPH-AW3B.", "19981205233649", "5 December 1998"),
  page("mtstr-3a.html", "MTSTR-3A Metal Storm", "Stat page and notes: Metal Storm MTSTR-3A.", "19981203153004", "3 December 1998"),
  page("phx-021j.html", "PHX-021J Phalanx", "Stat page and notes: Phalanx PHX-021J.", "19981206080957", "6 December 1998"),
  page("hnt-03uj.html", "HNT-03UJ UberJaeger", "Stat page and notes: UberJaeger HNT-03UJ.", "19981202052633", "2 December 1998"),
  page("azh-666.html", "AZH-666 Azheel", "Stat page and notes: Azheel AZH-666.", "19981202122558", "2 December 1998"),
  page("avg.html", "AVG Avenger Tank Series", "Stat page and notes: Avenger AVG Tank Series (AVG-1 to AVG-5).", "19981207033305", "7 December 1998"),
  page("paranoia.html", "Paranoia Hovertank", "Stat page and notes: Paranoia Hovertank.", "19981202001958", "2 December 1998"),
  page("conquer.html", "Conqueror Space Control Dropship", "Stat page and notes: Conqueror Space Control DropShip.", "19990220130346", "20 February 1999"),
  page("halifax.html", "Halifax Exploratory Cruiser", "Stat page and notes: Halifax Exploratory Cruiser.", "19981207012418", "7 December 1998", "16 September 1996"),
  page("str-fr3.html", "STR-FR3 Star Fire", "Stat page and notes: Star Fire STR-FR3.", "19981206100652", "6 December 1998"),
  page("str-scr2.html", "STR-SCR2 Star Scream", "Stat page and notes: Star Scream STR-SCR2.", "19981202151738", "2 December 1998"),
  page("AV-RO3.html", "AV-RO3 Arrow II", "Stat page and notes: Arrow II AV-RO3.", "19990219210551", "19 February 1999"),
  page("gun-3r.html", "GUN-3R Gunslinger", "Stat page and notes: Gunslinger GUN-3R.", "19981203054014", "3 December 1998"),
  page("mech5.html", "Net Mechs One", "Reader-submitted designs: Night Wolf, Stone Rhino I2, Akuma Y.", "19990221061708", "21 February 1999"),
  page("mech7.html", "Net Mechs Two", "Reader-submitted designs: SL-Black Widow.", "19981203043230", "3 December 1998"),
  page("mech8.html", "Net Mechs Three", "Reader-submitted designs: Pillager-2.", "19981205145232", "5 December 1998"),
  page("mech6.html", "Net Mechs Four", "Reader-submitted designs: Bull Dog, Mamba.", "19981202023755", "2 December 1998"),
];

/** samphist.html: the history (first part) and the design philosophies (second part), as printed. */
export const SAMPSON_HISTORY: readonly string[] = [
  "Sampson Industries is a product of the Clan invasion. The company, and the colony, was founded by the 3rd Panzer Brigade mercenary group, headed by Heinrich Jaeger. The Brigade, a battalion sized mercenary unit, was hired by the Federated Commonwealth to do a raid on the clan-held world of Goat Path. The Brigadeirs were told that the Provisional Garrison Cluster was under - strength and disorganized following a previous raid by house regulars and would be a pushover even for a mixed battalion of mechs and vehicles. As an added incentive, the merc group was given full salvage rights on top of the lucrative pay. The Panzer Brigadeirs accepted the contract. The five dropships of the Panzers - one Union , two Triumphs , one Mule , and one modified Condor hospital ship lifted off from Pasig and jumped into the Goat Path system. The journey to the planet and the drop was uneventful, and the Panzer Brigadeirs landed unopposed. What the Brigadeirs didn't know was that the previous raid had never happened, and the PGC was at full strength - an entire cluster of clan mechs. The Brigadeirs moved towards the target city, carefully checking the terrain ahead of them on Jaeger's orders. Due to Jaeger's careful planning, a Brigadeir Pegasus detected a clan ambush prepared in a narrow valley. Jaeger immediately stopped his advance and set up his own ambush in a forest. The heavy tanks took up enfilade fire positions, while the mechs and light vehicles got into position to outflank the invaders. Once the ambush was set up, Jaeger formed a lance of hovertanks consisting of two Drillsons , one Saracen , and one Harasser . These hovercraft were instructed to blunder into the clan ambush, then retreat, leading the clans into the Brigadeir's fire. The clans fell for the trick. Five Omnimechs fell in the initial barrage alone. However, despite Jaeger's excellent tactical planning, the clanner's superior technology and greater numbers caused the battle to swing in their favour. When his forces began to falter, Jaeger called for a general retreat. The remnants of the Panzer Brigade began to fall back, still blazing away at the garrison mechs. When most of his forces had left, Jaeger ordered his Schrek into the path of the Clans to insure that his forces could retreat in safety. The Schrek laid suppressive fire, keeping the Clan heads down. However, the Clans soon realized that only one tank stood in their way. The remaining clan mechs charged the Schrek's position. Jaeger frantically ordered his tank to retreat. Jaeger, at the gunner's controls, took down three more Clan mechs as they charged. However, the tank's armor, thick as it was, failed to protect Jaeger from the clan's superior weaponry. After taking the second hit from a Gladiator's AC/20, the fusion engine on the tank exploded. Jaeger was thrown free, but was terribly burnt by the plasma. Enraged by the sight of their leader's tank disappearing in a fireball, the surviving Brigadeirs proceeded to destroy the remaining Omnimechs in a blind rage. Jaeger was rushed to the hospital ship. The Brigadeirs, claiming their right to total salvage, took all the wrecked omnimechs, and accepted the defeated warriors as bondsmen. As an added bonus, several clan scientists were on the planet to study inner sphere technology. They, too, were taken by the raiders. The forces left clan space, battered but victorious.",
  "Jaeger, bitter at the Federated Commonwealth, and at successor states in general, developed a plan to create his own small, self sufficient state free of the succession wars. Though confined to the life support bay on the Condor , Jaeger began setting the wheels of his plan in motion. Using the prize money from the contract, Jaeger purchased three more Mule dropships. He equipped one of these with a portable refinery, one with factory modules, and one with mining equipment. He then searched through ComStar records to find a stellar system suitable for his purposes. He found one: a secluded, remote star system in the periphery, off the Federated Suns. The system had only 3 planets, two gas giants and one mars-like world. However, the system had no less than 4 asteroid belts, all of which were extremely rich in mineable minerals. The system had not been exploited due to its obscure position. Finally, it was far away from any inner sphere interests. On May 17, 3054, his Starlord jumpship made the initial jump towards the new system, dubbed Warhammer. Once the fleet arrived, the mining ship immediately began to harvest minerals from the asteroid belts. The factory ship used these minerals to begin work on larger manufacturing centres for new mining and space defense ships. The rest of the immigrants began to hollow out asteroids for space habitats. The work progressed extremely well, and by 3058 the system had extensive aerospace and dropship plants, several mech plants, and enough refineries and factories to keep the military plants running full time. The population lived in several orbital habitats above the inner gas giant. Some colonists began to terraform Ares, the mars-world. With the aid of the clan scientists, the system's technological levels had become equal to the ancient Star League.",
  "The Warhammer system today is a truly one-of-a-kind experience. Most of the population lives in 32 orbital habitats in six clusters around the asteroid belt. The Hamilton Cluster is the most important of these. Around these habitats lie hundreds of industrial space stations - smelters, factories, warehouses, and the like. Scattered throughout the belt are mining dropships. These dropships find ore-rich asteroids and fire them at the industrial sites through huge mass drivers. Once caught, the metal-bearing asteroids are smelted using solar reflectors or fusion smelters. Refined ores and minerals are then sent to the orbital factories, where they are swiftly formed into Sampson products. Orbiting the outer gas giant is the incredible Nelson Space Yards, where Sampson industries has begun to manufacture its own dropship, jumpship and warship fleet. The jump points are constantly in use as the Sampson trading fleets jump in and out with their cargoes of Sampson technologies or rare goods from the inner sphere. Ares is also becoming an important colony, though the terraforming efforts are decades away from completion. Ares' gravity field and natural day cycle has proved to be more conducive to agriculture, so most of Sampson's food comes from bubble farms on Ares' surface. Ares is also the source for most of Warhammer's organic chemicals and plastics.",
  "The typical orbital habitat in the Warhammer system is a long cylindrical structure, either burned from an asteroid or formed from metal and slag. Along the inner walls of the habitat lie farms and recreational facilities.. Just below the farms lie housing for the habitat's ten thousand occupants. Below the residential zones lie manufacturing plants, warehouses, storage, and the like. The ends of the cylinder are capped with gigantic windows to let the sun shine onto the interior. Along the centre axis of the habitat lies the ship docking facilities.",
  "Life for the average Sampson Citizen is good, but dangerous. Though the Warhammer system has only been colonized for four years, it has established a culture that is distinctly its own. Mass media, though it does exist, is considered inferior to the live performance. Every orbital habitat has at least one theatre and one troupe of actors, and there is always a play running somewhere. Warhammer has also developed its own style of music - a soulful blend of blues and heavy metal. Citizens of Warhammer live in an armed society. Everyone carries a weapon of some kind. Though some would think this would cause in many 'honour duels,' in fact it merely results in an extremely polite society. Crime, too, is almost unheard of. The downside to Sampson life is the hostility of the environment. Space is unforgiving, and if there is any kind of technical failure deaths are likely to occur. For example, once the entire Oppenheimer habitat explosively depressurized, killing all 3400 people living aboard. The cause was later found to be a simple faulty weld holding the solar window on the end of the tubular habitat. Despite the hostile environment, Sampson citizens are usually very happy with their lives.",
];
export const SAMPSON_PHILOSOPHY: readonly string[] = [
  "Sampson products are designed primarily to be reliable and easy to maintain and repair without sacrificing their high quality. Economy is also stressed. Thus, when compared to a similar piece of equipment from the Inner Sphere, they will be just as powerful and half again as large. However, they can go for months without maintenance. Equipment redundancy and good design make these components easy to repair.This gives Sampson mechs a boxy, bulky appearance. Physical comforts have not been ignored either. A Sampson 'mech cockpit is equipped with a fridge, rudimentary cooking facilities, entertainment packages, and recliner chairs for sleeping. Most vehicles are likewise equipped. Also, Sampson fighting machines are equipped with moderate cargo storage areas for spare parts and personal errata.",
  "Sampson fighting vehicles are usually designed to be straight out heavy combat machines. This means they are designed to dish out and receive as much damage as possible. Therefore, Sampson mechs are almost always armored to the maximum - why add any less? Weapons are chosen to maximize damage while keeping heat down. Usually Sampson 'mechs are designed to run cool. One problem with the standard Sampson design philosophy is that it results in generally slow mech force. Sampson has attempted to correct this flaw by creating several faster mechs, like the Flyswatter and Gargoyle . However, this is a stopgap solution at best.",
  "The Sampson design team has demonstrated a marked preference for large, hard hitting weapons like particle cannon, high-calibre cannon (especially Ultracannon) and Thunderbolt missiles. These weapons can concentrate damage and shred enemy mechs quickly. Another favorite tactic is using massed amounts of small weapons in a short-range fighting machine. Though the designers try and avoid vulnerable extralight engines, the weight savings often allow mechs to carry extra arms and armor that can tilt the tide of the battle, so most Sampson designs carry them. Endo Steel is also much loved by the design teams. However, ferro-fibrous armor is not often used because of the initial development problems with Sampson's line. Though the cracking problems have been solved with the latest generation of ferro-fibrous armor, it still retains a stigma.",
  "Sampson tends to produce vehicle and mech designs along the same lines. Similar mech designs share components to assist in spare parts availability. Every Sampson design uses some variation on the basic God-Eye targeting system and Interlink communication system. As well, the Hunter, Jaeger, and Uberjaeger share common actuators, engine, and internal layout. Another feature that speeds design and repair is the modular design system. Using pre-designed components such as the Sampson mainframe, Sampson cockpit, and Sampson Power or Hi-Power Series engines instead of re-designing every component on every new design allows engineers to concentrate on the end capabilities of the design instead of concentrating on details. This revolutionary design system allows even common techs to put together entire mech designs in a matter of months. This has also resulted in many unique custom mech designs. As this process allows for economically feasible production of unique, individual mechs, a few of Sampson's most skilled mechwarriors have submitted their own designs and received fully customized, unique mechs.",
];

export const SAMPSON_DESIGNS: readonly SampsonDesign[] = [
  {
    id: "hud-5q", name: "Hudson HUD-5Q", catalogClass: "Light 'Mech", kind: "BattleMech", tons: 35, page: "hud-5q.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "35 Tons" },
      { label: "Chassis", value: "Sampson Light Carbon Core" },
      { label: "Power Plant", value: "Sampson Hi Power 210" },
      { label: "Cruising Speed", value: "62.7 km/h" },
      { label: "Maximum Speed", value: "97.2 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Arbalest 602mm Thunderbolt-15", "1 Sampson God's Lance ER Large laser", "1 Sampson Fire Lance Medium laser"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3a" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "A light combat mech, with standard Sampson design marks. The only exceptional attribute of this mech is the Thunderbolt-15. This was the test mech for this weapon, and so far the huge missile launcher has worked wonderfully. The only problem is that only 4 missiles were stocked, making this devastating weapon of only limited use.",
    ],
  },
  {
    id: "lct-6f", name: "Flyswatter LCT-6F", catalogClass: "Light 'Mech", kind: "BattleMech", tons: 20, page: "lct-6f.html", by: "Nic and Chris",
    tro: [
      { label: "Mass", value: "20 Tons" },
      { label: "Chassis", value: "Corean-II Delux Endo Steel" },
      { label: "Power Plant", value: "Magna Extra Light 160" },
      { label: "Cruising Speed", value: "86.4 km/h" },
      { label: "Maximum Speed", value: "129.6 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Kallon FWL Special Ferro-Fibrous" },
      { label: "Armament", value: "", items: ["6 Martell Medium Laser"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments, Coventry Metal Works" },
      { label: "Communications system", value: "Sampson Interlink-2" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "This mech was designed in a strange way. In a all night party celebrating the construction of the first Hunter, one of the junior engineers was pouring over the design of the upgraded Locust Coventry Metal Works had put into production. Most Mech Warriors that piloted light mechs complained about about the relative weakness of 20 ton mechs. Being drunk, he decided to try and mount seven medium lasers on it. When the senior Tech, who threw the party, was cleaning up he found the doodles that the engineer had made. Since they were looking for a new mech to produce, he set up a team to look at the design. The first thing they discovered was that seven lasers caused the circuitry to overload, the mech to over heat, and over balanced the frame of the mech. However, when one was removed the problems were solved. With the extra weight there was enough space to add a MASC. However, they were forced keep with the original parts except the sensors and com. system because the Sampson parts were made for thick, heavy frames and didn't fit on the thin Locust chassis. To get the parts to manufacture the now renamed Flyswatter, they signed a contract with Coventry where Coventry could produce the Flyswatter, and in turn would supply the parts for the mech for next to nothing. The Flyswatter was the first produced light 'mech and is the largest success of Sampson Mech's light 'mech line. Buyers and scout pilots love the large firepower mounted on a small, cheap frame.",
    ],
  },
  {
    id: "blsn-63", name: "Black Sunshine BLSN-63", catalogClass: "Medium 'Mech", kind: "BattleMech", tons: 55, page: "blsn-63.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "55 Tons" },
      { label: "Chassis", value: "Sampson Charger Endo Steel 55" },
      { label: "Power Plant", value: "Sampson Power 275" },
      { label: "Cruising Speed", value: "56.4 km/h" },
      { label: "Maximum Speed", value: "85.0 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson 10mm machinegun", "3 Sampson Fire Lance Medium Lasers", "1 Sampson Hellripper Ultra-10 100mm Autocannon"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-2" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "The Black Sunshine was Sampson's first entry into the medium 'Mech area. The designers wanted a hard-hitting, durable 'mech with at least average speed for the medium weight class. The first thing the team settled on was the use of the newly designed Hellripper 100mm autocannon. This weapon had proved its worth on the Jaeger, was light enough to fit on the chassis, and powerful enough to be the main weapon system. A new feature was added to the autocannon on this mech, though. The ammo was stored in 'clips,' containing the two ton ammo load for the weapon. The 'Mech could then be reloaded in a matter of seconds by removing one clip and adding another. Three medium lasers were added as short-range support. The Power 275 engine was chosen because it produced a satisfying speed without taking up the room or expense of an XL engine. Finally, a machine gun was included as an anti-infantry weapon. The 'mech has served well in its role as a general purpose medium combat unit.",
    ],
  },
  {
    id: "blsn-64", name: "Black Sunshine II BLSN-64", catalogClass: "Medium 'Mech", kind: "BattleMech", tons: 55, page: "blsn-64.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "55 Tons" },
      { label: "Chassis", value: "Sampson Charger Endo Steel 55" },
      { label: "Power Plant", value: "Sampson Hi-Power 330 XL" },
      { label: "Cruising Speed", value: "63.7 km/h" },
      { label: "Maximum Speed", value: "93.2 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Stupid Joe Short-range dumbfire rack", "3 Sampson Fire Lance Medium Lasers", "1 Sampson Hellripper Ultra-10 100mm Autocannon"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-2 with Angel ECM" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "The Black Sunshine BLSN-64 is a more sophisticated version for officers in the Sampson 'Mech core, and for higher-end buyers in the Inner Sphere. The major upgrade is in the swapping of the Sampson Hi-Power 330 extralight in place of the Power 275. This not only increased the 'mechs speed, but allowed room for an Angel ECM suite and the addition of an SRM-2 system in place of the machine gun. Unfortunately, difficulties in interfacing the SRM-2 into the fire control system forced the designers to use a dumb-fire system. The major problem with the upgrade is, ironically, the extralight engine. The bulkier engine, extending far into the left and right torsos, can be destroyed by hits which would leave the BLSN-63 still in the fight. However, the added speed, weapons, and equipment are well worth the trade in the eyes of many buyers.",
    ],
  },
  {
    id: "wh-7ax", name: "War Axe WH-7AX", catalogClass: "Medium 'Mech", kind: "BattleMech", tons: 55, page: "wh7-ax.html", by: "Nic and Chris",
    tro: [
      { label: "Mass", value: "55 Tons" },
      { label: "Chassis", value: "Sampson 83WH Endo-Frame Carbon Core" },
      { label: "Power Plant", value: "Sampson High Power 220XL" },
      { label: "Cruising Speed", value: "45.3 km/h" },
      { label: "Maximum Speed", value: "61.9 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Twelve-Gauge LB-10X", "1 Sampson Strike-20L LRM Rack", "3 Sampson Fire Lance Medium Lasers"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 3" },
    ],
    fluff: [
      "Once Sampson Mechanized Industries became firmly established, design teams began to look over design concepts previously dismissed. One of these was a medium 'mech design, extremely well armed but originally rejected as having a combat speed far too slow for the post-clan invasion battlefield. However, Sampson could now diversify into specialty 'mechs. The War Axe was chosen as a medium fire support 'mech. The 'mech was admirably suited to the task. A large LRM rack in the right arm provides excellent indirect fire support, while the LB-10X in the left arm acted as a good back-up system. Finally, three lasers were installed in the left torso as short-range backup. The chassis was armored to maximum. The final result was a medium 'mech with incredible firepower and survivability.",
    ],
  },
  {
    id: "grg-83", name: "Gargoyle GRG-83", catalogClass: "Medium 'Mech", kind: "BattleMech", tons: 55, page: "grg-83.html", by: "Nic and Chris",
    tro: [
      { label: "Mass", value: "55 Tons" },
      { label: "Chassis", value: "Sampson Charger Endo Steel 55 w. Blood Rage Triple Strength Myomer and Gargoyle Skin" },
      { label: "Power Plant", value: "Sampson High Power 330" },
      { label: "Cruising Speed", value: "66.3 km/h" },
      { label: "Maximum Speed", value: "82.4 km/h" },
      { label: "Jump Jets", value: "Sampson Evangelion 55" },
      { label: "Jump Capacity", value: "180 metres" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["2 Sampson Modified Purifier Particle Weapons", "3 Sampson Fire Lance Medium Lasers"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "The Gargoyle is the first in a new series of terror 'mechs. This series is specifically designed to cause fear and terror in enemy ranks, causing the enemy to surrender or flee before combat is engaged. The Gargoyle accomplishes this through its fearsome, daemonic appearance. The 'mech looks like a robotic daemon, with glowing red eyes and a wicked, fanged mouth. The 'mech even sports giant wings on its back. Though these wings are not of much use by themselves, when combined with the Evangelion jump jets they create a very good illusion of flying. The particle beams are of non-standard type as well. The engineers took apart a Purifier particle weapon and attached the particle chargers to the outside armor on the mech's hands. The accelerator was then installed on the inside of the forearm. When the weapon charges, the hand begins to glow as charged particles accumulate. When the weapon discharges, the glow shoots forth from the hand, creating the illusion of a daemon throwing magic lightning bolts. The lasers are routed through fibre-optic lines to fire out of the index finger of each hand, so the 'mech can destroy something just by pointing at it. The largest contribution to the 'mech's appearance is the Gargoyle Skin system. This is a layer of myomers that is stretched over the armor and then covered with artificial skin, hair, etc. The hands are left free, as are the feet. The head is capable of expressing limited emotion. The end result is the appearance of a giant demon, shooting lightning bolts out of his gauntleted hands. In combination with the effective combat capabilities of this 'mech, the daemonic appearance proves extremely demoralizing to the foe. When used in lightning night raids, it has caused forces to retreat because they feared the 'wrath of God.'",
    ],
  },
  {
    id: "hnt-03h", name: "Hunter HNT-03H", catalogClass: "Heavy 'Mech", kind: "BattleMech", tons: 75, page: "hnt-03h.html", by: "Nic and Chris",
    tro: [
      { label: "Mass", value: "75 Tons" },
      { label: "Chassis", value: "Sampson 937HNT Carbon Core" },
      { label: "Power Plant", value: "Sampson Extralight Hi-Power 300" },
      { label: "Cruising Speed", value: "43.2 km/h" },
      { label: "Maximum Speed", value: "65.6 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Iron Fist Gauss Cannon", "1 Sampson Purifier ER Particle Cannon", "1 Sampson Strike-10L LRM Rack", "2 Sampson Fire Lance Medium Lasers", "1 Sampson Strike-2S SRM Rack"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "The first design out of Sampson Armaments, the Hunter was the first 'Mech to use the highly efficient Sampson Extralight Hi-Power 300 engine, as well as being a testing ground for much of the new Sampson products. This machine has proven to be an excellent all-purpose combat unit. The only complaint against it has been its slow speed and lack of jump jets. Although its long range firepower compensates for this weakness, the 'mech can still be outmaneuvered by nimbler opponents.",
    ],
  },
  {
    id: "hnt-03j", name: "Jaeger HNT-03J", catalogClass: "Heavy 'Mech", kind: "BattleMech", tons: 75, page: "hnt-03j.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "75 Tons" },
      { label: "Chassis", value: "Sampson 937HNT Carbon Core" },
      { label: "Power Plant", value: "Sampson Extralight Hi-Power 300" },
      { label: "Cruising Speed", value: "43.2 km/h" },
      { label: "Maximum Speed", value: "65.6 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Iron Fist Gauss Cannon", "1 Sampson Purifier ER Particle Cannon", "1 Sampson Hellripper Ultra-10 100mm Autocannon"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "A minor modification of the standard HNT-03H, the Jaeger was originally designed to test Sampson's new Hellripper autocannon, a medium-heavy autocannon capable of firing at the Ultra rate. A Hunter was stripped of its secondary weapons and the Hellripper was installed in the right torso. This prototype proved so successful in simulations that it went into full-scale production along with the original Hunter design.",
    ],
  },
  {
    id: "crd-8g", name: "Crusader CRD-8G", catalogClass: "Heavy 'Mech", kind: "BattleMech", tons: 65, page: "crd-8g.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "65 Tons" },
      { label: "Chassis", value: "Sampson Modified Crusader Carbon Core" },
      { label: "Power Plant", value: "Sampson Hi-Power 260" },
      { label: "Cruising Speed", value: "42.6 km/h" },
      { label: "Maximum Speed", value: "63.8 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["2 Sampson Rhino 15 LRMs", "2 Sampson Fire Lance Medium Lasers", "2 Sampson Strike-6S Short Range Missile Packs", "2 Sampson 30mm MGs"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 3" },
    ],
    fluff: [
      "After the success of the Fly Swatter, the junior engineer who had come up with the original design concept was quickly promoted. His next contribution was the CRD-8G Crusader. One of the most loved 'mechs of the Fourth Succession War was the Crusader. This version has made only a few changes from the original to keep the original mech but to cut to price slightly. The only real differences are the normal LRMs replaced with DFM to cut cost, and an extra half ton of armor at the cost of half of the MG ammo. However those pilots with the connections and money have taken to replacing one ton of SRM ammo with Magnetic Pulse Warheads. Even these small modifications have given this 'mech its own touch on the battle field.",
    ],
  },
  {
    id: "vlh-34a", name: "Valhalla VLH-34A", catalogClass: "Heavy 'Mech", kind: "BattleMech", tons: 75, page: "vlh-34a.html", by: "Nic and Chris",
    tro: [
      { label: "Mass", value: "75 Tons" },
      { label: "Chassis", value: "Sampson Norway-934 Carbon Core" },
      { label: "Power Plant", value: "Sampson Hi-Power 300XL" },
      { label: "Cruising Speed", value: "44.3 km/h" },
      { label: "Maximum Speed", value: "66.5 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Arbalest Arrow-IV System", "1 Sampson Purifier PPC", "1 Sampson Microlight Small laser", "2 Sampson Fire Lance Medium Lasers", "2 Sampson Fire Bolt Medium Pulse Lasers"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 3 with TAG" },
    ],
    fluff: [
      "The Valhalla is the result of Sampson's attempt to make a front-line combat unit capable of supplying its own integral artillery support. A variant of the rugged and dependable Hunter chassis was chosen, both for its strength and to make spare part supply easier. The Hi-Power 300XL was chosen for the same reason. The chassis was armored to maximum. The Arrow IV artillery system was chosen to be the primary armament for this fearsome machine. More conventional rifled artillery pieces were rejected as either too heavy or as not damaging enough. In addition, this allowed the Valhalla's long-range fire to be guided by TAG-equipped units. A TAG was added alongside the Arrow unit to increase short-range accuracy with the massive launcher. Two Fire Burst pulse lasers were installed over the hand of the other arm, and two Fire Lance lasers were put in the right torso. Finally, the Hellripper 100mm Autocannon was installed in the right arm alongside the two pulse lasers. However, field trials with the prototype showed that the cannon, although impressive, was too heavy and bulky even for the massive Hunter chassis. In addition, the vibrations caused by the cannon would cause the arm to literally fall apart if there were any lapses in maintenance. The designers chose to install a Purifier ER PPC in place of the cannon. Although the weapon worked much better, the heat generated by the weapon caused system shutdowns far too often to be acceptable. Finally, the designers removed the range-boosting equipment, reducing the particle weapon to standard performance levels. The reduced heat of the weapon allowed it to be fired constantly without overloading the heating systems. The reduced range was not a problem, as the Arrow system could engage targets accurately at ranges up to two kilometres. The final result of the Valhalla project was a powerful, hard hitting heavy 'mech, with the ability to take and give incredible amounts of damage.",
    ],
  },
  {
    id: "blwd-03", name: "Black Widow BLWD-03", catalogClass: "Heavy 'Mech", kind: "Four-legged BattleMech", tons: 75, page: "blwd-03.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "75 Tons" },
      { label: "Chassis", value: "Sampson BLWD Heavy Carbon Quad" },
      { label: "Power Plant", value: "Sampson Hi Power 300XL" },
      { label: "Cruising Speed", value: "43.4 km/h" },
      { label: "Maximum Speed", value: "64.2 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["2 Sampson Hellripper Ultra-10 100mm Autocannon", "4 Sampson Fire Lance Medium Lasers", "1 Sampson ER Sun Lance Large Laser", "1 Sampson MicroLight Small Laser"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3a" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 3" },
    ],
    fluff: [
      "Sampson engineers designed the Black Widow as their test vehicle for the quadruped mech concept. The major advantage of this layout was stability, so two Hellripper cannons were installed to take advantage of a solid firing position. The cannons are mounted on short stub arms in the front of the mech. These arms allow the cannons to traverse quickly and aim accurately. This arrangement reminded the designers of a scorpion's claws, so to complete the image they added a 'tail' on the rear centre torso. In this tail they mounted an ER Large laser which fired forwards over the mech. Finally, they added several smaller lasers mounted in the ball knee joints on each leg. The end result was a very capable fighter at any range. At extreme ranges the cannons and large laser provide a withering barrage. As opponents close the medium lasers can add to the barrage. At point blank range the Black Widow can use its powerful legs to crush opponents.",
    ],
  },
  {
    id: "sph-aw3b", name: "Sparrow Hawk SPH-AW3B", catalogClass: "Heavy 'Mech", kind: "BattleMech", tons: 75, page: "sph-aw3b.html", by: "Nic and Chris",
    tro: [
      { label: "Mass", value: "75 Tons" },
      { label: "Chassis", value: "Sampson Heavy Carbon Core Endo Steel" },
      { label: "Power Plant", value: "Sampson Hi-Power 375XL" },
      { label: "Cruising Speed", value: "52.5 km/h (56.8 km/h)" },
      { label: "Maximum Speed", value: "63.8 km/h (81.7 km/h)" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Heavy Crystal Plate" },
      { label: "Armament", value: "", items: ["1 Sampson ER Sun Lance large laser", "8 Sampson Fire Pulse Medium Pulse Lasers"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3a" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 4" },
    ],
    fluff: [
      "The Sparrowhawk is a break from Sampson design tradition. The typical Sampson 'mech is a large, slow mech with a few heavy weapons. The Sparrowhawk is a large, fast mech with massed short-range firepower. The eight pulse lasers provide incredible massed firepower at close range, and its only heavy weapon - the Sun Lance Laser - was added as token long-range fire support. The Sparrowhawk is often teamed with more conventional heavy mechs such as the Hunter or Black Widow . The Sparrowhawk will advance and engage the enemy at close range, while the heavier 'mechs blast away from optimum range.",
    ],
  },
  {
    id: "mtstr-3a", name: "Metal Storm MTSTR-3A", catalogClass: "Assault 'Mech", kind: "BattleMech", tons: 85, page: "mtstr-3a.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "85 Tons" },
      { label: "Chassis", value: "Sampson Charger Carbon Core 85" },
      { label: "Power Plant", value: "Sampson Hi Power 255" },
      { label: "Cruising Speed", value: "32.2 km/h" },
      { label: "Maximum Speed", value: "53.3 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Meteor Thunderbolt-20", "1 Sampson Hellripper Plus Ultra-20 100mm Autocannon", "4 Sampson Fire Lance Medium Lasers", "1 Sampson God's LAnce ER Large laser", "1 Sampson Microlight Small Laser"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 4" },
    ],
    fluff: [
      "The Metal Storm is a pure fire superiority machine. It can outgun nearly every other mech on the battlefield, and is capable of weathering incredible assaults in return. The Meteor missile delivery system is the principle long range method of attack. This oversized bazooka fires huge missiles one at a time. Each missile inflicts incredible damage, capable of crippling a mech in short order. In the other arm is mounted a Sampson Hellripper Plus superheavy autocannon. This incredible gun is capable of destroying an assault mech in seconds. As backup weaponry, a God's Lance ER Large laser, four Fire lance medium lasers and a Microlight small laser are mounted on various points. Fourteen double-strength heat sinks handle the heat buildup very well, though dangerous heat spikes often occur if all the weaponry is fired simultaneously. The mech, as suspected, has a major weakness in its speed. Even with an XL engine, the Metal storm is only capable of a 50 kph top speed. This has limited the mech's role to defense and assault missions where speed is not a factor.",
    ],
  },
  {
    id: "phx-021j", name: "Phalanx PHX-021J", catalogClass: "Assault 'Mech", kind: "BattleMech", tons: 85, page: "phx-021j.html", by: "Nic and Chris",
    tro: [
      { label: "Mass", value: "85 Tons" },
      { label: "Chassis", value: "Sampson Heavy Carbon Core" },
      { label: "Power Plant", value: "Sampson Power 255" },
      { label: "Cruising Speed", value: "32.7 km/h" },
      { label: "Maximum Speed", value: "57.2 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Strike 20-L LRM-20 Pack", "6 Sampson Strike-6S SRM-6 Pack"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3a" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 3" },
    ],
    fluff: [
      "Designed as a relatively low-tech yet hard hitting assault mech, the Phalanx relies solely on missile weapons for its offensive punch. A LRM-20 mounted in place of the right arm provides an effective long-range punch. Three tons of LRMs keep the LRM pack in action for even the longest battles. The main weapon systems on the Phalanx are the three SRM-6 packs in each torso. An unprecedented 36 missile tubes provides massive short-range firepower, even through anti-missile system screens. The mech itself uses none of the newer structural technologies, like extralight engines, endo steel or ferro-fibrous armor. This results in an inexpensive and easily maintained mech. This mech is best used in conjunction with faster mechs armed with NARC pods to increase the efficiency of the missile systems.",
      "Sampson also produces a lower technology version for sale to lower-end buyers. This version uses 16 standard heat sinks in place of the 15 doubles and the CASE.",
    ],
  },
  {
    id: "hnt-03uj", name: "UberJaeger HNT-03UJ", catalogClass: "Assault 'Mech", kind: "BattleMech", tons: 100, page: "hnt-03uj.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "100 Tons" },
      { label: "Chassis", value: "Sampson 937HNT Carbon Core Plus" },
      { label: "Power Plant", value: "Sampson Extralight Hi-Power 300" },
      { label: "Cruising Speed", value: "32.7 km/h" },
      { label: "Maximum Speed", value: "53.8 km/h" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Stoneheart Ultra Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Iron Fist Gauss Cannon", "1 Sampson Purifier ER Particle Cannon", "1 Sampson Strike-10L LRM Rack", "2 Sampson Fire Lance Medium Lasers", "1 Sampson Strike-2S SRM Rack", "1 Sampson Hellripper Ultra-10 100mm Autocannon", "1 Sampson Microlight Small laser"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3 with Angel ECM" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 2" },
    ],
    fluff: [
      "This 'mech was the result of the hunter design team's effort to add the extremely powerful Hellripper Autocannon onto the standard Hunter design. Test pilots of the original Hunter and Jaeger 'mechs were highly impressed with the Hellripper's battlefield performance, but were dissatisfied with the Jaeger's lack of short-range auxiliary armaments. The team first tried to add the cannon on the standard Hunter, but the extra weight of the cannon caused unacceptable amounts of stress on the internal structure. The structure was upgraded, and the designers found they could add several more tons of armor without causing system failure. Finally, an Microlight small laser and an Angel ECM suite were added. The result was the UberJaeger - the first of Sampson's assault 'mechs. This 'mech uses many of the same parts as the Hunter and Jaeger, and still uses the Sampson Hi-Power engine, making repairs and logistics much easier. Unfortunately, the upgrade further aggravates the series' weakness - slow speed. Although the Uberjaeger moves at the average speed for 'mechs its size, it still is left in the dust by almost every other 'mech on the field.",
    ],
  },
  {
    id: "azh-666", name: "Azheel AZH-666", catalogClass: "Assault 'Mech", kind: "BattleMech", tons: 100, page: "azh-666.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Mass", value: "100 Tons" },
      { label: "Chassis", value: "Sampson Ultra-Heavy Carbon Steel w. Blood Rage Triple Strength Myomer" },
      { label: "Power Plant", value: "Sampson Ultra Power 400XL" },
      { label: "Cruising Speed", value: "43.4 km/h (56.8 km/h)" },
      { label: "Maximum Speed", value: "64.2 km/h (81.7 km/h)" },
      { label: "Jump Jets", value: "none" },
      { label: "Jump Capacity", value: "none" },
      { label: "Armor", value: "Sampson Heavy Crystal Plate" },
      { label: "Armament", value: "", items: ["1 Sampson Hellripper Plus Ultra-20 100mm Autocannon", "3 Sampson Fire Lance Medium Lasers", "1 Nitro Blast coolant system", "1 Sampson Dark Wrath Claw", "1 Sampson Dark Wrath Battle Fist"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Communications system", value: "Sampson Interlink-3a" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 4" },
    ],
    fluff: [
      "'Mechs such as the Berserker and Hatchetman have long gained notoriety for their hand-to hand weapons. The Azheel is Sampson's hand-to hand 'mech, designed to surpass every other 'mech in existence in raw physical power. The 'mech was built on the largest chassis available, with the massive new Ultra Power 400XL as the driving force. All the myomers are the newly developed Blood Rage Triple Strength myomer. Each strand of the highly volatile muscle fiber is sheathed in rubber, protecting it from exterior catalyzing and preventing the strands from tearing under the tremendous forces they are regularly subjected to. This combination allows the Azheel to attain speeds of over 80 km/h - unprecedented speeds for a mech this size. Each arm sports the latest in hand-to-hand combat weapons: the right arm carries the Dark Wrath Claw, a powerful yet nimble claw capable of tearing a Griffin in half and then picking up the pilot without so much as bruising him. The left arm sports a Dark Wrath Battle Fist. This weapon emphasizes raw power over everything else. Although this weapon is clumsy and unwieldy, it packs roughly twice the damage capacity of the claw on the other arm. The massive Hellripper Plus autocannon was added in the right torso. The Hellripper Plus is an upgraded Hellripper, capable of sustaining fire for twice as long before needing to cool the delicate reloading mechanism. Three Fire Lance medium lasers were added as a last resort. The Azheel is best used in close, confined quarters where its severe range handicap will not come into play, and where it can close quickly to tear its opponents to shreds. An Azheel becomes one hundred tons of really expensive target on an open field, where enemies can pick it apart from long range before the Azheel can close to a short enough range to bring the massive Hellripper Plus to bear.",
    ],
  },
  {
    id: "avg", name: "Avenger AVG Tank Series (AVG-1 to AVG-5)", catalogClass: "Vehicle", kind: "Tracked vehicle", tons: 80, page: "avg.html", by: "Nic and Chris",
    tro: [
      { label: "Type", value: "Sampson Tracked Assault Vehicle" },
      { label: "Tech", value: "Inner Sphere" },
      { label: "Introduced", value: "3058" },
      { label: "Mass", value: "80 tons" },
      { label: "Movement", value: "Tracked" },
      { label: "Power Plant", value: "Sampson Power 240 Vehicle Fusion Model" },
      { label: "Cruise Speed", value: "32.1 kph" },
      { label: "Flank Speed", value: "53.8 kph" },
      { label: "Armor", value: "Sampson Chainmail Ferro-Fibrous" },
      { label: "Armament", value: "Varies with model" },
      { label: "Manufacturer", value: "Sampson Mechanized Industries" },
      { label: "Communications Systems", value: "Sampson Interlink-4 Vehicular" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 3 Vehicular" },
    ],
    fluff: [
      "The Avenger tank series was the first war machine produced by Sampson. Roughly based on the Shrek chassis, much loved by Heinrich Jaeger, the Avenger series was to be the backbone of Sampson's defense forces until the first Hunter walked off the production line. The main strength of the Avenger series was its semi-modular construction. The basic chassis, with the armour, engine, and basic electronics was identical in all five tanks. The completed chassis then had weapons and equipment added onto hardpoints, making the tank either a specialized assault unit, a general-purpose tank, or a large-capacity cargo carrier. Unfortunately, the ferro-fibrous armour originally installed on the tank was faulty: large cracks would develop and chunks of the armour would fall off. Though this problem was later corrected, the error has made Sampson engineers mistrust ferro-fibrous armour.",
    ],
  },
  {
    id: "paranoia", name: "Paranoia Hovertank", catalogClass: "Vehicle", kind: "Hover vehicle", tons: 35, page: "paranoia.html", by: "Nic and Chris",
    tro: [
      { label: "Type", value: "Sampson Hovertank" },
      { label: "Tech", value: "Inner Sphere" },
      { label: "Introduced", value: "3058" },
      { label: "Mass", value: "35 tons" },
      { label: "Movement", value: "Hover" },
      { label: "Power Plant", value: "Sampson Power 70 Vehicle Fusion Model" },
      { label: "Cruise Speed", value: "74.5 kph" },
      { label: "Flank Speed", value: "117.3 kph" },
      { label: "Armor", value: "Sampson Stoneheart Heavy" },
      { label: "Armament", value: "", items: ["1 Sampson Purifier Particle Cannon", "1 Sampson Strike-6S Short-Range Missile System", "3 Sampson MiniGuns", "1 Sampson Strike-2S Short-Range Missile System"] },
      { label: "Manufacturer", value: "Sampson Mechanized Industries" },
      { label: "Communications Systems", value: "Sampson Interlink-4 Vehicular with C3 Slave" },
      { label: "Targeting and Tracking System", value: "Sampson God-Eye 3 Vehicular" },
    ],
    fluff: [
      "The second Sampson vehicle, the Paranoia was largely designed for export. It is a general-purpose fast strike hovercraft, with a PPC for long range firepower and several SRM packs to provide a short-range punch. It has become a major seller due to its coupling of high firepower and high speed on one chassis. Sampson keeps several of these exceptional hovercraft handy for use as raiders or for recon, but they are not that useful in the space-based Warhammer system.",
    ],
  },
  {
    id: "conqueror", name: "Conqueror Space Control DropShip", catalogClass: "Spaceship", kind: "Aerodyne DropShip", tons: 35000, page: "conquer.html", by: "Nic and Chris", mark: "*",
    tro: [
      { label: "Type", value: "Sampson Military Aerodyne Dropship" },
      { label: "Use", value: "Space Control Ship" },
      { label: "Tech", value: "Inner Sphere" },
      { label: "Introduced", value: "3058" },
      { label: "Mass", value: "35 000 tons" },
      { label: "Length", value: "384 metres" },
      { label: "Width", value: "102 metres" },
      { label: "Height", value: "56 metres" },
      { label: "Fuel", value: "200 tons" },
      { label: "Tons/burn day", value: "1.84" },
      { label: "Safe thrust", value: "4" },
      { label: "Max thrust", value: "6" },
      { label: "Heat sinks", value: "840 (1680)" },
      { label: "Structural Integrity", value: "20" },
    ],
    fluff: [
      "The Conqueror is designed to be a one-dropship answer to any situation, and Sampson designers and engineers pushed modern technology to the limits to manufacture it. The designers chose an aerodyne frame to allow the Conqueror to operate well on offensive missions. They then designed an ingenious cargo hold which allowed for rapid loading and unloading of troops, vehicles and 'mechs simultaneously. Four elevator shafts are positioned around the troop decks. Each elevator can hold two mechs, a lance of vehicles, or a squad of infantry. When landed, these elevators can unload the regiment of troops the Conqueror carries in less than 3 minutes. In addition, theses elevator shafts also extend to the roof. The aerospace assets onboard can be carried up to the roof for space launch, or unloaded on the ground. The flat top of the Conqueror can also be used as a runway to launch aerospace fighters when the dropship has landed. The Conqueror is also armed with an unprecedented array of weapons. Its primary armament consists of one hundred ER PPCs in turrets scattered over the hull. Backing these up are nine UAC/20. Finally, two hundred machine guns were added to make a nearly impenetrable shell of missile defense, and to repel boarders. The Conqueror has also been used to experiment with design concepts. The first variant adds a naval PPC on a forward facing roof turret. This cannon can be used for orbital bombardment of ground targets, or for ground defense against spaceborne attacks. The second experimental variant is a VTOL capable craft. An engineer realized that the transit drive, mounted on the bottom of the ship, was powerful enough to lift the ship straight up. He assumed that a few minor modifications would be all that was needed to make an aerodyne ship VTOL capable. The problems proved to be much bigger than originally anticipated, but the idea eventually proved successful. The VTOL Conqueror is capable of hovering and landing like a spheroid dropship. A naval missile system was also added as a long-range tactical strike weapon.",
    ],
  },
  {
    id: "halifax", name: "Halifax Exploratory Cruiser", catalogClass: "Spaceship", kind: "WarShip", tons: 500000, page: "halifax.html", by: "Nic and Chris",
    tro: [
      { label: "Tech", value: "Sampson" },
      { label: "Introduced", value: "3058" },
      { label: "Mass", value: "500 000 tonnes" },
      { label: "Length", value: "595 metres" },
      { label: "Sail Diameter", value: "1123 metres" },
      { label: "Fuel", value: "20 000 tons (10 000)" },
      { label: "Tons/burn day", value: "39.52" },
      { label: "Safe thrust", value: "3" },
      { label: "Maximum thrust", value: "5" },
      { label: "Sail Integrity", value: "4" },
      { label: "Drive core integrity", value: "13" },
      { label: "Heat sinks", value: "5819" },
      { label: "Structural Integrity", value: "50" },
    ],
    fluff: [
      "The Halifax is Sampson's first full fledged WarShip. Designed as a small but powerful starship capable of handling one-on-one engagements with most clan warships and delivering heavy blows as it flees from those it can't. The original design was based on an orbital habitat design. The habitat met structural requirements for the warship, plus many of the components, such as life support an a computer core, were already met. The central farming space was perfect to fit the massive drive core of a Kearny-Fuchida drive. The designers then added a massive NachtFlamm fusion drive system on one end of the habitat/jump drive combination. The naval designers then turned their attention to the offensive capabilities of the design. Nautical PPC's were designated as the primary weapon system, and ten of the heaviest available were installed on various hard mounts on the outside of the hull. Ten heavy nautical lasers and ten heavy missile launchers were added in the same weapons spread as the particle beams. As point defense, one hundred twenty particle beams and eighty anti-missile systems were added in individual turret mounts in a spread to insure maximum coverage against fighters and missiles. Sampson armor plate was then layered over the hull. As a final touch, two hyperpulse generators were added to aid in long-range communications: one in a nose turret, and one nested among the engines in the rear. For a fundamentally patchwork design, the Halifax cruiser works exceptionally well. It can easily outfight ships twice its weight, plus it is a very comfortable and reliable design. After the Halifax slipped its moorings and made its first interstellar jump, the spines of three more ships were laid out. Unfortunately, supplies of hydrogen for the Kearny-Fuchida drive dried up, and only the Ottawa had the Kearny-Fuchida drive installed. Undaunted, the other two ships had the cavernous interior left vacant by the lack of the drive refitted with farming modules and residential areas and became insystem patrol ships and space habitats.",
    ],
  },
  {
    id: "str-fr3", name: "Star Fire STR-FR3", catalogClass: "Aerospace fighter", kind: "Aerospace fighter", tons: 75, page: "str-fr3.html", by: "Nic and Chris",
    tro: [
      { label: "Type", value: "Sampson Heavy Aerospace Fighter" },
      { label: "Use", value: "Heavy Fighter" },
      { label: "Tech", value: "Inner Sphere" },
      { label: "Introduced", value: "3058" },
      { label: "Mass", value: "75 tons" },
      { label: "Fuel", value: "5 tons" },
      { label: "Safe thrust", value: "6" },
      { label: "Max thrust", value: "9" },
      { label: "Heat sinks", value: "15(30)" },
      { label: "Structural Integrity", value: "8" },
    ],
    fluff: [
      "The Star Fire is Sampson's standard heavy fighter. Three PPC's form its primary long range strike, backed up by a short-range barrage of short range missiles and lasers. A Sampson Hi-Power 300XL fusion engine provides four and a half G's of acceleration at maximum thrust, enabling the Star Fire to keep up with most fighters of the clans and the inner sphere. Twelve tons of armor provide more than adequate protection for a heavy fighter. Though this fighter is not particularly exceptional, it remains a solid heavy workhorse fighter suitable for both space combat, atmospheric dogfighting, or ground attack fighter. The Star Fire has one other advantage: Sampson industries has been cranking out the design at full tilt for over three years. Currently there are 285 Star Fires in active duty with Sampson, 48 have been exported for sale, and another 794 are in warehouses in the Warhammer system. Sampson can afford to send these ships in swarms from orbital bases or from dropship carriers.",
    ],
  },
  {
    id: "str-scr2", name: "Star Scream STR-SCR2", catalogClass: "Aerospace fighter", kind: "Aerospace fighter", tons: 30, page: "str-scr2.html", by: "Nic and Chris",
    tro: [
      { label: "Type", value: "Sampson Light Interceptor" },
      { label: "Use", value: "Light Interceptor" },
      { label: "Tech", value: "Inner Sphere" },
      { label: "Introduced", value: "3058" },
      { label: "Mass", value: "30 tons" },
      { label: "Fuel", value: "4 tons" },
      { label: "Safe thrust", value: "12" },
      { label: "Max thrust", value: "18" },
      { label: "Heat sinks", value: "10(20)" },
      { label: "Structural Integrity", value: "12" },
    ],
    fluff: [
      "The Star Scream is the standard light interceptor of the Sampson Aerospace Wing. As all interceptors, the Star Scream was designed as a high-speed, heavily armed space superiority fighter. To give the Star Scream the necessary speed Sampson's favorite engine, the Hi-Power 300XL was modified into a fusion thrust engine. A Sun Lance ER laser was put in as the primary armament, due to its excellent power and long range. Four Fire Lance lasers were put in as short range firepower, and a MicroLite small laser was put in as a bare minimum rear defence. The only downside to the fighter is the armor. Sampson designers made a decision that in order to maximize firepower and speed armor had to be sacrificed. The Star Scream carries only enough armor to stop a few shots, relying on speed and firepower to carry the day.",
    ],
  },
  {
    id: "av-ro3", name: "Arrow II AV-RO3", catalogClass: "Aerospace fighter", kind: "Aerospace fighter", tons: 50, page: "AV-RO3.html", by: "Nic and Chris", mark: "#",
    tro: [
      { label: "Type", value: "Sampson Stealth Fighter" },
      { label: "Use", value: "Stealth fighter" },
      { label: "Tech", value: "Inner Sphere" },
      { label: "Introduced", value: "3059" },
      { label: "Mass", value: "50 tons" },
      { label: "Fuel", value: "6 tons" },
      { label: "Safe thrust", value: "8" },
      { label: "Max thrust", value: "12" },
      { label: "Interplanetary accel", value: "1 gravity" },
      { label: "Tons/burn day", value: "1" },
      { label: "Heat sinks", value: "10(20)" },
      { label: "Structural Integrity", value: "8" },
    ],
    fluff: [
      "The Arrow II had a strange history. The original idea for the fighter came from a Dr. O'Connor, a history enthusiast and aeronautical engineer. The Doctor had struck upon the idea when he was browsing through some historical data about the beginnings of flight in the twentieth century. As he was flipping through an ancient 21st book on this subject, he chanced upon an article about the Avro Arrow. He immediately fell in love with the sleek triangular lines of the ancient plane, and as he read about its history, he became more and more enamoured with the idea of recreating the Canadians' achievement of making an aircraft that was decades ahead of its time. Unfortunately, the original designs had been destroyed a millennia ago, when the plane's project had been cancelled by an overzealous prime minister. Undaunted, O'Connor called together several of his colleagues and began to design a state of the art fighter in the spirit of the Arrow. The team began by specifying that the fighter should be a well armed medium fighter with above average maneuverability. The much beloved Sampson Hi-Power 300XL engine, recently adapted to aerospace use, was decided upon as the powerplant. A Hellripper autocannon was mounted in an underbelly pod, and was supplied with ample ammunition for extended engagements. Finally, four Fire Lance medium lasers were added to the nose and wings to round off the armament. Ferro-Aluminum armor was layered on to give excellent protection. However, when the design was submitted it was rejected by Sampson High command, as there was no call for a medium fighter due to the massive overproduction of the Star Fire and Star Scream fighter designs. Crushed, the design team disbanded, each member taking copies of the designs. O'Connor returned to his library work, dutifully sorting through the ancient manuscripts. Months later, O'Connor found the ancient book of history again, and began to browse through again in an effort to recapture his initial inspiration. He did. Later in that book he found an article on the F117A Stealth fighter, another late twentieth century design. He realized that the Arrow Two's advanced systems would be ideal for a stealth fighter. He recalled the design team, and after months more work they had modified their design into a near-invisible stealth fighter. The changes called for the removal of some armor to make room for the new ECM systems and stealth modifications, but in the end a truly magnificent product was made. Sampson high command snatched up the idea, and produced a few of these fighters to be used as harassers, covert strikers, and long-range interceptors.",
      "Heavy Assault version - remove UAC10, all ammo, and one nose medium laser. Add Ultra PPC and five more heat sinks.",
    ],
  },
  {
    id: "gun-3r", name: "Gunslinger GUN-3R", catalogClass: "Mech from the Internet", kind: "BattleMech", tons: 85, page: "gun-3r.html", by: "David Matthew Gottlieb (designer, as the page prints)", mark: "#",
    tro: [
      { label: "Mass", value: "85" },
      { label: "Chassis", value: "Standard" },
      { label: "Power Plant", value: "255" },
      { label: "Cruising Speed", value: "32.4 KPH" },
      { label: "Maximum Speed", value: "48.6 KPH" },
      { label: "Jump jets", value: "0" },
      { label: "Jump Capacity", value: "0 meters" },
      { label: "Armor", value: "Standard" },
      { label: "Armament", value: "", items: ["2 Sampson Ultra PPCs", "1 LRM-20 launcher", "1 AC / 2"] },
      { label: "Manufacturer", value: "Sampson Mechanized Armaments" },
      { label: "Designer", value: "David Matthew Gottlieb" },
      { label: "Communications system", value: "Sampson Interlink-2" },
      { label: "Targeting and tracking System", value: "Sampson God-Eye 2" },
      { label: "Type", value: "GUN-3R Gunslinger" },
    ],
    fluff: [
      "Designed to test the combat effectivity of the ultra PPC, the Gunslinger prototype has been released to several Sampson units as a test, and if results are promising, the Gunslinger will be distributed widely and the Ultra PPC will be used in future 'mech designs. The weapons are configured so that a weapon can be fired every round, even when the Ultra PPCs are charging, and the AC is added for extra firepower and for backup in case any of the main weapons systems are knocked out. As the 'mech would be effective in close combat only forty seconds out of every minute, it is expected to be used for long range support to units in close combat.",
    ],
  },
  {
    id: "night-wolf", name: "Night Wolf", catalogClass: "Mech from the Internet", kind: "BattleMech", tons: 100, page: "mech5.html", by: "Not named on the page (Net Mechs One, a reader's submission)",
    mordel: "Shares its name with other designs on Mordel (canon Night Wolf 90 t; fan Night Wolf NGT-1A 100 t and others); this one is its own design.",
    fluff: [
    ],
    ourFluff: [
      "Overview: When Sampson opened its design system to its best MechWarriors, the first submission to reach the engineers asked for a 100-ton machine built from the Clan technology the 3rd Panzer Brigade carried home from Goat Path. The Night Wolf is that machine: a one-off assault 'Mech on a Clan XL engine and endo steel frame, assembled in the Warhammer plants from salvage and Sampson-made parts.",
      "Capabilities: Each arm carries a Gauss rifle beside an ER PPC, so the Night Wolf hits as hard at long range as most assault 'Mechs do up close. Paired Streak SRM 6 and SRM 6 racks in the side torsos finish what the arms start. In 3059 Sampson's technicians fitted a Watchdog suite to it, the first one the colony had working, and the Night Wolf has carried it since.",
      "Deployment: Only one was built, and its pilot has turned down every offer to have a second made. It serves with the Warhammer home guard.",
    ],
  },
  {
    id: "stone-rhino-i2", name: "Stone Rhino I2", catalogClass: "Mech from the Internet", kind: "BattleMech", tons: 100, page: "mech5.html", by: "Not named on the page (Net Mechs One, a reader's submission)",
    mordel: "A variant of the canon Stone Rhino (Behemoth) name; Mordel holds the canon 'Mech and other fan Stone Rhinos, not this one.",
    fluff: [
    ],
    ourFluff: [
      "Overview: The Stone Rhino I2 began as a Clan Stone Rhino, the 'Mech Inner Sphere forces call the Behemoth, crippled in the fighting on Goat Path and carried off-world as salvage. Sampson's technicians rebuilt it in Warhammer, and the I2 is the second rebuild of that same frame.",
      "Capabilities: Warhammer could not make Clan Gauss rifles or their slugs, so the rebuild gave the frame two Inner Sphere Thunderbolt 20 launchers in the side torsos, with two tons of missiles each. ER PPCs and SRM 4s stay in the arms, coolant pods help the frame shed the PPCs' heat, and a laser anti-missile system in the head replaces the ammunition an ordinary AMS would need. The frame keeps its jump jets.",
      "Deployment: One frame, rebuilt twice. Its pilot won it in Sampson's trials and keeps it in Warhammer's defence force.",
    ],
  },
  {
    id: "akuma-y", name: "Akuma Y", catalogClass: "Mech from the Internet", kind: "BattleMech", tons: null, page: "mech5.html", by: "Not named on the page (Net Mechs One, a reader's submission)",
    mordel: "A variant of the canon Akuma name (canon 90 t); the page prints no tonnage.",
    fluff: [
    ],
    ourFluff: [
      "Overview: The Akuma Y is a rebuild of a Draconis Combine Akuma, one of the first of its kind to leave Combine space, which reached Warhammer with a mercenary MechWarrior who then took Sampson citizenship. Sampson's design teams kept the 90-ton frame and its standard 270 engine, and rebuilt almost everything else.",
      "Capabilities: Endo steel replaced the original structure, and the weight it saved went into armor and missiles. A PPC in each arm leads, with a medium pulse laser and a medium laser beside them. An MRM 30 and Streak SRM 4 and SRM 6 racks fill the torso. The right arm ends in a claw, which the pilot asked for and the engineers fitted only after warning that it crowds that arm.",
      "Deployment: One built. Its pilot has used it in duels as well as in the field.",
    ],
  },
  {
    id: "sl-black-widow", name: "SL-Black Widow", catalogClass: "Mech from the Internet", kind: "Four-legged BattleMech (Clan)", tons: 50, page: "mech7.html", by: "Nathan J. Galeotti",
    mordel: "Shares its name with other Black Widows on Mordel (35 t and 45 t fan designs); this 50 t quad is its own design.",
    fluff: [
      "The Black Widow the Medium entrance from the Spider Line mech theme line. Weighing in at 50 tons, its full armor, incredible speed, and maneuverability ensure that it will survive most battles without even being scratched. The fact that it's a quad allows it to make difficult piloting maneuvers without much risk of falling. The Black Widow's 4 Medium Pulse Lasers allow it accurate in close firepower, that can devastate most light and medium mechs in a matter of turns. Against Heavy and Assault mechs, the Black Widow is at its finest. Using its massive speed and jump capabilities, it can totally outmaneuver its heavier opponent and slowly pick away at it. The Anti-Missile System allows defense against the missile attacks that so terrorize Light and Medium mechs.",
    ],
  },
  {
    id: "pillager-2", name: "Pillager-2", catalogClass: "Mech from the Internet", kind: "BattleMech (Clan)", tons: 100, page: "mech8.html", by: "John Almond",
    mordel: "A variant of the canon Pillager (100 t); Mordel holds the canon 'Mech and its records.",
    fluff: [
    ],
    ourFluff: [
      "Overview: The Pillager-2 is a Star League-era Pillager frame rebuilt with Clan technology from Sampson's salvage stores. The 100-ton frame came to Warhammer as scrap. Sampson's technicians gave it a Clan XL engine and Clan double heat sinks, and its pilot gave it its armament.",
      "Capabilities: Two Clan Ultra AC/20s in the side torsos fire as fast as their rounds allow, with eight tons of ammunition shared between the torsos and the arms. ER large lasers in both arms keep the Pillager-2 dangerous at range when the cannons run dry. The arms have no hands. It carries the most armor its frame can hold, and it walks at 3.",
      "Deployment: One built. It holds a breach in Warhammer's defence plans: wherever an enemy lands, the Pillager-2 goes there.",
    ],
  },
  {
    id: "bull-dog", name: "Bull Dog", catalogClass: "Mech from the Internet", kind: "BattleMech", tons: 65, page: "mech6.html", by: "Nathan Galeotti",
    mordel: "Shares its name with a 60 t Bull Dog BD-1 on Mordel; this 65 t design is its own.",
    fluff: [
    ],
    ourFluff: [
      "Overview: The Bull Dog is a 65-ton heavy 'Mech built through Sampson's design system for a MechWarrior who wanted a machine that could hold a habitat docking ring or a factory gate alone. Endo steel and ferro-fibrous armor let the design fit two PPCs, an AC/10 and a missile rack on a standard 260 engine.",
      "Capabilities: The PPCs sit in arms without hands, and the AC/10 in the right torso has two tons of rounds behind CASE. An SRM 4 in the left torso adds weight at close range. It walks at 4, and its armor favours the torso and legs over the arms.",
      "Deployment: Built to order for one MechWarrior. Its designer later sent Sampson more designs, the SL-Black Widow among them.",
    ],
  },
  {
    id: "mamba", name: "Mamba", catalogClass: "Mech from the Internet", kind: "BattleMech", tons: 80, page: "mech6.html", by: "Nathan Galeotti",
    fluff: [
    ],
    ourFluff: [
      "Overview: The Mamba is an 80-ton assault 'Mech built through Sampson's design system around an XL engine, so it is quicker than most 'Mechs of its weight and can jump. Its designer, who also drew the Bull Dog, wanted a machine that could both lead an assault and catch the units that run from one.",
      "Capabilities: Two large lasers fill the left arm, which has neither lower arm nor hand. The right arm carries a hatchet. An AC/10 in the right torso, with five tons of rounds behind CASE, and an LRM 5 in the left give it something to fire at every range. Jump jets in the legs lift it 4 hexes.",
      "Deployment: Built to order for one MechWarrior, and kept in Warhammer.",
    ],
  },
];
