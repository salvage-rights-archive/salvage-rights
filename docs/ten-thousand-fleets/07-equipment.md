# Ten Thousand Fleets — equipment found in the story

Status: reference plus proposal, 2026-11-30. An inventory of gear the serial actually names, sorted by who carries
it, with the chapter where it appears. Internal reference: see [`species/README.md`](species/README.md).

The point of this note is to stop the catalogue inventing names the setting already has. Each entry says whether it
is **statted** (it has an id and can be carried or mounted — 'Mech parts in `src/rules/catalog.ts`, personal gear in
`src/data/kit.ts`), **folded** (it is modelled by an existing rule rather than a new item), or **no record** (only
used where the text itself leaves nothing to model).

**The inclusion ruling (1 December 2026) removed the old "fluff" status.** When in doubt, include it: a mechanic that
is written can be switched off later, while one that was never written has to be found in the capture again. So every
item the story names now has a record, and every record that is not core names the optional module that can switch it
off — see §12. All modules are **on by default**.

## 1. Personnel weapons and gear

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| BA-50 flechette rifle | Standard marine and Imperial Guard long arm; fires bursts; a sidearm-scale threat to unarmoured torso | statted as `flechette-rifle`; also the weapon cadets carry at the shoulder on punishment marches, in full uniform, round the centre of campus (ch. 79) | 55, 79, 133, 139 |
| Flechette pistol | Jessica's sidearm, a **.50-calibre dart** from a pistol, tied to her shackled AI: Aegis is hooked into it and can adjust the force her powered systems bring to bear. In ch. 121 she draws and fires in one motion at Amity Vogel's head; the dart veers aside at the last moment and ricochets off the laboratory wall. Ch. 124 puts one on **Eshika Kana**'s hip in the field, worn with a black skinsuit and a braid.| statted as `flechette-pistol` | 121, 124 |
| Imperial Guard exosuit | Full-body suit worn by the guard on ceremonial and close-protection duty Ch. 111 is the suit geared for a fight rather than a ceremony: **contoured braces** supporting the legs, arms and lower back, hooked into **powered systems** that move with a soldier's natural gait and magnify the strength the muscles bring to bear, with a **black helmet whose visor doubles as a computer screen**. The weapons carried with it on that duty are handguns and cut-down rifles "meant for use in tight quarters", not the cadets' full-length flechette rifles. Ch. 121 names the model — the **Aachen Bionics armoured exosuit, version 5.3**, produced on Terra exclusively for the imperial guard — and its numbers: contoured braces on powered systems that let Jessica lift **ninety kilograms** as easily as ten and deadlift nearly **nine hundred** on her best day; ceramic plates with a **shock-absorbing gel** between; a helmet and visor rated to stop **fifty-calibre rounds**; and an **Aegis interface** fitted over the months between semesters. Aegis reads the battery at **ninety-nine percent**, is hooked into her flechette pistol, can adjust the force the powered systems apply, and judges it could jump her onto a single-storey roof without breaking bones. Ch. 124 shows the underlayer: a **black skinsuit** "meant to go beneath the powered armor imperial guards wore when they expected a fight," worn by Eshika Kana with her hair in a braid and a flechette pistol at her hip.| statted as `guard-exosuit` (kit) | 111, 121, 124, 135 |
| Laser rifle | Line-infantry and mech-scale rifle; Na'xir fliers carry a yellow version | statted as `light-laser` / `infantry-rifle` proxies | 56, 127, 130 |
| Psionic rifle | LeShaii weapon using resonating crystals; the beam stuns living sentients rather than burning armour, but its psionic force can kill a disembodied mind — ch. 130's purple beam leaves the entity a scorch mark | statted as `psi-rifle` | 112, 130 |
| Combat knife, bayonet | Fixed bayonets on Na'xir rifles; cadet blades in the duel | statted as `combat-knife` (AP 1, melee) | 55, 84 |
| Armoured formalwear | A formal corset rated to stop a flechette rifle at the core | statted as `armoured-formalwear` (torso AV 3) | 27–34 |
| Imperial Guard scanner | Handheld sweep that does three jobs: a **magnetic field detector** for GPS trackers, a **radio-frequency scan** for transmissions, and **infrared** for hidden cameras. Jessica runs one over a study room and calls it clean in under a minute | recorded, no stat | 44 |
| Grav-sensor array (ship-grade, jury-rigged) | The ch. 121 test: an entire grav-sensor system pulled out of the *Honor* and rebuilt in the infirmary's second sub-basement by Doctor Beckford, Isla Emonstone, Chief Jastrow and Technician Third Class Aviz. It draws more power than Seung's laboratories can supply — the first attempt kills every light in the lab — and is wired into the academy mains through a **trench a hundred yards long** dug across the campus grass. The resolution is coarse: masses and a rough outline, never a picture. On its third attempt it reads **three moving targets of sixty to seventy kilograms** and a **fourth of about ninety**, and the fourth turns to look at it. | recorded, no stat | 121 |
| Imperial Intelligence counter-surveillance device | A pocket unit doing three jobs at once: **white noise** to interfere with audio-recording, **jammers** to prevent transmissions, and a **charged crystal** "courtesy of our new LeShaii citizens, to force away any telepathic observers". Yarborough sets it on the commandant's desk and calls the result privacy; C'rise, reaching Arc through a blocked network, feels it as a spike of pain and a withdrawal | recorded, no stat | 74 |
| Field medical kit | Corpsmen and Medisynth vehicles; the story's casualty care is vehicle-mounted | statted as `field-medical-kit` | 99–104 |
| Emergency oxygen | Every mech carries a five-litre tank and converter: forty-eight hours sealed or submerged | folded into scenario rules | 55 |

**Imperial Standard Rations (ISR).** Sealed bagged meals with a flameless heater — magnesium, iron powder and salt,
plus water to the printed line; overfill it and it boils over onto the ground (ch. 13). Arc draws number ten, chili
and pasta with artificial meat. The technology predates the exodus from Terra and is still what every service eats in
the field.

## 2. Mech weapons and equipment

### Fixed equipment and pod space

A 'Mech is not a sealed pattern. Part of its armament is **chassis** — cast into the frame, built into a limb, or
welded on at the factory — and the rest is **pod tonnage**: open capacity that the pilot and the maintenance crew
fill for the mission and swap out again afterwards. The serial shows this without ever naming it. The same F-3
Janissary carries a plasma blade on a magnetic lock behind the shoulder in one chapter (ch. 9) and four 20 mm
revolving autocannons with a ten-metre CrCoNi war club in both hands in another (ch. 16). The Kestrel is the other
case entirely: its arms "had sacrificed articulated hands in favor of twin, integrated heavy lasers" (ch. 1) —
those two are the machine, and no crew pulls them. Ch. 120 is the same machine from the inside: no hands at
all, the two built-in heavy lasers "each massed more than any one of the mech's four actual limbs", the legs
and upper arms "more suggestions than anything else" acting mostly as support for the thrust-vectoring
nozzles, and wings off the shoulders with no human equivalent. Its protection is **ablative armour tiles**
rather than the reinforced silicon nitride ceramic of the land 'Mechs — better against the heat of re-entry,
worse against weapons, which the machine's 80 t, heavier guns and longer reach partly answer. Ch. 129 puts numbers on the two guns: each is **8.5 tons** and draws **double a rifle's power**, and at **14.9 kilometres** their thick blue bars cut through a Tyro's hip, torso and head.

In this table:

- A mount marked **fixed** is chassis. It cannot be re-selected, and a captured machine keeps it.
- Every other mount is **pod**. A pilot may reload it between games — `withPodLoad` in `rules/construction.ts`
  replaces the pod and leaves the fixed guns alone.
- **Pod space** is the pod load's own mass plus whatever the chassis has not spent. Reloading inside that figure is
  legal; going past it is a mass finding, which the builder and the validator both raise rather than trimming
  silently.

The Tyro's four hardpoints are pod, which is why the academy can hang lasers on the training machines and why our
record keeps two autocannons on them as well. The Kestrel's lasers are fixed; its racks are not.


**Generations.** The Tyro, Culverin and Janissary are **third-generation** Imperial chassis, and the serial calls
that generation "on the back end of its life cycle" (ch. 3). That is why the academy still trains on a Tyro and why
a Culverin is a first-class cadet's qualification rather than a frontline machine: the fleet is buying newer hulls
while the third generation fills the school and the second-line formations.
Ch. 104 puts the same point in a pilot's mouth. De Ligne flies the only Culverin on the Snarl operation and
says why: "There aren't a lot of Culverin pilots at the moment. It's not the most popular model at the best
of times. You can probably guess why." The reason is doctrine and not armour — a Culverin pilot "really has
to be alright with working in a team, all of the time. You need Outriders to find you targets, and
Janissaries to keep you safe. Everyone loves having the heavy guns around, but hardly anyone wants to
actually be the one in the cockpit."


| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| 30 mm rotary autocannon | Seven-barrelled, 1,200 rounds in a Janissary loadout; Broadleaf Arms make Ch. 109 is the gun in a qualification run: toggled over to **armour-piercing**, fired in a three-round burst that threw splinters off the trees behind a moving Outrider and took its leg off below the knee, with paint shells standing in for live rounds.| statted as `rotary-autocannon` | 109, 113, 118 |
| The five line models | The Imperium's standard **third-generation line 'Mechs**, and only five of them: the **R-3 Outrider**, **F-3 Janissary**, **A-3 Culverin**, **FS-3 Kestrel** and **AS-3 Leviathan** — "every one of the five standard third generation Imperial line mech models", which is what the academy's Intermediate Pilot Training puts every cadet through (`12-` §6). The generation that the ch. 3 passage calls "on the back end of its life cycle" therefore runs across all five rather than the three named above | the roster records all five (`12-` §7) | 96 |
| Ejection seat | The Tyro's cockpit carries a real **ejection seat**: an angular steel frame above and below the cushions that detaches in an instant, fired by an old reliable **two-stage rocket motor**, with no grav version yet. The trainers carry **no escape capsule** — an imperial line 'Mech needs one for zero-g, hostile atmosphere and underwater work, and a Tyro never leaves Vidako — so the Kestrel's two-person pod (ch. 135) is the only capsule the story shows Ch. 119 is the two-person Kestrel's pod from the inside — the elongated egg, the angled second seat, the four batteries it costs — and shows the fitting common enough at Pinnacle that a whole flight of trainers carries it, so the ch. 135 capsule is the same assembly in service rather than a one-off.| seat modelled in `rules/ejection.ts`; the capsule is not Ch. 76 is the stock article from the inside: a training Tyro's chair is **not custom-fitted** the way *Lady Ren*'s is — "more like the old Tagma" — with a harness the pilot secures herself, and the cockpit sealed behind her by **plates of ceramic armour telescoping inward** | 37, 76, 119, 135 |
| Tyro training armour | Ch. 127 explains why a training Tyro is not a combat machine: its armour is "designed, above everything else, to protect the pilot in case of a training accident", so it is concentrated around the cockpit, and preserving the machine's combat capability "wasn't a priority". Cassie's blade cuts deep into a Tyro's thigh and the frame will not carry its thirty-five tons. | recorded, no stat | 127 |
| Electromagnetic launch catapult | Pinnacle Station's launch system, and the reason a zero-g machine does not walk out of a hangar: a **hundred-meter** run between two **stators** whose segments activate in sequence, pulling at the front and pushing at the rear, which takes a 'Mech to **two hundred and fifty kilometers an hour in a single second** and can fire one every **forty-five seconds**. The pilot's limit is quoted as **14 Gs**; the Kestrel rides it cradled at the shoulders in two armatures, and the stators light up "for safety reasons". A Kestrel's **'B' loadout** has long-range missiles in its racks and nothing else there. Nothing in the chapter gives a catapult's mass or power draw. | recorded, no stat | 118 |
| The fleet **skinsuit** | Nearly as complicated a piece of technology as the mechs: between the inner and outer layers run **spring-like coils of nickel-titanium shape-memory alloy**, and a current at the touch of a button draws them tight so the suit holds its shape "even if he was thrown out of a ruined cockpit into the vacuum". Vertically it carries **liquid-filled channels** that use hydrostatic pressure to protect a pilot from high g — **three litres of water**, in Arc's case "just enough extra weight for Arc to notice while he was moving around". Helmet and suit join at a **mating collar**, and the face-shield retracts so a pilot can breathe hangar air before sealing up (ch. 82) | worn gear, not a weapon; its g protection is narrative, and the numbers stay on the assessment sheet (`08-`) | 82 |
| Ejection in vacuum | A Tyro's cockpit is **not built for ejection into a vacuum** — Doctor Seung's phrasing, and the reason an escape capsule has to be swapped into the machine before a fight on Chel (ch. 45) | recorded, no stat | 45 |
| Personal grav device | Ch. 123 answers Rixey's question about the patients floating out of the infirmary: the Imperium does not have personal grav devices, "not without a fairly large battery, and certainly not for civilian use", which is why none of the three women is wearing one. | recorded, no stat | 123 |
| Kestrel K, the **Karabela** | Radecki's duel machine, as ch. 66 has it from the chief's own memory: "mostly a Kestrel A, set up for dog-fighting, with lasers instead of autocannons", carrying **MIRV** missiles, and with the ablative entry tiles swapped for **RSiNC ceramic plate** — a trade that costs nothing on an airless moon and buys protection against autocannons and railguns without giving up anything against lasers or plasma. **Split recorded, not restatted:** the workbook's `fs3-kestrel-k` is an 80 t machine with **32 SRMs**, vectoring thrusters and 10 g, which is not the loadout the prose describes; the stat line stays as it is until the equipment pass rules on it Ch. 77 is the machine on Chel being repainted: **eighty tons of ceramic armor, artificial graphene muscle, missile racks, and thrusters**, sprayed by a crew of techs with air-brushes in a **three-tone grey camouflage** — "one meant to represent shadowed crevices, one the light of the system's binary stars splashing across stone, and the third a shade halfway between the two" — over the solid black scheme. The purpose is stated as **optical camouflage**, and Kitree argues it is wasted on a machine meant to "paste this guy with about a billion missiles in the first thirty-seconds"; Fletcher's answer is that it "depends entirely on where he chooses to fight". Nothing in the chapter contradicts the 32 short-range missiles the stat line carries | recorded, no stat Ch. 83 has it in the air: a grey FS-3 whose arms end not in hands but in **two Centauran Optics heavy lasers** "strong enough to melt warship armor", carrying **twenty-four MIRV short-range missiles** — of which two hit Arc's shield, twenty-two went wide or died in the chaff | 66, 77 |
| The **Revenant Wolf** | Commandant Marlowe's own machine, and the first time Arc sees it is ch. 80 on the tarmac: **sixty tons**, custom-built "from the ground up", **digitigrade legs** with **toed feet**, both capped in **ultrasonic claws** meant to rend another mech's armour at close range, integrated vectoring thrusters and wings so it is as much at home in low gravity as on the ground, **two plasma blade handles** magnetically on the hips, and **two integrated laser barrels** in the torso either side of the cockpit — nearer a Tyro's rifle than a shoulder light. Light grey throughout, with a **black ace of spades** on the upper left torso, the same mark as the miniature of **Beecher Red Crest's Blood Hawk** on Arc's desk (ch. 79). The published sheet gives it 4× 127 mm artillery, 4× Kotetsu claws and 2× plasma blades (`12-` §7, `revenant-wolf`); the serial's description is of the frame and the blades, and the two are not in conflict unless a later chapter says so Ch. 112 is the machine in the hunt: it steps between Cassie and her prey and fires the two torso lasers at once, then draws a plasma blade in its right hand while flexing the ultrasonic claws on its left — "Now, show me what you've learned at fencing club." Cassie's own note is that its digitigrade legs are the speed she wants next, which would take "a lot of practice" to get used to. Ch. 125 is the machine at the summit camp, kneeling while Marlowe — one leg of her jumpsuit cut away around a fresh cast — is helped down the rope ladder and carried to a folding chair.| `revenant-wolf`, 60 t, 4× 127 mm, 4× claws, 2× blade. Ch. 101 is it on the tarmac beside fifteen smaller machines: "nearly double the mass of a Tyro", and Rain — who had only seen it through the feeds during Arc's duel — finds that "some primitive part of Rain's brain saw its silhouette and screamed 'predator'". The prose's "nearly double" is a shade under seventy tonnes against the sheet's sixty; recorded as the prose's own reading and not restatted. | 80, 101, 112, 125 |
| The **Blood Hawk** | Beecher Red Crest's machine, known to Arc first as a painted miniature; ch. 142 has Sänger call up its blueprint as the closest starting point for Arc's Kestrel refit, while warning that Red Crest's style is his own and will not fit Arc exactly. No tonnage or loadout is given. | recorded, no stat | 79, 142 |
| Arc's **Franken-Kestrel** | Planned hybrid of a stock 80 t Kestrel with stripped Culverin legs, the left arm's integrated naval laser retained, and a right hand for a handheld rail gun and plasma blade; the plan adds a plasma shield Iceni can toggle off in vacuum, while the anti-missile turret behind the head stays. The armour redesign is still to come, and no final mass or stats are given. | planned, no stat | 142–143 |
| Arc's ceramic shield | Built by **Natalie Ramírez** from two plates of **salvaged ceramic armour**, with **composite metal foam** sprayed between them — enough on its own, she says, to stop fifty-calibre bullets. Roughly rectangular, but the lower edge is two angles meeting at a sharp point in the middle; carried on the left arm, held in front of the chest and pinning the laser rifle to the chassis for a clean ballistic profile. It takes a heavy laser and two MIRV hits in ch. 83 and is thrown away, its job done | salvage, not a catalogue item | 83 |
| The escape pod | A **spherical, armoured pod** fired out of the back of a mech by explosive bolts on the rear plating. The bolts going is what severs the pilot's **neural link**, and the machine goes limp the instant the pod leaves — in ch. 84 that is how the duel ends, with Radecki's pod out of the Karabela and the empty Kestrel falling into the abyss. It is the second of ch. 82's four end conditions, and it is automatic rather than a pilot's choice | `escape-pod` | 84 |
| Two-person Kestrel trainer | The conversion the zero-g course flies in, from the inside: a **two-person ejection pod** that "takes up just a bit less than three times as much room as the original", shaped "like a sort of elongated egg" and set into the chassis at an angle, with the instructor up front and lower and the cadet's seat "almost up beneath the shoulders of the mech", reached by narrow metal steps on either side. It weighs more, and costs **four batteries** taken out with the rest turned on their sides to make room, so "the armor in the back of the torso is thin" — "a whole custom assembly", and not a machine anyone flies by choice: "Just for training sessions." The unit calls itself **Kestrel unit one-twin**, and Pinnacle keeps "a full flight of the two-person models" for instruction. Two hours on **eight tons of thruster fuel** is the patrol's allowance, burned "in short bursts". | conversion, not a stat line; the pod is the same fitting ch. 135 shows from outside | 119, 135 |
| Kestrel in atmosphere | Ch. 123's exchange between Vee and Natalie, and the first limits the capture gives: Vee says a Kestrel can be taken into atmosphere if its speed never drops below about **two hundred and sixty kilometres an hour**, and Natalie answers that this buys "like five minutes" of thruster fuel and that the machine cannot climb back out of the gravity well — "You can't get up out of the gravity well again." Recorded as the two pilots' argument, not as a flight manual; the chapter does not say whether either figure is official. Ch. 129 adds the operational descent: Goddard gives "seven, maybe eight minutes at most" at full burn and says a Kestrel is meant for zero-g manoeuvring, not atmospheric flight; the wing enters on its ablative tiles, the external surface passes **1,600 C** while the cockpit stays at **21 C**, and the narration's floor is **300 km/h**, not ch. 123's 260. The three Kestrels touch the lake at **288 km/h**. The 260-versus-300 floor and the five-versus-seven-or-eight minutes are recorded as a split, not reconciled.| recorded, no stat | 123, 129 |
| Anti-missile turret, Tyro shoulder fit | The academy's answer to a missile-heavy opponent: two **Broadleaf Arms automated anti-missile turrets**, **half a tonne** and **six hundred rounds** each, on the light laser hardpoints — which are "not much good against a Kestrel" anyway — with a **ball-and-socket mount** rigged to give as near a three-hundred-and-sixty-degree arc as the shoulder allows, fed from the existing ammo runs. In ch. 48's simulation two of them killed three of eight incoming missiles before impact, and a near miss still threw the Tyro. The turret itself is statted at 0.5 t and 600 rounds in `02-unit-construction.md` §1 . Ch. 50 supplies the counter-argument in the duke's own guard's language: "You can't possibly strap all that on a Tyro", and "there's a practical limit to how many guns you can bolt onto something" — the limit the tonnage figures state in numbers. Ch. 57 is the fit working: two turrets on a thruster-modified Tyro in the Chel canyon take **six of eight** incoming missiles, with the other two breaking on the canyon walls — "This was where Arc had died on every previous simulation", and the first time the turrets had the room to do their job | recorded, no stat; the turret itself is statted in `02-unit-construction.md` §1 Ch. 66 has Jastrow refusing to fit one to *Lady Ren* at all: "that mech is practically over-tuned already", and chaff and flares "are going to have to be enough" | 48, 50, 57 |
| Chaff and flares | A **Kestrel** carries them; a Tyro does not, which is the gap Arc names the moment he is thrown off the ground — "I need thrusters. And chaff. I need chaff launchers." Ireti Ọlatẹru's answer lists the rest of the same package: thrusters and the **internal gyroscopic systems** that stop a machine tumbling, all of it Kestrel equipment. Nothing in the story gives chaff a range, a duration or a price | recorded, no stat Ch. 83 shows the fit in use: some **ten million aluminium-coated glass-fibre dipoles**, each under eight millimetres long and one millimetre across, filling a cavern, with flares of a magnesium, Teflon and Viton fuel-oxidizer mix burning bright blue, and the AI throwing jammer signals into the cloud to make its radar frequency match the mech's | 48 |
| Flying boom | The carrier's answer to a Kestrel's fuel limit: a **telescoping, rigid tube** run out by the ship's **boom officers** into a 'Mech's tanks while both move on the same course and speed. Ch. 120 is the training for it — "finicky, exacting flying" that ends in crashes, broken booms and fuel spraying into vacuum more often than it ends clean, and that **doubles** a Kestrel's time on station when it works, without a hangar bay and a catapult in between. C'rise's Pulsar needs an **adapter nozzle** kludged by Natalie's techs and tested against the *Honor*; the test needs Marlowe and then Rear Admiral Townshend. | recorded, no stat | 120 |
| Atmospheric drop pod | Ch. 126's insertion vehicle, and not the low-altitude drop pack: a simple frame of curved panels, all heat shields on the outside, with a place for the Pulsar's feet, two handles for its articulated fingers and a rack for its rifle. A Kestrel cannot use one — it lacks the hands and feet — but does not need to: three Kestrels clamp on at half a dozen automated points and carry it down. It has no cameras, because they would melt during entry, so the pilot waits blind inside. Goddard's release is about **a thousand metres** above the summit, where the Pulsar's thrusters take over; C'rise is hit at **twelve kilometres**, when a laser cuts a strut and the pod comes apart. Ch. 127 is the pod under fire: two beams burn the heat shielding away, and C'rise gets her rifle out of the breaking frame to fire back while falling.| recorded, no stat | 126, 127 |
| Centrifuge | Second floor of the athletic building: a **seven-metre arm** with a pod at the end, a **corpsman** to strap the cadet in, and a spin-up that starts with breathing — "deep breaths in, and then push the air out through your lips like you're breathing through a straw", because the first ride feels like "a leatherback stand on your chest". The academy keeps it rather than fitting grav-plates: there is a grant application out, but grav-tech is "still kind of new", the machine cost **over thirty million credits** when installed, and refitting the room would cost millions more (ch. 48) | recorded, no stat | 48 |
| Shaking down a new machine | Ch. 65's lesson, learned the hard way on *Lady Ren*: the first thruster test ended when a **fuel line** that had been improperly secured at the factory came loose the moment it was under pressure, the readout dropping "as fast as a piece of lead thrown into water". The assembly had to be pulled, cleaned and re-attached before a testing field was cleared for the Saturday | recorded, no stat | 65 |
| Field trauma kit | What an academy patrol can actually do for a wound. Ch. 70's kit runs to disinfectant swabs, a utility knife, **thumb forceps**, **chitosan spray** and bandages, and the field surgery it supports is described in detail: incise, spread, pinch the egg out, wipe, close. Chitosan stops the bleeding and holds the cut; it does not remove what is still inside. The chapter's lesson, in Vogel's words, is that the eggs "tend to slide further into the body every time you miss a good grip" | 70 | recorded, no stat |
| Cockpit recordings | Every academy 'Mech, "from the Tyros on up to the Kestrels", records everything it does while in operation, and the academy databanks hold **hundreds of hours** of the past two years of cockpit time, which piloting instructors use to show students their weak points. That archive is the raw material of ch. 48's study sessions — and the **Imperial Guard has backdoor access to academy systems**, and by Bhaskar's account to "most imperial computers" | recorded, no stat | 44, 48 |
| 20 mm live fire | The cadets' first live autocannon practice after the simulators: "they warn you the things have a kick, but until you actually pull the trigger, you don't understand" | `light-autocannon` | 34 |
| Anti-missile turret | To survive a missile duel, a Tagma's techs pull the shoulder laser cannon and fit an **antimissile turret** in its place — the swap is canon, the range is ours | `anti-missile`, 0.5 t | 34 |
| Light autocannon (20 mm) | Twin fire-linked mounts on Tyro and Outrider shoulders — the Tyro's are **Broadleaf Arms** guns, six revolving barrels, **half a tonne each**, **1,200 rounds** between them, emptied in six seconds on full auto and fired in three-round bursts by preference; the **Centauran Optics L-27** light lasers sit beneath them | statted as `light-autocannon`, 600 rounds to the tonne; burst fire needs no rule. Ch. 102 is the magazine spent in action: three-round bursts from each gun until both were dry at full light — "he'd pulled that trigger a hundred times" — which comes to **1,200 rounds**, the figure this record already carries. | 31, 37, 102, 118 |
| Plasma accelerator | IMT shoulder mount; too dangerous to fire in a practice session. Fires "a toroid of superheated plasma", and a Janissary carries one on the shoulder alongside the war club Ch. 109 is the training-mode version from the cockpit: the weapon "wasn't actually firing at all", its effect "completely simulated, down to the visuals" — a toroid of plasma, a torso cracked open and a wrecked cockpit shown on the feed — because there is "no safe way to use the weapon in a practice session".| statted as `plasma-accelerator` | 39, 55, 109, 113 |
| Quad shoulder light lasers | Ch. 109's Janissary fit: four light lasers "mounted two to either shoulder", good to **nine kilometres** before the foliage is counted, and the longest reach Arc has aboard. One is lost to a hit on the arm, and the rest melt the barrel off an Outrider's shoulder mount | statted as `light-laser`, per tube; the four-tube shoulder fit is canon with no separate rule | 109 |
| Foliage-penetrating radar (Outrider) | Ch. 113's scout fit, and the reason Jessica takes the point: an **upgraded foliage-penetrating radar** she calls "very nice", good enough that she wants "something like this on a drone and set up an entire sensor net" from it — and that Arc sends her to Cassie for, since the fleet may already have one | recorded, no stat | 113 |
| "E" variants | Fleet's **standardised anti-Na'xir loadout for each chassis**, issued after the first simulation and used in every scenario after it: **lasers, flamethrowers and plasma accelerators**, plus **bunker busters** so a Culverin can collapse the tunnels the swarm digs, and **ground-penetrating radar** to watch the digging before a trap springs. DeVault's reasoning is the design brief — "ballistics have a difficult time piercing a Na'xir carapace, and they don't appear to make substantial use of missiles in the same way that we do". The Janissary variant trades the CrCoNi war club for **two plasma blade handles** mag-locked at the thighs (ch. 60) | loadout presets per chassis, not new parts | 60 |
| Standalone Thermic Labs flamethrower | The arm-hardpoint flamethrower rebuilt as a **handheld** snub-nosed gun, because "Outriders and Tyros simply don't have hardpoints positioned in the right place to swap the standard model on", so Thermic Labs "kludged this together and has started turning them out" (ch. 60) | statted as `flamethrower`, carried rather than mounted | 60 |
| Flamethrower | Thermic Labs snub-nosed flame gun with a 750-litre tank; developed against the swarm, and the **workhorse against Na'xir infantry** — Arc and Kievit Red Crest say it in the same breath in the debrief: short-range missiles wreck your own machine, but a 'Mech can take some fire and a warrior cannot (ch. 56). Little use in 'Mech-to-'Mech work Ch. 114 is the mounted gun on a Janissary's left arm against a swarm of zombie flies on the march, kept pointed away from the cadets walking behind the machine — "What they could not handle was a flamethrower to the face."| statted as `flamethrower` Ch. 95 is Arc asking for "one of the new snub-nosed flame guns that Thermic Labs started turning out for the war" — against swarms of zombie flies, and because Kievit's patrol will have no Janissary to carry a mounted one. Ch. 100 is the gun in the Snarl, and it prices its own endurance: sweeping fire to keep the tendrils off three trapped grav-trucks empties the tank in one engagement — "I'm out of fuel!" — and the pilot finishes the fight on two plasma blades. | 55, 56, 95, 100, 113, 114 |
| Plasma blade | Hilt magnetically locked to the chassis; cuts a rifle barrel in half, and driven up under a cornibus's chin killed it outright — "a line of brilliant white light, edged in purplish-blue" (ch. 40) Ch. 127 has Cassie draw both blades at once, cut Milla's laser rifle in half with the right, and take the Tyro at its upper right thigh with the left rather than the cockpit. Ch. 128 has Marlowe kill the summit cornibus with a plasma blade driven through its skull after her claws open its guts.| statted as `plasma-blade` | 40, 113, 114, 127, 128 |
| Ultrasonic claws | Kotetsu Sonics aftermarket claws, swapped in for the last finger joint Ch. 117 is the claws used as intended: Rain Makani's Outrider, under adaptive camouflage, tears "the head entirely off a Janissary" before "the computers had scored an elimination", and the ambush burns a battery and leaves her hunted after a second hit-and-run.| statted as `ultrasonic-claws` Ch. 66 has Cassie talk a cadet into fitting them to a Tyro and then watch him forget to fire them in the simulator — the equipment is only as good as the habit of using it | 28, 117, 128 |
| Missile pods | Fire-and-forget pods, discarded when empty; shoulder launchers behind them Ch. 112 is the volley from a Janissary: all **twenty-eight** short-range missiles fired at once, the pods ejected, and the dummy **MIRV** shells splitting into "over a hundred descending threats" over the waypoint — a qualification loadout, "not intercontinental missiles". Ch. 117 is the Culverin's qualification loadout: **twenty-seven dummy MIRV shells, each splitting into four** for **one hundred and eight impacts**, after Ana Va'ai "swapped out the heavier missiles for twice as many that had shorter range but weighed only half as much" — the trade being weight and reach for a wider pattern. Ch. 114 is a flight of **ten** — "half of each pod, I think… That way it won't throw off my balance" — fired by Cassie at three spiked terrors four kilometres out, called "Fox two" from the old Terran ace's code, within the pod's thirty-six-kilometre reach and with the coordinates read out and read back between Jessica and her. Ch. 122 is the Culverin's six-missile shot from the racks above and behind its shoulders: "Fox two", six tracking missiles across **thirty kilometres**, and the target still lifting its head to roar at the end.| statted as `short-range-missiles` | 112, 114, 117, 122 |
| CO-4 laser rifle | Mech-grade laser rifle, treated as scrap after a duel; the Tyro's rifle mates to connections built into the palm and reports its own battery charge on a third weapon display Ch. 125 has Karisa warn that the two stolen CO-4s on the summit have a **twelve-kilometre range**, which is why Cassie keeps the camp out of their sightline and behind at least ten metres of rock. Ch. 127 is the rifle's beam bending in flight — the shot at a Tyro's chest bends right and scorches granite instead — before Cassie throws the rifle aside for her plasma blades.| statted as `co-4-laser-rifle` | 37, 125, 127, 129 |
| Centauran Optics ultrashort pulse laser | Prototype replacement for the Revenant Wolf's torso CO-4s and Lady Ren's quad L-27s: pulses the beam at femtosecond intervals so it strikes again before the plasma haze can form, giving better armour penetration at a heavy power cost. | prototype, no stat | 142 |
| Plasma shield generator | IMT generator fed from the mech's batteries Ch. 112 has it switching on by itself — "activated automatically" — against falling artillery and again against the combined blast waves of the missile volley.| statted as `plasma-shield-generator`, 2 t | 73, 112 |
| Low-altitude drop pack | Thrusters for a short hop; has its own fuel counter. **Dropping one is a tactic**: ch. 62 has Cassie burn hers to close, hit the release as the nozzles gutter, and lose **three tons** "all at once—nearly ten percent of a Tyro's total mass", which she feels in how the machine moves. That is canon mass for a fuelled pack, against the **1 t** this record stats it at — a gap to close when the equipment pass next runs Ch. 76 uses it as a **descent** rather than a hop: off the rim of the quarry, **a hundred and eighty metres straight down** on the vectoring thrusters, "riding plumes of fire down through the cut", then skimming the floor to the next waypoint and dropped when its fuel is spent. The same run prices the weight in speed — with a fuelled pack aboard, a Tyro that runs 28.6 km/h (ch. 37) made "just under twenty-eight kilometers an hour" Ch. 109 is the weight again, from inside a Janissary: the pack is cut loose at the foot of a cliff with its fuel nearly gone, and Arc can "immediately feel how much more responsive the mech was without the extra weight".| statted as `drop-pack`, 1 t, two thrust points; canon says a full pack is about 3 t. Ch. 100 is the pack's fuel counter read aloud: ravine crossings on the way to the Snarl left it at **72%**, the icon turned yellow, while the chassis battery still read **91%** after hours at full speed. | 62, 76, 100, 109, 113 |
| Fire-support loadout on a light chassis | Ch. 62's field expedient: **three short-range missiles on one shoulder**, the way "most Culverins mount" them, in place of a Tyro's autocannon and laser. It works and it costs balance — "the mech's a full two tons heavier on the other side" — and long-range racks will not fit a Tyro at all, per Lyra | improvisation, no stat | 62 |
| Broadleaf Arms 30mm rifle | The handheld alternative to the CO-4: a **seven-barrelled rotary autocannon** good for "four thousand rounds in a minute" if the ammunition existed, twelve hundred carried in short bursts in practice, and a rated range of about **four kilometres against the CO-4's twelve** — neither figure accounting for shooting into an ocean. Cassie takes it in ch. 73 and finds the recoil alone enough to "threaten to throw her off course" Ch. 76 is the rifle in a cadet's hands on a qualification run, chosen over "the standard laser rifle" for its **higher rate of fire** after a trial in a sim, taken off the hangar rack by the mech's arm and **interfaced through the palm**, so that its **ammo count appears beneath the other weapons'** on her display; it runs dry in the last engagement and is thrown aside. The same chapter spells it "seven-barrelled" in one paragraph and "seven-barelled" in another, recorded as spelling and not corrected | 30mm rotary; recorded, no stat | 73, 76 |
| Super cavitation rounds | Ballistic ammunition built to keep velocity underwater, which is why ch. 73 arms a marine fight with autocannons rather than lasers: the rounds "penetrate water better than lasers", and lasers "diffuse in water pretty quickly" | 73 | recorded, no stat |
| Tyro emergency oxygen | A **five-litre tank of liquid oxygen** and a converter "rated to keep you alive for up to forty-eight hours" sealed inside the machine, for when the normal extraction systems fail or the 'Mech is submerged. Part of why the Tyro is watertight at all (ch. 73) | 73 | recorded, no stat |
| AstraLabs thrusters (4th gen) | Faster than a drop pack or an Outrider's mounts Ch. 108 is the pilot's account of why they matter: **metallic hydrogen**, "weighs less, you can fit more into the same size tank, and it's way more powerful", fitted to Lady Ren after the duel. Not for the fleet's Kestrels — "it would be really expensive to refit all the existing Kestrels out on the front lines" and "the fuel production isn't up to that kind of volume yet" — so the generation reaches new machines first. Ch. 127 is the fit in combat: the fourth-generation thrusters close on Milla's Tyro faster than anything mounted on an Outrider or a drop pack. Ch. 142 offers the same upgrade for the Revenant Wolf and C'rise's Pulsar. | statted as `astralabs-thrusters`, 2 t, three thrust points | 108, 127, 142 |
| Adaptive camouflage armour | Outrider armour that changes to match its surroundings, and it drinks batteries: Fortin's Outrider dropped to **76 percent** — "one battery just about entirely drained" — in a few minutes of combat use (ch. 40) Ch. 109 is its limit: at speed the Outrider's armour "wavered and blurred, struggling to adapt", and the simulated hit that followed deactivated it outright.| statted as armour type `adaptive-camo` | 40, 109, 117 |
| RSiNC ceramic plate | Lady Ren's white and gold ceramic armour; graphene artificial muscle beneath | statted as armour type `rsinc` | 61, 85 |
| Tagma C riot loadout | The F-2's police variant, and the machine ch. 51 puts Arc in. The shoulder hardpoints carry **rotary autocannon only**, six hundred rounds of **baton rounds** each — a steel core in soft rubber; the flame-thrower's place on the right arm is a **CS gas** nozzle with two hundred gallons and **thirty-two shots**; there is no war club, because the variant is not set up to fight other 'Mechs, but a single **plasma blade** is magnetically attached to one thigh as a backup. Heavier and worse balanced than a Tyro — "like trying to walk chest deep in water" — and the machine's own narration calls it sixty-odd tons where the workbook says 55 | recorded, no stat | 51 |
| PADS | **Precision Anti-Drone System**: a shoulder launcher of seven **laser-guided rockets** carried on the riot Tagma — the service's answer to drones overhead, and the thing Arc most wants to point at the press | recorded, no stat | 51 |
| War club | Blunt mech melee weapon, used when a blade would be wasted Ch. 125 plants a Janissary's five-ton club head-down in the dirt, both articulated hands folded over the pommel, while its pilot climbs out. Ch. 127 is Vijay Iyer carrying one up Mount Tlāloqueh without thrusters, the weight and balance a burden on the climb. Ch. 128 has Vijay Iyer raise the five-ton club over Vogel's machine; the blow never lands, because the scream drops his Janissary first.| statted as `war-club`, 5 t | 16, 125, 127, 128 |
| Culverin railgun | The Culverin's big gun from inside the cockpit (ch. 105): a **microparticle tungsten sabot**, "just under a meter long" and "designed to pierce the armor of a anything short of a mountainside", which takes the simulated **F-1 Myrmidon** "at the waist, coring through the central systems" at **twenty kilometres**, watched through the optical feed. The carrying machine is a **seventy-tonne** chassis whose **articulated claw assembly** drills into the ground to anchor it against the recoil, with a **grav-generator** mounted on an **ejectable munitions platform** extending off its back, and it launches **nuclear warheads** from a bluff "judged high enough to safely launch" them; Lyra's arithmetic is that Lady Ren, "fifteen tons lighter and lacks any of the specialized launching equipment", would be thrown backwards by one. Its stated limits are a **spotter** ("you can't even shoot the railguns at their maximum range without a spotter. These optical sensors can't even cover a tenth of that distance") and the planet itself: "at nineteen kilometers the curvature of the planet is the real limiter" Ch. 122 gives the chassis's height as **twenty-eight metres** and shows the anchors retracting: the extendable rods pull out of the ground and the claws in the feet fold back into walking position.| recorded, no stat — see §9 on whether this is the same weapon as the four 127 mm Broadfields | 105, 122 |
| Targeting computer | Standard mech fire control; can be switched off to aim manually | folded into Gunnery | 31, 36 |
| Battery bank | One per ten tonnes of chassis; energy weapons spend charge per shot. **External note (Discord, 26 June 2026):** the author gives a full battery's endurance as "240 hours, theoretically, or 10 imperial standard days" on an infinite plane with nothing to stop it. That is a design figure outside the story, not a chapter statement.| statted (construction) Ch. 104 is the **field swap**: each of Salamander Squad's 'Mechs "traded out four of their batteries, giving one to each mech in a different squad, and getting a relatively fresh replacement", which "spread the lowest batteries evenly around the over-strength, ad-hoc platoon" without changing total reserves. Arc came out of it "back up to 88%": same energy in the force, more time in the field. | 104, 113 |
| Jump jets / thrusters | Fitted to Janissaries and Outriders; fuel by the tonne, carried as **one tonne** in a Tagma with its own reserve indicator beside the battery readout. Ch. 51 gives the doctrine in four uses — **a charge** (forward speed), **jumping to higher ground**, **controlling a fall**, and **evasion** — worked in short bursts the AI fires at first, "especially to start with", with a lateral burst throwing the machine clear of a blade and landing clean. Measured from a 27.9 km/h sprint, thrust carried the Tagma through **50, 60 and 70 km/h** before it touched down | folded (thrust points) Ch. 97 fits an Outrider's thrusters at the factory: integrated fuel tanks and vectoring nozzles, where a Tyro needs the low-altitude drop pack bolted on, for **94.4 km/h** unassisted and **110 km/h** on them — against the roster's "thrusters 94 km/h" (`12-` §7), which gives the thrust figure the unassisted top speed (see `21-` §73) | 51, 97, 113, 118 |

