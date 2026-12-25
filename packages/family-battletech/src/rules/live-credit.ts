// Who designed a unit of a site still online, and where we found it: every such record's note opens with this.
const foundAt = (maker: string, by: string | undefined): string => `${by === undefined ? "Designer unknown. Found at" : `Designed by ${by}, from`} the site ${maker}.`;

export const liveCredit = (maker: string, by: string | undefined): string =>
  `${foundAt(maker, by)} It is still online`;

/** The same of a site that may be gone, with where its story is. */
export const siteCredit = ({ maker, gone }: { readonly maker: string; readonly gone?: true }, by: string | undefined, page: string): string =>
  gone === true ? `${foundAt(maker, by)} The site is gone from the web; a copy of the page: ${page}` : `${liveCredit(maker, by)}, and its story is there: ${page}`;
