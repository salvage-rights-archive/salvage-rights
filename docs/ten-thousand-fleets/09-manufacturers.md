# Ten Thousand Fleets — manufacturers and makers

Status: **reference, 2026-11-30**. Every company named in the captured chapters up to 144, plus the entries in
David's mech workbook, what each one builds, and where it shows up in this package. Internal reference: see
[`species/README.md`](species/README.md) for handling and licensing. Nothing here may be copied to the public
site beyond the factory names already used in the catalogue.

## 1. What counts as a manufacturer

The story uses three layers, and they should not be mixed:

| Layer | Example | What it does |
| --- | --- | --- |
| Component house | Centauran Optics, Thermic Labs, IMT | Builds one family of parts sold across mech lines |
| Mech house | Broadleaf Arms | Builds whole chassis, and the guns to go with them |
| Megacorp | Autenrieth-Fujita, Livingston-Baylies, Rydin Heavy Industries | Owns the mech houses, the shipyards and a security division; in the Singularity, acts as a polity |

The Imperium's procurement is atomised: each world and each great house keeps its own arms production and local
shipyards rather than one national arsenal (ch. 59). That is why a single mech can carry parts from five different
houses, and why the catalogue treats makers as flavour rather than as a construction rule.

## 2. The houses

| Maker | What it builds | Evidence | In this package |
| --- | --- | --- | --- |
| **Broadleaf Arms** | T-3 Tyro (exclusive, academy only); 30 mm seven-barrel rotary autocannon; 127 mm artillery guns; runs the Broadleaf IZ factory complex outside San Teodoro. Ch. 144 has Estefanía Sandoval dismiss its tournament entrants as test pilots who "haven't fought a real battle in years" — her opinion, not a record. | Workbook (Tyro, 127 mm); ch. 73, 76, 99, 113, 118, 144 | `rotary-autocannon`, `field-gun-127mm` |
| **Medisynth Pharmaceuticals** | Not a 'Mech house: a pharmaceutical corporation with **bioprospecting teams** in the field, which is how it enters the story. Ch. 99 has one of those teams out of contact, having filed a planned route with its corporate office which was passed to San Teodoro's rescue services and from there to Lieutenant Commander Libby, and its grav-trucks are what the squad follows. Whether it builds the **Medisynth** medical vehicle in `07-equipment.md` §9 is not stated. Ch. 102 gives the livery: three grav-trucks painted with "a blue Medisynth logo, an 'M' with a single long stem that reached down, wrapped in a stylized 's' made to look like a snake, a modern interpretation of the ancient rod of Asclepius". | ch. 99, 102 | — |
| **Centauran Optics** | L-27 light lasers (two on a Tyro, four fire-linked on a Janissary); mech-scale laser rifles; the Kestrel's arm-mounted heavy laser; ch. 142 offers prototype ultrashort pulse lasers as replacements for the Revenant Wolf's CO-4s and Lady Ren's L-27s, pulsing at femtosecond intervals for better armour penetration at a heavy power cost. | Workbook; ch. 129, 142 | `light-laser` (proxy), `co-4-laser-rifle` |
| **IMT** | Plasma accelerator; plasma blade; plasma shield generator; railgun; the Riptide's scaled-up plasma cannon | Workbook; ch. 36, 55, 73, 84, 113 | `plasma-accelerator`, `plasma-blade`, `railgun` |
| **Thermic Labs** | Mech-grade flamethrower with a 750-litre tank; snub-nosed war pattern; a standalone infantry version demonstrated by DeVault | Workbook; ch. 55, 60, 95, 100, 101, 108 | `flamethrower` |
| **Kotetsu Sonics** | Ultrasonic claws, sold as an aftermarket swap for the last finger joint (four on a Riptide); junior executives work the imperial court. Ch. 144 has Estefanía Sandoval dismiss its tournament entrants as test pilots who "haven't fought a real battle in years" — her opinion, not a record. | Workbook; ch. 28, 117, 140, 144 | `ultrasonic-claws` |
| **Astra Labs** | Fourth-generation metallic-hydrogen vectoring thrusters; lighter and denser fuel than a drop pack; a facility and a test pilot on Luna; ch. 140 names Marcie Easley and test pilot Lieutenant Riedel there; ch. 142 offers the same thrusters for the Revenant Wolf and the Pulsar. Ch. 144 has Cassie accept the standing Luna invitation, where Astra Labs holds prototype pieces for whatever model is meant to replace the Kestrel. Ch. 145 is the visit: Doctor Marcie Easley, test pilot Lieutenant Hunter Riedel and assistant Arlet show a fourth-generation cockpit and the **Star Kite** prototype on the Shackleton Crater catapult. | Workbook; ch. 108, 127, 140, 142, 144, 145 | `thrust` (construction), `astralabs-thrusters` (2 t, three thrust points) |
| **RSiNC** | Ceramic plate armour, light through heavy, with an ablative coat on fourth-generation suits; the Lady Ren's white and gold plates | Workbook; ch. 61, 84, 85 | armour type `rsinc` |
| **Autenrieth-Fujita Corporation** | YF-4 Megaera prototype; DF-4 Erinyes; control ships and remote mech programmes; Ogden's own AI, Egeria; issues its own invitations at court. Named staff: **Andrietta Steytler**, Regional Director, who delivers the Erinyes tournament invitation on Shambala; ch. 136 calls the DF-4 a fourth-generation prototype and offers Cressida a slot for any pilot. Ch. 59 makes **Ogden the Second** CEO of it and states its war production plainly: the Livingston-Baylies lines are to gear up "until they are producing **thirty mechs a year**", fed by RHI ore, with the first quartet of **DF-4 Erinyes** production models already standing in a repurposed docking bay at the core of Shamballa beside four simulator pods and the four regrown pilots who will fly them; ch. 140 has its representative invite Arc and Cassie at the throne-room reception; ch. 141 has Steytler announce Ogden's marriage to Evelyn Livingston-Baylies and a combined fourth generation of Singularity mechs. Ch. 144 has the IDF tournament coverage tied to that announcement, with a purse over thirty million credits and fourth-generation parts and a mech as prizes. | Workbook; ch. 19, 42, 59, 136, 138, 140, 141, 144 | threats `pirate-queen-megaera`, `singularity-erinyes`, `singularity-control-ship` |
| **Livingston-Baylies Manufacturing** | Mech parts and bulk production; merged into Autenrieth-Fujita; the older line the Erinyes replaces. Its factories are what the elder Autenrieth-Fujita means to turn over to imperial mech parts and ammunition, while his son means to keep the capacity for himself (ch. 42). Ch. 64 gives it a war role from the far side: the Imperium's back channel to the Singularity ran through **Marten Rensburg**, "our voice of reason on their board", and died with him — Autenrieth-Fujita and Livingston-Baylies had been interested in selling solid-state batteries and munitions to the Imperium, and now Livingston-Baylies is "turning out mech parts… just not for us. Some new production model." Ch. 141 has Ogden married to Evelyn Livingston-Baylies, the heiress, and calls their combined effort a fourth generation of Singularity mechs. | ch. 23, 42, 64, 136, 141 | no separate record: a house, not an item; its parts are the catalogue's |
| **Imbrium Gravitics** | The Luna firm behind the fourth-generation cockpit's grav-generator, named in ch. 145: it offsets three g for the pilot now, with four g promised next month, and draws heavily on the cockpit's batteries. No separate record yet. | ch. 145 | — |
| **Beck Bioscience** | The Beck family's genetics house on Mars, at Elysium City: a private forty-five-ton **Ithax** built at the limit of the family's finances, a purchased neural-lace and AI exemption, and a tournament invitation bought with a senator's favour (ch. 147). It sells genetics, not machines. | ch. 147 | — |
| **Astra Resources Corporation** | A mining house, not a 'Mech builder: it pulled **yttrium** out of **bastnäsite** shafts and tunnels on **Chel** for the comms in imperial machines, and abandoned the workings about a decade before ch. 68 (they are offered there as a duel site). Distinct from **Astra Labs**, the thruster house, and no chapter connects the two | no separate record: a house, not an item | 68 |
| **Rydin Heavy Industries (RHI)** | Asteroid-belt mining rights; moving into large-scale mech production; long-time rival of the Autenrieths, whose feud with Ogden the First dates from the Singularity's founding. Ch. 59 is the deal that ties the two houses together: a **century-long lease** of the Singularity's asteroid-belt mineral extraction rights to RHI on a **sixty-forty split**, with **right of first refusal** on osmium, palladium and a short list of other deposits, for Livingston-Baylies Manufacturing and subsidiaries at going market rates. RHI needs it more than it says — its own Ranarsalr veins are running dry, it is already missing contracts, and it has "that very new, very expensive fleet of mineral extractors" to place before debts force a sale | ch. 59 | no separate record: a house, not an item |
| **Biosynth Corporation** | An **exotic companion** line: genetically engineered animals sold as luxury pets, including a revivified Iberian lynx bred for heightened bonding and redirected aggression. Its promotional material uses images of what the animals do to intruders, "as a sort of proof of capability" (ch. 53). Nothing says whether it is Singularity or imperial | ch. 53 | no record in the catalogue; a maker of pets, not of war materiel |

