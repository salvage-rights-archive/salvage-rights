// The campaign: three arcs a table can play from a first day at the Imperial Mech Academy to a hearing before the
// Senate. It is written for this app, in our own words; it uses the setting's places and titles (Vidako, Nepenthe,
// the Imperium Stellarum, the Pirate Queen) but no scene reproduces the serial's prose, and the named characters
// below are ours, not canon.
// A scene is either story (read it, continue) or a test: the player picks one of the listed skills, rolls the same
// 2D6 check the character sheet prints, and the outcome moves wounds, composure and experience. Every number here is
// proposal and a data edit, so a table can rewrite a scene without touching the engine.
import type { Difficulty, SkillId } from "./rpg";

export interface Npc {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly attitude: "ally" | "rival" | "antagonist";
  readonly line: string;
  readonly proposal: true;
}

export const NPCS: readonly Npc[] = [
  {
    id: "instructor-kess",
    name: "Instructor Halvard Kess",
    role: "Academy instructor, Hard Burn",
    attitude: "ally",
    line: "The jungle does not care what you were before you came here. Neither do I.",
    proposal: true,
  },
  {
    id: "sergeant-oyelaran",
    name: "Sergeant Oyelaran",
    role: "Marine instructor, boarding drill",
    attitude: "ally",
    line: "A corridor is a decision. Make it once, make it early, and do not stop in the middle.",
    proposal: true,
  },
  {
    id: "cadet-senn",
    name: "Cadet Varo Senn",
    role: "Rival in the intake",
    attitude: "rival",
    line: "You will not be carried. Not by me, not by the staff, not by that name of yours.",
    proposal: true,
  },
  {
    id: "captain-aldarra",
    name: "Fleet Captain Ines Aldarra",
    role: "Convoy commander",
    attitude: "ally",
    line: "I have nine hulls and one screen. Tell me where the raid will come from, and I will believe you once.",
    proposal: true,
  },
  {
    id: "factor-mattern",
    name: "Factor Mattern",
    role: "The Queen's negotiator",
    attitude: "antagonist",
    line: "Her Majesty does not ask twice, and she does not forgive a second refusal.",
    proposal: true,
  },
  {
    id: "pirate-queen",
    name: "The Pirate Queen of Nepenthe",
    role: "Raider, and the reason the protagonist enlisted",
    attitude: "antagonist",
    line: "You wanted my attention. Now you have it, and you will wish you had stayed a silk-worker's son.",
    proposal: true,
  },
  {
    id: "provost-haim",
    name: "Provost Haim",
    role: "Academy discipline, and a Senate witness",
    attitude: "rival",
    line: "The Imperium does not need heroes. It needs officers who file honest reports.",
    proposal: true,
  },
  {
    id: "doctor-osei",
    name: "Doctor Osei",
    role: "Fleet corpsman",
    attitude: "ally",
    line: "Sit down, breathe out, and let me tell you what is actually wrong with you.",
    proposal: true,
  },
];

export interface SceneOutcome {
  readonly text: string;
  readonly xp: number;
  /** Wounds taken on this outcome. */
  readonly wounds?: number;
  /** Composure lost on this outcome. */
  readonly composure?: number;
}

export interface SceneTest {
  /** What the character is attempting, in one line the table reads aloud. */
  readonly prompt: string;
  /** The approaches the player may roll; any skill here is a legitimate way through the scene. */
  readonly skills: readonly SkillId[];
  readonly difficulty: Difficulty;
  readonly success: SceneOutcome;
  readonly failure: SceneOutcome;
}

/** A fight scene: the creatures are read from the bestiary and fought with the encounter rules. */
export interface SceneFight {
  readonly enemies: readonly {
    readonly lifeId: string;
    readonly count: number;
  }[];
  readonly success: SceneOutcome;
  readonly failure: SceneOutcome;
}

export interface Scene {
  readonly id: string;
  readonly title: string;
  readonly kind: "story" | "test" | "fight";
  readonly narrative: string;
  readonly test?: SceneTest;
  readonly fight?: SceneFight;
  readonly npcs?: readonly string[];
}