## 3. Ships and hulls

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| Spinal cannon | Hive-ship main gun; organic lenses; pierces a destroyer lengthwise | statted as `spinal-cannon` | 139 |
| Naval laser | Capital energy weapon, one light-second reach | statted as `naval-laser` | 18 |
| Point defence | Our term for the close-in missile defence a carrier mounts | statted (catalogue only) | — |
| Capital missile | Our term for the heavy ship-killer missile | statted (catalogue only) | — |
| Carrier | Fleet core; the ISS carrier is the worked example | statted | 18 |
| Destroyer | Escort hull; one is cut through by a hive ship | statted as `iss-destroyer` | 19, 139 |
| Courier ship | Fast dispatch hull used to move mechs and people | statted as `iss-courier` | 136 |
| Automated communications buoy (ACB) | Imperial drone buoy that carries a message through a gate, transmits it encrypted and is collected on the far side — the LeShaii pick up Ha'veth's traffic. Three came back in October 2847: one within a day of the carrier group leaving, one three days later, one on the 29th | recorded, no stat | 42 |
| Drop pod | Detachable hive-ship nodule; the aerial breed launches from it | threat trait | 139 |
| Gate | Fixed jump point between systems; traffic control and blockade objectives | scenario terrain | 134–139 |
| Alcubierre drive | In-system warp; Torean drives are the best in the Imperium | folded into arrival rules | 93, 123 |
| Orbital elevator | Vidako's link to orbit; a strategic chokepoint | scenario terrain | 131–132 |
| Grav-generator | The modern way of holding a crew down in space, and a hull can be dated by not having one: the *Proximan Princess* is a century old and still spins a habitation ring for its gravity, stopping it before every acceleration burn Ch. 116 is the use Cassie finds for the same technology: "We have grav-field generators on the Culverins", so "throw some kind of... gravity wave at the bacteria and scrape it all off." It stays a proposal — Isla calls it an experimental weapon aimed at three innocent people, and Marlowe answers that Jastrow is "a technician, not a weapons engineer" working with student crews — and Iceni's private verdict is "With our luck they'd build some kind of gravity-bomb." Ch. 116 is the use Cassie finds for the same technology: "We have grav-field generators on the Culverins", so "throw some kind of... gravity wave at the bacteria and scrape it all off." It stays a proposal — Isla calls it an experimental weapon aimed at three innocent people, and Marlowe answers that Jastrow is "a technician, not a weapons engineer" working with student crews — and Iceni's private verdict is "With our luck they'd build some kind of gravity-bomb."| recorded, no stat | 91, 116 |
| Gravitic sensor | A ship's gravity-detection array, and the instrument ch. 116 proposes for hunting shadow life: calibrated "to a very fine degree of sensitivity", "fine enough to detect microscopic fluctuations", it is the only way anyone in the chapter can think of to find matter that ignores light and touch. Marlowe would "pull a sensor system out of the *Honor* and then adjust it"; a decade earlier no expedition had anything like it, and even now bacteria are below its reach — which is why Arc's human-sized target is the easier search | not statted; ship sensor | 116 |
| Gravitic sensor | A ship's gravity-detection array, and the instrument ch. 116 proposes for hunting shadow life: calibrated "to a very fine degree of sensitivity", "fine enough to detect microscopic fluctuations", it is the only way anyone in the chapter can think of to find matter that ignores light and touch. Marlowe would "pull a sensor system out of the *Honor* and then adjust it"; a decade earlier no expedition had anything like it, and even now bacteria are below its reach — which is why Arc's human-sized target is the easier search | not statted; ship sensor | 116 |
| Portable grav-generator | Ch. 93's reason the academy still runs **forklifts** on the tarmac: a generator small enough to clamp to a crate and float it through campus is "expensive as hell", and shedding the weight does not shed the mass, so a careless load still runs people over with two tons | recorded, no stats | 93 |
| Hive ship | 300,000 t, lands and becomes a hive | threat profile | 139 |

