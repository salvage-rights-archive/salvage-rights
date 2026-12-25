// What a page is asked for, kept in its address: the words in the search box ("q"), the filters, the page of the list.
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigationType, useSearchParams } from "react-router";

export interface AddressSearch {
  readonly params: URLSearchParams;
  /** The text of the search box. The address follows it a moment later, so a box that shows the address loses letters typed fast. */
  readonly text: string;
  /** Puts these in the address; an empty value leaves it. */
  readonly set: (changes: Readonly<Record<string, string>>) => void;
}

export function useAddressSearch(): AddressSearch {
  const [params, setParams] = useSearchParams();
  const { key } = useLocation();
  const how = useNavigationType();
  const [text, setText] = useState(params.get("q") ?? "");
  // A link or the Back button to this same page brings its own words. Our own changes are the ones that replace the address.
  const [seen, setSeen] = useState(key);
  if (key !== seen) {
    setSeen(key);
    if (how !== "REPLACE") setText(params.get("q") ?? "");
  }
  // Of two quick changes the second starts from the first, not from an address that is not there yet.
  const wanted = useRef(params);
  useEffect(() => {
    if (how !== "REPLACE") wanted.current = params;
  }, [params, how]);

  const set = (changes: Readonly<Record<string, string>>) => {
    const next = new URLSearchParams(wanted.current);
    for (const [name, value] of Object.entries(changes)) {
      if (value === "") next.delete(name);
      else next.set(name, value);
    }
    wanted.current = next;
    if (changes.q !== undefined) setText(changes.q);
    void setParams(next, { replace: true });
  };
  return { params, text, set };
}
