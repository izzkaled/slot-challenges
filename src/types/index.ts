import type { Domain, SystemType, TechChallenge } from "@/data/reels";

/** Identifiers for the three slot reels. */
export type ReelId = "domain" | "system" | "tech";

/** Which reels are locked and must keep their previous value. */
export type LockState = Record<ReelId, boolean>;

/** One fully resolved spin — computed before any animation starts. */
export interface SpinResult {
  domain: Domain;
  system: SystemType;
  tech: TechChallenge;
  domainIndex: number;
  systemIndex: number;
  techIndex: number;
}

/** Injected RNG in [0, 1) so tests stay deterministic. */
export type RandomFn = () => number;