### VTOLs and armoured carriers

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| **Riptide** | A **190-tonne** naval 'Mech, "as much an armored submarine as a mech": it breaches from open water beyond a reef, its two arms are **scaled-up IMT Plasma Accelerators** (the Janissary's shoulder weapon at capital size), and hatches in its streamlined torso release **four anti-air missiles**. One volley wrecked a Tyro outright in ch. 73; the counter found on the day was to charge it so a locked missile could not arm in the closing distance | recorded, no stat Ch. 106 puts one in a core-world duke's personal guard — one of the four 'Mechs two of his pilots steal when they defect — and supplies the case for holding the equatorial seas: they are "only navigable six months of the year, when the ice melts", and a Riptide "can break through two or three meters of ice, easily". Asked whether the stolen machine is loaded with nuclear warheads, Iceni declines to lie to him, and Arc's mass argument is that it "by itself out masses the entire rest of the squad. It's like fighting eight mechs instead of four." | 73, 106 |
| **Saker** VTOL | Armed scout-lift: "one rotary autocannon in a turret mounted beneath the cockpit, and eight short-range missiles on each wing", and about **five hours** of flight before it must come back — which is why a four-ship squad keeps one aircraft airborne and leaves the other three at the landing site | recorded, no stat Ch. 72 shows the medevac use: **four** Sakers lifting at once, "each rigged to carry a mech beneath it", with a full complement of medics under the fleet physician, two of them going straight back to Academy Hill with the wounded while a third collects an abandoned machine and a tech crew slings the fourth to a Tyro for the tow home Ch. 104 counts them at work on one operation: **two** flying the injured to the hospital and **three** "hoisting the broken grav-trucks", which was not enough to lift the force home — so twenty 'Mechs walked back from the Snarl while the VTOLs "took it in turns to cover the route… in pairs", refuelling at the academy airfield between sorties. | 55, 104 |
| **Pronghorn** IMV | Carries a twelve-man marine squad and mounts a **roof autocannon**; four of them in one company fired four guns in the same volley | recorded, no stat | 55 |

