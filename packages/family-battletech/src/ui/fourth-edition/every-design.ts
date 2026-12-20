// For the tests of the ready-made lists: one row per design, where a chassis entry shows one model at a time behind its model chooser.
// Each choice is picked in turn and its row copied (without the chooser); the first choice is picked again at the end. Rows that are not chassis
// entries are returned as they are.
import { fireEvent } from "@testing-library/react";

const chooserOf = (row: Element) => row.querySelector<HTMLSelectElement>(":scope > .ft-model select");

export function everyDesign(rows: readonly Element[]): Element[] {
  return rows.flatMap((row) => {
    const select = chooserOf(row);
    if (select === null) return [row];
    const first = select.value;
    const copies = [...select.options].map((option) => {
      fireEvent.change(select, { target: { value: option.value } });
      const copy = row.cloneNode(true) as Element;
      copy.querySelector(".ft-model")?.remove();
      return copy;
    });
    fireEvent.change(select, { target: { value: first } });
    return copies;
  });
}

/** Picks, in its chassis entry, the model whose Add button is named `name`, so the test can press it. */
export function showDesign(container: Element, name: string): void {
  const shown = () => [...container.querySelectorAll("button")].some((button) => button.textContent === name);
  for (const row of container.querySelectorAll("li")) {
    const select = chooserOf(row);
    if (select === null || shown()) continue;
    for (const option of [...select.options]) {
      fireEvent.change(select, { target: { value: option.value } });
      if (shown()) return;
    }
  }
}
