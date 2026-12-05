# Ten Thousand Fleets — threats and enemies

Status: reference plus proposal, 2026-11-30. What the serial says about the setting's enemies, and the first
table rules for them. The data profiles are in
`packages/family-ten-thousand-fleets/src/rules/threats.ts`; this note explains them and records what is still
guesswork. Internal reference: see [`species/README.md`](species/README.md) for handling and licensing.

The story gives four kinds of opposition, and they want different rules:

| Kind | Example | What makes it different |
| --- | --- | --- |
| Swarm | Na'xir | Numbers, spawning, no morale, a hive that must be destroyed rather than fought |
| Xenoflora | Death root | Immobile, distributed, a terrain feature that fights back |
| Psychic | The entity under Mount Tlāloqueh | Cannot be shot; attacks minds and machines indirectly |
| Faction | Black Raptor Fleet, the Singularity, pirates | A force with ships, doctrine and politics, not a monster |

## 1. The Na'xir swarm

The story's main war, and the best-documented enemy.

**Opening of the war.** The swarm hit **LHS 1140**, which the LeShaii call **Hav'eth**, in mid-September 2847. The Fifth
Imperial Fleet sent a carrier group under **Admiral Wai** to take the planet back, and by the end of October elements of
the Second Fleet were moving to reinforce him — the Imperium, in the Singularity's reading, "bogged down in an operation
which they expected to be quick and clean" (ch. 42).

**The only forecast of its length in the capture is Arc's, repeated by Pika.** Four or five years to push the
Na'xir out (ch. 89) — said on a beach on Stellar Abyss by a cadet who has fought them once, and treated by nobody
as a plan. Useful as a campaign clock; not arithmetic the tables should assume.

**The plan Arc lays out (ch. 139).** When Nakagami says the veterans must hold the systems the swarm has
already hit, Arc supplies the shape of the war: a stalling force on three worlds, everything else
concentrated at the fourth, wiped clean, then the army moves on to the next. The troops on the held worlds
are sacrificed to a meat-grinder, and by the time it is done there is a fresh force of pilots ready for the
push to the Na'xir home world, "wherever that is", with veterans in command of them. Nakagami calls him
sharp; the emperor turns at once to the morale cost of the three worlds left to hang on without relief.

**Where the war stands in mid-August 2848, as a liner's news screens put it** (ch. 91). A massive fleet build-up at
**Tau Ceti**, with the settled opinion that the emperor will not let an imperial world fall — a sentiment that does not
extend to the three LeShaii worlds, imperial since the fourth people joined. The first attempt to destroy the hive on
**Ha'veth** was repulsed, and nobody is yet willing to glass a subcontinent, so **Admirals Wai and Farragut** are
retaking the planet island by island. **Rear Admiral Cree Void Skimmer's** flagship, the ***Carinus***, was destroyed
preventing a Na'xir landing at **Bian**; he survived and lost almost his entire command. The worst of it is
**Shaii'veth**, where the LeShaii home world still stands — credited to **Admiral Nakagami** going there to take
command in person — while the system's second habitable world fell before he arrived; three carriers, if the reports
are right, is near **a third of every 'Mech and pilot in the Imperium**. Arc distrusts the numbers on the news, and
the docs record them as reported rather than confirmed.

**The buildup, as a cadet's room hears it (ch. 93).** The senate has approved **new signing terms for marines**,
and the scuttlebutt in Tycho Hall is **half a million more** trained and shipped to the front — every enlisted
marine promised a **regenerative retrovirus** as a signing bonus, with a hundred new marines seen marching through
New Albion spaceport. Cal Madine's arithmetic is the fleet's: **six weeks** to make a marine against **four years**
to make a pilot, in a war now fought **in four systems**. Pilots are the scarcer thing — the first class is down to
**forty-five** from forty-eight after Radecki, Naku and Kitree Red Crest were drummed out, one class is "more than
half of a carrier complement, by itself", and the admiralty is offering to **buy out** the contracts of academy
graduates serving in ducal guards. Arc's objection is tactical rather than sentimental: Na'xir infantry out-sense
and out-armour marines and can tear a man in half with their forelegs, so he wants **Pronghorns** and 'Mechs in
front of them, and calls feeding bodies in "just going to get us a lot of dead marines".
Ch. 94 shows the same shortage from the other end: this year's fourth years are held at the academy "until
after winter break", so the campus is packed with cadets the fleet cannot use yet.

**The hive on Bian, September 2848 (ch. 117).** Libby's answer to a cadet who calls the qualification tests unfair is a hive the swarm lost "last month": "all their soldiers went crazy and started committing suicide". Arc's understanding, from the news that had only just reached Vidako, is that it was "some kind of psychic nightmare, born out of the collective trauma of LeShaii fleeing the advancing horde", which broke on the arachnids "with about as much devastation - and as much subtlety - as a nuclear warhead", and that it is "part of the reason LeShaii refugees were being broken up across the imperium, rather than concentrated in one place". It is the first Na'xir defeat in the sweep credited to a psychic weapon rather than to fleet action, and Libby uses it to make the point that the battlefield is not fair.

**What they are is never stated.** The cadets guess at the biology and nothing corrects the guess: ch. 106 has
Cassie ask whether the Na'xir "even migrate", on her own description of them as "some kind of reptile, aren't
they - not birds?", set against Arc's joke about "dozens of those things marching through the jungle in
formation, leaving a trail half a klick wide". No chapter gives their taxonomy, and none says whether the swarm
migrates or only spreads.

### Ships

