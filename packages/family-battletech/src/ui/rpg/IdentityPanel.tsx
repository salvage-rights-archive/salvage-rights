// Who the character is, and the sheet's free-text boxes. The fields and boxes are the ones the edition declares.
import { useId } from "react";
import type { Built } from "../../rpg/engine/build";
import { setBook } from "./picks";
import type { Edit } from "./steps/common";

const MAX_FIELD = 80;
const MAX_BOX = 4000;

export default function IdentityPanel({ built, edit }: { built: Built; edit: Edit }) {
  const prefix = useId();
  const { character, module } = built;
  const boxes = module.sheet.pages.flatMap((p) => p.blocks).flatMap((b) => (b.kind === "box" ? [b] : []));
  const extraBooks = Object.entries(module.books).filter(([, def]) => def.core !== true);
  return (
    <>
      {extraBooks.length > 0 && (
        <fieldset className="rpg-fields">
          <legend>Books in use</legend>
          <p className="bt-hint">The core book is always in use. A book put in use here opens its archetypes, skills, packages and advantages.</p>
          {extraBooks.map(([id, def]) => (
            <label key={id} className="bt-check">
              <input
                type="checkbox"
                checked={character.books.includes(id)}
                onChange={(event) => {
                  const on = event.target.checked;
                  edit((c) => { setBook(c, id, on); }, `book-${id}`);
                }}
              />
              {def.title}
            </label>
          ))}
        </fieldset>
      )}
      {module.identity.map((field) => (
        <div key={field.id} className="bt-field">
          <label htmlFor={`${prefix}-${field.id}`}>{field.label}</label>
          <input
            id={`${prefix}-${field.id}`}
            type="text"
            maxLength={MAX_FIELD}
            value={character.identity[field.id] ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              edit((c) => {
                c.identity[field.id] = value;
              }, `identity-${field.id}`);
            }}
          />
        </div>
      ))}
      {boxes.map((box) => (
        <div key={box.id} className="bt-field">
          <label htmlFor={`${prefix}-box-${box.id}`}>{box.label}</label>
          <textarea
            id={`${prefix}-box-${box.id}`}
            rows={4}
            maxLength={MAX_BOX}
            value={character.boxes[box.id] ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              edit((c) => {
                c.boxes[box.id] = value;
              }, `box-${box.id}`);
            }}
          />
        </div>
      ))}
    </>
  );
}
