import type { RandomFn } from "@/types";

export const TECH_WEIGHT_INCOMPLETE = 3;
export const TECH_WEIGHT_COMPLETED = 1;

/**
 * Build per-index weights for the tech reel.
 * Incomplete skills are 3× more likely than completed ones.
 */
export function buildTechWeights(
  length: number,
  completedIndexes: readonly number[],
): number[] {
  if (length <= 0) {
    throw new Error("buildTechWeights requires length > 0");
  }

  const completed = new Set(
    completedIndexes.filter((index) => index >= 0 && index < length),
  );

  return Array.from({ length }, (_, index) =>
    completed.has(index) ? TECH_WEIGHT_COMPLETED : TECH_WEIGHT_INCOMPLETE,
  );
}

/** Pick an index using cumulative weights and a [0, 1) random source. */
export function pickWeightedIndex(
  weights: readonly number[],
  random: RandomFn,
): number {
  if (weights.length === 0) {
    throw new Error("pickWeightedIndex requires a non-empty weights array");
  }

  let total = 0;
  for (const weight of weights) {
    if (weight < 0 || !Number.isFinite(weight)) {
      throw new Error("weights must be finite and >= 0");
    }
    total += weight;
  }

  if (total <= 0) {
    throw new Error("total weight must be > 0");
  }

  const r = random();
  if (r < 0 || r >= 1) {
    throw new Error("random() must return a value in [0, 1)");
  }

  let threshold = r * total;
  for (let index = 0; index < weights.length; index++) {
    threshold -= weights[index]!;
    if (threshold < 0) {
      return index;
    }
  }

  return weights.length - 1;
}