| Fact | Detail | Chapter |
| --- | --- | --- |
| Hive ship mass | About half again a fleet carrier, roughly 300,000 t | 139 |
| Main gun | A spinal cannon powered by glowing veins and focused through organic lenses; one shot went through a destroyer's port armour and out the other side | 139 |
| Landing | The ship lands and becomes the hive; its spinal cannon still points at orbit | 139 |
| Drop pods | Detachable nodules full of warriors; the aerial breed launches first, and survivors fly out of a wrecked pod | 139 |
| Scale of attack | Ten hive ships were sent to Hav'eth; dozens warped into LeShaii space | 139 |
| Growth | Thousands of warriors march out within forty-eight hours; each incubation chamber adds 5,000 warriors every 43 standard days | 139 |
| Terraforming | Workers alter a world's atmosphere once the hive is down | 139 |
| Weakness | The swarm has no immune response to diseases of worlds it has never visited | 139 |

### Ground breeds

| Breed | Description | Chapter |
| --- | --- | --- |
| Warrior | 2.5 m, around 200 kg, overlapping near-black chitin plates, rifle with a bladed bayonet. **Four legs**, which give better balance and stability than two; Iceni clocks them at **30 km/h** carrying rifle and breathing rig over torn ground and corpses, and an unloaded sprint would be faster than a human's. Keeps fighting after losing a limb. Extremely resistant to **impact** damage — a direct CrCoNi war-club hit need not kill even a Heavy — and vulnerable to **heat** | 55, 56 |
| Worker (tunneller) | Digs. Reinforces the passages it cares about with webbing, and can bring a tunnel up close enough to the surface that the weight of a 'Mech collapses it — the sinkhole that swallowed a fifty-five tonne Janissary, and the way Cal Madine lost his Outrider | 56 |
| Flier | A metre and a half long and around fifty kilograms: **four legs** for locomotion, **two arms** ending in opposable claws, **two pincers**, and membranous buzzing wings. Wears a backpack of tanks and a breathing mask, and carries a rifle-analogue. "A closer equivalent to infantry than any kind of vehicle", in Arc's tag — **Na'xir Aeriel Troops** — and more than two dozen came at one scout. Faster than any other 'Mech but perhaps not the Outrider; dodges autocannon fire and cannot evade lasers; a flamethrower's area is what kills them. Yellow laser rifle, used as a scout and a first wave | 55, 56 |
| Heavy | Twelve metres tall, thirty tonnes, eight legs, scorpion tail and stinger, war harness with breathing gear and two laser cannon. Arc tags them **Na'xir Heavy Armor**, "close enough to a grav tank"; Iceni objects that grav tanks do not have claws, fangs or tails. They scuttle slowly and let the infantry clear a path, and the **laser cannon are the real threat**: two shots took an Outrider apart — one melted through a thigh, the next traced its torso and lit off the autocannon's ammo belts. The stinger is faster than the eye and tore a Torean marine in half. Ch. 107 gives the armament the Imperium's own name — **organic lens laser cannons**, "what imperium scientists were calling" them — and has the Tacticalis models of the heavy infantry carry it | 55, 56, 107 |
| Hive | A landed ship with a spinal cannon, incubation chambers and workers | 139 |

Ch. 54 is the training model rather than a sighting: the two silhouettes shown to cadets both have **eight legs**
and compound eyes, and the smaller of them has wings "like those of a bee, or a fly". The new academy scenarios
are built "with every piece of data fleet can send back from the front lines at Ha'veth, at Bian, and at Tau Ceti",
which is the fleet's own short list of fronts as of mid-January 2848.

