// BattleTech fanzines: every magazine by fans that we know of and hold, its issues, and where each can be read. An issue that is online is linked where
// it is kept, and none of its text is here (owner rulings 2026-12-20 and 2026-12-23). One we could not find online has no link and says so: we do not
// hand out our copy. A contents list is ours: titles and credits as the magazine's public page gives them. Links tested 2026-12-23.
// Not here: magazines that companies sold, and MechForce North America's (FASA's own club).

export type FanzineItemKind = "Story" | "Article" | "Art" | "Foreword" | "Afterword" | "Record sheet";
export type FanzineItem = readonly [title: string, by: string, kind: FanzineItemKind];

export interface FanzineIssue {
  readonly name: string;
  /** As the magazine's page gives it. */
  readonly date?: string;
  /** Where it can be read. None: we found no copy online. */
  readonly url?: string;
  readonly contents?: readonly FanzineItem[];
}

export interface Fanzine {
  readonly id: string;
  readonly title: string;
  readonly by: string;
  readonly about: string;
  /** Its makers' page, or the archive that keeps it. */
  readonly home?: { readonly label: string; readonly url: string; /** The page is in the magazine's language, not English. */ readonly foreign?: true };
  readonly language: string;
  /** A book of stories: it is listed under Fiction, not under Fanzines (owner ruling 2026-12-23). */
  readonly anthology?: true;
  /** How much there is of it, where its issues are not each listed here. */
  readonly run?: string;
  /** Its makers give its designs as MegaMek files too, which the app imports: what we tried. We link them and keep none (owner ruling 2026-12-24). */
  readonly unitFiles?: string;
  readonly issues: readonly FanzineIssue[];
}

const stories = (...works: readonly (readonly [title: string, by: string])[]): FanzineItem[] => works.map(([title, by]) => [title, by, "Story"]);
/** Whole numbers from one to another, both included. */
const span = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const two = (n: number): string => String(n).padStart(2, "0");

// Sarna.net keeps most of the old ones. We link a file's own page there, which has the download button.
const SARNA = "https://www.sarna.net/files/info/media/magazines/";
const SARNA_NEWS = "https://www.sarna.net/files/info/docs/newsletters/";
const AT_SARNA = { label: "Sarna.net's magazine shelf", url: "https://www.sarna.net/files/media/magazines/" };
const sarna = (name: string, file: string, date?: string): FanzineIssue => ({ name, ...(date === undefined ? {} : { date }), url: `${SARNA}${file}.pdf` });

const OLD_BT = "https://www.oldbattletech.de/img/downloads/zeitschriften/";
const AT_OLD_BT = { label: "Old BattleTech (oldbattletech.de)", url: "https://www.oldbattletech.de/", foreign: true } as const;
const oldBt = (name: string, file: string): FanzineIssue => ({ name, url: `${OLD_BT}${file}` });

const PUNTO_NADIR = { label: "Punto Nadir, its makers' forum", url: "https://puntonadir.foroactivo.com/t194-catalogo-de-proyectos-punto-nadir", foreign: true } as const;
const DROPBOX = "https://www.dropbox.com/";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
/** Issues 1 to 60 of Magistracy Monthly, one a month from January 2022: 1 to 57 as its maker prints them at the end of issue 58, 58 to 60 from a reader. Patreon lets no program test them. */
const MAGISTRACY = [
  "posts/60687819", "posts/62957931", "posts/63601697", "posts/65115227", "posts/66302582", "posts/67525171", "posts/69047600", "posts/70342631", "posts/71982238",
  "posts/73222627", "posts/74455410", "posts/magistracy-issue-75922900", "posts/magistracy-issue-77103504", "posts/78446332", "posts/magistracy-issue-79745106",
  "posts/magistracy-issue-81419269", "posts/magistracy-issue-82807361", "posts/magistracy-issue-84572109", "posts/magistracy-issue-85971612",
  "posts/magistracy-issue-87082902", "posts/magistracy-issue-88860877", "posts/magistracy-issue-90317338", "posts/magistracy-issue-92138494",
  "posts/magistracy-issue-94201850", "posts/magistracy-issue-95774785", "posts/magistracy-issue-98020389", "posts/magistracy-issue-99862908",
  "posts/magistracy-issue-101652863", "posts/magistracy-issue-104243365", "posts/magistracy-issue-105606737", "posts/magistracy-issue-107544017",
  "posts/magistracy-issue-109314840", "posts/magistracy-issue-111395808", "posts/magistracy-issue-112988889", "posts/magistracy-issue-115435892",
  "posts/magistracy-issue-117244029", "posts/magistracy-issue-119426123", "posts/magistracy-issue-121354062", "posts/magistracy-issue-123459928",
  "posts/magistracy-issue-126233480", "posts/magistracy-issue-128137676", "posts/magistracy-issue-131211567", "posts/magistracy-issue-132502015",
  "posts/magistracy-issue-135636609", "posts/magistracy-issue-138061079", "posts/magistracy-issue-140129088", "posts/magistracy-issue-142882599",
  "posts/magistracy-issue-144732276", "posts/magistracy-issue-146789267", "posts/magistracy-issue-149580861", "posts/magistracy-issue-151971560",
  "posts/magistracy-issue-154840027", "posts/magistracy-issue-157184784", "magestrixriley/posts/magistracy-issue-160335236",
  "magestrixriley/posts/magistracy-issue-162805512", "magestrixriley/posts/magistracy-issue-166397342", "magestrixriley/posts/magistracy-issue-168433141",
  "magestrixriley/posts/magistracy-issue-171411681", "magestrixriley/posts/magistracy-issue-174403804", "magestrixriley/posts/magistracy-issue-177065146",
];