### Ground cars and private aircraft

Not warships, but the same file keeps them, because a table that runs an escort or a journey will want them.

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| Armoured grav-car | The car the Guard puts a princess in: it hovers perhaps two feet off the ground, and Arc is certain every piece of it is armoured, tinted glass included. Its computers "do most of the work"; the residual vulnerability is the **emergency manual override**, which is why the driver has to be cleared rather than hired — a chauffeur may load the trunks and may not drive | recorded, no stat | 33, 49 |
| Ducal private plane | The Montalbans' own aircraft, sent by the duchess for the crossing from San Teodoro to New Toledo; the austere alternative is a fleet **Saker**. It boards from a portable staircase wheeled to the door, and the walk from car to stairs is the exposure the Guard plans around | recorded, no stat | 49 |

## 4. Body work: enhancements, lace and cybernetics

**The lace and the AI come together.** Passing Hard Burn earns the right to be fitted with a neural lace *and* a
"nascent artificial intelligence" — the Imperium does not encourage cybernetics in general, but a 'Mech cannot be
piloted without them (ch. 17). Implantation is the last point at which a cadet can walk away from the academy
without a permanent implant; after that the machine and the pilot are wired to each other for life. The head is
shaved for the surgery, and Torean crest feathers are plucked with the follicles protected, so they grow back
(ch. 17).

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| Neural lace | Grown through the brain to the optical nerve and brainstem; required to pilot a mech | folded (pilot rule) | 17, 20, 27 |
| Shackled AI | A kernel riding the lace; cadets name it; it can be locked out of a test | statted as `shackled-ai` (one re-roll a game) | 20, 80 |
| Enhanced Reflexes | Retrovirus on the withdrawal reflex; near-universal among aces | statted as genemod `enhanced-reflexes` | 27 |
| Enhanced Coordination / Health / Intelligence | The standard pilot package | statted as genemods `enhanced-coordination`, `enhanced-health`, `enhanced-intelligence` | 7 |
| Enhanced NMDA receptors | Memory and learning | statted as genemod `enhanced-nmda-receptors` | 7 |
| Hyper-efficient brain flush | Cuts waking grogginess; Alu'kans do not need it Ch. 110 is the treatment still waiting: Seung has pushed Arc's appointment back three times, he threatens to take the retrovirus into San Teodoro and have Our Lady of Mercy administer it, and she answers that it "isn't their specialty" and that she will leave a note at the front desk "to pull the virus from containment" for him — the retrovirus is a physical vial the infirmary holds, not a procedure scheduled from nothing.| folded into traits Ch. 94 is Seung reading Arc's vial and finding a matched set: built from scratch and **already tuned to his genetic profile**, leaving room for the **Comprehensive G-Force Adaptation** — reinforcement of the vessels around the eyes and brain against a stroke, and adrenaline work at the brainstem — plus a **heritable** section the academy never buys | 7, 76, 94, 110 |
| Toxin-neutralising protein | Resistance to poison | statted as genemod `toxin-neutralising-protein` | 7 |
| Enhanced adrenal gland | Recommended for a pilot already at peak cognition | statted as genemod `enhanced-adrenal-gland` | 27 |
| Telomere lengthening | Keeps the empress looking decades younger | statted as genemod `telomere-lengthening` | 64 |
| Prosthetic limb | A corporate clinic can fit "the latest model" of arm within **forty-eight hours**, with a short rehabilitation after — how Autenrieth-Fujita rebuilds a subject. The Imperium's own answer to a lost arm is regrowth (ch. 36) | recorded, no stat | 42 |
| Cosmetic gene splicing | Hair, build and colour; an Alu'kan splices in human hair genes | folded into traits | 89 |
| Regenerative retrovirus | Faster healing, and the **signing bonus** promised to every enlisted marine in the ch. 93 buildup — "every enlisted marine a regenerative retrovirus as a signing bonus" — as well as an option for a cadet who may not stay in fleet (`species/human.md`) | species option | 45, 93 |
| Navigator | Rare human psychic who bridges a fleet jump; Guild-controlled | folded (pilot flag) | 29, 138 |