**What the first contact establishes** (ch. 55, in the simulation of Wai's probe). The fliers' oxygen tanks are the
weak point: three burst under a flamethrower and threw the wearers to the ground, and four more caught fire and
climbed straight into the Sakers. The chitin does better against flechettes than against heavier autocannon rounds.
Something in or near a hive **actively raises the local oxygen level**, which is the first evidence of deliberate
terraforming and, in Arc's reading, infrastructure the swarm must defend — worth a target in any campaign. The
response to a lost patrol is competent and immediate: hundreds of warriors on foot, more fliers overhead, and six
**Heavies** in one wave.

**What the class learned** (ch. 56). Autocannon fire is largely wasted on them; railguns penetrate; **flamethrowers are the workhorse**, because a 'Mech can take a little fire and a warrior cannot. The hive is a mound of grey and tan striated whorls that has swallowed most of a LeShaii city: more than **twelve acres**, roughly a large sports stadium in footprint, and **nearly sixty storeys** high. Vines on its exterior pull in carbon dioxide and pump out oxygen — a **six percent** rise in local concentration across the simulation — which is the terraforming Arc had already spotted from orbit-side data.

The swarm's chitin is described as top-of-the-line armour, its infantry as more manoeuvrable than imperial marines
with senses as good as the best infantry sensors, and its forelegs as able to tear a man in half (ch. 93). That is
the design brief for the profile: tough, fast, and dangerous in contact, with no morale to break.

**How they arrive, and what the Imperium assumes.** Nothing in the capture shows a swarm fleet crossing without the gate, but ch. 80's applied-tactics final is built on the possibility: DeVault's scenario "assumes complete surprise, due to the swarm's use of alternative faster-than-light propulsion, rather than the gate at L2", the first warning being **simultaneous** strikes on Chel and Pinnacle Station while the *Honor* is out of position on patrol. It is an instructor's premise for an exam, not intelligence — no chapter confirms the swarm has such a drive, and the fleet's own doctrine (see §6) is a chain of choke points that would be worth little against it.

**A cadet may engage, and Vidako's defences as the characters count them (ch. 95).** Convocation's standing order
lets second- and first-class cadets on Chel, Pinnacle Station or the *Honorius* engage Na'xir forces entering the
system at the discretion of the unit commander, which is the academy admitting the swarm could arrive before orders
do. The commandant does not expect an assault: pickets at the edge of the local **Oort Cloud** should give time to
organise. Iceni's count of what would meet them is the guns at **Chel** and **Pinnacle**, the *Honorius* itself and
"nearly a hundred and fifty mechs", which makes Vidako one of the best-protected worlds in the Imperium — Arc puts
only Terra and maybe Morena above it, and neither of them knows what an Alu'kan ringworld can do. Marlowe's speech
also gives the war's scale from the throne's side: **four systems**, every LeShaii world that joined and Tau Ceti,
"millions of refugees", and battle groups still fighting to retake **Hav'eth**.

## 2. The Snarl and the death root

The Snarl is a region of jungle the academy uses for field exercises, and it is dangerous because of what grows
there: a colony of **death root**, a vine network that grabs vehicles and mechs and drags them down (ch. 100, 128).

- **Distributed, not individual.** The colony has a single mind of sorts, described as only debatably sapient
  (ch. 130). Killing a tendril does nothing; the colony has to be fought as a whole.
- **It can be frightened, and only for a while.** A wave of psychic fear makes the colony recoil (ch. 102, 128),
  and ch. 102 is the event with its numbers: every tendril grasping the four 'Mechs went limp and twitching, the
  roots round C'rise's Pulsar recoiled "as if burned", and the organism that Arc "wouldn't have thought… could
  even feel fear" let go. It bought the squad "perhaps half a kilometre" before the colony recovered and came
  on harder than before — "every root they passed reached out, straining for them" — so a table should price it
  as a pause, not a victory. The wave is indiscriminate too: it hit the squad as hard as the vines, which is in
  `species/leshii.md` §3.
- **It herds.** Ch. 102's most useful field sign is that the colony steers rather than merely attacks. Iceni's
  count over the past kilometre comes back "sixty-eight percent from the left… only thirty-two percent from the
  right", and Kievit reads it at once — "This thing is trying to turn us. We must be getting close to the
  edge" — then orders the squad to break into the heavier side. A referee can hide an exit by weighting the
  attacks away from it, and a scout can find it by counting.
- **It uses the ground.** The roots that had grown into a crevice's cracks "moved all at once, squeezing until
  the rock shattered", dropping boulders on the two 'Mechs carrying grav-trucks. The colony's attack need not
  be its tendrils; it can be the cliff above the road.
- **Aware, not incidental.** Iceni's conclusion after the run is the line the §7 frame should carry: "Our
  mistake was to treat this thing like an environmental hazard. It's just as aware as a tree cat or a
  cornibus." The chapter also notices a change of appetite — on the way in the attacks were "half-hearted",
  perhaps because the 'Mechs were not organic; with civilians aboard they were not.
- **A terrain feature.** It does not move or pursue. It waits where it is, which makes it an ambush marker and an
  objective guard rather than a unit with a movement phase.
- **What the Snarl is, in the field.** Ch. 99 gives the shape of it: death root "spreads out from a central
point", sending "colonies in every direction, and some of them take and some of them don't", and the
colonies that thrive send out more — "Then the Snarl is the center of it all", at least "around here", since
Kievit Red Crest has never been to the centre of the continent and calls this "bad enough". It is "not any
place I want to go, especially with people on their first patrol". It is also where a **Saker cannot
follow**: the rescue VTOLs would be crushed, being neither armoured like the 'Mechs nor fitted with plasma
blades to cut themselves free.
- **The growth, seen from outside.** Ch. 100 walks the patrol in. Five kilometres out, death root as thick as
a 'Mech's arm reaches horizontally to wrap the trunk of an enormous jungle tree; at two, "great walls of
hanging roots, stretching thirty or forty meters high" have subsumed the dead trunks and hang like a curtain,
"with hardly enough space in the gaps to allow a zombie fly to squeeze through, never mind a human or a mech".
The colony began as a skeleton on those trees and now carries them. Everything else has died, so the canopy is
open overhead: Chel's crescent stands high, and this far from the city the Milky Way is visible. The flowers are
the only colour in it — "sharp-leaved, red flowers", "a vibrant, nearly glowing scarlet" against the dull
grey brown of the root.
- **It hunts as one animal.** What Doctor Vogel taught them during Hard Burn is the field manual: death root is
a "carnivorous, predatory plant" that "behaved more like an animal than a mere system of roots", its growth
"connected by a vast subterranean network of mycelium which functioned as a kind of brain, letting the lashing
roots work together to trap their prey". Ch. 100 is the behaviour: a root loops a 'Mech's blade arm and waits
"until they were almost past" before taking it — "like an ambush predator", as Lyra reads it; a severed vine
"didn't fall so much as it recoiled, like a wounded animal"; and cutting three knots of root at once makes
"every viny whip within fifty meters jerked at once, as if from pain, and then lash toward the mechs that had
hurt them".
- **It grows like bamboo and climbs like a fig.** Ch. 103 is the biology, given by the man who knows it best:
  death root spreads by **rhizomes**, "like Terran bamboo", running beneath the jungle floor and sending up
  shoots, which is how a colony takes ground so fast; and it also behaves like an **epiphyte**, "like some types
  of figs that can climb along other trees, rock faces, or structures and drop roots down to the ground", which
  is why it is so hard to eliminate. Both habits are in `13-flora-and-fauna.md`.
- **Only the mature colonies hunt.** "They're all juvenile colonies" nearer the city, Tecuatl says, and no one
  had ever recovered a mature root node until this expedition. The older, larger colonies "behave more like
  animals than the type of plants we're used to… They react to threats. They hunt prey." The Snarl "mostly
  ignored" the team until the node came out.
- **A root node is worth an eye.** Cutting one out is what turned the Snarl from indifferent to homicidal, and
  C'rise's reading of the frenzy is the chapter's: "You basically dug into the ground and ripped out one of its
  eyes." The node stayed in the Snarl when the team left, by the commandant's order, and what a colony does
  without one is not stated.
- **Sixteen do in minutes what four could not do at all.** The relief platoon burned the growth back and cleared
  the ground while Arc watched — "jarring to see the organism which had put four mechs on the run devastated so
  thoroughly by sixteen" — and though the platoon came in fresh and fully loaded, almost half its machines
  out-tonned the Tyros, the single Culverin weighing as much as two of them.
- **Sentience is now an official question.** Tecuatl's position is that it "isn't sapient… It is, whatever
  anomalous behavior it displays, still a plant"; the commandant's is that the species should be re-evaluated by
  imperial scientists "with at least one LeShaii consultant, for sentience", with all experimentation and
  harvesting forbidden until then. Filed open in §8; the policy is in `11-` §4.
- **Whether it can crush a sealed 'Mech is unsettled.** Kievit's official answer is no: it will break a bone
and crush a ribcage on a pilot outside the cockpit, and there are "plenty of confirmed deaths on the record
from that". The story that goes with it — a rusted hulk "all overgrown by death root", "arms torn off,
cockpit cracked open" — is the one "you never hear about… from someone who was there". Filed open in §8.
- **Fire works, and is the last resort.** A flame gun ignites the colony: fire "crept up and down the roots",
and the smoke is visible "within twenty or thirty klicks in every direction". Iceni states the cost — the air
outside becomes "thoroughly toxic", the 'Mechs switch from filtration to their liquid oxygen tanks and
converter, and that "puts a practical limit on how long we have to get those vehicles free", because the
scientists cannot still be sealed. Kievit's order beforehand is to hold the flame gun "unless I give an
explicit order", since the alternative is burning "half the Snarl down around us and kill the people we're
trying to rescue".

## 3. The entity under Mount Tlāloqueh

The story's horror, and the one enemy that ordinary guns cannot touch. Ch. 124 is where the name enters the pursuit: **Mount Tlāloqueh**, three thousand metres and the highest point in the local range, is the destination Cassie infers for Vogel and the two stolen Tyros; the chapter puts no entity on the page.

- It is **old** — the mind C'rise touches feels like a teacher, steady and experienced, not a beast (ch. 130).
- It has **gravity technology** far beyond the Imperium's, enough to hold a mech off the ground and drop it
  (ch. 130).
- It **survived an orbital bombardment** of its home world, as Arc says in ch. 130; ch. 131 reports it destroyed "so far as any of the Honor's grav-sensors can tell."
- It was reaching for a mind it did not understand and **killed by accident**; the bacteria that poisoned the cadets
  was its attempt to make the next contact survivable (ch. 130).
- **The bacteria are shadow matter (ch. 115).** Doctor Beckford's diagnosis at the officers' club: instruments do detect the infection, but only as "an impression… a footprint in mud", because the organism is made of **mirror matter**, or shadow matter, "detectable only by its effect on the world around, and not in and of itself" — "a form of life utterly invisible and undetectable to any instruments". The connection to the entity is ch. 130's, not this chapter's.
- It is **invisible to the eye and to ordinary sensors**, and ch. 121 finds it with a ship's **gravitic sensor**:
  a mass of about **ninety kilograms**, the larger of two masses standing close together in the quarantine
  corridor, with a head Jessica reads as a **Protoceratops**'s. Emonstone asks whether it just looked at the
  sensor, and then the gravity wave comes and wrecks the infirmary. The detection plot is therefore a fourth mind that turns out to have a body (chs 116, 121). Ch. 123's official briefing ties the wave to the grav-sensor test and shows the three patients floating out of the rubble, but the fleet has no weapon that matches the footage.

- **Ch. 125 is the first operational reading of it.** Marlowe's briefing calls the thing "an entity of unknown origin" with "the ability to manipulate gravity", alongside "some sort of probably engineered mirror-bacteria", and says Doctors Beckford and Emonstone theorize that "the infection is being used to control our two cadets." That is the first stated purpose for the bacteria in the capture — control rather than accident — and it is recorded as the doctors' theory, not as a finding.

- **Ch. 127 is its first attack on the assault:** a chorus of screams through Cassie's mind that breaks her connection to *Lady Ren*. Cassie's laser also bends in flight, and Lyra's suspicion is **gravity lensing** — "gravity can bend light, as at the event horizon of a singularity" — based on "what we've been told about the escape from the infirmary", but she has no sensor to confirm it and says nothing like it should be possible here "without destroying the entire planet".

- **Ch. 128 is the attack from inside six minds:** Marlowe, Rain, Abioye, Vijay and Charlotte all go down, the chapter calls the thing a "cold, dark, hateful mind", and C'rise alone pushes back against the "million mines screaming out at once" and stands her Pulsar up. It also says the menace "had already killed Nara Seung".

- **Ch. 129 is the fight from orbit:** Iceni passes Lyra's working hypothesis that something is manipulating gravity to bend light around a kind of shield, and the transmitter sends an encoded gravity-pulse before the Kestrel wing destroys it. Vogel is killed in the same pass; no recipient or reply is shown.

- **Ch. 130 is the mind's own history, and its death.** C'rise climbs the summit while the Kestrels' six blue bars dismantle the two Tyros, and the mind turns its full attention on her. Its memories show a high-gravity species in dark stone cities, worshipping a black idol with a great frilled head, until a fleet of many warships broke the continents and boiled the seas with mass drivers and nuclear warheads, leaving the entity alone. A human ship lands: a young Amity Vogel, clasping hands with her husband, and the entity's first clumsy attempt to touch a human mind kills him. It devises the bacteria to bridge the gap, and a decade later whispers to Vogel in her lost husband's face and voice, setting her to build a beacon to call its kind. The beacon sends its pulse before the Kestrels destroy it. C'rise survives the memory-cages, pushes her fear through the Pulsar's crystals, exhales the sacred syllable, and the psionic wave puts the summit to sleep; she then kills the mind with the psi-rifle. The grav-field drops her fifty-ton machine, and the summit is left with a scorch mark, a slagged beacon, a dead cornibus, two broken Tyros and no Vogel. C'rise opens Lady Ren to find Cassie awake.

- **Ch. 131 is the confirmation after the battle:** Marlowe tells the cadets that both missing cadets are "safely in custody, and being seen to"; that Doctor Vogel "did not survive the engagement"; and that "the alien entity brought back from K2-155d was destroyed, as well," "so far as any of the Honor's grav-sensors can tell." C'rise asks whether their minds were freed, and Marlowe repeats only "They're being seen to." Ch. 143 has Intelligence place K2-155d under quarantine and bar further research expeditions while the recovered artifacts are studied.

**External note (Discord, 10 June 2026):** the author counted "about seven villains" at that point, all but one already mentioned; the chapter list still supplies the identities.

For the table this is not a unit. It is a scenario: a mind in a place, with a psychic attack, a gravity effect, and
a win condition that is psychic rather than mechanical — ch. 130's psi-rifle is the exception that destroys the mind.

## 4. The Singularity and the pirates

### 4.1 The Singularity

**External note (Discord, 26 June and 9 September 2026):** the author puts the Singularity–Imperium split at
sixty years ago and says an AI there could "take over a security guard's body and pilot it after they lost
consciousness". That is his design note for Singularity combat cybernetics, not a scene in the serial.

An AI-heavy corporate polity across the border, independent for about sixty years, with no war against the Imperium
in that time (ch. 136, 139). It is not a nation with a army so much as a set of megacorporations that each keep a
security division, proprietary arms production and local shipyards (ch. 59). The three named houses are
Autenrieth-Fujita, Livingston-Baylies Manufacturing and Rydin Heavy Industries; see
[`09-manufacturers.md`](09-manufacturers.md).

What the story establishes:

- **Remote-piloted mechs and control ships.** The F-1 Myrmidon, sixty tonnes, broke the Imperium's line at Wolf 1069
  with a pilot sitting in a mobile base behind the front (workbook; ch. 23, 31, 62). Admiral Nakagami turned the war
  by destroying the control ships and their pilots, not the mechs (ch. 23, 36). Ch. 53 dates the lesson from the
  other side: sixty-five years on, the fleet still measures itself against "another tragedy such as the Imperium
  experienced at Wolf 1069" (ch. 53, Rear Admiral Townshend on the planetary net).
- **The first losses of the Na'xir war.** Ch. 53 reports the *Vitellius* engaged with a Na'xir fleet "on the
  outskirts of the Tau Ceti system, in the star's extensive debris disk", and the loss of the **Livian-class
  destroyer** *Orestilla* with a crew complement of **362** — potentially "the single greatest loss of imperial life
  during a combat engagement since the Singularity War". The war's cost is therefore counted in hulls and crews
  before it is counted in worlds, which is what makes the press question about Wai's "entire fleet" land.
- **Fourth-generation hardware.** The DF-4 Erinyes is the first fourth-generation mech mass-produced in either
  polity: Bladestorm MIRV warheads at 150 kt, an LB heavy ion rifle, RSiNC ablative armour (workbook; ch. 42, 59,
  136). Autenrieth-Fujita also builds the YF-4 Megaera prototype (ch. 19). Ch. 141 has Steytler market the DF-4 as
  the prize in a sixty-four-slot tournament and claim Ogden's marriage to Evelyn Livingston-Baylies will usher in a
  fourth generation of Singularity mechs; Cassie doubts the Imperium's own industry can mass-produce fourth-generation
  hardware.
- **AI and lace are ordinary.** Integrated AIs and neural lace are far more common than in the Imperium, which is
  where most of the Imperium's lace data comes from (ch. 65). Crews are smaller and machines decide more.
- **It will not spend itself for the Imperium.** It recognises the Na'xir threat and intends to defend its own
  systems rather than support the Imperium's front (ch. 64). It also cannot manufacture gates (ch. 64).

What they would field, as a first proposal:

| Formation | Core | Role | Profile |
| --- | --- | --- | --- |
| Control ship and lance | 1 control ship, up to 4 Myrmidons | Line assault; the Myrmidons are expendable, the ship is not | `singularity-control-ship`, `singularity-myrmidon` |
| Erinyes lance | 4 Erinyes | Zero-G assault and first strike; the expensive answer | `singularity-erinyes` |
| Security division | Corporate infantry with mixed kit | Garrison, objective defence, executive protection | `singularity-security-division` |
| Corporate flotilla | Converted merchant hulls, missile-heavy | Convoy raiding and denial, not fleet battle | scenario force |

Doctrine, as proposal: spend machines before people; open with remote mechs, commit Erinyes where the contract is;
fight missile- and EW-heavy at range; refuse attrition; treat a control ship's loss as a withdrawal, not a defeat.

### 4.2 The pirates

A standing nuisance the fleet suppresses between wars (ch. 139), and a good small scenario. The story's example is
Annie Royce, the Pirate Queen of Nepenthe, and the *Black Queen's Revenge*: a 180-metre, 15,000-tonne destroyer once
named the *SS Astraeus*, with two shuttle bays cut into one mech bay (ch. 19). Before the Megaera her machine was an
**FS-2 Black Harrier**, a **second-generation** imperial model replaced by the Kestrel (chs. 19, 28), salvaged from somewhere and kept flying
on stolen parts — it is what Beecher Red Crest cut apart over the *Adversity*, and it is written off as beyond
economical repair when Autenrieth-Fujita gives her a matte black YF-4 Megaera prototype built around her own combat
recordings (chs. 5, 19).

**Arc means to hunt her, and says so.** Ch. 90 is the only place the intention is stated outright, at his
sister's grave: Iceni tells him the odds of being posted to that particular hunt are astronomical and that
pirates do not live long, so "statistically, she's likely to be dead" before he graduates — and he answers
"Not this one. She got away from Beecher Red Crest. She'll still be there." Two and a half years is the
earliest anyone puts on him acting on it (ch. 90).

What they would field:

| Formation | Core | Role | Profile |
| --- | --- | --- | --- |
| Raider | Converted destroyer, one mech | Prize-taking and intimidation | `pirate-raider` |
| Boarding crew | 8 pressed or volunteer crew, mixed weapons | Take a disabled hull | `pirate-boarding-crew` |
| Queen's mech | YF-4 Megaera | The one thing nobody wants to meet in a boarding action | `pirate-queen-megaera` threat; `yf4-megaera` as a player unit |

Doctrine, as proposal: avoid warships, take prizes, board disabled hulls, use the mech as the threat, run when the
odds turn. No yard, no resupply, no replacement: every loss is permanent, which is the balancing rule.

## 5. The Black Raptor Fleet

The fourth Torean ark-fleet refused to join the Imperium, kept its warp drives when the others gave theirs up, and
has not been seen for a hundred and forty-five years (ch. 45, 97). Fleet intelligence would pay for its location
(ch. 45).

This is the most useful enemy in the setting because it is blank: Torean, technologically ahead in drives, with no
known port, no supply line, and no stated goal. DeVault calls them "the Harriers of Toree" in the same breath (ch. 45), so the Harriers are probably the same
fleet under a second name. Ch. 97 has Arc call the Torean fleets "the Harriers" as a body, which reads as a name for Toree's four fleets rather than the Black Raptor alone. Ch. 135 has **Void Skimmer** count **four** ark-fleets and tell a cadet that meeting a
Black Raptor is unlikely, "and if you do I recommend you flee" — so the name, the count and the danger are canon,
and whether the Harriers is that same fleet stays open in `12-units-and-formations.md` §8.

They matter strategically, not just as colour: a warp drive is the one way to reach a system without going through its
gate, so a warp-capable enemy can appear behind a defending fleet and hold its own choke points. A campaign can decide what it wants without contradicting canon.

## 6. Rules: threat profiles

A threat profile carries the same numbers a unit record does, so the existing attack resolver works against it
without a second combat system. `asUnitDesign` turns a profile into a target; `resolveAttack` then rolls against
its facings exactly as it would against a player's mech.

| Profile | Class | Mass | AV front/side/rear | Weapons | Traits |
| --- | --- | --- | --- | --- | --- |
| Na'xir warrior stand | Infantry | 0.3 t | 3 / 2 / 1 | Infantry rifle, bayonet | Chitin, no morale |
| Na'xir flier | Air | 0.5 t | 2 / 1 / 1 | Light laser | Aerial breed |
| Na'xir heavy | Mech (beast) | 30 t | 10 / 8 / 6 | 2 organic-lens lasers | Carapace, stinger |
| Na'xir hive ship | Spacecraft | 300,000 t | 18 / 14 / 10 | Spinal cannon, 4 organic-lens lasers | Spinal mount, incubator, drop pods |
| Death root colony | — (terrain) | — | 8 / 8 / 8 | Tendrils (one hex) | Distributed, immobile |
| The entity | — (scenario) | — | — | Psychic attack | Mind attack, gravity, survivor |
| Black Raptor Fleet | — (faction) | — | — | Fleet-scale | Warp drives, no known port |
| Singularity F-1 Myrmidon | Mech (remote) | 60 t | 11 / 9 / 7 | 2 rotary autocannon, SRMs | Remote pilot, first generation |
| Singularity DF-4 Erinyes | Mech | 55 t | 14 / 12 / 10 | Heavy ion rifle, Bladestorm, 2 rotary autocannon | AI-assisted, ablative coat |
| Singularity control ship | Spacecraft | 5,000 t | 12 / 10 / 8 | 2 point defence, SRMs | Drone mother, exposed command |
| Singularity security division | Infantry | 0.5 t | 4 / 3 / 2 | 2 flechette rifles, man-portable missile | Corporate legion, mixed kit |
| Pirate raider | Spacecraft | 15,000 t | 9 / 7 / 5 | 4 light autocannon, 2 SRM | Converted hull, boarding action |
| Pirate boarding crew | Infantry | 0.3 t | 3 / 2 / 1 | 2 flechette pistols, shotgun | Scavengers, press-ganged |
| YF-4 Megaera | Mech | 50 t | 13 / 11 / 8 | 2 SRM, rotary autocannon | Prototype, vectoring nozzles |

All of these are **proposal**. Canon gives the masses (300,000 t hive ship, 30 t heavy, 60 t Myrmidon, 15,000 t
raider, 2.5 m and 200 kg warrior) and the shapes; every rating is ours, chosen so a light autocannon cannot open a
heavy and a railgun can.

### Swarm rules (proposal)

1. **No morale.** A swarm unit never takes a morale check and never withdraws. It is removed only by destruction.
2. **Numbers.** Up to three warrior stands may occupy one hex, and they all fire as one attack at the highest
   Gunnery in the stack. A flamer or area weapon hits every stand in the hex.
3. **Chitin.** A warrior's AV counts as one higher against ballistic weapons, and a heavy's counts as one higher
   against everything except capital weapons. Energy weapons are the answer, which is why the Imperium fields
   flamers and lasers against them (ch. 113).
4. **Spawning.** A hive with at least one intact incubation chamber adds 5,000 warriors every 43 standard days
   (ch. 139). At a scenario's timescale this is a clock, not a unit count: the table decides how many turns a day
   is worth.
5. **The hive is the objective.** Destroying warriors does not win; the hive ship's core has to be opened, or the
   incubation chambers destroyed.

### Xenoflora rules (proposal)

1. **It does not move.** No movement phase, no facing changes. Place it and leave it.
2. **Distributed.** It takes half damage, rounded up, from any single hit, and ignores criticals and crew hits.
   Only area weapons and fire do full damage.
3. **Tendrils.** At one hex, a tendril attack is an opposed Piloting check; failure means the unit is held and
   cannot move until it breaks free with another check or is cut out.
4. **Fear.** A psychic fear effect forces it to release and recoil for one turn (ch. 102). That is its one
   vulnerability and the reason a LeShaii is worth bringing to a jungle fight.

### Psychic threat rules (proposal)

1. **It has no facings and cannot be shot.** A scenario gives it a location and a trigger, not an armour record.
2. **Its attack is a morale attack.** Roll 2D6 + the threat's power against the pilot's Piloting; failure shakes the
   crew, and a second failure forces a withdrawal or a shutdown.
3. **Detection needs a psycher.** Without one, the threat is placed by the scenario and stays hidden until it
   attacks. A LeShaii can find it at range with a check (ch. 116).
4. **Gravity is a terrain effect.** The entity can lift or drop one mech a turn; treat that as a Piloting check at
   the scenario's difficulty, not as damage.

### Faction rules (proposal)

1. **Factions use the normal construction rules** and a normal force roster. What makes them a threat is scenario
   design: objectives, reinforcements, and rules of engagement.
2. **The Black Raptor Fleet** may enter from any map edge once per scenario, representing a warp drive nobody else
   has. It has no resupply: its units cannot reload or recharge beyond their opening load.
3. **The Singularity fights through a network.** A remote mech has no crew, ignores crew criticals and morale, and
   keeps full weapon ratings only while its control ship lives. This is the *only* way a 'Mech fights with nobody
   aboard: the pilot is in the control ship, not absent. Every other machine with no pilot in it — one whose crew
   has ejected — is inert, and cannot move or fire. Canon: Singularity control ships and the pilots aboard them
   (chs. 23, 36, 135); ch. 23 has the war turn only once Nakagami starts killing those pilots. Destroying the ship — or taking the exposed-command
   critical — drops every remote mech by 1 AP. A corporation's security division will not withdraw while its contract
   holds, but it is paid, not sworn: it breaks at the first unpaid month, not the first casualty.
4. **Pirates fight for prizes.** A raider may grapple a disabled hull and take it instead of destroying it. Pirates
   never resupply, so every shot they fire is gone; a pirate force that cannot win in the first three turns should be
   withdrawn by the scenario, not ground down.

## 7. Scenario frames

Five ready-made uses of the above, each tied to a chapter:

| Frame | Forces | Objective | Rule in play |
| --- | --- | --- | --- |
| **Hive assault** (ch. 139) | Imperial combined arms vs hive and spawning warriors | Destroy the incubation chambers before the clock runs out | Swarm spawning, hive as objective |
| **Extraction from the Snarl** (chs 99–102, see §2) | A mech lance and a recovery vehicle vs death root, then a platoon against the whole colony | Get the civilians and vehicles out of the growth | Tendrils, distributed, fear, and a herd instinct; one 'Mech to each vehicle and one on the flame gun, and the fire that holds the tendrils off is what poisons the air and burns the fuel |
| **The fourth mind** (ch. 116, 130) | A mech lance plus one LeShaii vs an unseen entity | Find it, survive it, and hold the site until relief | Psychic detection and morale attacks |
| **Ringworld defence** (reef line ch. 89, terraces ch. 95) | Alu'kan defenders and allies vs a raid | Hold the reef line and the terrace approaches | Alu'kan amphibious trait, water terrain |
| **The empty fleet** (ch. 45) | Any force vs a Black Raptor probe | Identify the fleet and escape with the record | Warp entry, no resupply |

Two more that come from the notes rather than the threats: a **Navigator escort** (a rare human psychic who cannot
pilot, and must be kept alive) and a **receive-only intercept** (a Torean transmission nobody else can speak, which
must be recorded and carried back).

## 8. Open questions for David

1. What does a Na'xir hive ship's spinal cannon actually roll against — is it a capital weapon in our sense, or
   something the armour rules should treat differently?
2. How many warriors are in a "generation", and is 5,000 per chamber per 43 days the right reading?
3. Is the death root a plant, a fungus, or something else, and does fire actually hurt it? **Partly answered**
   in ch. 100: Vogel calls it a plant and a predator, its colonies joined by a mycelial network that
   "functioned as a kind of brain", and fire takes hold of it and spreads along the roots at the price of
   toxic smoke. Whether flame kills a colony or only burns the growth it reaches is still unstated.
4. What is the entity under the mountain — a survivor of a dead civilisation, a weapon, or a species?
5. Does the Singularity fight with mechs, ships, or something else entirely?
6. What does the Black Raptor Fleet want, and would David allow us to invent it for a campaign?

7. **Does the egg left inside Pika hatch** (chs 70–71), and if it does, what it does to a man his size? **Partly answered** in ch. 74: **two** eggs were cut out and both were **already dead**, which the medics put down to "the toxin in the leaves" — so the count is two rather than the one ch. 70 leaves in him. Nothing says what a live one would do to a man his size, or whether a smaller dose of deathroot would have failed.
8. **Whose navy fields the Riptide** (ch. 73)? It appears as a simulator threat with its long-range missiles
   removed, and nothing says whether it is Imperium, Singularity, pirate or alien. **Partly answered** in ch. 106:
   there a Riptide is one of the four 'Mechs in a core-world duke's personal guard, on a world whose equatorial
   seas matter — which points at imperial service, but the guard belongs to a training scenario rather than to a
   reported order of battle, so the question is narrowed and not closed. Ch. 117 adds a cadet's rule of thumb and
   a split against the fleet: Cal Madine says "the only carriers that pack a Riptide are under Alu'kan captains",
   which would limit the machine to Alu'kan-crewed hulls, while `12-` §4 lists Riptides aboard the *Galerius*,
   Rear Admiral Wai's flagship at Bian (ch. 56). Cal's line is a cadet's and is recorded as one.
9. **Does the minefield in the Deeps exist by the time of the duel** (ch. 77)? Two dozen dual-activation mines are
   ordered, shipped through Astra Resources and assigned to Kitree Red Crest to lay weeks ahead; no chapter shows
   them laid, found, or the ground swept before the fight.
10. **Is Britta Lange a spy** (ch. 77)? Fletcher suspects it of the only pilot on Chel who is not his, on the
   evidence that she comes from Terra; the capture gives nothing else.
11. **Does the Radeckis' second offer reach Cassie** (ch. 77), and what does a demand for a recorded commitment of
   support, held for release at a time of their choosing, do to a table that runs the duel as a campaign?
12. **Where does the Snarl extraction sit?** **Answered**: ch. 100. Earlier passes cited ch. 78, which is Arc's
   disciplinary hearing, and the entry sat open until the sweep reached the chapter that shows the job — the
   patrol makes contact with the Medisynth team in the Snarl, finds three grav-trucks trussed in root, and
   begins cutting them free (`12-` §3). The §7 frame and the §2 citations now point at chs 99–100.

13. **Does Arc's hunt for the Black Queen ever happen?** Ch. 90 states the intention — a Kestrel, space, "and
   sooner or later…" — and ch. 42 has her alive and delivering data to Autenrieth-Fujita, so Iceni's
   "statistically she's likely to be dead" is an inference and not a fact. Nothing shows him chasing her, and he
   puts himself two and a half years short of being able to.

14. **Where do the Na'xir come from?** Ch. 93 states the gap outright — "I don't think we even know where they're
    coming from, yet" — and puts the answer years away: the **ark-fleets** would have to find a home world, and the
    Imperium would then have to build and hold a **gate** near it. Nothing in the capture names a Na'xir origin, and
    `17-atlas.md`'s Shaii'veth row has been corrected so that it no longer implies one.

15. **Is the academy's standing order ever used?** Ch. 95 authorizes second- and first-class cadets on Chel,
    Pinnacle Station or the *Honorius* to engage Na'xir forces entering the Vidako system without waiting for
    approval. No chapter shows a cadet invoking it, and the swarm has not come.

16. **Can death root crush a sealed 'Mech** (ch. 100)? Kievit's official answer is no, and the anecdote of a
    hulk found with its arms torn off and its cockpit cracked open is one "you never hear about… from someone
    who was there". The chapter leaves it where she leaves it: a thing that kills a pilot outside his machine,
    and a story nobody can produce a report for.

17. **Does the colony feel fear, or only react to a stimulus** (ch. 102)? The psychic wave left every tendril
    limp and had the roots recoiling "as if burned", which is either an animal emotion or an organism
    answering one, and the chapter does not say which. Arc is explicit that he "wouldn't have thought" it could
        `06-` §2 records the effect; the question stays here.

18. **Is death root sentient, and does the ban hold** (ch. 103)? Marlowe means to ask Rear Admiral Townshend
    and Duke Montalban to forbid all experimentation on and harvesting of death root colonies until imperial
    scientists — with a LeShaii consultant — have re-evaluated the species "for sentience". Nothing in the
    capture says whether either agrees, or what a finding either way would mean for Medisynth's samples. The
    root node itself stayed in the Snarl, and no chapter says what the colony does without it.

## 9. Chapter index

Na'xir: 18, 55, 56, 93, 95, 99, 107, 112, 117, 139. Death root and the Snarl: 100, 102, 103, 128, 130. The entity: 116,
121, 129, 130, 132, 143. Singularity and pirates: 19, 22, 42, 65, 90, 139, 141. Black Raptor: 45, 97.