export interface Mission {
  readonly id: string;
  readonly name: string;
  readonly brief: string;
  readonly scenes: readonly Scene[];
  /** Experience for finishing the mission, on top of the scenes. */
  readonly rewardXp: number;
}

export interface CampaignArc {
  readonly id: string;
  readonly name: string;
  readonly premise: string;
  readonly missions: readonly Mission[];
}

const story = (
  id: string,
  title: string,
  narrative: string,
  npcs?: readonly string[],
): Scene => ({
  id,
  title,
  kind: "story",
  narrative,
  ...(npcs === undefined ? {} : { npcs }),
});

const fight = (
  id: string,
  title: string,
  narrative: string,
  spec: SceneFight,
  npcs?: readonly string[],
): Scene => ({
  id,
  title,
  kind: "fight",
  narrative,
  fight: spec,
  ...(npcs === undefined ? {} : { npcs }),
});

const test = (
  id: string,
  title: string,
  narrative: string,
  spec: SceneTest,
  npcs?: readonly string[],
): Scene => ({
  id,
  title,
  kind: "test",
  narrative,
  test: spec,
  ...(npcs === undefined ? {} : { npcs }),
});

export const ARCS: readonly CampaignArc[] = [
  {
    id: "hard-burn",
    name: "Hard Burn",
    premise:
      "Four years at the Imperial Mech Academy on Vidako. The jungle, the simulators, and a staff that has buried cadets before.",
    missions: [
      {
        id: "jungle-run",
        name: "The Jungle Run",
        brief:
          "The intake is dropped a hundred kilometres out with a compass that does not point north. Nobody is coming to fetch them.",
        rewardXp: 4,
        scenes: [
          story(
            "jungle-1",
            "The drop",
            "The boat does not land. It slows to a hover, opens a side hatch, and the instructor counts down from five. Below, the canopy of Vidako closes over a river the maps call the Sorrow.",
            ["instructor-kess"],
          ),
          test(
            "jungle-2",
            "The gorge",
            "The river narrows into a gorge, and the only crossing is a fallen trunk slick with spray. The squad's gear is heavier than it was at the gate.",
            {
              prompt: "Cross the gorge with the squad's gear",
              skills: ["athletics", "survival"],
              difficulty: "demanding",
              success: {
                text: "You cross at the narrow point, gear dry, and the squad follows your line.",
                xp: 2,
              },
              failure: {
                text: "The current takes a pack and a boot, and you spend an hour on the wrong bank.",
                xp: 1,
                wounds: 2,
              },
            },
          ),
          test(
            "jungle-3",
            "The trail",
            "An hour before dark the ground opens into a maintenance road, too straight and too clean. Somebody has been using it.",
            {
              prompt: "Read the ground before the squad walks into it",
              skills: ["insight", "survival"],
              difficulty: "demanding",
              success: {
                text: "You find the tripwire and the watching party, and take the long way around them.",
                xp: 2,
              },
              failure: {
                text: "The hazing party springs its ambush, and the squad spends the night tied to a tree.",
                xp: 1,
                composure: 2,
              },
            },
          ),
          story(
            "jungle-4",
            "The gate",
            "The Academy gate is open at dawn. Instructor Kess is waiting with a slate and no expression at all. 'You are late,' she says, 'but you are all here.'",
            ["instructor-kess", "cadet-senn"],
          ),
        ],
      },
      {
        id: "the-snarl",
        name: "The Snarl",
        brief:
          "A science team and two vehicles are overdue in the Snarl. The cadets who find them find out why the jungle there is called that.",
        rewardXp: 6,
        scenes: [
          story(
            "snarl-1",
            "The science team",
            "The tracks leave the maintenance road and go into the Snarl, where the canopy closes over the light and the ground moves. The team's last transmission is four words: 'It is all around us.'",
            ["instructor-kess"],
          ),
          fight(
            "snarl-2",
            "The colony",
            "The clearing is a curtain of scarlet flowers on saw-toothed leaves, and the flowers are breathing. Under them, thick roots are dragging a grav truck into the ground.",
            {
              enemies: [{ lifeId: "death-root", count: 1 }],
              success: {
                text: "You burn a lane through the colony and the roots let go of the truck.",
                xp: 4,
              },
              failure: {
                text: "The roots take the truck and half the clearing before the flamers cut a path.",
                xp: 2,
                wounds: 3,
              },
            },
            ["instructor-kess"],
          ),
          test(
            "snarl-3",
            "The extraction",
            "The team is alive in the truck, the truck is half-swallowed, and the only way out is the ravine the vines have taken.",
            {
              prompt: "Get the team and the vehicles out of the Snarl",
              skills: ["pilot", "tech"],
              difficulty: "demanding",
              success: {
                text: "You rig the tow, take the ravine at speed, and lose nothing but paint.",
                xp: 2,
              },
              failure: {
                text: "The tow parts at the lip of the ravine; the team walks out with what they can carry.",
                xp: 1,
                wounds: 2,
              },
            },
          ),
          story(
            "snarl-4",
            "Burned back",
            "The flamers burn the colony back a hundred metres in every direction. From the ridge above, the scarlet looks like a wound in the green.",
            ["instructor-kess", "cadet-senn"],
          ),
        ],
      },
      {
        id: "board-and-clear",
        name: "Board and Clear",
        brief:
          "A decommissioned hull in the training yard, rebuilt to be boarded. The marines call it the Maze.",
        rewardXp: 5,
        scenes: [
          story(
            "board-1",
            "The Maze",
            "The hull has no power, no gravity in the spine, and three corridors that lead to the same hatch. Sergeant Oyelaran gives the squad one minute and no plan.",
            ["sergeant-oyelaran"],
          ),
          test(
            "board-2",
            "The hatch",
            "The inner hatch is dogged shut and the cutting torch is in the squad's pack, which is at the back of the line.",
            {
              prompt: "Open the hatch without losing the squad's cover",
              skills: ["tech", "melee"],
              difficulty: "routine",
              success: {
                text: "The dogs turn, the hatch swings, and the squad is through before the smoke clears.",
                xp: 1,
              },
              failure: {
                text: "The torch bites wrong and the hatch takes both hands and half the squad's patience.",
                xp: 1,
                composure: 1,
              },
            },
          ),
          test(
            "board-3",
            "The corridor",
            "Two metres wide, two marines abreast, and a target projector at the far end that does not miss.",
            {
              prompt: "Clear the corridor",
              skills: ["shooting", "melee"],
              difficulty: "demanding",
              success: {
                text: "You take the corner first and the projector dies before it fires twice.",
                xp: 2,
              },
              failure: {
                text: "The projector tags you three times and the bruises will be real tomorrow.",
                xp: 1,
                wounds: 2,
              },
            },
          ),
          test(
            "board-4",
            "The bridge",
            "The bridge is the last room, and the sergeant puts the squad's greenest member in command of it.",
            {
              prompt: "Hold the bridge with a squad that does not know you",
              skills: ["command", "willpower"],
              difficulty: "hard",
              success: {
                text: "They hold, because you sound like you have done it before.",
                xp: 3,
              },
              failure: {
                text: "The line breaks at the second door, and the debrief is longer than the drill.",
                xp: 1,
                composure: 2,
              },
            },
          ),
          story(
            "board-5",
            "Debrief",
            "Oyelaran writes one line on the slate and shows nobody. 'Again on Thursday,' is all she says.",
            ["sergeant-oyelaran"],
          ),
        ],
      },
      {
        id: "first-sortie",
        name: "The First Sortie",
        brief:
          "Fourth-year cadets ride real 'Mechs on a live patrol, with a frigate overhead and live ammunition in the bins.",
        rewardXp: 6,
        scenes: [
          story(
            "sortie-1",
            "Live rounds",
            "The lance is four cadets, four machines, and one rule: the frigate's sensor picture is the truth, and the truth is late.",
          ),
          test(
            "sortie-2",
            "The lance",
            "The ground is broken and the lance is strung out. The lance lead's voice on the net is a cadet's voice, and it is shaking.",
            {
              prompt: "Keep the lance together across broken ground",
              skills: ["pilot", "command"],
              difficulty: "demanding",
              success: {
                text: "You call the bound, the lance answers, and the formation closes before the ridge.",
                xp: 2,
              },
              failure: {
                text: "The lance strings out, and the last machine arrives four minutes late and out of breath.",
                xp: 1,
                composure: 1,
              },
            },
          ),
          test(
            "sortie-3",
            "The contact",
            "The frigate reports a contact in the trees, and then reports it again with a different bearing.",
            {
              prompt: "Work out what the contact actually is",
              skills: ["insight", "tech"],
              difficulty: "demanding",
              success: {
                text: "It is a smuggler's loader with a heat baffle, and you say so before anyone fires.",
                xp: 2,
              },
              failure: {
                text: "The lance fires on a loader, and the paperwork will take a month.",
                xp: 1,
                composure: 2,
              },
            },
          ),
          test(
            "sortie-4",
            "The decision",
            "The loader panics, drops its cargo, and runs for the tree line with a squad of infantry in the way.",
            {
              prompt: "Stop it without killing the crew",
              skills: ["shooting", "pilot"],
              difficulty: "hard",
              success: {
                text: "You take the legs out from under it and the crew walks out with their hands up.",
                xp: 3,
              },
              failure: {
                text: "It gets away, and the infantry squad pays for the chase.",
                xp: 1,
                wounds: 3,
              },
            },
          ),
          story(
            "sortie-5",
            "Commission",
            "The frigate logs the patrol, the Academy logs the commission, and the intake that walked into the jungle is not the one that walks out.",
            ["instructor-kess", "cadet-senn"],
          ),
        ],
      },
    ],
  },
  {
    id: "black-queen",
    name: "The Black Queen's Wake",
    premise:
      "A raider with a destroyer and a name the whole Imperium knows is taking convoys on the Nepenthe run. The Navy has nine hulls and one screen.",
    missions: [
      {
        id: "convoy-seven",
        name: "Convoy Seven",
        brief:
          "Nine hulls of food and machine parts, one escort, and a raid the captain is certain is coming.",
        rewardXp: 6,
        scenes: [
          story(
            "convoy-1",
            "Nine hulls",
            "Fleet Captain Aldarra spreads the convoy across a hundred kilometres of empty space and tells the escort that she would rather be wrong twice than surprised once.",
            ["captain-aldarra"],
          ),
          test(
            "convoy-2",
            "The plot",
            "The raid will come from the dark side of the moonlet, or it will come from inside the convoy. The plot has an answer, if somebody reads it.",
            {
              prompt: "Find the raid before it arrives",
              skills: ["insight", "tech"],
              difficulty: "demanding",
              success: {
                text: "A transponder answers a little too fast, and the escort is waiting when the boarding boats launch.",
                xp: 2,
              },
              failure: {
                text: "The plot is clean, the raid is not, and the first warning is a hull going dark.",
                xp: 1,
                composure: 2,
              },
            },
          ),
          test(
            "convoy-3",
            "The screen",
            "Two raiders break cover and run for the middle of the convoy, where the fuel is.",
            {
              prompt: "Turn the raid away from the fuel hulls",
              skills: ["pilot", "shooting"],
              difficulty: "demanding",
              success: {
                text: "You put the 'Mech between the raiders and the fuel, and they blink first.",
                xp: 2,
              },
              failure: {
                text: "A fuel hull takes a hit and the convoy spends a day on damage control.",
                xp: 1,
                wounds: 2,
              },
            },
          ),
          test(
            "convoy-4",
            "The boarding",
            "One raider latches onto a freighter and cuts in. Somebody has to go across the hull and stop them.",
            {
              prompt: "Clear the freighter",
              skills: ["melee", "shooting"],
              difficulty: "hard",
              success: {
                text: "You go through the lock first and the raiders do not get to the bridge.",
                xp: 3,
              },
              failure: {
                text: "The raiders take the bridge, and the freighter is written off at the inquiry.",
                xp: 1,
                wounds: 3,
              },
            },
          ),
          story(
            "convoy-5",
            "Aftermath",
            "Aldarra writes the report herself and puts your name in it twice. 'She will know your name now,' she says. 'That is not a gift.'",
            ["captain-aldarra"],
          ),
        ],
      },
      {
        id: "the-astraeus",
        name: "The Wreck of the Astraeus",
        brief:
          "A destroyer left cold and tumbling after the raid. The Navy wants the logs; the Queen's people want them more.",
        rewardXp: 7,
        scenes: [
          story(
            "astraeus-1",
            "The wreck",
            "The hull turns once every ninety seconds, and the boarding party has that long to match it or miss.",
          ),
          test(
            "astraeus-2",
            "The lock",
            "The wreck's outer lock is warped, unpowered, and forty metres from where the shuttle can hold station.",
            {
              prompt: "Get aboard the wreck",
              skills: ["athletics", "tech"],
              difficulty: "demanding",
              success: {
                text: "You cross, cut, and cycle the lock by hand, and the party follows.",
                xp: 2,
              },
              failure: {
                text: "The hull turns early and the party loses a suit and a minute of air.",
                xp: 1,
                wounds: 2,
              },
            },
          ),
          test(
            "astraeus-3",
            "The vault",
            "The bridge vault is sealed with a captain's key that died with the captain. The logs are inside, and so is whatever the raid was looking for.",
            {
              prompt: "Open the vault",
              skills: ["tech", "insight"],
              difficulty: "hard",
              success: {
                text: "The vault opens on a log that names a buyer, a route, and a date.",
                xp: 3,
              },
              failure: {
                text: "The vault stays shut, and the party leaves with the ship's routine traffic and nothing else.",
                xp: 1,
                composure: 1,
              },
            },
          ),
          test(
            "astraeus-4",
            "The charges",
            "The Navy's demolition team has a schedule, and the schedule does not care that the party is still inside.",
            {
              prompt: "Get out before the charges fire",
              skills: ["athletics", "pilot"],
              difficulty: "hard",
              success: {
                text: "The shuttle pulls away with eleven seconds on the clock and the log in hand.",
                xp: 2,
              },
              failure: {
                text: "The blast takes the shuttle's tail and the party's hearing for a week.",
                xp: 1,
                wounds: 3,
              },
            },
          ),
        ],
      },
      {
        id: "the-queen-offer",
        name: "The Queen's Offer",
        brief:
          "Her factor comes under flag of parley with an offer that is also a threat, and the Navy sends the officer she named.",
        rewardXp: 8,
        scenes: [
          story(
            "offer-1",
            "Flag of parley",
            "Factor Mattern comes aboard with two guards, a sealed slate, and the manners of a man who has never been searched.",
            ["factor-mattern"],
          ),
          test(
            "offer-2",
            "The factor",
            "Mattern talks about the price of food on Nepenthe, the greed of the Senate, and the ship that killed your sister, in that order.",
            {
              prompt: "Work out what he actually wants",
              skills: ["insight", "persuade"],
              difficulty: "demanding",
              success: {
                text: "He wants a name, a route, and a reason to be seen talking to you. You take the slate and give him nothing.",
                xp: 2,
              },
              failure: {
                text: "You give him a name, and he leaves with it.",
                xp: 1,
                composure: 2,
              },
            },
          ),
          test(
            "offer-3",
            "The refusal",
            "The offer is a pardon, a ship, and the name of the officer who gave the order to fire on your sister's ship. The price is a convoy.",
            {
              prompt: "Refuse without starting a war",
              skills: ["willpower", "command"],
              difficulty: "hard",
              success: {
                text: "You refuse in a voice the whole bridge can hear, and Mattern bows like a man who expected it.",
                xp: 3,
              },
              failure: {
                text: "You refuse badly, and the bridge hears the part where you hesitated.",
                xp: 1,
                composure: 3,
              },
            },
          ),
          test(
            "offer-4",
            "The ambush",
            "Mattern's guards were never going to leave without trying, and the Queen's destroyer was never going to leave without watching.",
            {
              prompt: "Survive the parting shot",
              skills: ["shooting", "pilot"],
              difficulty: "hard",
              success: {
                text: "The guards go down, the destroyer breaks off, and the slate in your pocket is worth a court martial.",
                xp: 3,
              },
              failure: {
                text: "The destroyer's parting shot takes the boat bay and two of your people.",
                xp: 1,
                wounds: 3,
              },
            },
          ),
          story(
            "offer-5",
            "The name",
            "The slate carries a name, a route and a date. It also carries a message, unsigned, in a hand you have seen on a wedding invitation.",
            ["pirate-queen"],
          ),
        ],
      },
    ],
  },
  {
    id: "sins-of-emperors",
    name: "The Sins of the First Emperors",
    premise:
      "A fleet that never came home is still on its last heading, and the Imperium would rather it stayed lost. The Senate has other ideas.",
    missions: [
      {
        id: "lost-fleet",
        name: "The Lost Fleet",
        brief:
          "Eleven hulls on a heading nobody has flown in two hundred years, and a Navy that has stopped answering questions about them.",
        rewardXp: 8,
        scenes: [
          story(
            "fleet-1",
            "The heading",
            "The fleet is where the archive said it would be: eleven hulls in formation, cold, and still broadcasting a recognition code from a war that ended before the Academy was built.",
          ),
          test(
            "fleet-2",
            "The drift",
            "The hulls are close enough to touch and moving fast enough to kill. Somebody has to plot the approach by hand.",
            {
              prompt: "Plot a safe approach through the formation",
              skills: ["tech", "insight"],
              difficulty: "demanding",
              success: {
                text: "You find the lane the formation was built around, and the shuttle goes in clean.",
                xp: 2,
              },
              failure: {
                text: "The shuttle clips a radiator and the party spends an hour on suit air.",
                xp: 1,
                wounds: 2,
              },
            },
          ),
          test(
            "fleet-3",
            "The flagship",
            "The flagship's flag deck is sealed, pressurised, and lit. Somebody has kept the lights on for two hundred years.",
            {
              prompt: "Board the flagship",
              skills: ["athletics", "tech"],
              difficulty: "hard",
              success: {
                text: "The lock cycles from the inside and the lights come up as you step through.",
                xp: 3,
              },
              failure: {
                text: "The lock is a trap, and the party loses a suit and a rifle to it.",
                xp: 1,
                wounds: 3,
              },
            },
          ),
          test(
            "fleet-4",
            "The log",
            "The flag captain's log is in a dialect the Academy calls dead. It is not dead. It is a report, and it is addressed to the Senate.",
            {
              prompt: "Read the last log",
              skills: ["insight", "tech"],
              difficulty: "extreme",
              success: {
                text: "The fleet was not lost. It was sent, and the order has a signature.",
                xp: 4,
              },
              failure: {
                text: "You get a name and a date and nothing that will stand up in a hearing.",
                xp: 2,
                composure: 2,
              },
            },
          ),
        ],
      },
      {
        id: "dead-world",
        name: "The Dead World",
        brief:
          "A world with cities and no graves, and a mechanism under the capital that is still drawing power.",
        rewardXp: 9,
        scenes: [
          story(
            "world-1",
            "The cities",
            "The cities are intact. The doors are open. Nothing has rotted, because nothing was left to rot.",
          ),
          test(
            "world-2",
            "The ruin",
            "The capital's central plaza is a ring of stone seats facing a machine the size of a frigate, and the machine is warm.",
            {
              prompt: "Find a way into the machine",
              skills: ["survival", "insight"],
              difficulty: "demanding",
              success: {
                text: "You find the maintenance stair the builders used and the machine's own maps.",
                xp: 2,
              },
              failure: {
                text: "You circle the ring for a day and learn only that the machine is older than the city.",
                xp: 1,
                composure: 1,
              },
            },
          ),
          test(
            "world-3",
            "The mechanism",
            "The machine has one control and no labels, and the power it is drawing is coming from somewhere the survey did not find.",
            {
              prompt: "Work out what the machine does",
              skills: ["tech", "insight"],
              difficulty: "hard",
              success: {
                text: "It is a recorder, and it has been recording since the first emperor's fleet left.",
                xp: 3,
              },
              failure: {
                text: "You touch the wrong control and the lights go out in three districts.",
                xp: 1,
                wounds: 2,
              },
            },
          ),
          test(
            "world-4",
            "The dark",
            "The machine's recording is longer than the Imperium's history, and the last hour of it is a species deciding to stop.",
            {
              prompt: "Watch the recording to the end",
              skills: ["willpower", "athletics"],
              difficulty: "extreme",
              success: {
                text: "You watch it to the end, and you come out with the only copy.",
                xp: 4,
              },
              failure: {
                text: "You last eleven minutes and come out shaking, with nothing.",
                xp: 2,
                composure: 4,
              },
            },
          ),
        ],
      },
      {
        id: "before-the-throne",
        name: "Before the Throne",
        brief:
          "The Senate is in session, the throne is empty by design, and the record you carried home is the only thing standing between a hearing and a war.",
        rewardXp: 10,
        scenes: [
          story(
            "throne-1",
            "The chamber",
            "The Senate chamber is a ring of stone seats facing an empty throne. The emperor is elected, and the throne is empty because nobody has been elected yet.",
            ["provost-haim"],
          ),
          test(
            "throne-2",
            "The hearing",
            "Provost Haim reads the Navy's report and then reads yours, and invites the chamber to notice the difference.",
            {
              prompt: "Defend the record under oath",
              skills: ["persuade", "command"],
              difficulty: "hard",
              success: {
                text: "You answer every question with a date and a source, and the chamber goes quiet.",
                xp: 3,
              },
              failure: {
                text: "You lose your temper at the fourth question, and the chamber remembers it.",
                xp: 1,
                composure: 3,
              },
            },
          ),
          test(
            "throne-3",
            "The vote",
            "The vote is not about the record. It is about whether the fleet that was sent can be admitted to have been sent.",
            {
              prompt: "Find the votes that will carry it",
              skills: ["command", "insight"],
              difficulty: "demanding",
              success: {
                text: "You find the three houses that need only an excuse, and give them one.",
                xp: 2,
              },
              failure: {
                text: "The vote is tabled, and the record goes back into the archive with a receipt.",
                xp: 1,
                composure: 2,
              },
            },
          ),
          test(
            "throne-4",
            "The order",
            "The Senate offers you the fleet that was lost, the rank that goes with it, and an order that would make the record disappear.",
            {
              prompt: "Decide what the record is worth",
              skills: ["willpower", "persuade"],
              difficulty: "extreme",
              success: {
                text: "You take the fleet and refuse the order, and the record stays in the chamber's hands.",
                xp: 4,
              },
              failure: {
                text: "You take the fleet, and the record goes into a drawer you will never open.",
                xp: 2,
                composure: 5,
              },
            },
          ),
          story(
            "throne-5",
            "The empty throne",
            "The chamber empties. The throne stays empty. Outside, the fleet you were given is waiting on a heading nobody has flown in two hundred years.",
            ["pirate-queen", "provost-haim"],
          ),
        ],
      },
    ],
  },
];

const NPC_BY_ID: ReadonlyMap<string, Npc> = new Map(
  NPCS.map((npc) => [npc.id, npc]),
);
const ARCS_BY_ID: ReadonlyMap<string, CampaignArc> = new Map(
  ARCS.map((arc) => [arc.id, arc]),
);
// Missions are only unique inside their arc, so the key carries the arc.
const MISSIONS_BY_KEY: ReadonlyMap<string, Mission> = new Map(
  ARCS.flatMap((arc) =>
    arc.missions.map((mission): [string, Mission] => [
      `${arc.id}:${mission.id}`,
      mission,
    ]),
  ),
);

export const npcById = (id: string): Npc | undefined => NPC_BY_ID.get(id);

export const arcById = (id: string): CampaignArc | undefined =>
  ARCS_BY_ID.get(id);

export const missionsOf = (arcId: string): readonly Mission[] =>
  arcById(arcId)?.missions ?? [];

export const missionById = (
  arcId: string,
  missionId: string,
): Mission | undefined => MISSIONS_BY_KEY.get(`${arcId}:${missionId}`);

export const FIRST_ARC = ARCS[0]!;