The pilot model carries one implant at a time and one psychic power at a time, and refuses the combination. The
Navigator is the documented exception: a bridge officer, not a mech pilot. See
[`05-pilots-and-crew.md`](05-pilots-and-crew.md) and `RULES.md` §8.

## 5. Drugs and medicine

| Item | What the story says | Status | Chapter |
| --- | --- | --- | --- |
| Spike | A recreational narcotic, snorted, and cooked from **death root flowers** in jungle labs — ch. 39's camp has the machinery, the tents and the white lab-suits to do it. The empress lists it with the things a wild princess might come home having done | statted as intoxicant `spike` Ch. 71 has Arc go into the jungle at night for the **unprocessed flowers** rather than the drug, because a tree cat eats them after a sting and the flowers kill the eggs in the bloodstream. It is still spike's base: he does not know whether Pika can stop taking it once started, only that it should be weaker than the Pylons' version. The leftovers cannot come back to the academy, and Arc washes his hands clean of the sap before he wakes anyone Ch. 78 is the same drug from the infirmary's side, and the reason the treatment is not approved even though it worked: **years of clinical trials** have tried "to separate the toxins that render the eggs inert, from the addictive properties of the narcotic", and "no one is ready to ship a product, or even submit for imperial licensing" | 26, 31, 39, 78, 136 |
| Unprocessed flowers | A mild leaf narcotic, weaker than the street version; withdrawal is real | statted as intoxicant `unprocessed-flowers` Ch. 75 is what the withdrawal is, in Rain's list and Pika's body: irritability that comes "so quickly" he frightens himself, **tremors** he holds his hand out to show, diarrhoea, nausea and difficulty sleeping, and **an imperial standard week** in the infirmary for it to "run its course" — **Doctor Seung**'s diagnosis, and the reason a cadet on the flowers is "a big, cranky baby" for seven days | 72, 79, 75 |
| Tuk'veer | Torean fruit spirit, drunk like a red wine; not a drug, but the setting's other intoxicant | statted as intoxicant `tuk-veer` Ch. 86 gives its source: **Tuk'veer trees** are among the only fruiting plants native to the Toreans' long-destroyed home world that thrived aboard the ark-ships through the Harrier diaspora, and the drink is served at the imperial court — "fruity and smokey at the same time", like black cherry or pipe smoke | 86 |
| Alcohol | Humans and Toreans drink; LeShaii have no tolerance for it and drink water | folded into traits | 138 |
| Battle stimulants | Not named in the chapters read, so there is nothing canon to include — the opposite case from the entries above | — | — |

No drug in the story has a stated game effect, so each line in `INTOXICANTS` is a **proposal**: a one-scene benefit
and a cost after it, never a new subsystem. The inclusion ruling keeps them in the book; a table that wants a dry
campaign switches the `intoxicants` module off and loses nothing else.

## 6. Weapons added in the first pass

Seven weapons were added so the story's gear has an id rather than a paragraph. All numbers are **proposal**, tuned
against the existing scale (light laser AP 4, heavy laser AP 7, railgun AP 12).

| Id | Name | AP | Damage | Mass | Range (ground / space) | Why |
| --- | --- | --- | --- | --- | --- | --- |
| `rotary-autocannon` | 30mm Rotary Autocannon | 4 | 1 | 1.5 t | 3 km / 3 km | 30 mm rotary: the Megaera's and the pirate refits' gun; better than a light autocannon, not a laser. The Janissary's own twenty-millimetre revolving guns are the `light-autocannon` at 0.5 t each inclusive of ammunition (workbook) |
| `flechette-rifle` | Flechette Rifle | 3 | 1 | 0.15 t | 1.2 km / — | BA-50; a marine long arm that can hurt an unarmoured torso |
| `plasma-blade` | Plasma Blade | 9 | 4 | 0.5 t | 50 m / — | Mech melee; opens most side armour, useless at range. Weight from the workbook's Lady Ren sheet, "0.5 tons each" |
| `war-club` | War Club | 6 | 2 | 5 t | 50 m / — | Ten metres of CrCoNi alloy in both hands (chs. 16, 128); weight from the workbook's Janissary sheet |
| `flamethrower` | Flamethrower | 5 | 2 | 1 t | 170 m / — | The anti-swarm answer; short, and dangerous to use in a building. Canon also gives an arm-mounted **gas-dispersal** riot variant that swaps the nozzles on the same mount, and rubber bullets for a Tyro — police tools the commandant refuses to send cadets out with (ch. 26) |
| `ultrasonic-claws` | Ultrasonic Claws | 7 | 3 | 2 t | 50 m / — | Kotetsu aftermarket claws; a scout's ambush weapon |
| `organic-lens-laser` | Organic-Lens Laser | 6 | 2 | 6 t | 4 km / 6 km | Na'xir bio-weapon; the heavy's two cannon and the hive's secondary |
| `psi-rifle` | Psionic Rifle | 3 | 1 | 0.2 t | 1 km / — | LeShaii infantry weapon; the stun is a scenario rule, not extra damage |

Two traits were added to the weapon vocabulary with them: `psionic` and `stun`. The psi-rifle is the only user of
both, and a LeShaii unit is the only thing that should be issued one.

## 7. Infantry support, mortars and artillery

Mechs get the limelight, so the first catalogue followed them. The audit below closes the infantry gap. Entries are
either **canon** (the story or the workbook names the thing) or **extrapolated** (current real-world equipment at the
same scale). Extrapolated entries are marked in the catalogue comment and here; all numbers remain proposal.

### 7.1 What the story and workbook already give us

| Item | Evidence | Catalogue |
| --- | --- | --- |
| BA-50 flechette rifle, short bursts | Marine and Guard long arm; Na'xir carry a bayonet version (ch. 55, 56, 133, 139) | `flechette-rifle` |
| Flechette pistol, .50-calibre dart | Jessica's sidearm, tied to her shackled AI (ch. 121) | `flechette-pistol` |
| Portable rocket launchers | Marines use them against a Na'xir heavy while BA-50s fire (ch. 56) | `man-portable-missile` |
| Assault rifles, rocket launchers, one infantry-sized laser | The training range's paper targets (ch. 37) | `infantry-rifle`, `man-portable-missile`, `flechette-rifle` as the laser proxy |
| Pronghorn IMV | Armoured car, roof autocannon, built against mines and snipers (ch. 31; four of them at the IZ, ch. 55) | `light-autocannon`, vehicle mount |
| 127 mm Broadleaf artillery guns | Four on the 70-tonne Culverin (workbook; ch. 73, 76) | `field-gun-127mm` |
| Called artillery strikes | No gun on the table; a squad calls it in (ch. 112, 124) | barrage rules in `support.ts` |
| No mortar, machine gun, marksman rifle or shotgun | Never named in 139 chapters | extrapolated below |

### 7.2 Extrapolated from current equipment

| Real-world analogue | Game entry | AP | Damage | Range | Why this line |
| --- | --- | --- | --- | --- | --- |
| 5.56/7.62 mm squad automatic (M249 class) | `squad-automatic` | 2 | 1 | 0.8 km | The squad's base of fire; suppression, not penetration |
| .50 cal heavy machine gun (M2 class) | `heavy-machine-gun` | 3 | 1 | 1.8 km | Light-vehicle and aircraft threat; still cannot open a mech's front |
| 7.62 mm marksman rifle | `marksman-rifle` | 2 | 1 | 1.5 km | Precision at the rifle's scale, no new subsystem |
| 12-gauge combat shotgun | `combat-shotgun` | 1 | 1 | 100 m | Boarding and trench work; `anti-personnel` |
| 60 mm mortar (M224 class) | `mortar-60mm` | 3 | 1 | 2.5 km | The squad's own indirect fire; minimum 200 m |
| 81 mm mortar (M252 class) | `mortar-81mm` | 4 | 2 | 5.6 km | The company's; still light enough for a stand |
| 120 mm mortar (M120 class) | `mortar-120mm` | 6 | 3 | 7.2 km | The battalion's; first support weapon that threatens a mech's side |
| 127 mm gun (real 5-inch; canon Broadleaf) | `field-gun-127mm` | 8 | 4 | 18 km | The Culverin's gun; first weapon that can crack a heavy from the front |
| 155 mm howitzer (M777 class) | `howitzer-155mm` | 10 | 5 | 30 km | Off-table battery; the scenario's clock |
| 227 mm rocket artillery (M270 class) | `rocket-artillery` | 11 | 4 | 40 km | A barrage that covers a hex and its neighbours |
| Man-portable ATGM (Javelin class) | `man-portable-missile` | 6 | 2 | 2 km | Canon as a rocket launcher; the infantry's one answer to armour |

