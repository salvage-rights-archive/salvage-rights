// The parts of a page, one shown at a time. The choice is in the address, so Back returns to it and a link can open any part. Every part stays on the
// page while another is shown, so nothing typed is lost. An old link to a place on the page (#...) opens the part that has it.
import { Children, isValidElement, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { useLocation, useSearchParams } from "react-router";
import { useWide } from "./useWide";
import "./page-tabs.scss";

const MOST_ON_A_PHONE = 4;

/** Opens a part of this page from a button elsewhere on it, and puts the reader in the field named. */
export function useOpenPart(param = "tab"): (part: string, field?: string) => void {
  const [, setParams] = useSearchParams();
  const { state } = useLocation() as { state: unknown };
  return (part, field) => {
    void setParams(
      (now) => {
        const after = new URLSearchParams(now);
        after.set(param, part);
        return after;
      },
      { replace: true, state },
    );
    if (field !== undefined)
      setTimeout(() => {
        document.getElementById(field)?.focus();
      });
  };
}

interface PartProps {
  readonly id: string;
  readonly name: string;
  readonly count?: number;
  readonly children: ReactNode;
}
/** One part of a page. PageTabs draws its tab and shows or hides it. */
export function PagePart({ children }: PartProps) {
  return children;
}

interface Props {
  readonly label: string;
  /** The address's word for the choice, where a page has more than one row of tabs. */
  readonly param?: string;
  /** The choice is not kept in the address: for a form that asks before the address changes, so that nothing unsaved is lost. */
  readonly local?: boolean;
  /** The part that opens first, where it is not the first one. */
  readonly start?: string | undefined;
  /** Many parts: their names stand in a list beside the part where there is room. */
  readonly side?: boolean;
  /** The parts, each a PagePart. */
  readonly children: ReactNode;
}

export function PageTabs({ label, param = "tab", local = false, start, side = false, children }: Props) {
  const parts = Children.toArray(children).flatMap((child) => (isValidElement<PartProps>(child) && child.type === PagePart ? [{ ...child.props, content: child }] : []));
  const id = useId();
  const wide = useWide();
  const box = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();
  const [params] = useSearchParams();
  const [linked, setLinked] = useState<string | undefined>(start);
  const [landed, setLanded] = useState("");
  const chosen = parts.find((part) => !local && part.id === params.get(param)) ?? parts.find((part) => part.id === linked) ?? parts[0];

  useEffect(() => {
    if (hash === "") return;
    const place = document.getElementById(decodeURIComponent(hash.slice(1)));
    const part = place?.closest<HTMLElement>("[data-part]");
    if (part === undefined || part === null || box.current?.contains(part) !== true) return;
    setLinked(part.dataset["part"]);
    setLanded(hash);
  }, [hash]);
  // Only once the part is on show can the reader be taken to the place in it.
  useEffect(() => {
    if (landed === "") return;
    const place = document.getElementById(decodeURIComponent(landed.slice(1)));
    if (typeof place?.scrollIntoView === "function") place.scrollIntoView();
  }, [landed]);

  const open = useOpenPart(param);
  const choose = local ? setLinked : open;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = parts.findIndex((part) => part.id === chosen?.id);
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: parts.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = parts[(to + parts.length) % parts.length];
    if (next === undefined) return;
    choose(next.id);
    document.getElementById(`${id}-tab-${next.id}`)?.focus();
  };

  // More names than a phone has room for are a picker there.
  const picker = !wide && parts.length > MOST_ON_A_PHONE;
  const name = (part: { name: string; count?: number }): string => (part.count === undefined ? part.name : `${part.name} (${part.count.toLocaleString("en-US")})`);
  return (
    <div className={side ? "bt-tabs bt-tabs--side" : "bt-tabs"} ref={box}>
      {picker ? (
        <div className="bt-tabs__picker">
          <label htmlFor={`${id}-pick`}>{label}</label>
          <select id={`${id}-pick`} value={chosen?.id ?? ""} onChange={(event) => { choose(event.target.value); }}>
            {parts.map((part) => (
              <option key={part.id} value={part.id}>
                {name(part)}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="bt-tabs__tabs" role="tablist" aria-label={label} aria-orientation={side ? "vertical" : "horizontal"} onKeyDown={onKeyDown}>
          {parts.map((part) => {
            const on = part.id === chosen?.id;
            return (
              <button key={part.id} type="button" role="tab" id={`${id}-tab-${part.id}`} aria-controls={`${id}-part-${part.id}`} aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => { choose(part.id); }}>
                {part.name}
                {part.count !== undefined && <span> {part.count.toLocaleString("en-US")}</span>}
              </button>
            );
          })}
        </div>
      )}
      {parts.map((part) => (
        <div key={part.id} className="bt-tabs__part" id={`${id}-part-${part.id}`} {...(picker ? {} : { role: "tabpanel", "aria-labelledby": `${id}-tab-${part.id}` })} data-part={part.id} hidden={part.id !== chosen?.id}>
          {part.content}
        </div>
      ))}
    </div>
  );
}
