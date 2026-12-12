import type { ImageCredit } from "@salvage-rights/shared";

const MADE_BY = "Salvage Rights team";
const TOOL = "Nano Banana 2";
const MADE = "2026-11-24";

/**
 * The site's own pictures, for the Images page; each family lists its own on its manifest. `base` is the site's base path
 * (the build's `BASE_URL`), where the files in `public` are served. Terms: ../CREDITS.md.
 */
export function siteImages(base: string): ImageCredit[] {
  return [
    {
      id: "site-icon",
      title: "Site icon",
      file: "icon-512.png",
      src: `${base}icon-512.png`,
      alt: "An orange emblem of a robot's head and shoulders between a wrench and a crane hook, on a dark grey ground.",
      appears: "The browser tab and bookmarks, and the icon of the installed app.",
      madeBy: MADE_BY,
      tool: TOOL,
      made: MADE,
      prompt:
        "Site icon and logo mark: a simple emblem that reads at 32 px, such as a crane hook, a salvage tag or a wrench over a 'Mech silhouette. Flat, two or three colours, no fine detail. The site currently has no icon of its own.",
      note: "Cropped and resized for favicon-32.png, apple-touch-icon.png and icon-512.png; icon-192.png and icon-maskable-512.png are the same design at other sizes.",
    },
    {
      id: "share-card",
      title: "Share card",
      file: ".github/social-preview.jpg",
      alt: "A dusk battlefield where crews with cutting torches strip fallen walking war machines beside a crane, under the words Salvage Rights.",
      appears: "The preview card shown when the link to the repository on GitHub is shared. It is not part of the app.",
      madeBy: MADE_BY,
      tool: TOOL,
      made: MADE,
      prompt:
        "I am going to tell what I need the image for... GitHub social preview: the card shown when the repository link is shared. 1280×640, with the main subject in the middle and room for the project name. A wider cut of the salvage yard would do.",
      note: "The generated title was painted out and the project name and tagline were set in its place; resized to 1280 by 640.",
    },
  ];
}
