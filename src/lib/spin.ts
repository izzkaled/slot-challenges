import {
  REEL_DOMAIN,
  REEL_SYSTEM,
  REEL_TECH,
  type Domain,
  type SystemType,
  type TechChallenge,
} from "@/data/reels";
import type { LockState, RandomFn, ReelId, SpinResult } from "@/types";
import { buildTechWeights, pickWeightedIndex } from "./weightedRandom";

const DEFAULT_RANDOM: RandomFn = () => Math.random();

/** Pick a uniform index in `[0, length)`. */
export function pickIndex(
  length: number,
  random: RandomFn = DEFAULT_RANDOM,
): number {
  if (length <= 0) {
    throw new Error("pickIndex requires length > 0");
  }
  const r = random();
  if (r < 0 || r >= 1) {
    throw new Error("random() must return a value in [0, 1)");
  }
  return Math.min(length - 1, Math.floor(r * length));
}

function requirePrevious(
  previous: SpinResult | null,
  reel: ReelId,
): SpinResult {
  if (!previous) {
    throw new Error(
      `Cannot keep locked reel "${reel}" without a previous SpinResult`,
    );
  }
  return previous;
}

/**
 * Compute the next spin outcome before animation.
 * Locked reels reuse `previous`; unlocked reels roll with `random`.
 * Tech reel uses weighted odds favoring incomplete skills.
 */
export function resolveSpin(options: {
  locks: LockState;
  previous: SpinResult | null;
  random?: RandomFn;
  completedTechIndexes?: readonly number[];
}): SpinResult {
  const random = options.random ?? DEFAULT_RANDOM;
  const { locks, previous } = options;
  const completedTechIndexes = options.completedTechIndexes ?? [];

  let domainIndex: number;
  let systemIndex: number;
  let techIndex: number;
  let domain: Domain;
  let system: SystemType;
  let tech: TechChallenge;

  if (locks.domain) {
    const prev = requirePrevious(previous, "domain");
    domainIndex = prev.domainIndex;
    domain = prev.domain;
  } else {
    domainIndex = pickIndex(REEL_DOMAIN.length, random);
    domain = REEL_DOMAIN[domainIndex];
  }

  if (locks.system) {
    const prev = requirePrevious(previous, "system");
    systemIndex = prev.systemIndex;
    system = prev.system;
  } else {
    systemIndex = pickIndex(REEL_SYSTEM.length, random);
    system = REEL_SYSTEM[systemIndex];
  }

  if (locks.tech) {
    const prev = requirePrevious(previous, "tech");
    techIndex = prev.techIndex;
    tech = prev.tech;
  } else {
    const weights = buildTechWeights(REEL_TECH.length, completedTechIndexes);
    techIndex = pickWeightedIndex(weights, random);
    tech = REEL_TECH[techIndex];
  }

  return {
    domain,
    system,
    tech,
    domainIndex,
    systemIndex,
    techIndex,
  };
}

/** Build a challenge sentence from a resolved spin (Arabic + English tech term). */
export function formatChallengeSentence(result: SpinResult): string {
  return `صمم نظام ${result.system} لمجال ${result.domain} مع ${result.tech}`;
}
