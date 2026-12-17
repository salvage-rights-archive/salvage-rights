// What the Alpha Strike campaign pages keep: one record per campaign under `as-campaign:` in the family store, and the force and table the
// campaign sets up for its scenarios. A saved campaign that cannot be read is listed with its raw value, never thrown or dropped.
import { openStore } from "@salvage-rights/shared";
import type { Store } from "@salvage-rights/shared";
import { campaignForceId, isAsCampaign } from "../../rules/as-campaign";
import type { AsCampaign } from "../../rules/as-campaign";
import type { AsForce } from "../../rules/as-force";
import { isTable } from "../../rules/as-table";
import type { TableState } from "../../rules/as-table";
import { withoutSample } from "../../rules/aces-samples";
import type { AsUnit } from "../../rules/as-unit";
import { isAsUnit, openAsStorage } from "../as/storage";
import { downloadJson } from "../storage";

const PREFIX = "as-campaign:";
const tableKey = (forceId: string): string => `as-table:${forceId}`;

export interface AsCampaignEntry {
  id: string;
  campaign?: AsCampaign;
  unreadable?: string;
  savedAt?: string;
}

export interface AsCampaignStorage {
  persistent: boolean;
  list(): Promise<AsCampaignEntry[]>;
  get(id: string): Promise<AsCampaignEntry | undefined>;
  save(campaign: AsCampaign): Promise<void>;
  raw(id: string): Promise<unknown>;
  /** Deletes the campaign with the force and table it set up for its scenarios. */
  remove(id: string): Promise<void>;
  /** Puts the scenario's force and table where the Alpha Strike table page reads them. */
  field(force: AsForce, table: TableState): Promise<void>;
  /** The table of the scenario being fought, as it stands. */
  table(campaign: AsCampaign): Promise<TableState | undefined>;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function entryOf(id: string, stored: unknown): AsCampaignEntry {
  if (!isObject(stored)) return { id, unreadable: "This saved campaign is not in a form the app understands." };
  const savedAt = typeof stored.savedAt === "string" ? stored.savedAt : undefined;
  if (!isAsCampaign(stored.campaign)) return { id, savedAt, unreadable: "This saved campaign is incomplete or from a different version." };
  return { id, campaign: stored.campaign, savedAt };
}

export async function openAsCampaignStorage(): Promise<AsCampaignStorage> {
  const store: Store = await openStore("battletech");
  const units = await openAsStorage();
  return {
    persistent: store.persistent,
    list: async () => {
      const keys = (await store.keys()).filter((k) => k.startsWith(PREFIX));
      const entries = await Promise.all(keys.map(async (k) => entryOf(k.slice(PREFIX.length), await store.get<unknown>(k))));
      return entries.sort((a, b) => (b.savedAt ?? "").localeCompare(a.savedAt ?? ""));
    },
    get: async (id) => {
      const stored = await store.get<unknown>(PREFIX + id);
      return stored === undefined ? undefined : entryOf(id, stored);
    },
    save: (campaign) => (isAsCampaign(campaign) ? store.set(PREFIX + campaign.id, { campaign, savedAt: new Date().toISOString() }) : Promise.reject(new Error("This campaign is incomplete and cannot be saved."))),
    raw: (id) => store.get<unknown>(PREFIX + id),
    remove: async (id) => {
      await store.delete(PREFIX + id);
      const forceId = campaignForceId({ id });
      await store.delete(tableKey(forceId));
      await units.removeForce(forceId);
    },
    field: async (force, table) => {
      await units.saveForce(force);
      await store.set(tableKey(force.id), table);
    },
    table: async (campaign) => {
      const saved = await store.get<unknown>(tableKey(campaignForceId(campaign)));
      return isTable(saved) ? saved : undefined;
    },
  };
}

// ---- The campaign file -----------------------------------------------------------------------------------------------------

/** Hands a campaign, with the saved units it names, to the browser as a file. */
export function downloadAsCampaign(campaign: AsCampaign, roster: readonly AsUnit[]): void {
  const named = new Set([...campaign.units, ...campaign.arrivals.flatMap((a) => (a.kind === "unit" ? [a.unit] : []))].map((u) => u.unitId));
  const base = campaign.name.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  downloadJson(`${base || "campaign"}.as-campaign.json`, { app: "salvage-rights", kind: "as-campaign", version: 1, campaign, units: roster.filter((u) => named.has(u.id)) });
}

export function readAsCampaignFile(file: unknown): { ok: true; campaign: AsCampaign; units: AsUnit[] } | { ok: false; message: string } {
  if (!isObject(file) || file.app !== "salvage-rights") return { ok: false, message: "This file was not made by Salvage Rights." };
  if (file.kind !== "as-campaign") return { ok: false, message: "This file does not hold an Alpha Strike campaign." };
  if (file.version !== 1) return { ok: false, message: "This file is from a version this app cannot read." };
  if (!isAsCampaign(file.campaign) || !Array.isArray(file.units) || !file.units.every(isAsUnit)) return { ok: false, message: "The campaign in this file is incomplete or damaged." };
  return { ok: true, campaign: file.campaign, units: file.units.map((u) => withoutSample(u)) };
}
