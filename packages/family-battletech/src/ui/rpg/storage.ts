// Saved RPG characters (see ../unitStorage.ts): kept under `rpg:` in the family store, with a file of kind `rpg-character` whose record
// is its `character` field (rpg/engine/character.ts). A saved one is read leniently, so keys this version does not know are kept.
import { readCharacter } from "../../rpg/engine/character";
import type { Character } from "../../rpg/engine/character";
import { unitStore } from "../unitStorage";
import type { UnitEntry, UnitStorage } from "../unitStorage";

export type CharacterEntry = UnitEntry<Character>;
export type CharacterStorage = UnitStorage<Character>;

/** The largest character file read, in bytes. A character is a few kilobytes of choices and notes. */
export const MAX_CHARACTER_FILE_BYTES = 1024 * 1024;

export const { download: downloadCharacter, open: openCharacterStorage, toFile: toCharacterFile, fromFile: fromCharacterFile } = unitStore<Character, "rpg">({
  kind: "rpg",
  fileKind: "rpg-character",
  fileField: "character",
  withDefaults: readCharacter,
  aUnit: "a character",
  saved: "character",
  fileName: "character",
  extension: "character",
  nameOf: (c) => c.identity.name,
  pictures: false,
});

export const characterName = (c: Character): string => c.identity.name.trim() || "Unnamed character";
