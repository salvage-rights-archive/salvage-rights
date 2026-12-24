// Who designed a unit of a site still online, and where we found it: every such record's note opens with this.
export const liveCredit = (maker: string, by: string | undefined): string =>
  `${by === undefined ? "Designer unknown. Found at" : `Designed by ${by}, from`} the site ${maker}. It is still online`;