export const FANZINES: readonly Fanzine[] = [
  {
    id: "pride-anthology",
    title: "BattleTech Pride Anthology",
    by: "Battletech Pride Anthology contributors",
    about: "A yearly anthology of LGBTQ stories set in the BattleTech universe, released each Pride Month since 2023. Free from its makers.",
    home: { label: "The Pride Anthology on itch.io", url: "https://prideanthology.itch.io/" },
    language: "English",
    anthology: true,
    issues: [
      {
        name: "Pride Anthology 2023",
        date: "Pride Month 2023",
        url: "https://prideanthology.itch.io/2023",
        contents: [
          ...stories(["Masquerade", "Robin Briseño"], ["Small", "Albert Ross"], ["Test Drive", "Allen Nickloy"], ["Dragon Slayer", "Milla Koponen"], ["Old Wounds, Old Words", "Russell Zimmerman"]),
          ["Cover art", "Samantha Richardson", "Art"],
          ["Pride celebration art", "Jordan Bowlby", "Art"],
        ],
      },
      {
        name: "Pride Anthology 2024",
        date: "Pride Month 2024",
        url: "https://prideanthology.itch.io/2024",
        contents: [
          ["Opening words", "George Ledoux and Trendane Sparks", "Foreword"],
          ...stories(
            ["White Lies, Bloody Truths", "Albert Ross"],
            ["Leap Of Faith", "Ryn Mackie"],
            ["Solaris City Blues", "Jason ‘Po Ding’ Livermore"],
            ["Hear Our Voice", "Jordan Versus"],
            ["Pirate Burial", "Milla Koponen"],
            ["The White Giant", "Eric Haiko"],
            ["Be Gay, Do Crimes", "Jamie Kaiju Marriage"],
            ["Better Together", "Bryan Young"],
            ["We Hardly Knew Ye", "Kyle ‘Blimp’ Kruso"],
            ["Sheltering Wing", "Robin Briseño"],
            ["Think About The Future", "Russell Zimmerman"],
            ["Flinch", "Griffin D. H. V. Souza"],
            ["Corner Cases", "Dana Harris"],
          ),
          ["Afterword", "Michael A. Stackpole", "Afterword"],
          ["Cover art", "Eldon Cowgur", "Art"],
          ["Catnopus", "Tera", "Art"],
          ["Bondsman Bullying", "Jordan Versus", "Art"],
          ["Be Gay, and Get Rekt", "Samantha Richardson", "Art"],
          ["Longbow LGB-7Q C-kit", "", "Record sheet"],
        ],
      },
      {
        name: "Pride Anthology 2025",
        date: "Pride Month 2025",
        url: "https://prideanthology.itch.io/2025",
        contents: [
          ["Opening words", "Jennifer Brozek and Mitch Gitelman", "Foreword"],
          ...stories(
            ["Terrible, Swift Sword", "E. S. Wynn (Ellie_Valkyrie)"],
            ["John Edgar Hoover Supports Transgender Lesbian Terrorists", "Vicky Amaru"],
            ["Jaguar's Den", "Milla Koponen"],
            ["Helmsman", "Griffin D. H. V. Souza"],
            ["Like A Bulldog", "Lynn Harper"],
            ["U-Turn", "Jesse Akins"],
            ["Loves Of A Canopian Showgirl", "Witchfinger"],
            ["El Paso", "Dailu Yi"],
          ),
          ["Ghost Crab (cover)", "Eldon Cowgur", "Art"],
          ["Griffin Pride", "Bishop Steiner", "Art"],
          ["Crab CRB-57 Canopus Special, for Classic and Alpha Strike", "", "Record sheet"],
        ],
      },
      {
        name: "Pride Anthology 2026",
        date: "Pride Month 2026",
        url: "https://prideanthology.itch.io/2026",
        contents: [
          ["Opening words", "Jordan Weisman", "Foreword"],
          ...stories(
            ["As You See Fit", "Enyo Black"],
            ["In For A Penny…", "Jesse Akins"],
            ["Have A Breadbox, Will Travel", "Brynn Derwen"],
            ["No Freedom In Honor", "Adrian Burt"],
            ["Cauliflower Cauliflower", "Milla Koponen"],
            ["Silver Toll", "Vivian Elengard"],
            ["Retrofit Inheritance", "K.D. Lubeck"],
            ["Secret Keeping", "Felicity J M Cullen"],
            ["Cate’s Hold Circa 3030", "William Thorngate"],
            ["Service With A Smile", "Enyo Black"],
            ["Shattered Shores", "Matt D. Desrosiers"],
            ["Through Fire", "Jenny Gamage"],
            ["Courting Habits Of A Jade Falcon", "K.D. Lubeck"],
          ),
          ["Queen Crab (cover)", "Eldon Cowgur", "Art"],
          ["PrideBack", "Bishop Steiner", "Art"],
          ["Yeoman Rescue", "Bleptarts", "Art"],
          ["King Crab KGC-0010M", "", "Record sheet"],
        ],
      },
    ],
  },
  {
    id: "pirate-point",
    title: "PIRATE POINT",
    by: "Star League Discord / Pirate Point contributors",
    about: "A queer punk fanzine of stories, art and painted models by the BattleTech community. Free from its makers.",
    home: { label: "PIRATE POINT on itch.io", url: "https://piratepoint.itch.io/" },
    language: "English",
    issues: [
      { name: "Issue 1", date: "March 2025", url: "https://piratepoint.itch.io/issue-1" },
      { name: "Issue 2", date: "September 2025", url: "https://piratepoint.itch.io/pirate-point-issue-2" },
      { name: "Issue 3", date: "March 2026", url: "https://piratepoint.itch.io/pirate-point-issue-3" },
    ],
  },
  {
    id: "outreach",
    title: "Outreach Anthology",
    by: "Star League Discord Outreach team",
    about: "An anthology of fan stories, in-universe articles, art and 'Mech designs. Its first issue has 17 short stories. Free from its makers.",
    home: { label: "Outreach on itch.io", url: "https://outreach-fanzine.itch.io/" },
    language: "English",
    anthology: true,
    issues: [
      {
        name: "Issue 1",
        date: "June 2026",
        url: "https://outreach-fanzine.itch.io/outreach-anthology-issue-1",
        contents: [
          ["Editors' introduction", "Jaime Kaiju Marriage", "Foreword"],
          ...stories(
            ["Wedding Party", "Zander Roane"],
            ["Objects in Space", "Albert Ross"],
            ["Bitter Brew", "Matthew Wilkins"],
            ["Getting the Band Back Together", "Matt “FastJack” Drozdowski"],
            ["All the Sphere's a Stage", "Aceishigh"],
            ["The 'Mech of Thesia", "Enyo Black"],
            ["A Western Education", "darkexcalibur42"],
            ["Field Refit", "MightyBolamite"],
            ["Tastes of the Dark", "Charles “Cruball” Stipes II"],
            ["Feels Like Home", "Jaime Kaiju Marriage"],
            ["Brothers", "Yullie"],
            ["Trial of Position", "Meical Kingfisher"],
            ["On Wings of Pestilence", "Ken Dolera"],
            ["Rabbit Hearted", "Siobhan Doyle"],
            ["Mere Dog", "Katie “Blimp” Kruso"],
            ["Bison One", "Brynn Derwen"],
            ["Caveat Domini, part 1 of 2", "Zahra Huselid"],
          ),
          ["Disarmament or Drawdown? An Examination of Arms Politics in the Republican Era", "Kat LeFevre", "Article"],
          ["Magellan B", "Strife3025", "Art"],
          ["Gothic Black Marauder", "Ahsoheh", "Art"],
          ["Barramundi BMN-D1", "", "Record sheet"],
          ["Phoenix Hawk IIC “Kiryu” PXH-IIC-MG1", "", "Record sheet"],
          ["Arctotherium DemolitionMech ATM-K-02", "", "Record sheet"],
          ["King Crab “Kaiju” KGC-000b-BBK", "", "Record sheet"],
          ["Thunder Hawk TDK-7B", "", "Record sheet"],
        ],
      },
    ],
  },
  {
    id: "legionnaire",
    title: "The Legionnaire",
    by: "The Black Pants Legion editors and contributors",
    about: "The Black Pants Legion's magazine: games of every kind, films, food and stories. BattleTech is in issues 2 (a MegaMek tournament), 6 (rewriting a BattleTech romance), 7 (a big diorama) and 8 (a 357-unit MegaMek battle).",
    home: { label: "The Legionnaire's site", url: "https://theblackpantslegion.com/the-legionnaire/" },
    language: "English",
    issues: ["January 2025", "May 2025", "August 2025", "November 2025", "March 2026", "May 2026", "August 2026", "December 2026"].map((date, i) => ({
      name: `Issue ${String(i + 1)}`,
      date,
      url: `https://theblackpantslegion.com/category/issue-${String(i + 1)}/`,
    })),
  },
  {
    id: "magistracy-monthly",
    title: "Magistracy Monthly",
    by: "Riley Centrella, with art by Oswald",
    about: "A monthly e-zine since January 2022: unit and faction articles, record sheets, missions, stories and news. Its maker's Patreon is its home: members get an issue first, and it is free later.",
    home: { label: "Magestrix Riley on Patreon", url: "https://www.patreon.com/magestrixriley" },
    language: "English",
    run: "60 issues to December 2026",
    unitFiles: "The bonus files of issues 57 and 58 hold their new designs as MegaMek files. We tried all nine: four 'Mechs, four vehicles and a DropShip. Each one opens, with nothing missing.",
    issues: [
      ...MAGISTRACY.map((post, i) => ({ name: `Issue ${String(i + 1)}`, date: `${MONTHS[i % 12] ?? ""} ${String(2022 + Math.floor(i / 12))}`, url: `https://www.patreon.com/${post}` })),
      { name: "Newer issues", date: "From January 2027", url: "https://www.patreon.com/magestrixriley/posts" },
      { name: "Big Project Compendium", date: "Campaigns, readouts and more", url: "https://www.patreon.com/posts/75858319" },
    ],
  },
  {
    id: "heat-sink",
    title: "The Heat Sink",
    by: "Lutra Gaming (editor), Lucen Dacier and the community",
    about: "“A fan-based magazine from the Periphery”: stories, units, orders of battle and painting guides, since 2025. Its maker has it on Ko-fi.",
    home: { label: "Lutra Gaming's Ko-fi shop", url: "https://ko-fi.com/lutragaming/shop" },
    language: "English",
    run: "7 issues",
    issues: [
      { name: "Issue 1", url: "https://ko-fi.com/s/9187e62261" },
      { name: "Issue 2", url: "https://ko-fi.com/s/a4abd8b11f" },
      { name: "Issue 3", url: "https://ko-fi.com/s/db32c7b85b" },
      { name: "Issues 2.5, 4, 5 and 6", date: "Look in the shop", url: "https://ko-fi.com/lutragaming/shop" },
    ],
  },
  {
    id: "perditecnia",
    title: "Perditecnia",
    by: "Punto Nadir",
    about: "“The magazine for fans of the BattleTech universe”, by the Spanish forum Punto Nadir: 'Mech reviews, scenarios, rules, workshops and stories. Free from its makers.",
    home: PUNTO_NADIR,
    language: "Spanish",
    issues: [
      { name: "No. 1", date: "November 2021", url: `${DROPBOX}s/03cgmhc06sci6yn/Perditecnia-01-Def.pdf?dl=0` },
      { name: "No. 2", date: "April 2022", url: `${DROPBOX}s/c1ji4vh7lbbrlbd/Perditecnia-02.pdf?dl=0` },
      { name: "No. 3", date: "September 2022", url: `${DROPBOX}s/lhk7iqn0jak382l/Perditecnia%2303.pdf?dl=0` },
      { name: "No. 4", date: "January 2023", url: `${DROPBOX}scl/fi/3msxig909cj3k93v4gllk/Perditecnia-04.pdf?rlkey=x24x501mlhyc8f63ws6wf6ffd&dl=0` },
      { name: "No. 5", date: "May 2023", url: `${DROPBOX}s/8uyg00emaa023rd/Perditecnia-05.pdf?dl=0` },
      { name: "No. 6", url: `${DROPBOX}scl/fi/au05dbg075pj8802li9f2/Perditecnia-06.pdf?rlkey=erygplusphg8at2e7c2y0gpvo&dl=0` },
      { name: "No. 7", url: `${DROPBOX}scl/fi/mdercwsvqrima0qefebq5/Perditecnia-07.pdf?rlkey=glnxhaz4mmnlwkwrrymumi54k&dl=0` },
      { name: "No. 8", url: `${DROPBOX}scl/fi/81fvv09079r4tnn20d6c7/Perditecnia-08.pdf?rlkey=c7ywmt7l9jjsxtklmffigc4s3&dl=0` },
      { name: "No. 9", url: `${DROPBOX}scl/fi/3cv60nk3f812mrj2b3k6z/Perditenia-09.pdf?rlkey=gqr7mkhytm6vojrigau1rwul4&dl=0` },
      { name: "No. 10", url: `${DROPBOX}scl/fi/4suxd0v7muzoa6bvlkk15/Perditecnia-10.pdf?rlkey=cnuoy8opgn4gfl7vj5htaq0lk&dl=0` },
      { name: "No. 11", url: `${DROPBOX}scl/fi/99v6ln92gednrxgjcb8q4/Perditecnia-11.pdf?rlkey=1i7ym8jn6acf7dr1yc7x5g4ix&dl=0` },
      { name: "No. 12", url: `${DROPBOX}scl/fi/9sztb1a4l4l3uhhzzrmo1/Perditecnia-12.pdf?rlkey=sqdxwf4213s3qc1fxbx0ibase&dl=0` },
    ],
  },
  {
    id: "terra-post",
    title: "Terra Post",
    by: "MechForce Germany e.V.",
    about: "The club magazine of MechForce Germany: club and convention reports, stories, scenarios, rules and painting. Still going.",
    home: { label: "MechForce Germany", url: "https://www.mechforce.de/", foreign: true },
    language: "German",
    issues: [
      ...span(1, 39).map((n) => oldBt(`Issue ${String(n)}`, `TerraPost${two(n)}.${n < 3 ? "zip" : "pdf"}`)),
      { name: "Issue 40" },
      ...span(41, 47).map((n) => oldBt(`Issue ${String(n)}`, `TerraPost${String(n)}.pdf`)),
      oldBt("Issue 45, supplement", "TerraPost45Chapter.pdf"),
      ...span(1, 4).map((n) => oldBt(`Special ${String(n)}`, `TerraPost-Sonderausgabe${two(n)}.pdf`)),
      oldBt("Yearbook 2023", "TerraPost2023.pdf"),
      oldBt("Yearbook 2025", "TerraPost2025.pdf"),
    ],
  },
  {
    id: "comnet",
    title: "ComNet",
    by: "MechForce United Kingdom",
    about: "The club magazine of MechForce UK, from the first quarter of 3051 on: news from the Inner Sphere, designs, scenarios, stories, letters and the club's rankings. We know of no copy of issues 18 to 24.",
    home: { label: "ComNet's contents, issue by issue, at Sarna.net", url: "https://www.sarna.net/wiki/Comnet" },
    language: "English",
    issues: [...span(1, 17), ...span(25, 47)].map((n) => sarna(`Issue ${String(n)}`, `comnet_issue_${two(n)}`)),
  },
  {
    id: "future-wars",
    title: "Future Wars",
    by: "Herb Barents and contributors",
    about: "The longest run of any BattleTech fan magazine: 41 issues of designs, rules, scenarios and stories, and a best-of. The first two came out as Mech War Times.",
    home: { label: "Future Wars' contents, issue by issue, at Sarna.net", url: "https://www.sarna.net/wiki/Future_Wars" },
    language: "English",
    issues: [
      sarna("Mech War Times 1", "future_wars_01"),
      sarna("Mech War Times 2", "future_wars_02"),
      ...span(3, 41).map((n) => sarna(`Issue ${String(n)}`, `future_wars_${two(n)}`)),
      sarna("Best of, volume 1", "future_wars_best_of_future_wars_volume_1"),
    ],
  },
  {
    id: "tech-factory",
    title: "The Tech Factory",
    by: "Gregg Dieckhaus, with Jay Clendenny and Allen Phelps",
    about: "Thirteen issues from 1993 on, full of new 'Mechs, vehicles and equipment. The first three were called The Mech Factory, until FASA asked for another name.",
    home: { label: "The Tech Factory's contents, issue by issue, at Sarna.net", url: "https://www.sarna.net/wiki/The_Tech_Factory" },
    language: "English",
    issues: [
      ...span(1, 3).map((n) => sarna(`The Mech Factory ${String(n)}`, `the_mech_factory_issue_${String(n)}`)),
      ...span(4, 5).map((n) => sarna(`Issue ${String(n)}`, `the_tech_factory_issue_${String(n)}`)),
      ...span(6, 13).map((n) => sarna(`Issue ${String(n)}`, `the_tech_factory_issure_${String(n)}`)),
    ],
  },
  {
    id: "mektek",
    title: "MekTek",
    by: "Ashley of Paint it Pink",
    about: "A British fanzine of 1988 with early house rules: construction, infantry and helicopters. In 2026 its maker looked back on each issue on their blog.",
    home: { label: "Its maker's posts about it", url: "https://panther6actual.blogspot.com/2026/02/mektek-battletech-fanzine-1.html" },
    language: "English",
    issues: span(1, 4).map((n) => sarna(`Issue ${String(n)}`, `mektek_issue_${String(n)}`, "1988")),
  },
  {
    id: "solaris-sentinel",
    title: "Solaris Sentinel",
    by: "Ross Koga (editor) and contributors",
    about: "An online newsletter about miniatures, tactics and custom designs, with interviews. Its makers met on the old Solaris7 site. We know of no copy of edition 17.",
    home: AT_SARNA,
    language: "English",
    issues: (
      [
        [1, "October 2000"],
        [2, "November 2000"],
        [3, "December 2000"],
        [4, "January 2001"],
        [5, "February 2001"],
        [6, "March 2001"],
        [7, "April 2001"],
        [8, "May 2001"],
        [9, "June 2001"],
        [10, "July 2001"],
        [11, "September 2001"],
        [12, undefined],
        [13, "October 2001"],
        [14, "November 2001"],
        [15, "December 2001"],
        [16, "January 2002"],
        [18, "April to June 2002"],
        [19, "July and August 2002"],
      ] as const
    ).map(([n, date]) => sarna(`Edition ${String(n)}`, `solaris_sentinel_${String(n)}`, date)),
  },
  {
    id: "commando-quarterly",
    title: "Commando Quarterly",
    by: "Jason Weiser, then Anthony Hardenburgh (editors), and the FanPro Commandos",
    about: "“United We Conquer”: the free magazine of FanPro's volunteer demo team, for BattleTech and, later, Shadowrun.",
    home: { label: "Commando Quarterly at Sarna.net", url: "https://www.sarna.net/wiki/Commando_Quarterly" },
    language: "English",
    issues: [
      sarna("Volume 1, issue 1", "commando_quarterly_vol_1_issue_1_summer_3067", "Summer 3067"),
      sarna("Volume 1, issue 2", "commando_quarterly_vol_1_issue_2_autumn_3067", "Autumn 3067"),
      sarna("Volume 2, issue 1", "commando_quarterly_vol_2_issue_1_spring_3068", "Spring 3068"),
      sarna("Volume 2, issue 2", "commando_quarterly_vol_2_issue_2_summer_3068", "Summer 3068"),
      sarna("New series, issue 1", "commando_quarterly_01_oct_05_4q_05", "October 2005"),
      sarna("New series, issue 2", "commando_quarterly_02_jan_06_1q_06", "January 2006"),
      sarna("New series, issue 3", "commando_quarterly_03_april_06_2q_06", "April 2006"),
    ],
  },
  {
    // The address keeps the name the Spawningpool archive's folder gave it.
    id: "fanzine-battletech",
    title: "BattleTec",
    by: "Jeff (first editor) and contributors",
    about: "“The electronic publication about armored combat”: a free e-zine of about 2000 and 2001, with 'Mech reviews, letters, scenarios and stories.",
    home: AT_SARNA,
    language: "English",
    issues: span(1, 8).map((n) => sarna(`Issue ${String(n)}`, `battletec_issue_${two(n)}`)),
  },
  {
    id: "argent-fire",
    title: "Argent Fire",
    by: "Paul L. Emerson, then Andrew Kissel (editors), and contributors",
    about: "A BattleTech community e-zine from 2003 on, begun by the unit Armageddon Unlimited: news, fiction, design guides, convention reports and interviews.",
    home: AT_SARNA,
    language: "English",
    issues: ([[1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2]] as const).map(([volume, issue]) =>
      sarna(`Volume ${String(volume)}, issue ${String(issue)}`, `argent_fire_volume_${String(volume)}_${String(issue)}`, volume === 2 && issue === 1 ? "Spring 2006" : undefined),
    ),
  },
  {
    id: "goshen-review",
    title: "The Review",
    by: "Jonathan B. Andrus, Chris Thompson and Geoff Swift",
    about: "The journal of the War College of Goshen and the AFFS, written as if by its officers and professors: history, strategy and Davion politics after the Civil War.",
    home: AT_SARNA,
    language: "English",
    issues: [
      sarna("Volume 42, issue 1", "the_review_vol.42_issue_1_may_3067", "May 3067"),
      sarna("Volume 42, issue 2", "the_review_vol.42_issue_2_june_3067", "June 3067"),
      sarna("Volume 42, issue 3", "the_review_vol.42_issue_3_july_3067", "July 3067"),
    ],
  },
  {
    id: "star-league-sentinel",
    title: "The Star League Sentinel",
    by: "The Star League Core",
    about: "“Fragments of the Star League”: a magazine from 2811 on how the SLDF was supplied, organized and fought, made in 2006. We know of one issue.",
    home: AT_SARNA,
    language: "English",
    issues: [sarna("No. 1", "star_league_sentinel_01", "May and June 2811")],
  },
  {
    id: "xolara",
    title: "Xolara",
    by: "Jason Schmetzer and other writers",
    about: "“Backwater ramblings of the Inner Sphere”: a journal of Classic BattleTech fan fiction. We know of one issue.",
    home: AT_SARNA,
    language: "English",
    issues: [sarna("Volume 0, issue 0", "xolara0_0", "June 2002")],
  },
  {
    id: "command-post",
    title: "Command Post",
    by: "Battletech Command",
    about: "A British fanzine with a 'Mech feature and modeling guide, famous units and a new player's view of the Clans. We know of one issue.",
    home: AT_SARNA,
    language: "English",
    issues: [sarna("Issue 1", "commandpost201")],
  },
  {
    id: "bad-karma",
    title: "Bad Karma",
    by: "Michael R. Payne and the Bad Karma team",
    about: "The monthly newsletter of a MechWarrior and BattleTech site: news of the computer games, interviews and polls.",
    home: { label: "Bad Karma at Sarna.net", url: "https://www.sarna.net/files/docs/newsletters/bad_karma/" },
    language: "English",
    issues: [
      "December 1996",
      "September 1997",
      "October 1997",
      "November 1997",
      "December 1997",
      "January 1998",
      "February 1998",
      "March 1998",
      "April 1998",
      "May 1998",
      "June 1998",
      "July 1998",
      "October 1998",
      "December 1998",
    ].map((month) => ({ name: month, url: `${SARNA_NEWS}bad_karma/${month.toLowerCase().replace(" ", "_")}.zip` })),
  },
  {
    id: "free-worlds-press",
    title: "Free Worlds Press",
    by: "“Wild Card” (first editor) and contributors",
    about: "An online news sheet that began on May 20, 1994 and ran to about 30 issues. This is its commemorative issue, a best-of.",
    home: { label: "Newsletters at Sarna.net", url: "https://www.sarna.net/files/docs/newsletters/" },
    language: "English",
    issues: [{ name: "Commemorative issue", url: `${SARNA_NEWS}free_worlds_press.zip` }],
  },
  {
    id: "rec-games-mecha",
    title: "The Completely Unofficial Rec.Games.Mecha Archive",
    by: "Jesse Taylor (editor), Drakkarim Electronic Stuffs",
    about: "Twelve volumes of 'Mechs, vehicles, equipment and variant rules that players posted to the Usenet group rec.games.mecha from 1992 to 1995.",
    home: { label: "The archive at Sarna.net", url: "https://www.sarna.net/files/docs/newsletters/rec.games.mecha/" },
    language: "English",
    issues: ["92-01", "93-01", "93-02", "93-03", "93-04", "94-09", "94-10", "94-11", "94-12", "95-01", "95-02", "95-03"].map((n) => ({
      name: `Volume ${n}`,
      url: `${SARNA_NEWS}rec.games.mecha/${n}.zip`,
    })),
  },
  {
    id: "warriors-guide",
    title: "Warrior's Guide",
    by: "NICE DICE e.V.",
    about: "The club magazine of a German gaming club: battle reports, rules, 'Mechs, stories and conventions. We have not seen issues 1 to 23.",
    home: AT_OLD_BT,
    language: "German",
    issues: [
      ...span(24, 36).map((n) => oldBt(`Issue ${String(n)}`, `WG${String(n)}.${n === 26 || n === 34 ? "PDF" : "pdf"}`)),
      oldBt("Issue 30, supplement", "WG30_Beilage.pdf"),
      oldBt("Issue 32, supplement", "WG32_Beilage_CV-BV.pdf"),
      oldBt("Issue 34, supplement", "WG34_RegelteilBT-AG.pdf"),
    ],
  },
  {
    id: "heavy-battle",
    title: "Heavy Battle",
    by: "Mirko Bader and Jens Kleinholz",
    about: "A German fanzine, printed from 1991 to 1993 in runs of 400 to 500. There were eight issues; we know of no copy of 1, 2 and 8.",
    home: { label: "Heavy Battle's contents, issue by issue, at Sarna.net", url: "https://www.sarna.net/wiki/Heavy_Battle" },
    language: "German",
    issues: span(3, 7).map((n) => oldBt(`Issue ${String(n)}`, `Hb-${String(n)}.zip`)),
  },
  {
    id: "mechquarterly",
    title: "MechQuarterly",
    by: "MechForce Germany",
    about: "The club magazine of the second MechForce Germany, which made four issues in 1996 and 1997. Terra Post came after it. We know of a copy of the third only.",
    home: { label: "MechQuarterly's contents at Sarna.net", url: "https://www.sarna.net/wiki/MechQuarterly" },
    language: "German",
    issues: [{ name: "Issue 3, More Mechs", url: `${OLD_BT}MechQuarterly-III--More-Mechs.pdf` }],
  },
  {
    id: "cbt-newsletter",
    title: "Classic BattleTech Newsletter",
    by: "The newsletter's volunteers",
    about: "A German newsletter with reviews, convention reports, stories, and interviews with Michael Stackpole and Victor Milán. It called itself the official German one.",
    home: AT_SARNA,
    language: "German",
    issues: span(1, 10).map((n) => sarna(`Issue ${String(n)}`, `battletech_newsletter_vol.${String(n)}`)),
  },
  {
    id: "ubtn",
    title: "United BattleTech News",
    by: "Michael Meeves and Michael Hoffmann (editors)",
    about: "“The new Life Support”: a German fan magazine with scenarios, stories, translations and old FanPro articles.",
    home: AT_SARNA,
    language: "German",
    issues: [
      sarna("First issue", "ubtn_0"),
      sarna("Issue 1", "ubtn_1", "August 2003"),
      sarna("Issue 2, Pirates", "ubtn_2", "December 2003"),
      sarna("Issue 3, the Periphery of 3130", "ubtn_3", "September 2004"),
      sarna("Special 1, making a convention campaign", "ubtn_special_1"),
      sarna("Special 2, New Tech 3065", "ubtn_special_2", "March 2005"),
    ],
  },
  {
    id: "freedonian-herold",
    title: "The Freedonian Herold",
    by: "The Mechworld community",
    about: "A German newspaper of the year 3026, from an online campaign: “the fictional news magazine of the Mechworld community”.",
    home: AT_SARNA,
    language: "German",
    issues: (
      [
        ["01", "april_3026", "April 3026"],
        ["02", "mai_3026", "May 3026"],
        ["03", "juni_3026", "June 3026"],
        ["04", "juli_3026", "July 3026"],
        ["05", "august_3026", "August 3026"],
        ["06", "september_3026", "September 3026"],
        ["07", "oktober_3026", "October 3026"],
        ["08", "november_3026", "November 3026"],
        ["09", "februar_3027", "February 3027"],
        ["10", "marz_3027", "March 3027"],
        ["11", "november_3027", "November 3027"],
      ] as const
    ).map(([n, file, date]) => sarna(`Issue ${String(Number(n))}`, `${n}_freedonian_herold_${file}`, date)),
  },
  {
    id: "sternenbund-infobrief",
    title: "Sternenbund Infobrief",
    by: "Sternenbund e.V.",
    about: "The newsletter of the German club Sternenbund. Its site is gone; the Internet Archive kept these.",
    home: { label: "The club's download page, saved in 2003", url: "https://web.archive.org/web/20030619055045/http://www.sternenbund.de/Download.html" },
    language: "German",
    issues: [
      { name: "No. 9", url: "https://web.archive.org/web/20010928170848/http://www.sternenbund.de/Download/InfoBriefe/Info-9Stb.html" },
      { name: "No. 10", url: "https://web.archive.org/web/20060305032817/http://www.sternenbund.de/Download/InfoBriefe/Infobrief10.zip" },
      { name: "Nos. 11 and 12", url: "https://web.archive.org/web/20010423195018/http://www.sternenbund.de/Download/InfoBriefe/Infobrief11.html" },
    ],
  },
  {
    id: "por-y-para-jugadores",
    title: "Fanzine, por y para jugadores",
    by: "Unnamed Spanish players",
    about: "“By and for players”: news of the universe, scenarios, rules and equipment, for the Spanish-speaking players. There was a third issue, which we have not seen.",
    home: AT_SARNA,
    language: "Spanish",
    issues: [
      sarna("No. 1", "fanzine_issue_01"),
      { name: "No. 2" },
      { name: "No. 4", date: "A reader's upload on Scribd", url: "https://www.scribd.com/document/530017232/fanzine-4" },
    ],
  },
  {
    id: "solaris-cpp",
    title: "Solaris CPP",
    by: "Punto Nadir",
    about: "An arena magazine from the Solaris VII of 3047: the duel of the month, its two 'Mechs taken apart, and interviews with the MechWarriors. Free from its makers.",
    home: PUNTO_NADIR,
    language: "Spanish",
    issues: [
      { name: "No. 1001", date: "October 3047", url: `${DROPBOX}s/s8828yyrvw9jpem/SCPP%2001.pdf?dl=0` },
      { name: "No. 1002", date: "December 3047", url: `${DROPBOX}s/m4ch40r79etnijm/SCPP%2002.pdf?dl=0` },
      { name: "No. 1003", url: `${DROPBOX}s/hpvy5wspwei48ke/SCPP%2003.pdf?dl=0` },
      { name: "No. 1004", url: `${DROPBOX}s/8uof3rtwmka6qm4/SCPP%2004.pdf?dl=0` },
    ],
  },
  {
    id: "solaris-times",
    title: "Solaris Times",
    by: "The writers of Solaris7.net, collected by Punto Nadir",
    about: "The arena news that the Spanish site Solaris7.net wrote for the year 3042, put together so that it would not be lost when the site went.",
    home: PUNTO_NADIR,
    language: "Spanish",
    issues: [{ name: "Collected issues, 3042", url: `${DROPBOX}s/xjnaptc9q3fd3ak/Solaris%20Times%203042.pdf?dl=0` }],
  },
  {
    id: "heraldo-de-dowagiac",
    title: "El Heraldo de Dowagiac",
    by: "Punto Nadir",
    about: "A newspaper of March 3039 on six 'Mechs that meet in a new arena on Solaris. Free from its makers.",
    home: PUNTO_NADIR,
    language: "Spanish",
    issues: [{ name: "No. 1", date: "March 10, 3039", url: `${DROPBOX}s/ja0jwgy1as6y6xa/El%20Heraldo%20de%20Dowagiac%20%231%20-%20Ver%2010.pdf?dl=0` }],
  },
  {
    id: "sir-roger",
    title: "Sir Roger",
    by: "The Sir Roger club, kept by Sinergia de Rol",
    about: "A Spanish fanzine for all roleplaying games. This issue has three new BattleTech designs with their pilots and a scenario set in 3028; the archive has more issues.",
    home: { label: "Sir Roger at Sinergia de Rol", url: "https://www.sinergiaderol.com/revistasfanzines/sirroger-2.html", foreign: true },
    language: "Spanish",
    issues: [{ name: "Volume 2, no. 1", date: "November 1993", url: "https://www.sinergiaderol.com/Revistas/SirRoger/SirRoger01.rar" }],
  },
  {
    id: "queensland-wargamer",
    title: "Queensland Wargamer",
    by: "Queensland University Games Society",
    about: "The journal of an Australian games club. Issue 54 has “Mech Deconstruction”, Daniel Blackbourne on the weight classes. The Internet Archive kept it.",
    home: { label: "The games society's site", url: "https://www.qugs.org.au/" },
    language: "English",
    issues: [{ name: "Issue 54", date: "September 2002", url: "https://web.archive.org/web/20050624192952/http://www.qugs.org.au/queensland-wargamer/qw54.zip" }],
  },
  {
    id: "opifex",
    title: "Opifex Bi-Monthly: Random Universes",
    by: "Michael C. LaBossiere",
    about: "A free e-zine for many games. The first two issues have BattleTech field guns, infantry and vehicles; the third and tenth are for other games.",
    language: "English",
    issues: [{ name: "Issue 1", date: "1996" }, { name: "Issue 2" }, { name: "Issue 3" }, { name: "Issue 10", date: "November and December 1997" }],
  },
  {
    id: "armadillo-droppings",
    title: "Armadillo Droppings",
    by: "Armadillo Games, Edwin J. Rotondaro (editor)",
    about: "“The alternative entertainment quarterly”, a New York games club's fanzine, with reviews of the new BattleTech books of 1994.",
    language: "English",
    issues: [{ name: "Issue 29", date: "Spring 1994" }, { name: "Issue 30", date: "Summer 1994" }],
  },
  {
    id: "sasra-club-news",
    title: "SASRA Club News",
    by: "SASRA Roleplaying and Wargames Club",
    about: "“Probably the least imaginatively named newsletter in the world”: a British games club's news. This issue has a Clan battle report.",
    language: "English",
    issues: [{ name: "Issue 42" }],
  },
];
