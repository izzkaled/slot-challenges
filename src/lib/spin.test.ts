import { describe, expect, it } from "vitest";
import { REEL_DOMAIN, REEL_SYSTEM, REEL_TECH } from "@/data/reels";
import { createInitialLocks, toggleLock } from "./locks";
import {
  formatChallengeSentence,
  pickIndex,
  resolveSpin,
} from "./spin";
import type { RandomFn, SpinResult } from "@/types";

/** Fixed sequence of [0, 1) values for deterministic picks. */
function sequenceRandom(values: number[]): RandomFn {
  let i = 0;
  return () => {
    if (i >= values.length) {
      throw new Error("sequenceRandom exhausted");
    }
    return values[i++]!;
  };
}

function sampleResult(): SpinResult {
  return {
    domain: REEL_DOMAIN[0],
    system: REEL_SYSTEM[1],
    tech: REEL_TECH[2],
    domainIndex: 0,
    systemIndex: 1,
    techIndex: 2,
  };
}

describe("pickIndex", () => {
  it("maps [0, 1) into a valid index", () => {
    expect(pickIndex(100, () => 0)).toBe(0);
    expect(pickIndex(100, () => 0.999)).toBe(99);
    expect(pickIndex(100, () => 0.5)).toBe(50);
  });

  it("rejects empty arrays and invalid random output", () => {
    expect(() => pickIndex(0, () => 0.1)).toThrow(/length/);
    expect(() => pickIndex(10, () => 1)).toThrow(/\[0, 1\)/);
    expect(() => pickIndex(10, () => -0.01)).toThrow(/\[0, 1\)/);
  });
});

describe("resolveSpin", () => {
  it("rolls all three reels when none are locked", () => {
    // domain/system: uniform. tech: all weight 3 → total 300 → 0.42*300 → index 42
    const result = resolveSpin({
      locks: createInitialLocks(),
      previous: null,
      random: sequenceRandom([0.03, 0.17, 0.42]),
      completedTechIndexes: [],
    });

    expect(result.domainIndex).toBe(3);
    expect(result.systemIndex).toBe(17);
    expect(result.techIndex).toBe(42);
    expect(result.domain).toBe(REEL_DOMAIN[3]);
    expect(result.system).toBe(REEL_SYSTEM[17]);
    expect(result.tech).toBe(REEL_TECH[42]);
  });

  it("biased tech pick prefers incomplete when some skills are done", () => {
    // Mark 0..50 completed. First incomplete is 51 (weight 3).
    // cumulative before 51 = 51*1 = 51; total = 51*1 + 49*3 = 198
    // r such that threshold lands in index 51: need r*198 >= 51 → r >= 51/198
    const completed = Array.from({ length: 51 }, (_, i) => i);
    const result = resolveSpin({
      locks: createInitialLocks(),
      previous: null,
      random: sequenceRandom([0.01, 0.01, 51 / 198]),
      completedTechIndexes: completed,
    });

    expect(result.techIndex).toBe(51);
    expect(result.tech).toBe(REEL_TECH[51]);
  });

  it("keeps locked reels from previous and only rolls unlocked ones", () => {
    const previous = sampleResult();
    const locks = toggleLock(createInitialLocks(), "domain");
    const lockedDomain = toggleLock(locks, "tech");

    const result = resolveSpin({
      locks: lockedDomain,
      previous,
      // only system rolls → one random call
      random: sequenceRandom([0.25]),
    });

    expect(result.domain).toBe(previous.domain);
    expect(result.domainIndex).toBe(previous.domainIndex);
    expect(result.tech).toBe(previous.tech);
    expect(result.techIndex).toBe(previous.techIndex);
    expect(result.systemIndex).toBe(25);
    expect(result.system).toBe(REEL_SYSTEM[25]);
  });

  it("throws if a reel is locked without a previous result", () => {
    const locks = toggleLock(createInitialLocks(), "system");
    expect(() =>
      resolveSpin({
        locks,
        previous: null,
        random: sequenceRandom([0.1, 0.2, 0.3]),
      }),
    ).toThrow(/previous SpinResult/);
  });

  it("formatChallengeSentence combines Arabic + English tech term", () => {
    const sentence = formatChallengeSentence(sampleResult());
    expect(sentence).toContain(REEL_DOMAIN[0]);
    expect(sentence).toContain(REEL_SYSTEM[1]);
    expect(sentence).toContain(REEL_TECH[2]);
    expect(sentence.startsWith("صمم نظام")).toBe(true);
  });
});