The calibration rule: squad weapons stop at AP 3, so a fire team cannot open a heavy mech's front (AV 10) in one
shot. They wear side and rear armour, kill infantry and force morale checks. Artillery starts at AP 8, which is the
first thing that can crack a heavy from the front — and that is why it is off-table, slow, and scenario-limited.

### 7.3 The rules

`src/rules/support.ts` holds the procedure and `support.test.ts` pins it:

1. **Indirect fire.** Target number is 8 + the range band's modifier + 2 for firing blind, less 1 per spotter and
   1 per ranging shot, each capped at 2. A blind shot at medium range is 10; a spotted, ranged-in shot is 6.
2. **Minimum range.** Every indirect weapon has one. Inside it, the weapon cannot fire, spotter or not.
3. **Barrage.** One 2D6 check per firing unit. On a success every unit in the hex takes the weapon's damage. On a
   failure it scatters 1D6 hexes on a 1D6 compass sector and hits nothing.
4. **Area and suppression.** An area weapon hits every stand in the hex. A suppression weapon forces a morale check
   at 8 + its damage, whether or not the hit penetrated.
5. **Ion and mines.** An ion hit drains one battery charge from the target. A mine weapon is laid as a hex marker
   with a strength instead of fired. Entering the hex triggers one mine automatically, with no attack roll: compare
   its AP with the facing's AV, wear 0.1 AV if lower, or apply damage and roll a critical if equal or higher. One
   mine is consumed and the field is revealed. Resolve each unit in an area hex separately.
6. **Battery budget.** A scenario gives each side a number of off-table barrages, called at the start of a turn and
   landing at the end of it. That is the whole counter-battery rule for now.

### 7.4 To-hit and cluster charts

`src/rules/hit-charts.ts` prints the 2D6 target number for every band and Gunnery from 1 to 6; the numbers come from
`8 + band + movement + cover − Gunnery`, clamped to 2–12. `src/rules/cluster.ts` holds the missile chart, and the
weapons that use it carry `cluster`: short-range missiles 2, long-range 3, man-portable 2, capital 3, Bladestorm 3,
rocket artillery 4.

A penetrating missile hit rolls 2D6: 2–3 lands a third of the clusters (at least one), 4–5 half, 6–8 two-thirds,
9–10 five-sixths, 11–12 all. The listed damage is the full salvo, split across the clusters that land and rounded
up; a hit always does at least one point. Stress hits do not roll clusters, and a critical is rolled once per attack
from the cluster damage. Barrages keep their full listed damage against every unit in the hex. The rules page and
RULES.md §3c print the same generated tables.

### 7.5 Mines

The story names Crow's Foot rockets in chapters 83–84: a mech missile that breaks into dozens of mines which fall under the local gravity, and ch. 83 adds that they are planted **in pairs** and acquire their targets with **seismic, acoustic and infrared sensors** rather than pressure plates, so a mech can be tracked and hit without touching anything. Ch. 84 adds two useful properties: a mine can be **laid unarmed** and left in place, and it can be **carried to an entrance and released** to spread and secure itself against a rock face on its own limited mobility in low gravity. It also takes a link request that checks authorization — the two in Dead Man's Drop answered to Iceni and to no one else, without any passkey being cracked. That remains
`crow-foot-rockets`, the mech-scale ground mine delivered by missile. Two further mines close the domain gap between
infantry and naval play. Both are **proposal**, and the layout procedure is in `src/rules/mines.ts`.

