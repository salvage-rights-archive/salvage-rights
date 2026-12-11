// One saved character's record sheet, with a short bar above it that is not printed.
import { useMemo } from "react";
import { Link } from "react-router";
import { build } from "../../rpg/engine/build";
import CharacterLoader from "./CharacterLoader";
import type { LoadedCharacter } from "./CharacterLoader";
import CharacterSheet from "./CharacterSheet";
import { characterHref, rpgBookHref } from "./routes";
import { characterName } from "./storage";

function Sheet({ character, module }: LoadedCharacter) {
  const built = useMemo(() => build(character, module), [character, module]);
  const errors = built.findings.filter((f) => f.level === "error").length;
  return (
    <div className="sr-page bt-sheetpage rpg-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${characterName(character)} record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={rpgBookHref(character.edition)}>
            <span aria-hidden="true">&larr; </span>Your characters
          </Link>
          <Link className="bt-button bt-button--secondary" to={characterHref(character.edition, character.id)}>
            Edit
          </Link>
          <button type="button" className="bt-button" onClick={() => { window.print(); }}>
            Print
          </button>
        </div>
        <p className="bt-hint">Prints on one page, Letter or A4. In the print dialog, turn off headers and footers.</p>
        {errors > 0 && <p role="status">{`This character has ${String(errors)} rules ${errors === 1 ? "error" : "errors"}. The sheet shows it as saved.`}</p>}
      </div>
      <CharacterSheet built={built} />
    </div>
  );
}

export default function CharacterSheetPage() {
  return <CharacterLoader>{(loaded) => <Sheet {...loaded} />}</CharacterLoader>;
}
