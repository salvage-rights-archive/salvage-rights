// BattleTech fanzines: each magazine, its issues, and where to read them. All of these are still online, so an issue is linked on its own page and none
// of its text is here (owner rulings 2026-12-20 and 2026-12-23). A contents list is ours: titles and credits as the magazine's public page gives them.

export type FanzineItemKind = "Story" | "Art" | "Foreword" | "Afterword" | "Record sheet";
export type FanzineItem = readonly [title: string, by: string, kind: FanzineItemKind];

export interface FanzineIssue {
  readonly name: string;
  /** As the magazine's page gives it. */
  readonly date?: string;
  readonly url: string;
  readonly contents?: readonly FanzineItem[];
}

export interface Fanzine {
  readonly id: string;
  readonly title: string;
  readonly by: string;
  readonly about: string;
  /** Its own home, or the archive that keeps it. */
  readonly home: { readonly label: string; readonly url: string };
  readonly language: string;
  readonly issues: readonly FanzineIssue[];
}

const stories = (...works: readonly (readonly [title: string, by: string])[]): FanzineItem[] => works.map(([title, by]) => [title, by, "Story"]);
const SPAWNINGPOOL = "https://files.spawningpool.net/docs/Tabletop%20Gamez/Vault%202.0/tabletop-gaming-magazines/";
const ARGENT_FIRE = `${SPAWNINGPOOL}Argent%20Fire/`;
const FANZINE_BATTLETEC = `${SPAWNINGPOOL}Battletech%20Magazines/Fanzine%20Battletec/`;

export const FANZINES: readonly Fanzine[] = [
  {
    id: "pride-anthology",
    title: "BattleTech Pride Anthology",
    by: "Battletech Pride Anthology contributors",
    about: "A yearly anthology of LGBTQ stories set in the BattleTech universe, released each Pride Month since 2023. Free from its makers.",
    home: { label: "The Pride Anthology on itch.io", url: "https://prideanthology.itch.io/" },
    language: "English",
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
    issues: [{ name: "Issue 1", date: "June 2026", url: "https://outreach-fanzine.itch.io/outreach-anthology-issue-1" }],
  },
  {
    id: "legionnaire",
    title: "The Legionnaire",
    by: "The Black Pants Legion editors and contributors",
    about: "The fan magazine of the Black Pants Legion, read on its own site.",
    home: { label: "The Legionnaire's site", url: "https://theblackpantslegion.com/the-legionnaire/" },
    language: "English",
    issues: [{ name: "Issue 1", url: "https://theblackpantslegion.com/category/issue-1/" }],
  },
  {
    id: "fanzine-battletech",
    title: "Fanzine Battletech",
    by: "Jeff (editor) and contributors",
    about: "An old fan e-zine, kept online by the Spawningpool file archive.",
    home: { label: "Its folder at the Spawningpool archive", url: FANZINE_BATTLETEC },
    language: "English",
    issues: ["01", "02", "03", "04", "05", "06", "07", "08"].map((n) => ({ name: `Issue ${String(Number(n))}`, url: `${FANZINE_BATTLETEC}Fanzine%20Battletec%20Issue%20${n}.pdf` })),
  },
  {
    id: "argent-fire",
    title: "Argent Fire",
    by: "Armageddon Unlimited / Argent Fire contributors",
    about: "An old community e-zine, kept online by the Spawningpool file archive.",
    home: { label: "Its folder at the Spawningpool archive", url: ARGENT_FIRE },
    language: "English",
    issues: ([[1, 1], [1, 2], [1, 3], [1, 4], [2, 2]] as const).map(([volume, issue]) => ({
      name: `Volume ${String(volume)}, issue ${String(issue)}`,
      url: `${ARGENT_FIRE}AF_Vol${String(volume)}Iss${String(issue)}.pdf`,
    })),
  },
];
