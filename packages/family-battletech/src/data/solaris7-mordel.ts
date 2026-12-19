// The Solaris7 works whose design is on mordel.net too. Checked on 2026-12-18 against Mordel's whole list (57,534 'Mechs, vehicles and ProtoMechs): a design is here only
// where the same person holds it there, and its cost and Battle Value, or its whole build, agree; a design that only shares a name is not. `note` says where the two differ.
// The figures stay on Mordel: the entry links its page and opens our import, which loads it with the player's own key.

export interface MordelRef {
  readonly unitType: "bm" | "cv";
  readonly id: number;
  readonly name: string;
  readonly designer: string;
  readonly note?: string;
}

const OMNI = "The import brings its configurations along.";

/** By `author/work id`. */
export const SOLARIS7_MORDEL: Readonly<Record<string, readonly MordelRef[]>> = {
  "Snowjeepney/francisca": [{ unitType: "bm", id: 5308, name: "Francisca FRC-5A", designer: "Snowjeepney" }],
  "Snowjeepney/marshall-msh-2l": [{ unitType: "bm", id: 6973, name: "Marshall MSH-2L", designer: "Snowjeepney" }],
  "Original_Lucho/painting-the-town-red-blockbuster-bb-001": [{ unitType: "bm", id: 5246, name: "Blockbuster BB-001", designer: "lucho" }],
  "Original_Lucho/another-heavy-battlemech": [
    { unitType: "bm", id: 5319, name: "Hyena HN-001", designer: "lucho" },
    { unitType: "bm", id: 5320, name: "Hyena HN-002", designer: "lucho", note: "A later version: 65 tons on Mordel, 60 tons in the thread." },
  ],
  "Thunder/obsidian-idol": [{ unitType: "bm", id: 38977, name: "Obsidian Idol", designer: "Thunder", note: OMNI }],
  "Thunder/suncrusher": [{ unitType: "bm", id: 39160, name: "Sun Crusher", designer: "Thunder", note: OMNI }],
  "Thunder/omni-vehicles-with-14-tons-of-pod-space": [{ unitType: "cv", id: 1041, name: "Perun", designer: "Thunder", note: OMNI }],
  "Thunder/bolo-fluff": [{ unitType: "cv", id: 883, name: "Bolo", designer: "Thunder", note: `${OMNI} The thread is Thunder's copy of the text written for it there.` }],
  "Thunder/dire-wooly-dire-o": [{ unitType: "bm", id: 40262, name: "Dire Wooly Dire Okami DWDO-2", designer: "Thunder", note: "The thread gives its 200 tons and its name, but no other figures." }],
  "Thunder/nb1-p232": [{ unitType: "bm", id: 54140, name: "OKS Reaper", designer: "Thunder", note: "The same build as the book's OKS-1. A few armor points sit in other places." }],
  "Fabrizo/list-of-other-people-s-designs-i-have-from-the-old-solaris-7": [{ unitType: "bm", id: 55655, name: "Battle Mallet BMT-17", designer: "Thunder" }],
};

export const mordelPage = (ref: MordelRef): string => `https://www.mordel.net/tro.php?a=vt&ut=${ref.unitType}&id=${String(ref.id)}`;
