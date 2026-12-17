// The fluff of Pleiades Mechworks' designs and equipment, in the author's own words: the story text of the r/NormalBattletech posts
// by u/PleiadesMechworks, most of it in the author's first comment under each post. Used with the author's permission under
// CC BY-NC 4.0: credit and licence in NOTICE.md beside this file. Captured 2026-12-17 from a public Reddit archive.
//
// The words, spelling and figures are the posts'. Our only changes: the stat tables and play rules are left out (they are on the rows),
// each line of a post is a paragraph, the replies have a short heading of ours, and a note in square brackets marks the two places
// where a post's own sentence breaks off. `[words](address)` is a link and `*words*` is emphasis, as in the posts (ui/fan-tro/PostText.tsx).
import * as BOOK from "./pleiades-books";

export interface PleiadesReply {
  /** What the reader had asked or said, in our words. */
  readonly about: string;
  readonly text: readonly string[];
}

export interface PleiadesFluff {
  /** The Reddit post's id. */
  readonly post: string;
  readonly text: readonly string[];
  readonly designer?: readonly string[];
  /** The design quirks the post suggests. */
  readonly quirks?: readonly string[];
  readonly replies?: readonly PleiadesReply[];
}

export const pleiadesPostUrl = (post: string): string => `https://www.reddit.com/r/NormalBattletech/comments/${post}/`;

