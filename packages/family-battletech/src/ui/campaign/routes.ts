// Where the campaign pages live: the routes of the Campaign play game (src/index.ts). Every link to them is built here.
export const CAMPAIGN_BASE = "/battletech/campaign-play";
export const CAMPAIGN_HOME = `${CAMPAIGN_BASE}/home`;
export const AS_CAMPAIGNS = `${CAMPAIGN_BASE}/alpha-strike`;
export const AS_CAMPAIGN = `${CAMPAIGN_BASE}/alpha-strike/campaign`;
export const asCampaignHref = (id: string): string => `${AS_CAMPAIGN}?id=${encodeURIComponent(id)}`;
