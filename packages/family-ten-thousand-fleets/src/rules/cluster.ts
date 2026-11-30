// Cluster hits. A missile salvo is not one lump: it is a group of warheads, and only some of them may find the
// target. A cluster weapon lists its full-salvo damage and how many cluster groups the salvo carries; after a
// penetrating hit, roll 2D6 on the chart to see how many of those groups land, then split the listed damage across
// them. A cluster of a three-cluster LRM salvo does one point; the full salvo does three. The chart is generated, not
// transcribed, so the table on the rules page and the resolver cannot disagree.
import { roll2D6, type Rng, defaultRng } from "./dice";
import type { Weapon } from "./types";

/** The salvo sizes the chart prints. A weapon with fewer than two clusters is a single hit and does not roll. */
export const CLUSTER_COLUMNS = [2, 3, 4, 5, 6] as const;
export type ClusterSize = (typeof CLUSTER_COLUMNS)[number];

/** The fraction of a salvo that lands, by 2D6 result. */
export const clusterFraction = (roll: number): number => {
  if (roll <= 3) return 1 / 3;
  if (roll <= 5) return 1 / 2;
  if (roll <= 8) return 2 / 3;
  if (roll <= 10) return 5 / 6;
  return 1;
};

/** How many cluster groups land. A hit always lands at least one, and never more than the salvo carries. */
export const clustersHit = (roll: number, clusters: number): number => {
  const size = Math.max(1, Math.floor(clusters));
  if (size === 1) return 1;
  const hits = Math.ceil(size * clusterFraction(roll));
  return Math.min(size, Math.max(1, hits));
};

/** Damage from the groups that landed, rounded up, with a hit always doing at least one point. */
export const clusterStrike = (
  fullDamage: number,
  hits: number,
  clusters: number,
): number => {
  const size = Math.max(1, Math.floor(clusters));
  const landed = Math.min(size, Math.max(1, Math.floor(hits)));
  return Math.max(1, Math.ceil((Math.max(0, fullDamage) * landed) / size));
};

export interface ClusterRow {
  readonly roll: string;
  readonly hits: readonly number[];
}

export const CLUSTER_TABLE: readonly ClusterRow[] = [
  { roll: "2–3", hits: CLUSTER_COLUMNS.map((size) => clustersHit(2, size)) },
  { roll: "4–5", hits: CLUSTER_COLUMNS.map((size) => clustersHit(4, size)) },
  { roll: "6–8", hits: CLUSTER_COLUMNS.map((size) => clustersHit(6, size)) },
  { roll: "9–10", hits: CLUSTER_COLUMNS.map((size) => clustersHit(9, size)) },
  { roll: "11–12", hits: CLUSTER_COLUMNS.map((size) => clustersHit(11, size)) },
];

export interface ClusterResult {
  readonly die: number;
  readonly clusters: number;
  readonly hits: number;
  /** The weapon's listed damage for a full salvo. */
  readonly fullDamage: number;
  /** What this hit actually does. */
  readonly damage: number;
}

/** A weapon worth a cluster roll: a missile salvo or another multi-warhead weapon. */
export const isClusterWeapon = (
  weapon: Weapon,
): weapon is Weapon & { cluster: number } =>
  (weapon.cluster ?? 0) >= 2;

/** Roll the cluster chart for one penetrating hit. */
export const rollCluster = (
  weapon: Weapon & { cluster: number },
  rng: Rng = defaultRng,
): ClusterResult => {
  const die = roll2D6(rng);
  const hits = clustersHit(die, weapon.cluster);
  return {
    die,
    clusters: weapon.cluster,
    hits,
    fullDamage: weapon.damage,
    damage: clusterStrike(weapon.damage, hits, weapon.cluster),
  };
};
