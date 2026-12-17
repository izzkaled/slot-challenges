import { describe, expect, it } from "vitest";
import { REEL_TECH } from "@/data/reels";
import {
  TECH_WEIGHT_COMPLETED,
  TECH_WEIGHT_INCOMPLETE,
  buildTechWeights,
  pickWeightedIndex,
} from "./weightedRandom";

describe("buildTechWeights", () => {
  it("marks completed indexes with weight 1 and others with weight 3", () => {
    const weights = buildTechWeights(5, [1, 4]);
    expect(weights).toEqual([
      TECH_WEIGHT_INCOMPLETE,
      TECH_WEIGHT_COMPLETED,
      TECH_WEIGHT_INCOMPLETE,
      TECH_WEIGHT_INCOMPLETE,
      TECH_WEIGHT_COMPLETED,
    ]);
  });

  it("ignores out-of-range completed indexes", () => {
    const weights = buildTechWeights(3, [-1, 99]);
    expect(weights).toEqual([
      TECH_WEIGHT_INCOMPLETE,
      TECH_WEIGHT_INCOMPLETE,
      TECH_WEIGHT_INCOMPLETE,
    ]);
  });
});

describe("pickWeightedIndex", () => {
  it("maps [0,1) through cumulative weights deterministically", () => {
    // weights: idx0=1, idx1=3 → total 4
    const weights = [TECH_WEIGHT_COMPLETED, TECH_WEIGHT_INCOMPLETE];

    expect(pickWeightedIndex(weights, () => 0)).toBe(0);
    expect(pickWeightedIndex(weights, () => 0.249)).toBe(0); // < 1/4
    expect(pickWeightedIndex(weights, () => 0.25)).toBe(1); // start of weight-3 band
    expect(pickWeightedIndex(weights, () => 0.999)).toBe(1);
  });

  it("proves incomplete weight 3 vs completed weight 1 over many rolls", () => {
    // Two-slot bag mirrors the product rule without 100-way noise.
    const weights = [TECH_WEIGHT_COMPLETED, TECH_WEIGHT_INCOMPLETE];
    let completedHits = 0;
    let incompleteHits = 0;

    let seed = 42;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0x100000000;
    };

    const samples = 40_000;
    for (let i = 0; i < samples; i++) {
      const index = pickWeightedIndex(weights, random);
      if (index === 0) completedHits += 1;
      else incompleteHits += 1;
    }

    const ratio = incompleteHits / completedHits;
    expect(completedHits + incompleteHits).toBe(samples);
    // Theoretical ratio = 3; tight band with 40k samples.
    expect(ratio).toBeGreaterThan(2.85);
    expect(ratio).toBeLessThan(3.15);
  });

  it("full tech reel uses incomplete weight when nothing is completed", () => {
    const weights = buildTechWeights(REEL_TECH.length, []);
    expect(weights).toHaveLength(100);
    expect(weights.every((w) => w === TECH_WEIGHT_INCOMPLETE)).toBe(true);
  });
});
