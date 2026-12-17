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
  [BOOK.PLEIADES_PIRANHA_IIC]: {
    post: "1py696t",
    text: [
      "Created as a deliberate insult to the Clans, the Piranha IIC is a Solaris Custom 'mech from Pleiades Mechworks. It is designed to do what the original Piranha does, but better. It's faster, more heavily armed, and strips the lasers normally mounted on the first to fit a truly ridiculous 20 machine guns to completely outdo the original design in its ability to shred anything it gets close to. While the lack of lasers would be an issue for a design that was going to be deployed to a battlefield, it's far less of an issue in the arenas where the 'mech can close with its blinding speed and let rip with the deafening scream of 20 gatling guns at once.",
      "As a one-off custom design it uses all manner of technology not normally available to designs made by the small Mechworks corporation, and no expense has been spared in the parts produced by Pleiades Mechworks, from an endo-steel skeleton spun in their own tiny forge to ferro-fibrous armour specifically designed to look like an uglier version of the Piranha it imitates.",
      "Unusually for a custom design, virtually everything on the mech wasn't built for it - in fact, the skeleton was the last component to be designed as it had to be designed around the other parts to fit them in. The Piranha IIC, to add more insult to the clans, is built largely from battlefield salvage and smuggled components. The engine is a 275 Type II XL from a Septicemia, the machine guns were taken from fallen Elementals, and even the double heat sinks were pulled from clan vehicles rather than using the mechworks' own manufacturing capacity. That this cost far more than simply imitating the designs with their own homegrown technology wasn't the point - the objective was to build a frankensteins monster of the clans' own technology that would out-compete them and be seen doing so.",
      "For this reason, the mech was designed as an omnimech also, although as a custom design it only sports the [L configuration](https://i.redd.it/4bhlfzu461ag1.jpeg) which replaces all of the machine guns with 18 elemental-sourced micro lasers linked to a (you guess it, salvaged) targeting computer for extra lethality. The L configuration is also why the base design has double heat sinks despite only mounting machine guns; the design could not support 18 lasers without them.",
    ],
  },
  [BOOK.PLEIADES_HAMMERHANDS_3H]: {
    post: "1qgjrdh",
    text: [
      "In the wake of the Jihad's opening salvo, Pleiades Mechworks was dealing with the damage inflicted on its plant by the Blakist attack and searching for a design to quickly bolster the flagging forces of the AFFS against the advanced Blakist 'mechs.",
      "Due to the relative lack of damage to their Hammerhands-3P production line, the mech being considered obsolete and thus a low priority target for the Blakists, they decided to focus on that and incorporate new technologies such as the plasma weaponry invented by the Capellans to make up for the old mech's obsolescence. An alliance of desperation saw them sending over sanitised chassis' for the Capellans to finish themselves in return for finished Plasma Rifles, so that both the Capellans and AFFS would have some of the new designs to fight the Blakists. While the Mechworks would eventually reverse-engineer the technology, the main concern was simply incorporating the weapons into the old mechs and getting them to the fighting.",
      "Designed to take advantage of an enemy that frequently ran hot, the design also saw use against the resurgent Clans in the dying days of the Jihad.",
      "The heavy autocannon-10s were replaced by the lighter plasma rifles, which thanks to the range banding only required minimal adjustment to the targeting systems of the 'mech such as downtuning the actuators to compensate for the lower weight causing overswing when moving the arms. Along with another pair of medium lasers, all the direct fire weapons were linked to a targeting computer in order to help overcome the active camouflage frequently employed by their intended target. In addition, an extra 3 tons of armour were added to strengthen the mech against the inevitable damage that it would take facing the more dangerous enemies. To help mitigate this damage at least a little an anti-missile system and an ECM suite were also added, and the side torsos protected with CASE.",
      "The upgrading of the design to use double heat sinks also meant that it was able to drop one of its sinks and still be heat neutral when firing its main weapons and jumping or running.",
      "The only downside to the 'mech was that it was unable to improve upon the relatively poor speed of the original, but during desperate wars when availability matters just as much as power, they were able to perform well enough in a defensive role. Though their sale generated a minor amount of profit for the mechworks, they were mostly sold at near-cost and Pleiades Mechworks benefitted more from the goodwill this generated in the aftermath of the Jihad than in pure monetary terms.",
    ],
    replies: [
      {
        about: "To a reader who likes all of it but the plasma rifles",
        text: [
          "It might help if you think of them as \"better AC10s\" and not \"worse PPCs\" but even then, I don't know that the comparison is particularly apt. They have different roles.",
          "A PPC might not be ammo dependent, but are you shooting one 10+ times a game? If not, the point is somewhat moot. For longer campaigns that might become an issue, but for the defensive war this was built to wage it wouldn't be as much of a concern.",
          "The plasma rifle is absolutely devastating against infantry where the PPC struggles, and makes vehicles think twice since it has an average of 17 damage against them - that's better than a gauss rifle.",
          "Against mechs, it's also very difficult to grasp how scary plasma weaponry is if you've never faced it. Heat management becomes much more difficult when you're taking anywhere from 3-10 extra heat every turn you're in a fight, and makes it far more dangerous to run hot the way clan and blakist designs tend to.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_LINNORN]: {
    post: "1qmwl5f",
    text: [
      "After the bola NARC pod was discontinued by the capellan confederation, Pleiades Mechworks purchased the blueprints for a song, and upon the announcement of Devlin Stone's \"Battlemechs to Ploughshares\" initiative, they pulled the plans from storage and drew up a design intended to help capture rogue battlemechs and industrialmechs.",
      "Developed as a peacekeeping 'mech, the LNN-2 is a technological upgrade over the LNN-1 industrialmech prototype. While it costs more, it also benefits from jump jets, an ejection seat as standard, a fusion engine to power itself, and an AES to make targeting its quarry easier. For a 30-ton chassis a final cost of 2.2 million means it's still on the low end compared to most of its contemporaries.",
      "Designed to be faster than its prey, the Linnorn can run at up to 90kph and jump 90 metres vertically to clear most obstacles.",
      "Its primary weapon is the NARC launcher, using an Actuator Enhancement System to help compensate for the otherwise innacurate narc bola pods. A 6-round magazine means operations far from resupply points isn't viable, but as a peacekeeper and police mech that was never a concern for its intended deployment, and 6 shots is usually enough to capture the quarry in simulations run by the Mechworks.",
      "A pair of light machine guns in the arms give the 'mech some antipersonnel firepower and help to dissuade any would-be joyriders from making a run for it after their 'mech is brought down.",
      "While the Linnorn isn't the most heavily armoured, it boasts respectable protection for its weight class and has the armour in an asymmetric layout in order to better protect its key equipment from a lucky shot.",
      "The Linnorn sold moderately well to the Republic, but wasn't hugely successful beyond recouping its initial costs.",
    ],
  },
  [BOOK.PLEIADES_HUNTSMAN]: {
    post: "1qznt7i",
    text: [
      "One of the advantages of working for a battlemech construction company with inexplicably deep pockets is that you can appropriate some of it for your own whims, and as the leader of Fox's Flying Squad, John \"Black\" Fox wanted a mech tailored to his exact sensibilities, befitting a commander of a mercenary company whose ego demanded an equally large representative.",
      "At 80 tons, it is not necessarily the most efficient weight for its engine size, but the pockets of the Mechworks are deep, not unlimited, and an extra 50% on the base cost was a little too much to ask of them. Since the actual gains of a heavier chassis were mostly in the much heavier armour rather than weapons payload or fighting ability so the compromise was deemed acceptable by Fox, and considering that it was a command mech as much as a fighting platform fire support was the role it was going to play most where armour is less critical.",
      "While slow, the mech carries a decent mixture of weaponry that ensures it's rarely without options against any foe it faces, and at medium range where Fox prefers to fight it can throw significant weight of fire. It can severely overheat itself to the point of shutting down if it fires everything it's got in a single salvo, but as it's a mech that's never going to be given to an inexperienced pilot its 16 heat sinks are enough to offset most of its range brackets. Fox frequently takes to the field with a ton of antipersonnel cannister rounds for his autocannon where he expects to face combined arms, their devastating effect on infantry usually enough to convince them to give up on trying to close to within machine gun range.",
      "After an engagement where a lucky missile strike detonated the machine gun ammunition and nearly killed Fox, he had it ripped out when the chassis was rebuilt and replaced with another ton of armour protection.",
      "Eventually, when Fox retired and his daughter took over the company she would continue to pilot it, and the 'mech became the signature commander of the Flying Foxes through as many salvages and rebuilds as successful campaigns. Upgraded over the centuries with LosTech and eventually ClanTech, it served from the succession wars to the Jihad and continues to (slowly) truck along into the 32nd century.",
    ],
    designer: [
      "As a designer's note, I can't believe there's only one other 'mech that mounts a PPC and an AC10 as primary weapons (the *Striker 2S*) or that pairs a PPC and an LRM15 for long range fire - the *BattleAxe 7NC* comes close with 4 LRM5s and 2 PPCs, I guess.",
    ],
  },
  [BOOK.PLEIADES_ATLAS_KILLER_2]: {
    post: "1rpgfqp",
    text: [
      "When [the initial Atlas Killer prototype](https://www.reddit.com/r/NormalBattletech/comments/1pgfczs/concept_mech_atlas_killer/) didn't attract attention, Pleiades Mechworks upped the ante with their next design. The use of double heat sinks enabled them to remove 7 from an Atlas Killer 1 in order to mount three jump jets and add CASE to the side torsos to protect against the volatile ammunition stored there.",
      "The jump jets are the main draw for this design, giving it exceptional mobility for such a heavyweight mech, especially when brawling. Its ability to lay down 4 medium lasers, 2 small lasers, and 2 SRM 4s at short range while jumping or to run and fire all of its long range weapons and remain heat neutral in either case means that it is a considerable threat at all ranges, can quickly close the distance on any enemy, and can attack from unexpected vectors as well as being drop-capable.",
      "While it does cost 10% more than a base Atlas AS-7, pleiades mechworks were confident they would have made sales of the unit had the succession wars not ruined their ability to produce double heat sinks and rendered them unable to produce the design. Also, due to the inherent difficulties of jumping in a 100-ton mech none of their in-house pilots were considered suitable test pilots for it and it was eventually sold off to another stable on Solaris.",
    ],
  },
  [BOOK.PLEIADES_GOTTERDAMMERUNG]: {
    post: "1swbu1g",
    text: [
      "Designed for the Solaris arena's infamous Grinder match, the GDM is a mech on the cutting edge. Built on a custom chassis of precious clan endosteel, and outfitted with an \"all big gun\" loadout - a terrifying *four* large pulse lasers attached to a targeting computer, capable of annihilating anything lighter than itself in a single salvo. While it lacks the ability to headshot enemies that an ERPPC would bring, the concentrated fire of four LPLs usually brings enough damage that the mechwarrior piloting it doesn't rely on lucky hits, instead grinding enemies down under a relentless bararge of fire. By cycling out a large pulse laser from every other salvo it can remain at a very low heat while jumping and shooting, and a 120 metre jump range makes for a very dangerous brawler. Backed up by a maximum armor load it can take significant punishment to deal with, and combined with its ability to constantly be on the move it presents a very difficult target to bring down in a grinder situation. The only compromise on durability was the inclusion of an XL engine, being necessary to reach the required speed at the weight limits given. A version with a standard engine was floated and at half the cost it would have been the production version had it ever been seriously considered, but the 13 tons of additional weight meant cutting out one of the lasers and reducing the heat sinks by 4, as well as switching to ferro-fibrous armour and since the side torsos were protected by a clan CASE system the reduced durability was considered an acceptable sacrifice to attain the damage output of a fourth gun.",
      "After the grinder concluded, the design seemingly vanished. The damaged chassis was recorded as never being recovered, and communiques about it sent off-world didn't arrive in time to be actionable. Pleiades Mechworks were very tight-lipped as to why, only saying that it was an internal matter and that enforcement of copyright on the design would be handled by an outside legal company who have aggressively and determinedly stopped anyone from trying to recreate it. Attempts to contact said lawyers for any other purpose has been stonewalled and they do not appear to have any other clients, and those who enquire too closely tend to find their HPG transmissions stop going through after a while, and they sometimes receive polite visits from unremarkable looking people after which they tend to cease their investigations.",
    ],
    designer: [
      "this is the \"optimal\" battlemech. 4 clan LPLs and a TC, good speed and jump, solid armour, and incredibly dangerous. It's also really boring to use, and I'd recommend getting a Warhawk of any configuration (well, not the prime since that has too many ERPPCs) instead if you want a TC-equipped laserboat. It's more of a cautionary tale of what custom mechs *can* be if we don't exercise restraint when designing them, and the only scenario I'd ever suggest using one is similar to the Gausszilla where it's a surprise enemy that everyone has to gang up on to put down, or in a grinder to see just how far it can go before it's inevitably chipped down by endless waves of enemies. Don't bring this to a normal game, it won't end well for anyone, and ComStar *will* go after you if you try to build your own.",
    ],
    replies: [
      {
        about: "On its name",
        text: [
          "That's a 3138 design, where this is a one-off custom, so that's not really a concern.",
          "That said, I absolutely should've named it *Dreadnought* instead; both because it's an \"all big gun\" design and because then the model name could have been DNT. I'll update it for the TRO.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_RIFLEMAN]: {
    post: "1t2zl6q",
    text: [
      "The Rifleman is a mech often derided for its (some would say crippling) weaknesses. An anti-air mech without much ammunition (and not enough to use alternative ammo types either), a powerful laser battery without the heat sinks to use it, and a dedicated support mech that cannot stand and fight because of its lack of armour. The 'mech was a series of compromises, and by most estimations it compromised too much in all areas.",
      "Pleiades Mechworks saw this, and reckoned they could do better.",
      "Swapping the Rifleman's traditional AC/5s with lighter Whirlwind L AC/2s from the proven Blackjack and using the weight savings to shore up some of the 'mech's crippling weaknesses - namely the lack of armour and heat sinks with half the weight going to each, they created a mech that fills the same role as the original Rifleman was intended for, but performs it better. While the AC/2s do mean the 'mech has a lower overall damage ceiling, the increased range gives it far more effectiveness as an air defence asset and allows it to engage ground targets much earlier, hopefully avoiding the need to rely on its still relatively weak but no longer abysmal armour. The over doubled ammunition capacity also enables it to take more speculative shots at range without worrying about wasting ammunition, and in situations where resupply is limited it can operate for a much longer time. Also, since anti-air artillery largely centres around simply hitting the enemy craft and causing it to lose control rather than blowing it apart (something neither an AC/5 nor AC/2 can realistically do) then the reduced initial damage is less important compared to the ability to shoot more and longer.",
      "While a full alpha strike will still cause crippling overheating, the -3P can fire its autocannons constantly and alternate firing its lasers on and off to remain heat neutral even while moving at top speed, which the -3N cannot do.",
      "To the delight of the Mechworks' accounting department, these refits came in at just over 100,000 C-bills cheaper than a standard -3N model; the savings reflected in to their annual bonus.",
      "While it was never confirmed (and the Mechworks chose not to pursue it), this refit programme may have been the inspiration for Janos Marik's refit of his own Rifleman-3N, which also removed the medium lasers for even more armour.",
    ],
    replies: [
      {
        about: "On the year on its sheet",
        text: [
          "The sheet says 2750 but that's because I couldn't be bothered changing it in SSW. In the actual TRO it'll be fixed, I've already got it placed on the timeline.",
        ],
      },
      {
        about: "On fitting light AC/5s instead",
        text: [
          "Swapping to light AC/5s in the rifleman might actually be the only situation where you don't want to do that, since the range is the whole point and if you reduce that its value as an AA platform drops significantly.",
          "Unfortunately the -3P was introduced in 2772 and the light AC5 would have to wait a short 296 years before coming onto the scene.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_BLOOD_ASP]: {
    post: "1tmolzd",
    text: [
      "The Blood Asp P is a refit carried out by Pleiades Mechworks, after acquiring a few of the A chassis cheap off a Diamond Shark merchant who bore no love for the Star Adders and was looking to offload them now the wars of reaving had destroyed the Blood Spirits it was intended to insult. Purchased to give the Flying Foxes a serious firepower upgrade in advance of a big contract, they were refitted to remove the heavy lasers and replace them with ER mediums instead, as the Mechworks had no experience with the heavy ones so their repair techs would have been unable to efficiently repair them in the field.",
      "Unfortunately, the Mechworks doesn't work with omnimech technology development, so the P \"configuration\" isn't actually an omnimech - the refit was performed as a normal refit instead, which removed the ability to change configuations although the 'mech can still carry battle armour. Further compounding the issues they had with it, the high power draw of heavy lasers meant that even ER lasers would be quickly burned out by a direct swap so they were fitted with power dissipators that cause all of the unit's arm mounted weapons to build up extra heat when firing. Despite these downsides, the P configuration still mounts a pair of fearsome gauss rifles, and the four clan-grade ER medium lasers give it an extremely respectable engagement envelope.",
    ],
    replies: [
      {
        about: "On its many heat sinks",
        text: [
          "While it looks oversinked, remember that each of the lasers is producing 1 extra heat. If it fires all six it generates 34 points of heat, not 28. In a brawl, this thing runs *hot*.",
          "Also removing heat sinks and adding ammo might be do-able, but that would require more fine-tuning of the gyro than a weight-for-weight replacement of the lasers in the arms which would extend the rework process.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_MERMAN]: {
    post: "1u5y6w8",
    text: [
      "An experiment by the mechworks, ultimately unsuccessful, to create an underwater-specific raider for use on oceanic worlds by the AFFS. A strike-and-fade design, it is relatively lightweight and is intended for attacks from unexpected angles against poorly protected targets. To this end, it utilises technology the mechworks doesn't normally trade in such as an XL engine, and it carries a moderate armour load. This relative vulnerability is mitigated somewhat by CASE protecting the ammunition stores, and a full-head ejection system which is mandatory for underwater ejections.",
      "While on shore, a medium laser and SRM pack give it enough punch to see off light vehicles and mechs, though it was proposed that the hatchet would be used to do most of the damage to infrastructure itself. It's also no slouch in mobility; while the UMUs preclude the use of jump jets, it can still reach 90kph straight-line speed in the open so targets a little further inland are not necessarily safe. Further to this, the heat sinks have been optimised for underwater use which means that the unit generates more heat when operating on land - one of the other reasons the TSM was chosen for inclusion, to help mitigate the issues this causes.",
      "Underwater, 10 torpedo tubes give it its major offensive capability as their longer range complements the unit's enhanced speed against more mundane battlemechs.",
      "Finally, a guardian ECM suite provides protection against detection whilst underwater, as well as jamming enemy communications to prevent its targets calling for help when it rises from the waves to attack.",
      "While ultimately the unit was not selected to fulfil the contract, a few specialist mercenary commands contacted the mechworks and had their own versions made. Some specified a light engine and XL gyro so that an ammunition explosion would not destroy the engine fully and the mech would be able to dive for safety and limp home, but this necessitated slightly reducing the armour load. Others asked for the SRMs to be replaced with SRTs, to turn it into a purely water-based fighter, so anyone encountering one can never be quite sure what to expect until it reveals its capabilities.",
      "One factor that may not have helped its adoption is how decidedly non-standard it looks. With rear-mounted legs and front-mounted arms on a torso optimised for underwater travel with a cockpit-cum-conning-tower jutting from the top, it almost resembles a quad mech when on land and its stooping posture and odd gait require some adjustment by mechwarriors when first piloting it. However, such ungainly poise disappears entirely when underwater where the limbs tuck in close to the torso and the pump-jets slide it sleekly through the depths.",
    ],
  },
  [BOOK.PLEIADES_BLACKJACK]: {
    post: "1uhtoyp",
    text: [
      "After fighting a brutal brawl with a Kabuto light mech during action against the DCMS, Isao \"Sandy\" Zhang of the Flying Foxes had the Light PPCs salvaged from the wreckage mated into her heavily damaged BJ-3X to replace the burned out PPCs, with the weight savings enabling her to fit a significantly larger engine and another two jump jets into her machine.",
      "Now outfitted as both a light scout skirmisher while retaining the close-range brawling power afforded by four medium lasers, she saw success utilising the mech much the way an original Blackjack was used, albeit with slightly lower armour protection necessitated by the massive new engine - though with the increased speed she always insisted it more than made up for it since the best defence is not getting hit in the first place. Thanks to the unit's use of prototype double heat sinks picked up on the cheap, all of the heat sinks are located outside of the engine which, while unusual, does make servicing them easier.",
    ],
    designer: [
      "I don't know why there's never been an official Blackjack variant with light PPCs before, it seems a no-brainer since they're basically better AC/2s in almost every way. While you do lose a little bit of maximum range, the massive increase in damage really helps with what the Blackjack wants to do and unlike a pair of full size PPCs in the -3 it doesn't struggle with heat management.",
      "While you can do a 5/8/5 blackjack that's arguably even better as a Blackjack since you can bring the armour back up to full and include 2.5 more tons of stuff like extra heat sinks or some electronics, I don't really like \"strictly better\" mechs so I dropped some armour to give it a bit more of a weakness. That's also why it has standard medium lasers instead of ER or small pulse (that, and as a refit the less you have to do to the 'mech, the better).",
    ],
  },
  [BOOK.PLEIADES_BLACKBIRD]: {
    post: "1unztyw",
    text: [
      "Seeing potential in their [Jewel Wasp](https://i.redd.it/jidy136r34wg1.jpeg) upgrade to the Bumblebee, Pleiades Mechworks sought to create a mech to fulfil a position akin to destroyer leaders during world war 2 - a low-end medium that could match the pace of its lighter counterparts but with enough extra mass to bring some other tools not able to fit on the smaller vessels. While initially it was just a variant of the Jewel Wasp, in the end the significant changes made as the concept evolved into its final form meant that the only part remaining of the Jewel Wasp design was the VOX 280 engine so the Mechworks put a new name and marketing spin on it.",
      "Occupying a similar light leader (some would say bully) role to the Phoenix Hawk, Cicada, and Spider, it is designed to prey on lighter scout mechs and to defend its own lancemates against similar predators on the other side and in this vein the Blackbird was named for the species' habit of taking insects while on the wing.",
      "Not equipped with the most impressive weapons loadout, it nonetheless poses a serious threat to a lot of light scouts who may not be able to escape it in time; capable of 118km/h across open ground and clearing over 200 metres in a single leap with its jump jets, it utilises its manoeuvrability to bring its lighter armament to bear against the weaker rear armour of its targets. To aid in its role as a destroyer leader, the Blackbird's one extravagance was a highly capable communications array that let it keep tabs on its pack.",
      "Two medium lasers and two machine guns give the design all-round capability against light targets and infantry alike, while 7 tons of armour protect it capably against its preferred prey and reasonably against heavier targets while it runs away - all locations are armoured to be able to take an autocannon/10 hit from the front and a medium laser from the rear without damaging the internal structure, so that it can reasonably expect to survive first contact with almost anything in its weight class or ideally below.",
      "In particular, the Blackbird became a favourite of the Welwyn Volunteer Corps as a flanking complement to the [Rhino](https://i.redd.it/nuolin48xn4g1.jpeg), deployed as a pair with two light mechs or vehicles to form a lance, with the Blackbird providing both coordination between the forward recon units and the anchoring Rhino as well as a quick reaction force to dart forward and protect the scouts.",
    ],
    designer: [
      "there's surprisingly few 7/11/X 40-ton mechs - in 3025 it's only the Assassin and Cicada. While 7 jump drastically reduces the space available for weapons or armour (it's a choose 1 at that point) down to par with a much lighter mech, it does mean that you can have a bully mech in the vein of the Cicada but with jump capacity rather than a bit of extra sprinting speed.",
      "The Blackbird is conceptually similar to the HER-2M Hermes II, but that lacks jump jets because it opted for heavier firepower and is almost exclusively used by the Free Worlds League's intelligence unit SAFE, so a production second line design doesn't feel like it's stepping on any toes. It's also kind of similar to the field refit ASN-22 but the Welwyn Volunteer Corps and Flying Foxes both refuse to use any Assassins on principle due to the awful cockpit conditions even if the Hat-in-the-Ring Battalion have their respect technically.",
    ],
    replies: [
      {
        about: "On why 40-ton 'Mechs with its speed are rare",
        text: [
          "My headcanon is that if you do a 7/11 40 tonner you don't have enough mass to include an AC5 so the OG designers refused to do it.",
          "The real reason is probably that, like with the Jenner, you only lose half a ton of usable space when dropping down from 40 to to 35 tons, but the reduction in engine size (especially at higher MP) knocks a fair bit off the cost - a 40 ton Jenner needs a 280 engine instead of a 245 which would be ~450,000 Cbills more - is a significant amount when you're talking about light mechs.",
          "While Pleiades Mechworks can try and sell the higher cost as being part of the destroyer leader concept I'd imagine it's a different story if you're a DCMS functionary.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_THAGOMIZER_1]: {
    post: "1vk21rd",
    text: [
      "The first of Pleiades Mechworks' Solaris VII gladiator designs, which would be followed by the later [Piranha IIC](https://i.redd.it/vp46xhqz61ag1.jpeg) [Dreadnought](https://i.redd.it/twwuvddt3kxg1.jpeg), and Thagomizer 2 (while the [Sliver](https://i.redd.it/ef4n0n5oph1g1.jpeg) *did* participate in a Gridiron game, it was not under the Mechworks' brand). The Mechworks only ever maintained a very minor stable on Solaris, and took their pilots exclusively from the Flying Foxes - usually mercenaries that proved too difficult to work with on serious contracts so were shipped off somewhere their prima donna tendencies could be utilised to play to the crowd. The Thagomizer was piloted by Gayle \"Duck\" Shen (3/3, adjusted BV 2,806) until her early retirement under contentious circumstances, after which it was much less succesfully piloted by Lars \"The Machine\" Campbell (2/4, adjusted BV 2,896) until the mech's destruction.",
      "As a one-off Solaris design focused around spectacle, the Thagomizer 1 departs significantly from the normal Mechworks design principles of simple tech and low cost. Equipped as a close fighter, the Thagomizer 1 has a heavy pulse loadout and a fearsome battle claw for close in work, and a binary laser cannon kludged together out of two large lasers to give it significant punch at medium range. A jump range of 150 metres and top speed of 80kph makes it surprisingly fast for its size, thanks to an XL engine jammed into an endo-steel frame (taken from a Guillotine to save on the costs of acquiring a custom design). Its heavy armour load is backed up by an ECM suite and a pair of anti-missile systems feeding from a single ton of ammunition; while this rapidly depletes its ammunition this is seen as an acceptable tradeoff to protect it against long range harassing fire while it closes, and short range missile swarms once it does. 11 double heat sinks enable it to jump and fire either its blazer or pulse lasers without building up any heat, though with the AMS firing as well it will slowly creep up.",
    ],
    designer: [
      "the departure from normal design principles extends even further than just fluff. To represent how this is the battletech equivalent of a formula car with absolutely every bit of performance eked out, I opted to use fractional accounting to squeeze a second anti missile system into it.",
    ],
    replies: [
      {
        about: "On its name",
        text: [
          "It's named after Thag Simmons, the engineer in charge of the project.",
        ],
      },
      {
        about: "On the year on its sheet",
        text: [
          "Kind of. It's me being too lazy to alter the dates in SSW because I haven't decided where exactly on the timeline it's going.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_HOLLANDER]: {
    post: "1vpvjv8",
    text: [
      "With the advent of the sniping *Hollander* design, Pleiades Mechworks produced a variant centred around their garrison-focused sales catalogue. Exchanging the long ranged gauss rifle with an artillery cannon to provide close-range defence against infantry and light fast harassers, it turned the Hollander into a backline design in the same vein as the *Rifleman* where its limited maneuverability and armour would be less of a liability.",
      "Mainly produced as a refit kit rather than done by the mechworks themselves, it was marketed as a solution to those 'mechs whose gauss rifles had been destroyed by damage to replace the volatile capacitors with a simpler and more easily serviced chemical propellant system. 20 rounds of ammunition keeps the design fed adequately if not amazingly, though for a 'mech designed around garrison duty this was judged to be sufficient as anything that required more than 20 rounds of artillery ammunition was likely never going to be able to be dealt with by a light mech in the first place.",
      "While the cannon builds up significantly more heat than the gauss rifle, the 10 sinks on the unit are sufficient to handle it as long as the mech isn't running and firing continuously - see the above comments about longevity.",
      "One thing the Mechworks was careful to do was design the outer cowling of the -P3's cannon to resemble that of a gauss rifle at a distance, so that enemies might mistakenly attempt to close the distance before realising they'd walked right into its preferred killzone, and a suggestion from the manual says that one of these in a lance of -F3s would make for an effective defence within the gauss rifles' minimum range.",
    ],
    designer: [
      "I love artillery cannons and the Sniper weighs the exact same as a gauss rifle so it's a no-brainer. Same with the Thumper and the AC/10, you drop a bit of damage for much better anti-infantry... but more on that later.",
    ],
    replies: [
      {
        about: "To a reader with little use for artillery cannons",
        text: [
          "That's how we gets 'em so cheap!",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_HUNTSMAN_3050]: {
    post: "1w21cyz",
    text: [
      "The [Huntsman](https://www.reddit.com/r/NormalBattletech/comments/1qznt7i/concept_mech_huntsman/) is the personal mech of the Flying Foxes' leader, and as such it has been repaired, rebuilt, and revised multiple times.",
      "The biggest of these revisions came with the advent of LosTech, the Flying Foxes having expended significant effort to acquire some. While the Mechworks itself was slow to adopt many of the technologies, instead contenting itself with simpler, cheaper designs and proven technologies for forces who didn't need the slightest advantage at any price, the mercenary company had different priorities and acquired some of the new tech to upgrade their leaders' ride and improve it into a more threatening presence.",
      "The principal upgrades are to its arm weapons - the PPC gets extra range at both extended and brawling distance, while the autocannon is upgrade to an LB version to enable it to fire cluster shot, and the weight savings there used to include an additional ton of ammunition for sustainment. The machine gun that was previously removed is back in the form of a rapid-firing anti-missile system, and the previous role of the machine gun to dissuade infantry expanded with a pair of small pulse lasers. The whole mech benefits significantly from double heat sinks to cool its now much more demanding burden. The missile systems were left alone as there wasn't enough weight to upgrade to either Streak or Artemis guidance, but electronic countermeasures in the form of a Guardian ECM suite give it and its lancemates some protection against the more technological battlefield.",
    ],
    designer: [
      "This was actually reverse engineered from the [first draft of the Huntsman](https://i.redd.it/e453vrwwucmh1.jpeg), before it ever had a name. This was designed with pen and paper and the 2007 TechManual, before I was even really into the wider setting of battletech and long before I came to prefer 3030 as my favoured era - I just saw the 15-damage ERPPC and went \"fuck yeah let's go\", threw in a LB-10X for some crit seeking and hole punching, added some missiles because the Warhammer was cool (in my sketches it resembles a slightly larger Warhammer), and that's basically how it came about. In fact, the original design is quite similar to a \"what if\" of the Warhammer IIC, but since it was my own from-scratch design that evolved organically, I decided to keep it as its own chassis rather than just make it a variant, especially after solidifying the Mechworks concept.",
      "The LosTech 3050 design, like the previous design, is a retrofit that keeps the same concept but uses inner sphere technology. I'm very pleased I was able to hit on the major points of the mech (ERPPC, LB10X, LRM15, SRM6, AMS, ECM) even if other bits had to be sacrificed such as the targeting computer or endo steel chassis, along with some heat dissipation - although the reduced output thanks to the limits of IS tech also means it's nowhere near as hot most of the time. Ironically, there *is* space to fit endo steel in there, but then there's no space to include anything else with the 4 tons it would free up. I could give it max armour with ferro fibrous but the original didn't use that so I'm not using it here and accepting the reduced armour load even if it's technically suboptimal. Over time and having played with both, I think I actually do prefer the IS version, partly because it's did have to make compromises which is one of the best things about battletech designs.",
      "Also I know the year says well before 3050, that's because since it uses LosTech you could theoretically build it way earlier.",
    ],
    replies: [
      {
        about: "On whether it has seen a table",
        text: [
          "Yes, I have used it on the tabletop. As mentioned in the other post, this is the hero mech for my own mercenary faction the Flying Foxes, so while it doesn't get used often (since it's an assault mech and belongs to the faction's leader it doesn't see too too many deployments) I've brought it out for special games.",
          "While most of the things I post as concepts are just paper designs, there's a few like the Rhino, Quarterback, Rifleman 3P, Piranha IIC, and Journeyman that I've actually brought to the tabletop with my group.",
        ],
      },
    ],
  },
  [BOOK.PLEIADES_HAMMERHANDS_4P]: {
    post: "1wgh3xm",
    text: [
      "While the [Hammerhands 3P](https://i.redd.it/r7h9lmrqxjph1.jpeg) was a decent money-making refit for the mechworks by simple expedient of upgrading old tired Hammerhands chassis with better guns and more ammunition, the 4P is a more significant design change.",
      "The advent of artillery cannons lead to the Mechworks offering a few straight-swap designs such as the [Hollander P3](https://i.redd.it/9vy0ye9a9qjh1.jpeg) that exchanged a large gun for a snub-nosed artillery piece, typically for units expected to act in bodyguard and objective holding roles. In particular for the Hammerhands, having one autocannon and one artillery cannon rather than swapping both for artillery gave it significant flexibility against all kinds of units that might try to threaten back-line assets worthy of a heavy 'mech guarding them. A rear-mounted medium laser helps to ameliorate the issues caused by the slow movement profile, and CASE ensures that even a catastrophic ammunition explosion won't destroy the mech entirely.",
      "While the 4P refit is essentially a modified 3P rather than being based off the 4D design as it retained the SRM and lacked the PPC for ranged fire, the 4D was by this point far enough in the rear-view mirror that the Mechworks considered the 4 designation appropriate to use for a 3 upgrade. Also, P had already been used by the 3P so they had to pick something else.",
    ],
    designer: [
      "missed a week due to an enforced reddit holiday so we're back on the wagon!",
    ],
  },
  [BOOK.PLEIADES_QUARTERBACK]: {
    post: "1wlsa71",
    text: [
      "The heaviest production design ever created by Pleiades Mechworks (heavier designs did exist, but only as one-offs, prototypes, and refits), the Quarterback was created as a \"boring but reliable\" complement to their [Journeyman](https://www.reddit.com/r/NormalBattletech/comments/1pmqf7b/concept_mech_journeyman/) medium. At first derided as the \"poor man's flashman\", it saw some success as it had significant parts commonality with the Journeyman that meant garrisons could purchase one as a lynchpin heavy and have a vastly simplified logistics chain compared to other companies' offerings, even within their own ecosystems.",
      "The main selling point for the design for pilots was the jump jets - unusual in a garrison-focused design, but they gave it superior mobility over most of its contemporaries. Two large lasers form the primary armament, enabling the 'mech to strip a full ton of armour off an enemy with a single salvo. For knife fighting it mounts four medium lasers, and a 6-tube SRM rack to exploit breaches in the armour created by its main weapons. Another medium laser is rear-mounted to dissuade any would-be harassers from trying to exploit its weaker armour, although the jump jets mean that a more experienced pilot can perform a \"combat pirouette\" using the briefest of bursts to just barely lift the mech off the ground while pivoting it on the spot, meaning an unwary scout can find itself face to face with rather more firepower than it may have bargained for.",
      "Thirteen and a half tons of standard armour provides excellent protection, slightly more heavily weighted in the legs to help protect against crashes as a 75 ton machine comes down significantly harder than the lighter machines that usually mount them. Its 16 heat sinks are completely inadequate for dissipating an alpha strike, and attempting to maneuver and fire continuously will also heat up the mech rapidly. While at close range the 4 medium lasers and SRM generate the same heat as the 2 main guns, the design tends to run hot so only disciplined pilots can get the most out of it.",
      "The chassis also has 3 variants available as stock from the factory:",
      "The [QBK-2](https://i.redd.it/sypg8v9xeqqh1.jpeg) swaps one of the large lasers and 3 heat sinks for an AC/5 and a ton of ammunition to mitigate the heat issues caused by the big guns while slightly extending the range of the design. However, to achieve this the SRM-6 has been downgraded to an SRM-4, which the mechworks pitched as increasing parts compatibility between the Quarterback and the Journeyman.",
      "The [QBK-3](https://i.redd.it/2jwzxuq4fqqh1.jpeg) removes all of the jump jets, making it much easier to learn to pilot. Its weapons are augmented with a pair of machine guns fed by half a ton of ammunition and a small laser for infantry defense, and an extra two heat sinks to enable the 'mech to fire its lasers while moving and remain heat-neutral to further make it easier for less experienced pilots to manage. The rear-mounted medium laser is also replaced with a forward-mounted one as less experienced pilots are extremely unlikely to be able to use such a weapon even if it were available. Despite these changes, however, it saw significantly less popularity and lower rates of adoption than the other variants.",
      "The [QBK-4](https://i.redd.it/h00anlg6fqqh1.jpeg) removes the SRM to mount 4 additional heat sinks, enabling the mech to jump and fire both of its large lasers or all 5 medium lasers continuously. While it lacks the finishing power of the -1, its immunity to ammunition explosions, lack of reliance on supply lines, and ability to fire continuously for sustained periods of time made it a sought-after variant.",
    ],
    designer: [
      "there's only one 3025 75-tonner that uses jump jets, which is very unusual, and it's the Hammerhands which goes 3/5/3 and very few people use.",
      "Also, it should have one of the heat sinks mounted in the head instead of the left arm but I can't be bothered to fix that for all 4 designs. It'll be fixed in the actual TRO though.",
    ],
  },
  [BOOK.PLEIADES_BATTLELOADER]: {
    post: "1v1wvid",
    text: [
      "The BattleLoader System was a misstep by Pleiades Mechworks, caused by letting their mercenaries get too involved in the design process. It ended with a vehicle-industrialmech combo designed to fill a niche that nobody else had yet produced a system for - in-field reloading and repair of mechs. While not capable of the level of rebuilding that a mobile field base would be, it also required much less setup and for the job of patching armour and sending the mech back out, it did enough. Unfortunately for the Mechworks, the reason most mechs don't rearm in the field is that a slow tractor-trailer limits operational mobility if it is expected to be nearby while the lack of defensive options makes it a sitting duck for any light harasser that slips past the front lines. Costing as much as an UrbanMech, it was commercially a failure and mostly relegated to servicing the Welwyn Volunteer Defence Corps' training missions.",
      "The system consists of a 40-ton armoured vehicle, with a trailer to carry the 20-ton industrialmech that can fold down into a trailer to be towed by the vehicle. Both are armoured in combat-rated armour to protect them against a small amount of incidental fire that would threaten support vehicles built upon less redundant chassis. The industrialmech has a salvage arm to quickly reload ammunition and and spot welder repair armour panels with field patches, while the vehicle has a bulldozer to clear a workspace. 10 tons is allocated to ammunition and armour storage, while 2 tons for liquids is enough to replenish a 'mech's coolant and any lost fluids. Finally, a lift hoist enables the BattleLoader System to be used as an impromptu salvage unit, or to carry away its own IndustrialMech should the unit become damaged beyond functionality.",
      "Both are powered by fuel-cell engines to cut down on the cost and increase endurance.",
    ],
    designer: [
      "this is a day late because I've done something filepath related to SSW and it's absolutely chugging when I try and print anything.",
    ],
  },
  [BOOK.PLEIADES_HARDSUIT]: {
    post: "1rbyavi",
    text: [
      "In the late 2760s, Pleiades Mechworks announced its latest experimental venture - a new type of PA(L) suit. Unlike other models, it was marketed not towards a practical purpose, but towards the idle rich of the noble houses, offering them a way to go adventuring they hadn't had previously.",
      "While the training requirements needed to be able to safely use the suit were sufficient to dissuade the average dilettante for whom the half-a-million-and-change cost of each unit hadn't already put off, the ability to run at 30km/h for sustained periods and jump 90 metres through the air made for an exhilarating and addictive experience for those able to master it. Two points of armour may seem unnecessary for a suit designed not to see combat, but they help keep novices alive when learning the ropes. 45kg of mission equipment stored in a modular case system on the back of the suit is configured to carry any civilian items that the wearer could wish to bring with them, from camping gear to additional power packs or even the large-caliber weaponry and its associated ammunition for taking big game that the suit's enhanced musculature made it possible to bring home.",
      "Designed to be easy to get into and out of with minimal assistance, and with an emphasis on user comfort rather than mission effectiveness the way suits such as the Nighthawk were, they nevertheless proved to be a decent sales item that didn't bring in the profits that a successful 'mech design would have but still paid for itself.",
      "That this venture also meant that the Mechworks' own security teams could be equipped with powered armour may provide more of a rationale for their venture than simply trying to sell NERPS to rich kids, and at least one of the Flying Foxes removed the small laser from her 'mech in order to mount a storage compartment to hold her personal suit for when they were out in the field.",
      "In 3083, the Mechworks debuted their second-generation version of the suit, this time catered even further towards thrill seekers. By removing the fuel tanks and some of the storage space, as well as utilising clan technology, they were able to build a suit that could soar into the air at high speed at the expense of sustained operation.",
      "The [VTOL Hardsuit](https://i.redd.it/k03wkaou54lg1.jpeg) is significantly bulkier and more cumbersome than the standard and requires even more training lest the wearer turn themselves into a permanent part of the landscape, but the noncombat application of the suit and the programme's focus on less experienced users rather than elementals bred to suit their function meant that they were easier to pilot than the Sylphs that pioneered the technology 20 years earlier.",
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
  [BOOK.PLEIADES_SMOKE_LAUNCHER]: {
    post: "1ubyc5e",
    text: [
      "The infamous \"mech mortar misadventure\" may have been the closest the Mechworks ever came to bankruptcy, but it wasn't entirely a waste of c-bills. Combining the utility of smoke missile rounds with the mortar launching system scaled down to minimal range the Mechworks was able to produce a lightweight concealment system. While it's only good for a single shot and lacks the range of both mortars and SRMs, as an emergency panic button it has been popular with mech pilots of all weight classes. Recognising the potential, the Mechworks designed it to be easily configurable with most of the standard power couplings used on small lasers, creating a plug-in replacement for the weapons system that would facilitate conversion work.",
      "The system doesn't fire pure smoke, it's a mixture of phosphorus-based incendiaries and chaff particles to confuse targeting systems and make the concealment more effective than purely visual spectrum smoke.",
      "It has found occupation on light scout units as a way to facilitate escapes, but also on heavier units who appreciate the ability to advance under concealment when attempting to close across an otherwise lethal killzone.",
    ],
    designer: [
      "I keep going back and forth between producing heavy smoke, or light smoke with 2 launchers being able to combine to produce a heavy cloud. Maybe for half a ton it should be light smoke, but also have a 1-ton version that makes heavy smoke?",
      "I deliberately made it only have a 1-hex range so that while it does replicate the effect of a one-shot SRM-6 loaded with smoke rounds for a fraction of the weight, it doesn't directly invalidate that system due to having much lower range which limits its versatility, as well as the much reduced duration which serves as a balancing factor on light mechs who can't mount enough to be essentially invulnerable while they escape.",
    ],
  },
  [BOOK.PLEIADES_SR1]: {
    post: "1vdej0q",
    text: [
      "With the development of the blackout system that completely eliminated any kind of emissions from the mech - including heat - a different way of managing heat buildup was necessary, and the solution the mechworks' engineers came up with was a true heat sink. While most heat sinks are advanced radiators that eject heat from the 'mech, the SR1 system instead concentrates the heat into a reservoir of insulated thermal mass that, once it has reached its thermal capacity, can be ejected from the unit to remove the heat.",
      "It has also found employment on designs specialised for void combat, as heat sinks do not work well in vacuum. In this version, the sink is often stripped of its insulation on release to provide a massive heat signature that can confuse targeting systems. It also found limited use as an emergency cooling measure as it doesn't use the corrosive or explosive chemicals found in coolant flush pods or radical heat sinks, although the expense is greater due to the consumable materials involved so it often faced opposition not from mechwarriors but the accountants that are the true backbone of any mercenary company.",
    ],
    designer: [
      "this is based on my alternative take on the Null Signature System that instead of building up additional heat (that is then dissipated by the double sinks on the unit so doesn't really matter) doesn't allow the system to vent any heat, which I prefer as it makes autocannons way more viable for stealth designs.",
      "While the ability to vent 4 points of heat is powerful to help avoid catastrophic overheating, it only being a single sink otherwise and being a one-shot effect helps balance it against doubles in the long term. Also, I decided to just go with a straight heat reduction to simplify tracking but as originally designed it was a separate heat scale that goes up to 4 and doesn't affect the mech, allowing you to allocate heat points to the SR1's reservoir and jettison it once it reaches capacity.",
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