| Id | Name | Domain / terrain | AP | Damage | Mass | Per tonne | Traits | Why |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ground-mine` | Ground Mine | infantry / ground | 4 | 2 | 0.02 t | 50 | `mine`, `area`, `anti-personnel` | A 20 kg anti-personnel mine; wears a mech's AV, kills stands |
| `space-mine` | Space Mine | naval / space | 15 | 6 | 2 t | 5 | `mine`, `area`, `capital` | A capital mine that can open a warship's fore arc |
| `crow-foot-rockets` | Crow's Foot Rockets | mech / ground | 4 | 1 | 0.5 t | 10 | `missile`, `mine` | The story's missile-delivered scatter mine |

Ground mines serve infantry and ground maps; space mines serve naval units and space maps. Crow's Foot rockets stay the
mech/vehicle option. A minefield is a hex marker with a strength; one mine is consumed per triggering unit, and a field
at zero is spent. The separate low-gravity wall mines in chapter 84 are a story set-piece and remain unstatted.

**Ch. 77 supplies the canon minefield the rules were waiting for, and it is the Radecki plot in the Deeps:**
**two dozen mobile dual-activation mines**, "proximity triggers, and an ignition code that can be sent over a short
range transmission", shipped up "by Naru's contacts at Astra Resources Corporation" and laid **in pairs**, because
Fletcher does not trust "a single explosion to cripple a Tyro". They are placed weeks before the duel, on a patrol
with Naku covering, and only in "the first couple of chambers, the ones that are mapped" — past that the pilot is
on her own. That is the design the `mine` trait already models (a laid hex marker, one mine consumed per triggering
unit), plus two things it does not: a **remote arming or detonation code**, which is a scenario rule rather than a
weapon stat, and **mobile** mines that a crew moves into position rather than a fixed field.

## 8. Inventory to catalogue: what this pass wired in

| Item | Before | Now |
| --- | --- | --- |
| CO-4 laser rifle (12 km, ch. 129) | fluff | `co-4-laser-rifle` |
| War club | **Fielded**: the F-3 Janissary's ten-metre CrCoNi alloy club, held in both articulated hands (chs. 16, 128) | `war-club` |
| Crow's Foot rockets (ch. 83–84) | mentioned | `crow-foot-rockets` |
| Ground and space mines (this pass) | trait only, no rule | `ground-mine`, `space-mine`, plus `layMinefield` / `triggerMinefield` |
| Bladestorm MIRV, Heavy Ion Rifle, DF-4 Erinyes | workbook only | `bladestorm-missile`, `heavy-ion-rifle`, threat `singularity-erinyes` |
| RSiNC ceramic plate (ch. 61, 85) | fluff | armour type `rsinc` |
| 127 mm Broadleaf artillery (workbook) | gap | `field-gun-127mm` |
| BA-50, flechette pistol, 30 mm rotary | partly statted | `flechette-rifle`, `flechette-pistol`, `rotary-autocannon` |
| Pronghorn IMV | statted | 20 t vehicle record, roof autocannon, 12 passengers, 72 km/h (mass and speed ours) |
| Plasma shield generator (chs. 21, 73, 112) | statted | `plasma-shield-generator`, 2 t fitted equipment, battery-drain rule in §8 |
| Adaptive camouflage, Astra Labs thrusters | fluff | `adaptive-camo` armour type; `astralabs-thrusters` fitted equipment |
| Medisynth, grav-trucks, VTOLs | fluff | Saker VTOL statted; the Medisynth is still the open chassis (see §9); grav-trucks are transport, not weapons |

## 9. Gaps

- **The Medisynth still has no chassis.** The Pronghorn IMV and the Saker VTOL now have vehicle and aircraft records;
  the medical vehicle is the obvious next one.
- **Is the Medisynth the company's own vehicle?** `07-equipment.md` §9 carries an unchassised **Medisynth**
medical vehicle, and ch. 99 names **Medisynth Pharmaceuticals** as the corporation whose bioprospecting team
goes missing, but no chapter says the vehicle and the corporation are the same house, and the name alone is
not proof.
- **Ship classes, now partly filled.** Carrier (200,000 t), destroyer, **cruiser** and **frigate** (ch. 18 names them in one order; ch. 135 gives a decommissioned frigate at eight thousand tons and a cruiser at over eleven thousand), plus courier and shuttle. Still no battleship, battlecruiser or dedicated assault hull named in service.
  profile, not a hull class.
- **No cost for cybernetics.** Genemods and intoxicants now carry provisional effects (`src/data/kit.ts`); the
  implants in `data/rpg.ts` still have no price.
- **No separate points cost for support weapons.** Construction charges their mass, not their scarcity; a mortar and
  a machine gun are equally available to any stand.
- **No counter-battery or ammunition-supply rule.** The battery budget is the placeholder.
- **The Culverin's fire-support distance (ch. 103).** De Ligne's Culverin sits "a full thirty klicks away, on
  top of a high bluff" as the platoon's fire support, where this record's 127 mm reaches 18 km. The chapter never
  has it fire, and the placement reads as the distance from the fighting she promised Doctor Seung rather than a
  firing position, so the gun's reach stays 18 km and the thirty klicks is recorded as posture. Ch. 104 restates the same promise from the pilot's side: she was allowed out on condition she "get dropped at just about the maximum range of my railguns and not come any closer", and "one more bad concussion and they'll give me a medical discharge".
- **Is the Culverin's railgun the 127 mm gun?** Ch. 105 gives the machine a **railgun** whose round is a
  microparticle tungsten sabot about a metre long, reaching twenty kilometres and needing a spotter to use it at
  maximum range, while §7.1 records the Culverin's four **127 mm Broadleaf artillery guns** and 18 km of reach.
  A machine may carry both, and nothing on the page says the sabot comes out of the 127 mm tube; the railgun is
  therefore recorded beside the field gun and not merged with it.

**No 'Mech-scale warhead is priced.** Ch. 105 puts **nuclear warheads** on the Culverin's ejectable munitions
  platform and ch. 106 has a stolen Riptide carrying them, so the setting fields them at cadet scale; nothing in
  the workbook prices or statts one, and the sims treat their use as a scenario condition rather than a purchase.
  Recorded as present, not statted.

- **No count of Culverin pilots.** Ch. 104 has de Ligne say there "aren't a lot of Culverin pilots at the moment" and that the
  model is unpopular because it cannot manoeuvre without a team around it, and no chapter gives a number for the fleet or the
  academy — so the record cannot say whether the shortage is people or hulls.
- **The Karabela's missile load is a split, not a gap in canon.** Ch. 66 gives the machine lasers for autocannons, **MIRV** racks and RSiNC plate; the workbook's `fs3-kestrel-k` carries 32 SRMs and vectoring thrusters instead. Nothing here is restatted until the equipment pass rules; both readings are live, including the possibility that the workbook entry is a different build under the same letter.


- **The Janissary's autocannon is two different guns.** Ch. 108 has Arc ask for "one of those thirty-millimeter
  autocannons" and the machine fitted with a **seven-barrelled rotary** with ammunition for the test, where the stat
  line above records the autocannon variant as **4 × 20 mm revolving**. The 30 mm seven-barrel rotary is the Tyro's
  own mount, so a Janissary plainly can carry it; both records stand and neither is merged.

## 10. Open questions for David

1. Are the named manufacturers (Broadleaf, Thermic Labs, IMT, Kotetsu, Centauran Optics, Astra Labs, RSiNC) his, or
   flavour the story invented once? May we use them in the catalogue?
2. Does a plasma blade run off the mech's batteries, as modelled, or off its own cell?
3. Spike now has a provisional effect line. What should it actually do, and is it legal anywhere?
4. Do the Singularity's security divisions fight as infantry, or only as remote-mech control teams?
5. Do **mortars** exist in the setting at all? Artillery does (chs 37, 135), and no mortar is named anywhere in the capture.
6. **Is a dose of raw deathroot flower an intoxicant in the same sense as spike** (ch. 71), and what does stopping look like? Pika asks and Arc cannot answer. **Partly answered** by ch. 75: stopping has a named course — irritability, tremors, diarrhoea, nausea, difficulty sleeping, and **an imperial standard week** in the infirmary on Doctor Seung's diagnosis — so the withdrawal is canon. Whether the flowers count as an intoxicant in spike's sense, and what the game should do with a week of it, is still David's.
7. **Which doctor does Libby mean** when he says he knows "one doctor who needs to keep her trap shut about those flowers next year" (ch. 72)?
8. **Does the 30mm rotary rifle replace the statted 3 km range** with the four kilometres ch. 73 gives it, or are they different models?
9. **Is the drop pack a standard fit for a qualification run** (ch. 76), or a dispensation for one cadet? Her crew
   chief calls the loadout "a bit odd", and ch. 37's run is flown without one being mentioned. Its real mass is the
   same open question as the 3 t / 1 t split in §5.

**Settled from the capture since this list was written.**

- **Flechette rifles are not Guard-only.** Ch. 135 puts them in ordinary marine hands: a gate guard of "four marines, all armed with flechette rifles", and a marine honour line in exosuits carrying them.
- **The fleet's combat classes are named.** Ch. 18 orders "Two cruisers, three destroyers, and two frigates"; ch. 135 gives a decommissioned frigate at eight thousand tons and a cruiser at over eleven thousand. No battleship or battlecruiser is named in service.
- **Artillery exists; mortars do not.** Ch. 37's course includes "concealed artillery perched high above"; ch. 135 has "if we call for an artillery strike, bring the thunder" and a machine dismissed as "a walking artillery platform". No mortar appears anywhere in the capture, so the remaining question is mortars alone.

- **The black spade is an ace's mark.** Ch. 80 puts it on the Revenant Wolf, ch. 79 on Beecher Red Crest's Blood
  Hawk miniature, and ch. 93 on both miniatures at once with Rixey reading it out loud — "She's an ace, too?"
  The meaning is settled for this project outside the capture (Discord, reported 2026-12-04): the black spade is the
  mark that says ace, and an ace is **five confirmed enemy 'Mech kills**. No chapter spells the convention out, so the
  docs state it as answered and cite no chapter for the meaning itself — which is why `21-` §69's note that it was
  unexplained has been corrected.
- **Toreans have four surnames, not three.** Ch. 97 has a cadet guess "one of three last names" and
  Professor Void Skimmer correct her with "Four", because the surnames mark the ark-fleet a Torean was
  born in and four fleets exist (chs 18, 45). `species/torean.md` §1's "three or four" is settled
  at four.

## 11. Chapter index

Personnel: 37, 55, 56, 84, 100–104, 111–113, 121, 124, 127–130, 133, 135, 139. Mech: 28, 31, 36, 55, 61, 73, 76,
84, 95, 100, 112–118, 127–129, 142–143. Ships: 18, 19, 23, 36, 93, 123, 131–139. Body work: 7, 17, 20, 27, 29, 64, 76, 89,
138. Drugs: 72, 79, 86, 136, 138. Makers: 19, 23, 36, 42, 59, 61, 64, 73, 76, 84, 85, 95, 99–101, 108, 117, 127,
129, 136, 142; workbook.

**Priced from the workbook.** These parts now carry sheet weights: `plasma-blade` 0.5 t, `war-club` 5 t,
`flamethrower` 1 t at 170 m, `ultrasonic-claws` 0.5 t each, `co-4-laser-rifle` 4 t, `anti-missile` 0.5 t. Added from
the sheets and not previously in the catalogue: `lb-1-laser-cannon` (4 t, the Myrmidon's arm gun),
`colby-medium-laser` (4 t, the Erinyes), `artillery-127mm` (3 t, 24 km, forty rounds to the tonne), `afx-127mm-rifle`
(3.5 t, the Myrmidon's handheld), `pulse-laser-heavy` (9 t, the Asura's prototype), `plasma-cannon` (8 t, Riptide and
Leviathan) and `subsurface-aa-missiles` (1 t, 40 km, seven to the tonne). Armour types added: **adaptive camouflage**
(Outrider), **Neo-Chobham** (Myrmidon), **4th-generation RSiNC with ablative coating** (Erinyes) and a **high-yield
steel hull** (Riptide).

### Fitted equipment

Systems that are bolted on rather than fired now cost tonnage like weapons do. Three are priced from the sheets:

| Item | Mass | Effect | Source |
| --- | --- | --- | --- |
| IMT Plasma Shield Generator | 2 t | Negates one blast wave per 5% of battery: a near-miss missile or artillery burst inside its 15 m bubble does no damage, and the referee charges the battery | Workbook, Lady Ren and Asura; ch. 21 |
| Lasadyn Laser Designator | 1 t | Designates a target inside 27 km for laser-guided missiles; the designating unit may not fire that turn | Workbook, FS-2 Black Harrier |
| Recon Sensor Suite | 1 t | Finds 'Mechs and vehicles eight to nine kilometres out, and identifies a hidden unit at four | chs. 68, 135 |

Cassie's Janissary carries the shield and spends the two tonnes: **48.1 t of 55**. The Asura carries one too, as does
the workbook's refit sheet.

Four systems arrive in chs 142–143 with no mass figure, so they are recorded here and left unpriced until
the workbook or a playtest settles them:

| Item | Effect | Source |
| --- | --- | --- |
| Drone dock | Mounts a drone where a weapon hardpoint was — four on an RD-3, paid for with its shoulder mounts. Each port doubles as a charging station, because a drone's battery is smaller than a 'Mech's, and the drones carry adaptive camouflage armour | ch. 142 |
| EMP-hardened electronics | Four tonnes of electronics hardened against electromagnetic pulse, plus two tonnes of cooling, in the Culverin refit that trades missile capacity for ECM, sensors, drone docks and new cores | ch. 142 |
| Ablative entry armour | Lets a machine make an atmospheric entry without a drop pod | ch. 142 |
| Microgravity landing claw | A three-toed foot claw, entirely unarmoured and bare-bones: enough on a low-gravity world such as Chel, not on a terraformed one | ch. 143 |

## 12. Optional modules — the inclusion ruling

Ruling, 1 December 2026: **when in doubt, include it.** A mechanic that is written can be switched off; one that was
never written has to be rediscovered from the capture. So every named item above has a record, and every record that
is not core names the module that carries it. The registry is `src/rules/extensions.ts`: `Ruleset` is a table's set of
explicit choices, and `isEnabled` / `withExtension` / `activeExtensions` read and write it. Everything is **on by
default** — canon first — and switching a module off is how a table pulls a mechanic it does not want.

| Module | What it carries | Without it |
| --- | --- | --- |
| `modular-loadout` | fixed versus pod mounts, `withPodLoad` | every mount is fixed |
| `fitted-equipment` | shields, designators, recon suites, drop packs, Astra Labs thrusters | only guns and armour cost tonnage |
| `field-kit` | Guard exosuits, knives, formalwear, medkits, guard drones, shackled AI, oxygen, rations, riot gas | a character carries a rifle and nothing else with a rule |
| `genemods` | `GENEMODS` in `src/data/kit.ts` | implants are the only way to change a body |
| `intoxicants` | spike, unprocessed flowers, Tuk'veer, death root | drugs and drink stay colour |
| `legacy-chassis` | R-2 Skiritai, F-2 Tagma | current-generation records only |
| `civilian-hulls` | the ISS Courier | warships only |
| `support-fire` | spotting, ranging shots, barrages, the battery budget (`support.ts`) | no off-table fire |
| `mines` | `layMinefield` / `triggerMinefield`, Crow's Foot rockets | mines are catalogue entries with no laying rule |
| `psionics` | LeShaii powers, the psi-rifle's stun, the Pulsar interface | psychic abilities are narrative only |
| `spare-tonnage` | unspent budget as battery life, top speed and handling | unused mass buys nothing |
| `load-balance` | left/right mount sides and the lopsided-load finding | every mount counts as central |

```ts
import { DEFAULT_RULESET, isEnabled, withExtension, equipmentFor } from "./rules";

const historical = withExtension(DEFAULT_RULESET, "genemods", false);
isEnabled(historical, "genemods"); // false
equipmentFor(withExtension(DEFAULT_RULESET, "fitted-equipment", false)); // no shield, no drop pack
```

A record's module is a field on the record (`extension`), not a second list: `weaponsFor`, `equipmentFor`,
`armourTypesAvailable`, `sampleUnitsFor` and `availableUnder` filter the same arrays the rules maths uses, so a
switched-off item disappears from the builder without changing any number that is still in play.