/** By the post's book name (pleiades-books.ts). */
export const PLEIADES_FLUFF: Readonly<Record<string, PleiadesFluff>> = {
  [BOOK.PLEIADES_JOURNEYMAN]: {
    post: "1pmqf7b",
    text: [
      "One of Pleiades Mechworks' most successful designs, the Journeyman is efficient and reliable. Placed at the top end of the medium weight band, its respectable 5/8/5 movement and decent armament ensures it's a capable adversary in the brawler and cavalry role, if not spectacular. A heavy armour load protects the machine with 99% of the maximum possible coverage, and three additional heat sinks are capable of dissipating the heat of jumping while firing the large laser. The weapons package has been designed to work in bands with the pilot transitioning from the large laser to the mediums at knife fighting range for increased damage, but the Journeyman cannot safely alpha strike in that situation; something at least one test pilot fell foul of during the initial trials.",
      "A variant was trialled that replaced the SRM with two more heat sinks and another medium laser - the idea being that four medium lasers was able to achieve similar results in terms of distribution to a 4-shot missile launcher to try and hit weakened areas, but that still overheated the 'mech while jumping and the loss of the missile rack and its ability to carry other forms of ammunition was unpopular with the mercenaries who were to be the first to test the production models in the field so it was never produced. This proposal still lingers on within the 'mech however, as the power couplings and cable routings that would enable such a refit have been left in place in case a field refit team wants to change it over, the additional cost being judged negligible to the production line.",
      "The main visually distinctive quirk is the \"centurion crest\" that the head-mounted heat sink uses to radiate more efficiently. While not as large or impressive as the fan on the Huron Warrior, the Journeyman's ability to bleed heat away from the cockpit quickly is appreciated by its mechwarriors.",
    ],
  },
  [BOOK.PLEIADES_BISHOP]: {
    post: "1v6zbsq",
    text: [
      "A short range knife fighter by Pleiades Mechworks, the Bishop was designed with no long range capabilty whatsoever in order to maximise the returns once it did get into range. While the unit didn't see fantastic sales, it was bought as a training rig by a few minor houses in the Free Worlds' League as its lack of reach meant novice pilots could be forced to close and think about their approach technique while the all-energy loadout made for safer practice of heat management.",
      "Four forward-firing medium lasers give the Bishop some decent damage at close range, at the expense of [the post's own sentence breaks off here]",
      "A head mounted emotional support small laser in the head provides some defence against infantry, and another medium laser mounted in a rear-firing position protects against flanking in a brawl.",
      "[The original prototype](https://i.redd.it/92kkiomhmjfh1.jpeg) mounted only two forward-firing medium lasers, but supplemented them with two machine guns and a pair of 2-tube SRM packs to make for a more rounded design. 2 fewer heat sinks were mitigated by the slightly lower heat burden, though the overheating potential on an alpha strike remains almost identical.",
    ],
    replies: [
      {
        about: "To a reader who would buy a couple",
        text: [
          "A representative will be on the next jumpship with [our full catalogue](https://www.reddit.com/r/NormalBattletech/search/?q=concept+author%3Apleiadesmechworks&sort=new&restrict_sr=on&t=all) in case anything else catches your eye. Pleiades Mechworks thanks you for your keen interest and future custom.",
        ],
      },
      {
        about: "On its use as a garrison 'Mech",
        text: [
          "We generally find the [Rhino](https://www.reddit.com/r/NormalBattletech/comments/1pbpxxg/concept_mech_rhino/) to sell better as a garrison mech due to its lower cost but these make for excellent trainers. Now, would sir care to place an order? We guarantee delivery by our very own MRBC-certified delivery group.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_CAVALIER]: {
    post: "1teqjzf",
    text: [
      "The Cavalier is an offering from Pleiades Mechworks in order to fulfil a Davion contract for a garrison heavy.",
      "While often thought of as a heavier Blackjack and often referred to somewhat derisively as the \"Blackjack II\" after the fashion of the rumoured Rifleman II of the SLDF, the design actually predates it. The Mechworks designed the Cavalier based on the template of the Emperor 5A but brought down in weight class in order to almost halve the cost of the system.",
      "The original design specification for the cavalier wanted a mech capable of at least 50kph cruising speed, but [the initial design that came ouf of it](https://i.redd.it/enkloh7kdh1h1.jpeg) wasn't considered good enough by the Mechworks with only 1 ton of ammunition per gun, so they bargained down the speed by adding jump jets to keep the overall mobility acceptable, and the CAV-1 was included in the final package as a blueprint-only design.",
      "A pair of autocannon-5s provides the primary gunnery for the mech, with two tons of ammunition per gun giving it reasonable sustainment. In an almost unique design, these guns were attached to a \"girdle\" system that allows them to pivot as a pair around the torso and give much wider fields of fire than would normally be possible for a body-mounted gun. While it doesn't have full 360 traverse and an enemy appearing on the opposite side while it is canted over can cause issues, pilots are usually trained to employ the longer range of their guns to their advantage which reduces the likelihood of such situations.",
      "A pair of medium lasers act as close-range backup should an enemy close to within the minimum range of the guns, but these are prone to causing EM interference when both are fired at once due to all the development focus being put into the main guns' system.",
      "A 64kph top speed and 120m jump distance make for a reasonably manoeuvrable mech, if nothing spectacular. Still, they make it easy for Cavaliers to get into a good position and start plugging away with both main guns and as support units they can offer solid harassing fire.",
      "Armour is slightly reduced compared to some of its contemporaries, but is still sufficient to protect the unit in its role as a support fire asset.",
      "While it didn't have the same distinctive crest as the later [Journeyman](https://www.reddit.com/r/NormalBattletech/comments/1pmqf7b/concept_mech_journeyman/), it was this 'mech that first introduced the head-mounted heat sink design beloved of its mercenary test pilots for the accelerated cooling it provided to the unit's cockpit. While this didn't actually stop the mech overheating in any way, it did marginally improve the speed at which the pilot became comfortable after spiking the unit's heat - a trait the Mechworks remembered when it came time to design their premium workhorse.",
    ],
    replies: [
      {
        about: "On the JagerMech and paired AC/5s",
        text: [
          "The Jagermech also has even less armour than the rifleman and the same AC/5 ammo as the CAV-1 which we consider insufficient for a design intended to use it as a main weapon.",
          "I suspect that lack of paired AC/5s as main weapons is down to a single AC/10 being better at almost everything once you reach the heavy weight class.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_SPARROW]: {
    post: "1xf04bm",
    text: [
      "The Sparrow was an experimental \"reverse omnimech\" design created by Pleiades Mechworks after the widespread dissemination of omni technology throughout the Inner Sphere. Intended to begin to solve one of the main issues that omnimechs suffered - the inability to swap out core components - it was theoretically successful but the limits of the project meant that it was eventually put on the back burner and by the time the Pleiades War devastated the production lines of the Mechworks it was still undergoing testing.",
      "It came with 2 variants, the \"ground\" variant and the [\"jump\" variant](https://i.redd.it/dqas4d15nfxh1.jpeg) signified -1G and -1J.",
      "The concept is very simple - since a 210 rated engine and a 180 rated engine with 6 jump jets weigh the same amount, put them into a 30-ton design in a swappable configuration, load up the gyro control software with two programmes to handle whichever engine is currently installed, and go. This would allow a battlemech to carry a spare engine with its support staff, and switch up its movement configuration as the mission demands in the same way an omnimech can swap out its pod-mounted weaponry and equipment. This entailed building a power pack that had self-contained jump jets, rather than routing them through the 'mech's structure the way most designs work, and that made the initial versions slightly more difficult to manoeuvre when jumping. Nothing drastic that might threaten the safety of the unit, but there was a learning curve steeper than most jump jet equipped designs.",
      "The project immediately ran into issues when it came to implementation. Firstly was practicality - in order to make the power packs easily swappable in the field, the rear armour had to be compromised which most pilots disliked. Similarly, the overall armour loading of only 5 tons was barely sufficient, but not as important on a proof-of-concept unit.",
      "The armament of the sparrow is almost secondary, since it wasn't particularly important to the project. An autocannon/2 gives it enough range to act as a light harasser, taking shots of opportunity and damaging infrastructure while allowing sufficient standoff distance to keep it alive in the scout role. The shoulder mount, similar in form to the larger *Shadow Hawk*, was chosen to show that even with an uneven weight distribution in the torso the system could compensate when swapping engine units. The base minium of heat sinks keeps it cool no matter what it does.",
      "The next problem, and the one that really sank the project, was the cost. At 546,000 c-bills for the ground engine power pack, and a staggering 750,000 for the jump-capable one, it cost over 3 million c-bills for the complete package and offered only minor utility in the field. Ultimately, the Mechworks' own accountants killed the programme despite the promise of improvements down the line as their mercenary advisors pointed out that it would be highly unlikely for anyone to invest in such a system unless it had the kind of flexibility weapon omnitech offered. In practice, most people would just keep their design in the -J configuration and save half a million c-bills.",
      "When the Pleiades War ravaged Welwyn, the Sparrow prototype would be one of the units wheeled out of the Mechworks' stockpiles for a last-ditch defence of their production lines and would be destroyed during the fighting, putting the final nail in the coffin of what was by then a decades-dormant project.",
    ],
    designer: [
      "This one is almost entirely becauase I noticed a 210 rated engine on a 30-tonner weighs the same as a 180 and 6 jump jets. I know it's very bad.",
    ],
  },
  [BOOK.PLEIADES_PACK_HUNTRESS]: {
    post: "1qa7jxx",
    text: [
      "After negotiating with Clan Wolf-in-Exile for the design of the Pack Hunter in 3072, after the announcement of the Pack Hunter II and the planned obsolescence of the original, Pleiades Mechworks found that it would be impractical to produce in significant numbers due to their limited production of endo-steel. To remedy this, they set about modifying the design to work with stock inner sphere components, which necessitated increasing the mass to 40 tons as there was no space to spare on the original design. This increased weight allowed them to add another half ton of armour, but even with the more costly ferro-fibrous to stretch the protection further, it still has the same issue as the Pack Hunter of its protection being barely adequate.",
      "Despite the increased cost of the engine, the 40-ton weight was still cheaper to manufacture than the alternative of putting lighter engine into a 30-ton chassis, and as this would have required a whole new production line for LFEs to be set up. While both the 30- and 40-ton proposals for the Pack Huntress were significantly more expensive than the Pack Hunter, this wasn't anticipated to pose too much of an issue due to the Wolves' declared intention to completely cease production of the design.",
      "The only necessary clantech in the Pack Huntress is the ERPPC, necessary for the ton it saves over the inner sphere variant, but backup designs using large lasers or snub-nose PPCs to keep it as an all-spheroid design and simplify repair work were also drawn up.",
      "The layout of the mech's internals was also carefully designed to leave enough space free to fit either a Chameleon camouflage system (for the ERPPC) or a Null Signature System (for the snub-nose) to further push the potential of the 'mech and take advantage of its double heat sinks, although neither of these is recorded as ever having been produced by the Mechworks due to both the rarity of the technology and the fact that this would add another 25-50% on top of the already steeper price.",
      "Despite the relatively poor sales of the Pack Huntress in part due to the continued production of the Pack Hunter caused by the Blakist sabotage and bombing on Arc Royal and in part due to it always being a design intended for obsolescence, the real objective of the licensing deal - access to detailed technical information about the clan ERPPC and clan double heat sinks - was successful. Unfortunately for the mechworks, their endo-steel factory would be unable to be upgraded to clan-quality output for a long time as it would have proven too costly to rework the machinery at the time of this design.",
    ],
    replies: [
      {
        about: "On its arms",
        text: [
          "Pleiades Mechworks prefers to include fullly articulated arms and hand actuators on their 'mechs due to not only providing some close combat utility, but also because it makes the 'mechs more useful for noncombat duty which is far more likely given our client base is typically second- and third-string units who will spend more time moving cargo around their garrison than they will shooting Blakists.",
          "Also, there is some evidence to show that such designs make acclimatisation to movement with a neurohelmet easier where designs like the *Raven* or *Locust* need more specialist training.",
        ],
      },
      {
        about: "On fitting a C3 unit or a PPC capacitor",
        text: [
          "That would be nice, but it's difficult to fit them in.",
          "There really isn't any extra mass to play with unless you downgrade to a small cockpit, and that's something we try to avoid - as a company founded by mechwarriors for mechwarriors we know what it's like to pilot a cramped mech designed by people who are in no danger of setting foot in one.",
          "Even if you do that, you can't put both in without sacrificing either the already poor armour or the reasonable cost. The cost goes beyond just the normal cost associated with light and XL engines, as Pleiades Mechworks had no production lines for them at the time so they'd either have to be spun up at significant expense, or the engines bought in from outside with all the attendant issues that causes during the Jihad.",
          "A capacitor would make it hit much harder but sadly wasn't around in the 3070s, and even if we decided to kowtow to the Dracs for a prototype *and* managed to get it to work with clantech it introduces more significant heat issues due to the minimum sinking capacity meaning a fight that goes beyond the first shot puts the unit at a disadvantage if it cannot break contact to cool off.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_ATLAS_KILLER]: {
    post: "1pgfczs",
    text: [
      "Another concept programme from Pleiades Mechworks that didn't go anywhere, the Atlas Killer was an attemept to create a 'mech capable of besting the SLDF's king of the battlefield. The ASK-1 is the first in the series of prototype 'mechs which do not necessarily share the same base frame, as the ASK designation refers to the programme rather than the chassis as it does with other mechs.",
      "With a pair of Kinslaughter PPCs as its main armament and enough heat sinks to fire while advancing at walking pace and remain heat neutral, it could output the same primary damage as the Atlas at much longer range and without reliance on ammunition, and while its LRM-15 wasn't capable of the same devastation as the Atlas' 20-pack it still has a respectable punch, and its lower tube count means the two tons of ammunition gives the ASK-1 slightly more endurance. The sinks on the ASK-1 are set so that it can fire several rounds of PPC salvos on the run building up heat, and then one round firing a single PPC and the LRM to return to neutral. The emotional support small laser in the head doesn't really contribute much to the firepower, but the 4 forward-firing Defiance B3M medium lasers are double what the Atlas can bring to bear at short range, while the paired Holly SRM-4s bring more overall firepower than the single six-pack mounted on the Atlas albeit in smaller parcels, with a single ton of ammunition split between them providing similar longevity. As with the PPCs, the sinking capacity means all four medium lasers, ESSL, and both SRMs can be fired while running while remaining heat neutral when inside the minimum PPC range. The ASK also matches the Atlas' paired rear firing medium lasers to deter flankers.",
      "Finally, an extra half ton of armour over the Atlas' 19 tons adds an extra 5 points of armour to the total, bringing it to the absolute maximum allowed on a 'mech.",
      "For all that, it costs just 100,000 C-bills more than the AS7-D. Its ability to fight at longer ranges reducing the incoming damage that inevitably results from brawling that necessitates frequent armour repair, and main guns being ammunition independent instead of the 20k-per-reload of the Atlas were pitched as reducing the overall running costs to try and smooth over the higher sticker price.",
      "Unfortunately for Pleiades Mechworks, the design failed to attract any attention from the market and never entered full production, getting cancelled while in the pre-production phase. A few frames were completed as test contracts and shipped out so they still pop up from time to time, but no full scale construction ever took place. Likely this was due to both the sheer market dominance of the Atlas, and the fact that when brawling it's unable to deliver the enormous damage the Atlas can by firing everything save the LRM - the ASK's heat sinks unable to cope with its mostly-energy load while its missile ammunition made significantly overheating with an alpha strike dangerous to the pilot. While not officially a factor listed in the postmortem, the presumptuousness of the project name may also have had something to do with its cancellation, as would the fact that the \"aggressive\" styling of the mech did not appear as intimidating as the Atlas did; one test pilot compared it to a cartoon character from a children's TV series.",
      "While similar in concept to the IMP-2E, the ASK-1 predates it and it is unlikely the Star-League-in-Exile based the design on the ASK since the Star League rejected an attempt to sell it to them without even looking at the blueprints.",
    ],
    replies: [
      {
        about: "On two PPC hits against one AC/20 hit",
        text: [
          "Yes, 2 10-damage hits that likely don't strike the same spot are definitely worse than a 20-damage hit that cripples wherever it lands, that's something the design team were hoping the increased range and sustainment would make up for that proved unfortunately untrue.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_SLIVER]: {
    post: "1oy3oa8",
    text: [
      "An experimental design by Pleiades Mechworks, this light mech is as light as they come, carrying only 3 tons of armour and no weapons. In return, it mounts a monstrously oversized GM 200 engine, pushing it to a top speed of 162km/h and making it able to literally outrun any trouble it might find itself in. 3 jump jets provides limited obstacle-clearing mobility, but raw ground speed was the main priority and 90 metres can clear all but the most challenging terrain where other scouts would be preferred anyway.",
      "While it may possess no ranged weapons, that's not to say it's entirely harmless - in trials the pilot was able to disable an enemy Flea by sprinting around it and punching through the rear armour, and also entirely cored a Clint when it ploughed on the medium 'mech at full clip. Its pilots also tend to run in the direction of friendly forces, so unwary skirmishers pursuing what appears to be defenceless prey may find themselves outgunned by much heavier units that would have had no chance of catching them had they not pursued the Sliver.",
      "There are no variants of the Sliver, since there's nothing to swap out and the expense of upgrading the components using star league era materials renders the 'mech too costly to be worth using over other competitors.",
      "A unique one-off machine using LosTech was built at some point, but at 4 million C-bills it was far too expensive to justify itself. Mounting both a Chameleon Light Polarisation shield and a Null Signature System, as well as double heat sinks to offset the increased heat generated by the stealth systems and ferro-fibrous armour to marginally increase its meagre protection, it was the platonic ideal of the unarmed observer. The only records of it are paper plans drawn up for DMI perusal, but the manufacturing capacity to actually retrofit one would have been beyond Pleiades Mechworks' scope at the point it was proposed and it seems more likely this was an attempt to sell the chassis itself to the FedSuns' government than a genuine proposal.",
    ],
    replies: [
      {
        about: "On the Ambassador, another unarmed light 'Mech",
        text: [
          "The Ambassador is a non canon ultralight design, whereas this is an introtech-legal design that fulfils a very different role. Seeing an ambassador in a combat zone would be extremely unusual since it was effectively a status symbol for diplomats rather than an actual combat unit, and it would presumably be treated more like an ambulance than a combatant if present (including using it as a spotter being considered a violation of protocol). It also lacks arms, so falling over would be dangerous if it was in combat and attempting high-speed manoeuvres.",
          "While someone *could* technically bring an ambassador into a fight as a scout, they were only ever leased out to diplomats by the Star League so to even get one in the first place would require either convincing a diplomat to abandon diplomacy and run into no-man's land, or doing something that would very much displease Star League should they ever learn of it. And as mentioned above, violating the neutrality of the ambassador would be considered a very serious thing and likely lead to censure of the entire unit employing it that way.",
          "It also doesn't have the problem of people wanting to strip it down for its parts after the succession wars, since it doesn't mount any LosTech systems. No idea why the Ambassador had double sinks, but it did and that's the main reason there aren't many around these days. The reason you don't see many Slivers either is because they're quite lightly armoured so they're mostly stripped down by incoming fire instead - but we don't mention that in the brochure.",
          "The sliver doesn't have stealth armour in its basic configuration, the experimental invisibility tech is for a never-realized proposal to sell it to the Davions that's like 2.5x the price of the base model.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_BUMBLEBEE]: {
    post: "1sp7yo6",
    text: [
      "Designed as a light scout that can still pack enough punch to warn off other scouts, or to snipe at long range if necessary, the Bumblebee dedicates a full fifth of its mass to its weapon system, a proven and reliable Krupp Model 32 Large Laser.",
      "Similar in concept to the early JR7-A Jenner or the HSR-200-D Hussar, but unlike the Jenner its light weight means it costs just over half as much as the mech, while the Hussar relies on advanced technology that the Mechworks didn't utilise and that makes it a full million c-bills cheaper on top of being easier to maintain.",
      "While its heat dissipation is acceptable for moving and firing normally, the mech will swiftly overheat if it is forced to use its weapon while jumping, and it cannot meaningfully cool itself unless it refrains from firing for a short period which in combination with its light armour limits its utility to a harasser and scout rather than a frontline mech as while capable of fighting equivalent weight units it can be easily damaged if it cannot escape.",
      "Referred to as a \"three-bee\" due to its unit designation by members of the Flying Foxes, mechwarriors frequently need a little time to adjust to piloting one due to the weapon pod replacing its arm being fully reversible to swivel behind it if it is forced to flee, as well as the balance for fast movements only being properly distributed if the arm is tucked in to mimic the weapon pod which means that jumping with it extended as is more natural for mechwarriors.",
    ],
    replies: [
      {
        about: "On its likeness to the Mongoose",
        text: [
          "And yeah, we've had plenty of issues with the Dracs ripping off our designs and trying to pass them off as something new by using an existing chassis they \"modified\", but even if they would enforce an IP claim coming from Davion space, a tiny outfit like ours trying to go after an industry giant like Diplan almost never ends well for us. We'd spend as much on lawyers as we'd win in damages.",
          "Still, there are... other... ways of dealing with these things, and the disappearance of Diplan's CFO during a conference was very unfortunate.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_HYAS]: {
    post: "1q3ud6k",
    text: [
      "Designed as a \"mini Atlas\" as a showpiece, with half of the armament and half of the armour at slightly over half the weight. Looking almost exactly like a scaled-down Atlas, it was more of a vanity piece to display the custom fabrication skills of Pleiades Mechworks and touted around to potential customers at trade shows and rather than a serious attempt to copy the success of the king of the battlefield.",
      "Commercially, the Hyas was never going to be viable due to unfavourable comparisons to the Centurion - while it does mount a short-range missile rack to bolster its firepower, its higher cost relative to the venerable Centurion and smaller long range missile rack meant that it was never a serious competitor.",
      "However, during the Taurian invasion of the cluster it did see service when pressed into the defence of Welwyn, and unsurprisingly it performed similarly to a Centurion - uninspiring, but very solid in a defensive role.",
      "The Hyas did also have one other noncombat role - since it was designed to look like an Atlas and was only slightly smaller, it spent several decades as a stand-in for film and television production where at a distance and with some camera trickery it would be indistiguishable from its monstrous big brother, and the loan fees meant that by the time it saw military fighting, the construction project was actually in the black.",
    ],
  },
  [BOOK.PLEIADES_PIPER]: {
    post: "1pteabe",
    text: [
      "Created as a tribute 'mech to the legendary Black Watch regiment and their sterling efforts during the Amaris Civil War, the mech is equipped with an enormous set of bagpipes in the form of a mighty 7 tons of communications equipment that is capable of being heard for miles away - as well as effectively coordinating with allies and disrupting enemy formations. While this could be seen as the first ever \"totem 'mech\", there is no through lineage to the totem designs of the clans half a century later as the Star League never received any of these mechs; it was only designed in 2780, and by the time it was ready Operation EXODUS was underway. The few prototypes were mostly scavenged for any extraneous parts beyond the absolute bare essentials necessary to move them, and then relegated to museum pieces standing guard over tributes to the heroism of the SLDF.",
      "While small by mech standards, the salutary autocannon mounted is designed for maximum effect, firing a single colossal shell with a suitably impressive blast of smoke and fire and the flamethrower mounted just below the pipes has diverter nozzles designed to allow the flames to be ejected from the top of the pipes for maximum effect.",
      "It should not, however, be underestimated in combat - while never intended to see battle the autocannon is still capable of delivering shells just as well as a Shadow Hawk or Clint. The 'mech lacks close range defenses against other 'mechs, but in preliminary trials infantry attempting to close with it found that 7 tons of parade-grade speaker systems makes approaching rather difficult when their quarry is blasting deafening noise at extreme decibel levels. Had the mech ever achieved full production, it may well have had a career as a police asset.",
      "The sacrifice made to fit the comms system and cannon was armour - the mech mounts just under 3/4 of the maximum armour load, although prized ferro-fibrous has been used to stretch this as far as possible since no expense would be spared for a (the lack of endo-steel is down to availablilty, as Pleiades Mechworks' own tiny endo-steel factory would not exist for centuries), and the reasonable speed and jump capacity also mitigate this somewhat.",
    ],
  },
  [BOOK.PLEIADES_RHINO]: {
    post: "1pbpxxg",
    text: [
      "A second-line 'mech produced by Pleiades Mechworks. Its 5/8/5 movement profile isn't the most impressive, but for a garrison 'mech the exponential cost of larger engines becomes a factor to weigh and the heat sinks that the saved weight was used to add ensure that it can jump and fire its main gun all day, which greatly reduces the mental load in combat that 'mechs with more potential but a greater heat burden offer - ideal for lesser forces that aren't necessarily trained to the same degree. While the Rhino is absolutely capable of seriously overheating itself if it fires every weapon it has, it brackets well and has enough versatility to not be locked into a specific style of fighting.",
      "To make construction and parts compatibility easier, it uses the exact same 200-rated engine developed for the Sliver. In fact, Every part of the 'mech has been designed for reliability and ease of repair. Even when this means outsourcing, the slightly reduced profit margin being an acceptable tradeoff for the increased attractiveness of the unit being low maintenance.",
      "The Rhino is on the cheaper end for its class, as befits a dedicated 'lesser' unit. Fast enough to keep up with heavier cavalry 'mechs from mainline forces, it can serve as a reasonable accompaniment to an attack or as a more mobile bodyguard for lumbering assault units.",
      "In addition to being cheap, it offers the heaviest armour of all 40-tonners - a selling point to be sure, but one much appreciated by the troops who pilot them.",
    ],
    replies: [
      {
        about: "On trading the small laser for another machine gun",
        text: [
          "It would, but the head-mounted emotional support small laser is an important thing to keep morale up.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_GLASSFISH]: {
    post: "1yk6p5c",
    text: [
      "The Glassfish is another successful design by Pleaides Mechworks, but unusually for their output it's not a combat design. Instead, it's designed specifically to train rookie mechwarriors to handle a battlemech. Built on an industrial chassis, it's lighter and cheaper than any front-line design. The low top speed and minimal jump distance of just 30 metres are deliberately slow, so that candidates won't end up crashing and injuring themselves at high speed. Similarly, its extremely light armament of a medium laser, small laser, and machine gun are intended for target practice more than they are any sort of real offensive capability, and all of the weapons come with shrouds that must be manually retracted before the firing interlocks will allow the trigger to connect - should the weapon malfunction and fire before the shroud is retratcted, the shroud is designed to absorb the force of the shot and sacrifice itself to contain the energy so as not to endanger nearby personnel. The fusion engine is the one luxury included in the design, and its built in heat sinks are sufficient to handle the entire heat output without any excess, though the controls to disable them are located in the cockpit so that an instructor in the jumpseat can disable them for heat management training.",
      "As well as the shrouds, each location has enough armour to tank an accidental hit from the medium laser without damaging the internal structure in case of a training accident, and the rear is armoured to withstand a small laser discharge. In the event of a catastrophic situation, the mech is also equipped with an ejection seat to save the pilots' life.",
      "Despite its lack of combat prowess, there are fragmentary records and hearsay reports of one turning up in the Van Zandt Free State Militia's forces. Whether it was used in anger was never established, but knowing their reputation it probably was.",
    ],
    quirks: [
      "Exposed Actuators",
      "Poor performance",
      "Easy to pilot",
      "Rumble seat",
      "Searchlight",
    ],
  },
  [BOOK.PLEIADES_GONFALCON]: {
    post: "1xr928v",
    text: [
      "After the lack of success of their [Sliver](https://www.reddit.com/r/NormalBattletech/comments/1oy3oa8/concept_mech_sliver/) design, Pleaides Mechworks recognised that a completely unarmed 'mech would be unattractive to potential buyers, so they sacrificed some speed to add on more armour and weapons and ditched the name.",
      "The result was the Gonfalcon, a lightweight fighting platform with the heaviest armour of any 'mech in its weight class. A full 9% of its available mass goes towards its protection systems, and it is the only one of its peers to mount a full 9-point head armour suite. Each of its rear plates is capable of absorbing a small laser hit and not suffering internal damage, while all its other locations are proof against medium laser fire.",
      "Whilst 2 SRM tubes aren't the heaviest armament, it was all the designers could afford given the weight taken up by its engine and armour.",
      "At just under 1.5 million C-bills, it stacks up favourably as a garrison 'mech and its secondary waldo system allows for finer control of its hand actuators while doing cargo loading or industrial applications to further enhance its attractiveness to such units.",
      "Unfortunately it didn't sell particularly well, in part because it's 7/11/3 movement didn't really do enough compared to other designs - sacrificing the jump jets let it eke out higher top speed on the ground like the Locust, while dropping the engine speed and increasing the number of jump jets gave a highly mobile and difficult to hit unit that the prized *Stinger* and *Wasp* designs embodied - both valuable things for the lightest chassis that were only really fit for scouting in heavier engagements. 4.5 tons of armour is impressive for its size, but the lack of absolute protection engendered by the chassis' inherent limitations means that survival isn't improved enough to merit the lack of capability in other areas, especially when the relatively reduced speed in both running and jumping means that it's more likely to be taking hits in the first place.",
    ],
    designer: [
      "This one is a bit of a normalbattletech in-joke. IYKYK",
    ],
  },
  [BOOK.PLEIADES_THAGOMIZER_2]: {
    post: "1x33xw3",
    text: [
      "The Thagomizer 2 is not the second in the line of Pleiades Mechworks' gladiator mechs, but it's the second original design - the [Piranha IIC](https://www.reddit.com/r/NormalBattletech/comments/1py696t/concept_mech_piranha_iic/) and [Dreadnought](https://www.reddit.com/r/NormalBattletech/comments/1swbu1g/) weren't true in-house designs the way the Thagomizer series were, and they were presented in a different context on Solaris VII.",
      "Where the [Thagomizer 1](https://www.reddit.com/r/NormalBattletech/comments/1vk21rd/concept_mech_thagomizer_1/) was a close-range brawler, its successor takes this to the nth degree and mounts only a single weapon; a TSM-empowered hatchet capable of cleaving off limbs with a single stroke. A monstrous 9 improved jump jets alongside a partial wing mean that it is capable of leaps of over 300 metres, while a full third of its mass in hardened armour protects it against incoming fire that manages to hit such a nimble target.",
      "After its defeat in the arena, it would be salvaged and turned into the [Thagomizer 2.5](https://i.redd.it/d10ohr9dgxth1.jpeg), a significantly lighter design necessitated by what could be fixed up and patched together. While it lost a significant amount of damage, the mechworks mitigated this by fitting a pair of precious stealth systems to make it much harder to target when moving in. Boasting a higher ground speed than the 2 due to the lack of need (and lack of room) for improved jets, it maintains the original's jumping ability but often needs to fall back on its legs as it could face enemies capable of outrunning it if it relies on airborne movement alone.",
    ],
    designer: [
      "So turns out hardened armour's -1 running MP only applies in game, not while designing the mech so I can fit more IJJs on, and the +1 PSR penalty is only for piloting *skill rolls*, where the melee roll is a separate thing that goes off your piloting *skill* so it's not technically the same thing meaning hardened armour doesn't impact your melee TN (once your pilot is used to it, I assume).",
      "I just wish there'd been space to fit a LPS in the 2 so I could have made it invisible and cranked the heat to make TSM maintenance easier.",
    ],
  },
  [BOOK.PLEIADES_DART]: {
    post: "1tzax7n",
    text: [
      "One of the few non-mech products created by Pleiades Mechworks, the Dart series of light vehicles is a 3025 product intended as a fast scout and transport. Capable of 194kph while carrying a small squad of infantry (or later single battle armour trooper), with enough armour to survive a hit from an AC/10 and keep flying, it was considered solidly durable for its [the post's own sentence breaks off here]. While a VTOL design would've allowed it more leeway with its altitude, a WiGE design doesn't have the motive vulnerability that VTOLs have, and for a design intended to fly in low and fast to drop off recon squads that ability was less necessary so the 13,000 C-bill savings were of greater import.",
      "An \"attack\" variant that replaced the infantry bay with a front-mounted medium laser was also trialled, but after the debut of the Savannah Master in the same year it was abandoned. While the Dart was significantly more well-armoured, the 2x higher cost meant that it wouldn't be able to compete with the lighter, faster, and cheaper design.",
      "A [SCT-I version with an ICE engine](https://i.redd.it/1laqwmpbuu5h1.jpeg) could carry only 10 points of armour on each face, but had a cost much closer to a Savannah Master and was sold as a solution to places without the technical expertise to maintain a fusion engine.",
    ],
    designer: [
      "we don't have any WiGE designs from before 3069 and that's a real shame, they're cool and I'd like to see more of them in the game. This can't carry a full infantry platoon, but that's not its role, it's almost more of an objective piece to use during a game with a squad of special operations troops extracting a VIP or inserting past enemy defences.",
    ],
  },
  [BOOK.PLEIADES_CYCLONE]: {
    post: "1y8eegi",
    text: [
      "The Cyclone was a design that didn't originate with the Mechworks, but with a comment overheard in a bar by one of their mercenary company who fed it back to the Mechworks as part of their design bounty programme. A relatively successful contract, it sold to the Taurians as a combined arms support piece and had a steady trickle of sales to various other powers.",
      "At 35 tons, it's still relatively heavy for a hovercraft but since the weapon system and ammunition comes in at 12 tons it wasn't considered viable to mount it on anything lighter. 7 tons of armour provides moderate protection but the unit cannot survive prolonged frontline conflict; a role it wasn't intended to fill anyway. The 110kph top speed is enough for its role as a fast response support asset, combining with the range of its weapon to allow it to hang back out of the line of battle and then speed forward to hit a target of opportunity before retreating and repositioning to cover the opposite flank in short order. It *can* pull duty as a scout in an emergency, but such a situation would only be part of a unit retreat and sending it out ahead of the front lines is explicitly not recommended by the manufacturer.",
      "The centrepiece of the design is of course the gun it's built around, a snub-nosed Thumper Artillery Cannon that throws a high explosive shell with a large airbursting area of effect. Against standard infantry and battle armour, the main prey this was designed to hunt, it proved effective - removing their main defence against 'mech scale weapons by filling an entire area with overpressure. While the damage against armoured units is relatively light, this actually turned to its advantage - should a 'mech find itself swarmed by infantry or battle armour, the Cyclone could blast it with a shell, dealing it minor damage in exchange for removing all the troublesome attackers it couldn't deal with easily itself. This process became known somewhat cynically as \"delousing\" by its practictioners.",
      "The Mechworks also considered mounting a Sniper piece as that can destroy a squad of IS Standard Battle armour with a single shell, but this would have necessitated increasing the weight of the vehicle by 10 tons (which would double the cost to maintain the required cruising speed) and combined with the reduced range and ammunition capacity it was judged unfeasible for a support asset. Plus, the increased damage of the Sniper cannon meant that delousing mechs became far riskier so the proposal was rejected after initial concept work, especially since this would step on the toes of their existing [Hollander refit](https://www.reddit.com/r/NormalBattletech/comments/1vpvjv8/concept_mech_hollander_p3/) offering.",
    ],
    designer: [
      "thanks to /u/WALCNOGARDDLOC for the initial idea",
      "Also, how is there no canon hovercraft called the Cyclone yet, CGL that's just leaving money on the table.",
    ],
  },
  [BOOK.PLEIADES_LUGGER]: {
    post: "1xl06y2",
    text: [
      "The Lugger was a design that redeemed the Flying Foxes after the disaster of the [Battleloader System.](https://www.reddit.com/r/NormalBattletech/comments/1v1wvid/concept_vehicle_and_mech_battleloader_system/) Pitched as a \"Swiftran for mechs\", it mounts no weapons and has limited armour and speed. In return, however, it gains the ability to carry and deploy an entire Mobile Field Base anywhere thanks to its fusion engine which doubles as a power generator and hookup when the repair bay is in use. The most difficult terrain poses no issue to it as it can simply fly straight over in order to deliver its engineering capability wherever it is needed, and its four lifting engines give it true VTOL capability to land and deploy entirely within its own footprint. An extra ton of stores keeps it in spare parts, and often doubles as a smuggling compartment on the return trip for civilian operations. Once the mech is patched up and moving under its own steam again, the Lugger departs - unlike ground-based salvage units, it is not designed for retrieval operations and can support only the weight of its own facilities. A ton and a half of industrial armour provides little protection - just enough to keep it safe in hostile environments against incidental damage - but its operating situation of needing time to set up and take down before it can be used mean that if caught deployed, it would be helpless no matter how well protected.",
      "Immediately successful, it remains the most-sold Mechworks product by volume and has found employment not just in military contexts, but all manner of frontier worlds where a quick-deploy mobile engineering hub can be the difference between a profitable operation and running a deficit. Its ability to set up as a service hub for industrial mechs without needing to build a permanent structure saw the first run entirely snapped up by non-military megacorps and houses. After Welwyn was badly damaged in the Pleiades War, the Lugger was the first production line restored so that fresh units could be deployed elsewhere and standing contracts filled, such is its importance to the Mechworks.",
    ],
  },
  [BOOK.PLEIADES_WEASEL]: {
    post: "1x91gwr",
    text: [
      "The Weasel Weapon Carrier is a fast response and scout vehicle developed by Pleiades Mechworks as part of their offerings of low-cost vehicles to complement their garrison 'mechs.",
      "The Weasel is extremely light by CV standards massing 8 tons fully loaded and requiring a single crewman, though the design has a second seat to enable extended patrols or to bring a dedicated commander-gunner. Carrying only a 20mm autocannon for offense, it is mostly armed to deter enemy infantry from trying to bother it. Against battlemechs its main weapon is its 110 kph top speed which it uses to evade incoming fire and get through the danger area as fast as possible, and it carries enough armour to tank an AC/10 hit in any arc to help it get away.",
      "Tracks give it solid overland mobility even if it lacks the overall speed of a hovercraft, and its use of a multifuel engine makes it suitable for even the lowest-tech garrisons.",
    ],
  },
  [BOOK.PLEIADES_BULLSEYE]: {
    post: "1wxm6vt",
    text: [
      "The Bullseye Strike Tank is another garrison design from Pleiades Mechworks, intended to give some more hitting power to low-tier forces.",
      "Unfortunately, at just under half a million C-bills it's pricy for its division, and the Scorpion from QuikCell is a competitor on price alone. The use of a fusion engine - necessary to include such a large weapon - made the higher cost unavoidable. While it was far more popular with its crews than QuikCell products owing to the Mechworks taking the same creature comfort approach that they take with their battlemechs, unfortunately that's not usually enough to persuade the bean counters who hold the purse strings and two tanks with equivalent firepower between them is compelling. Also, while the Mechworks never did conclusively prove anything, the designation being close to \"bullshit\" should a sufficiently annoyed serviceman deign to voice complaints about the system may have put off potential clients.",
      "Still, a top speed of 90kph and a large laser offer solid hitting power, and the unit boasts more armour than most in its class with enough on both the turret and frontal armour to take an AC/20 hit and survive.",
      "While the designers of the tank did consider making it an assault gun with a front-mounted cannon to increase the armour protection, ultimately the flexibility of having a turret won out for a design that's intended to keep moving and take shots of opportunity. The use of a large laser enabled the mechworks to build it with a dome-shaped turret rather than the traditional long-barreled tank shape, and put dummy apertures containing optical sensors around the turret so it's difficult for observers to tell which way the turret is pointing - another choice that may have backfired since illogical as it seems, people ordering tanks want things that \"look like\" a tank, and that includes a barrel analogue even when one isn't necessary.",
      "The other non-combat enhancement that the Bullseye provided was removable armour panels on the rear that gave access to power converters from the fusion engine. By disabling the main weapon conduits, power could be routed into the output converters and used to power external systems in areas where fusion engines weren't commonly available. While this wasn't an easy process, it was included as a selling point to try and give another justification for the higher price tag.",
    ],
  },
  [BOOK.PLEIADES_IMPROVED]: {
    post: "1wrwc25",
    text: [
      "With the introduction of Clan Technology into the Inner Sphere, almost all manufacturers rushed to get their hands on the improved systems and integrate their increased range, damage, and weight savings into their own systems to bring them up to par. Eventually, they reached parity with them and \"clan spec\" equipment became available throughout the 'sphere.",
      "Pleiades Mechworks went in a different direction. With their focus on proven technology and basic designs to compete on cost with the vastly more expensive designs front-line units often demanded, they saw an opening in the market that wouldn't require completely rethinking their designs to incorporate the vastly increased heat load of ER and pulse weapons.",
      "Instead, they focused on the weight and space savings attained by the Clans. By upgrading their existing production lines minimally, they could incorporate these advances into their weaponry without changing the in-field characteristics. This let them sell them at the same reduced price compared to the more complex and power-hungry systems focused on by other companies, and were frequently purchased for use in combat vehicles as well as mechs. The Improved PPC was subject to a lawsuit by the Scorpion Empire, but their location on the other side of the Inner Sphere meant that they settled for a non-compete clause in Lyran space.",
    ],
    replies: [
      {
        about: "On why they cost no more, and who buys them",
        text: [
          "As for no cost increase, it's because it's still standard technology. It's not actually any different to what's already being produced, just more efficiently packaged. While retooling the lines means the Mechworks makes less profit on each individual item, being able to sell them at a lower price than the more advanced tech makes it very attractive to our markets.",
          "You might want to, but your garrison and police forces also need arming and are you really going to shell out the big bucks for them? Perhaps you'd like a more economical unit that can get the job you need doing done without breaking the bank on the latest flashy gizmos that reserve forces don't need.",
          "While many people think standard weapons are obsolete as time progresses, there's solid arguments to be made that that's not necessarily the case, and that a force with \"lesser\" weaponry can actually end up being far more effective if it's smart with where it spends its money. It's extremely easy to think about the up-front impact of things like a pulse laser, but the logistics train of having one is commensurately more complex. You need techs who can service pulse weapons, you need more expensive spare parts, the order queues are longer, and you'll be competing with all the biggest players for the few available products you're trying to buy.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_AC12]: {
    post: "1uuc17k",
    text: [
      "The Autocannon/12 is perhaps the most famous creation of the Mechworks. Weighing slightly more than an autocannon/10 but occupying the same space overall, it traded a small amount of range for a small amount of damage that proved crucial in allowing a lucky shot to take an enemy 'mech's cockpit clean off. While the invention was unfortunately unable to make it across the 'sphere during the clan invasion, the ability to kill an Elemental with a single shot meant that it acquired something of a notoriety among clanbuster mercs even if the ammunition cost of the uncommon calibre was equivalent to an autocannon/20.",
      "While it would later be somewhat superseded by the Autocannon/15, it nevertheless provided an edge for both the Flying Foxes and the Federated Suns in close range brawls, and eventually the full range of specialist ammunition would be developed for its use In time an LB/X version would also be developed, but the Mechworks' focus on simpler technologies would mean they shied away from Ultra or HV development in their entirety.",
      "The initial brand of AC/12 was Pleiades Mechworks' own *Drakehammer*, named in spite after a raid by the DCMS on Welwyn, but licensed (and unlicensed) production has since occurred on other planets throughout the 'sphere. In particular, Luthien produced their own similarly barbed name in the *Eclipse* series for use against the Suns.",
    ],
    designer: [
      "This is the one I'm least sure about since it's actually a fairly solid upgrade to the /10 in most brawlers who can drop a ton of ammo to include it, and I think it would've made a reasonable impact in the setting if introduced in the 3025 era - especially during the clan invasion as it deals with elementals well.",
      "Hopefully the shorter range and weight increase helps offset that somewhat, and the location of Pleiades Mechworks away from the front lines of the clan invasion should help explain why it wasn't as prevalent there.",
    ],
  },
  [BOOK.PLEIADES_GRAB_BAG]: {
    post: "1yemje4",
    text: [],
  },
  [BOOK.PLEIADES_PERSONAL_ECM]: {
    post: "1ri9gx6",
    text: [
      "When the Nighthawk battle armour was introduced in 2720, it also introduced the Inner Sphere to a new technology - battle armour ECM suites. While nowhere near as powerful as the Guardian suite normally mounted on battlemechs, they were nevertheless more than enough to hide the less emissive battle armour suits, and with a 15 metre effective radius, conceal an entire squad... or a battlemech.",
      "This gave the R&D corps of Pleiades Mechworks an idea, and after a series of designs and tests based on a single suit of nighthawk armour acquired through Solaris contracts, they managed to replicate the technology and produce a viable system based on it. While they lacked the ability to produce battle armour (that development would take another 30 years of testing) the ECM suite that was their focus yielded another technology.",
      "The prototype was literally several battle armour ECM systems crudely wired together and bolted into the 'mech. Once that proved the concept, development was focused on paring it down to the bare necessities and on improving the robustness of the mounting since the prototype was prone to falling apart should the unit make any sudden moves (such as jumping).",
      "As it is based on the battle armour model, the field generated is much more compact and only protects the mech it is mounted on, hence the \"personal\" name for the system. While this doesn't provide the same area protection as a guardian system and thus has limited utility in lances, it was theorised by the Mechworks' engineers that the lighter weight would enable it to be mounted on smaller infiltration units without sacrificing as much as would be required to mount the standard system.",
    ],
  },
  [BOOK.PLEIADES_AMMO_FEED]: {
    post: "1r7j63f",
    text: [
      "An offshoot of CASE technology developed by Pleiades Mechworks, the ammunition selector mates the cellular storage of a CASE system to a more complex feed carousel in order to enable subdivision of ammunition storage. Typically this is used to allow a mech to carry a few rounds of advanced ammunition for extreme situations without needing an entire bin dedicated to it. Unfortunately, to enable this Pleiades Mechworks were forced to abandong the protective aspects of the CASE technology.",
    ],
  },
  [BOOK.PLEIADES_BLUE_SAVIOUR]: {
    post: "1tt3eoz",
    text: [
      "Developed in 3151 by Pleiades Mechworks, the Blue Saviour Dispersion Field is a defensive system that builds off the Blue Shield technology but massively increases the density of the damping effect in order to disrupt more than just particle cannons, effectively creating a \"shield\" around the mech that disrupts incoming fire. While the effect is extremely potent, unlike the Blue Shield it affects the weapons of the unit carrying it too as the damping effect cannot be modulated.",
      "While development progress was brought to a halt by the destruction wreaked on the Mechworks in the unauthorised [Pleiades War](https://www.sarna.net/wiki/Taurian-Federated_Suns_War_%2832nd_c.%29), the few prototypes that had been fitted to mechs for trials and shakedown acquitted themselves extremely well during the defence and subsequently the rebuilding of Welwyn was financed largely by selling the system and combat data to the Taurians.",
      "It weighs 5 tons and occupies one critical slot in each of the mech's locations (including the head). Currently the only way to obtain it is to be part of the Taurian Defense Forces, as Pleiades Mechworks is still rebuilding their facilities and the Taurians are keeping a tight grip on the technology.",
    ],
    designer: [
      "this very specifically does *not* affect autocannons of any variety. Or gauss but that's because I can't reasonably have it affect gauss and not autocannons.",
    ],
  },
  [BOOK.PLEIADES_ALCYONE]: {
    post: "1vw1oz0",
    text: [
      "The Alcyone missile targeting system was in development by Pleiades Mechworks when it was devastated by the Pleiades War, and in the aftermath progress on it ground to a halt as they struggled to rebuild. All that remains are a few prototype systems that had been sent out for evaluation by various house military procurement departments.",
      "The Alcyone was an attempt by the Mechworks to offset the trend of larger engines and advanced technology making 'mechs ever faster and thus harder to hit. It functions by adjusting both the tracking of the missiles with predictive programming, and by slightly widening their spread to account for a greater number of possibilities in positioning. While this does result in fewer hits on target on average, it also makes it more likely that *some* missiles will hit the target rather than all of them missing as frequently happens to light fast harassers against whom a few missiles is usually enough to cause damage.",
    ],
  },
  [BOOK.PLEIADES_BOOSTED_AMMO]: {
    post: "1t9206e",
    text: [
      "As energy weapon technology advanced, Pleiades Mechworks was one of the (mostly Davion) companies seeking to ensure that autocannons didn't fall behind by developing alternative forms of ammunition. The problem the Mechworks' designers sought to alleviate was the limited range of autocannons, which made them less viable when compared to PPCs in particular. The solution was slightly more complex than doubling the powder load that was the first attempt at \"better\" shells and instead caused lots of destroyed autocannons to litter the testing grounds. Instead, the end result was eventually a gyrojet-based solution that in addition to a larger but slower-burning propellant charge increased the effective range of the autocannon at the expense of vastly increased mass per salvo. Crucially, this comes with no reduction in damage that other such attempts suffered from.",
      "While the technology wasn't widely adopted, the concept of gyrojet-based projectiles would eventually be made into the much more successful Precision ammunition in the 3060s, although the Mechworks had no involvement in that project.",
      "Unfortunately, the increase in range comes with significant trade-offs. Unlike most specialist munitions, the increased propellant charge means they're unsuitable for use in light autocannons, and they also generate more heat on firing than normal shells. Additionally, their heavy overall weight results in a halving of the normal ammunition load for a given weight, and the use of a gyrojet-based system reduces the accuracy at close range.",
    ],
  },
  [BOOK.PLEIADES_PILOT_SUIT]: {
    post: "1xwyccf",
    text: [
      "The most ambitious project ever embarked upon by the technical development team of the Mechworks, the Pilot Suit is an adaptation of their [Hardsuit](https://www.reddit.com/r/NormalBattletech/comments/1rbyavi/concept_battle_armor_hardsuit/) light power armour to incorporate a neurohelmet and cooling modifications, as well as other reactive and haptic control systems that turn the entire suit into a pseudo-cockpit capable of controlling a battlemech. In addition, the limited jump capability and armour facilitated increased pilot survival rates in situations where ejection was necessary.",
      "When paired with the technology present in a modified Interface Cockpit, it allows a pilot wearing the suit to control the battlemech when hooked up to the cockpit's systems without the invasive neural implants the word of blake used. The overall responsiveness is still not as good as the VDNI/EI systems that directly interact with the pilot's brain, but the pilot suit does not require invasive implant surgery nor does it create the kind of long-term damage such modifications inevitably lead to (the full effects of long term use of the pilot suit are not yet studied due to the embryonic nature of the technology, but are not anticipated to be any worse than piloting a 'mech normally) so the gain in function over traditional HOTAS-style cockpits is still useful.",
      "The development was based on a single *Gestalt* battlemech recovered by the Flying Foxes who had been on contract in the FWL when the Jihad broke out. Smuggled back to Welwyn, the mercs were handsomely rewarded by the ascendant company but actually breaking the technology down was a long and difficult process with many false starts and it would be near enough 8 decades before it bore fruit.",
      "At the time the Mechworks was heavily damaged by the Pleiades War in 3151 the system was in the alpha testing stage, having only just cracked the communications issues between suit and cockpit. Like the [Blue Saviour system](https://www.reddit.com/r/NormalBattletech/comments/1tt3eoz/concept_equipment_blue_saviour_dispersion_field/) the devastation effectively ended any kind of further refinement for the forseeable future, and the few prototype systems were placed into deep storage until the facilities had been rebuilt sufficiently to assess and repair the damage done to them and a funding buffer once again created to justify the expense of R&D.",
      "The Mechworks was very aware of the stigma associated with the Word of Blake, and were no fans of them having been themselves attacked during the Jihad, so the Gestalt mech chassis itself was destroyed the moment the cockpit had been dissected and recreated. The technical information was digitised for storage, but is kept in an airgapped server so no hint of its existence can be found in the company's main files.",
    ],
    designer: [
      "this and the blue saviour are my attempt at \"future tech\" for Battletech - things that seem futuristic by the standards of the game, but still plausible. A kind of energy shield and a mech assault style suit are both things that could fit into the setting without being magitech the way gundam or 40k does things.",
    ],
  },
  [BOOK.PLEIADES_AUTOCANNONS]: {
    post: "1y3xopm",
    text: [
      "The concept autocannon project was one of the few programmes embarked upon by the Mechworks at the behest of their Taurian masters themselves rather than as an independent venture.",
      "The Mechworks technicians did the initial design work, but as no contract for practical testing was forthcoming based on the projections, it never went any further than paper designs.",
      "As an exploratory project, the purpose was to examine the potential of extending existing autocannon technology into larger calibres. The result was conjectures of what light and rotary versions of the 10- and 20-rated autocannons would likely be feasible to construct given existing technology.",
      "Initially focus went into the light versions of the weapon, as that technology would lay the foundation for the more devastating rotary variants.",
      "While the light versions' design went roughly as expected, the rotary versions would pose significant issues and simulations showed that even utilising advanced construction techniques the sheer mass of the systems and recoil of multiple shots would cause destabilising effects in any 'mech that attempted to fire them without bracing itself, in addition to the enormous weight of such a system - even with the lowest possible safe tolerances the RAC-20 would weight as much as a light 'mech and burn through ammunition at such a prodigious rate that it would be technically infeasible to mount compared to existing weapons systems.",
      "As the limitations of the rotary designs in simulation were found, focus returned to the light autocannons for the end of the project and polished them up more into blueprints that didn't look likely to shake themselves apart - something the earlier light autocannon simulations were prone to as the increased recoil of high-calibre projectiles overstressed scaled-up AC/5 frames.",
      "In light of the results that the Mechworks was able to produce, after the initial design drafts were completed the project was shelved and taken no further.",
      "Should you manage to get your hands on the plans somehow and decide to construct them anyway in defiance of the numerous warnings plastered (sometimes physically) across the documentation, the stats would be as follows assuming full access to a battlemech construction facility:",
    ],
  },
};

/** The Equipment Grab Bag tells each item's story apart: by equipment row id. */
export const PLEIADES_ITEM_FLUFF: Readonly<Record<string, readonly string[]>> = {
  "ammo-spitfire-lrm-is": [
    "A field refit of LRM ammunition performed by the Flying Foxes, this alters the LRM's guidance systems to split them into smaller groups. While this does result in greater spread over the target, it reduces the damage done to any one location which isn't frequently desirable, while also reducing the hit probability slightly due to the modifications causing unusual spread patterns as missiles attempt to avoid other clusters in flight.",
  ],
  "ammo-beehive-lrm-is": [
    "Another field-refit LRM ammunition done by the Flying Foxes, \"Shotgun\" rounds have modified guidance systems that turn them into a short-range blast to cover the normal dead zone in LRM targeting at the expense of accuracy and guidance. While their low damage and poor range made them inferior to SRMs in almost every aspect, for 'mechs not equipped with any SRM systems dedicated a spare ton of ammunition as a surprise to any harassing unit getting closer than would be comfortable is occasionally considered.",
  ],
  "recoilless-rifle-vehicle-is": [
    "With the adoption of their [Wiesel](https://www.reddit.com/r/NormalBattletech/comments/1x91gwr/concept_vehicle_weasel_light_weapon_carrier/) light weapons carrier, the Mechworks embarked on a project to adapt the infantry-carried Recoilless Rifle system into a vehicle-mounted system to replace the standard machine gun and give it slightly more punch and range. While there were promising results, major developments came with the Capellan-St Ives war in which battle armour recoilless rifles were first fielded, providing a much better template on which to base their weapons. Ultimately, a slightly scaled-up battle armour system created the Combat Vehicle Recoilless Rifle that takes 20kg projectiles and fires HEDP warheads for effect against both infantry and armoured opponents.",
  ],
};
