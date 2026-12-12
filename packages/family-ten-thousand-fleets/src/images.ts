import type { ImageCredit } from "@salvage-rights/shared";
import keyArt from "../content/key-art.webp";
import roleplayIcon from "../content/roleplay-icon.webp";
import tacticalisIcon from "../content/tacticalis-icon.webp";

// Every picture made with a tool has one entry here; the crest in ../content is David Niemitz's own and is not listed. The
// Images page (About) lists the entries, and the alt text and the manifest's artwork are made from them. Terms:
// ../content/NOTICE.md.

const MADE_BY = "Salvage Rights Archive Team";
const TOOL = "DeviantArt DreamUp";
const NOT_HIS = "Not David Niemitz's artwork.";

export const TEN_THOUSAND_FLEETS_IMAGES: ImageCredit[] = [
  {
    id: "key-art",
    title: "Ten Thousand Fleets key art",
    file: "key-art.webp",
    src: keyArt,
    alt: "A lone 'Mech stands on a jungle cliff above a misty city and a tower, while spacecraft fight in the sky.",
    appears: "The Ten Thousand Fleets tile on the landing page, and the top of the Tacticalis home page.",
    madeBy: MADE_BY,
    tool: TOOL,
    made: "on or before 2026-11-29",
    prompt:
      "Wide sci-fi banner illustration, lone sleek black and crimson combat mech standing on a misty jungle cliff overlooking an orbital space elevator and thousands of distant imperial starships in a starry nebula, dramatic rim lighting, epic space opera concept art, high contrast, rich atmospheric depth, digital painting",
    note: NOT_HIS,
  },
  {
    id: "tacticalis-icon",
    title: "Tacticalis icon",
    file: "tacticalis-icon.webp",
    src: tacticalisIcon,
    alt: "",
    appears: "Beside Tacticalis in the Ten Thousand Fleets tile on the landing page.",
    madeBy: MADE_BY,
    tool: TOOL,
    made: "2026-11-30",
    prompt:
      "Square sci-fi icon, close crop of the head and shoulder of a sleek black and crimson humanoid war machine standing on a misty jungle cliff, glowing cyan cockpit visor, distant orbital space elevator and tiny starships in a starry sky behind, dramatic rim lighting, high-contrast cinematic space-opera concept art, digital painting, dark background, no text, no logo",
    note: `Cropped and resized to 128 pixels. ${NOT_HIS}`,
  },
  {
    id: "roleplay-icon",
    title: "Roleplay icon",
    file: "roleplay-icon.webp",
    src: roleplayIcon,
    alt: "",
    appears: "Beside Roleplay in the Ten Thousand Fleets tile on the landing page.",
    madeBy: MADE_BY,
    tool: TOOL,
    made: "2026-11-30",
    prompt:
      "Square sci-fi icon, close portrait of a rugged starship crew member in a worn flight jacket with a patched shoulder, short hair and a data slate, warm cockpit light on the face, misty orbital station and starship hull blurred behind, cinematic space-opera concept art, digital painting, rich contrast, no text, no logo",
    note: `Cropped and resized to 128 pixels. ${NOT_HIS}`,
  },
];

/** An entry of the list, with its `src` (every picture here has one). */
export function tenThousandFleetsImage(id: string): ImageCredit & { src: string } {
  const image = TEN_THOUSAND_FLEETS_IMAGES.find((entry) => entry.id === id);
  if (image?.src === undefined) throw new Error(`The Ten Thousand Fleets image list has no picture "${id}"`);
  return { ...image, src: image.src };
}
