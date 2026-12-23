// A link to a sheet, card or editor page of a Solaris7 design that Mordel serves now (data/solaris7-mordel.ts) opens our import of it: the app has no sheet of it any more.
import { createElement } from "react";
import type { ComponentType } from "react";
import { Navigate, useSearchParams } from "react-router";

type Page = { default: ComponentType };

/** A page's loader that sends such a link on. The list is read only for a link that names a Solaris7 design. */
export const orServed = (load: () => Promise<Page>) => async (): Promise<Page> => {
  const page = await load();
  const { mordelRefImport, servedOf } = await import("../data/solaris7-mordel");
  return {
    default: function OrServed() {
      const [params] = useSearchParams();
      const served = servedOf(params.get("c") ?? "") ?? servedOf(params.get("id") ?? "");
      return served === undefined ? createElement(page.default) : createElement(Navigate, { to: mordelRefImport(served.ref), replace: true });
    },
  };
};