Two locations matter as much as the names: **San Teodoro** on Vidako, where Broadleaf's IZ sits, and **Toree**,
whose houses build the drives the Imperium still cannot match (ch. 93, 123).

## 3. What the naming tells us

- **Suffixes mean something.** `-Labs` houses sell components; `Arms` sells weapons and chassis; `Optics` sells
  sensors and lasers; `Heavy Industries` mines and fabricates at scale; `Manufacturing` assembles other people's
  parts. A mech built in the Singularity is a stack of contracts, which is why its armour and guns come from
  different houses.
- **What a Singularity yard can and cannot make for the Imperium.** Standardised **solid-state batteries** are
  identical in imperial and corporate hands and shells and missiles are simple enough; **proprietary adaptive armour**
  and the rest of the third-generation imperial line's proprietary components cannot be produced at all (ch. 42). Since
  war is where the money is, that gap is the whole contract economy in one sentence — a buyer who needs the Imperium's
  war and cannot be replaced by it.
- **The Singularity's houses are the state.** Autenrieth-Fujita fields security divisions and control ships, not
  just products (ch. 59, 64). That is the faction's whole doctrine, and the reason its threat profile is corporate
  rather than military.
- **Broadleaf is the academy's supplier.** The Tyro is built only for the Imperial Mech Academy on Vidako, which
  makes Broadleaf the one maker a cadet campaign interacts with directly (workbook; ch. 76, 99).

## 4. Gaps and open questions for David

1. Are the house names his, or one-off flavour? May the catalogue keep using them as maker labels?
2. Which house builds the Janissary, Kestrel, Outrider and Culverin? The workbook names their *parts*, not their
   assembly lines.
3. Does the Imperium have a central procurement office, or is every ducal guard its own buyer (ch. 59 implies the
   latter)?
4. Are Autenrieth-Fujita, Livingston-Baylies and Rydin the only Singularity megacorps, or the only three named?
