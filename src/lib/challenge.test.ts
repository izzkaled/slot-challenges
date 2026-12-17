import { describe, expect, it } from "vitest";
import { REEL_DOMAIN, REEL_SYSTEM, REEL_TECH } from "@/data/reels";
import type { SpinResult } from "@/types";
import {
  CHECKLIST_STEPS,
  GUIDING_QUESTIONS,
  createChallengeFromSpin,
  formatChallengeClipboard,
  levelFromTechIndex,
} from "./challenge";

function sampleSpin(techIndex: number): SpinResult {
  return {
    domain: REEL_DOMAIN[0],
    system: REEL_SYSTEM[0],
    tech: REEL_TECH[techIndex],
    domainIndex: 0,
    systemIndex: 0,
    techIndex,
  };
}

describe("challenge helpers", () => {
  it("maps tech index bands to levels", () => {
    expect(levelFromTechIndex(0)).toBe("beginner");
    expect(levelFromTechIndex(33)).toBe("beginner");
    expect(levelFromTechIndex(34)).toBe("intermediate");
    expect(levelFromTechIndex(66)).toBe("intermediate");
    expect(levelFromTechIndex(67)).toBe("advanced");
    expect(levelFromTechIndex(99)).toBe("advanced");
  });

  it("creates a challenge with a 7-item checklist", () => {
    const challenge = createChallengeFromSpin(sampleSpin(10));
    expect(challenge.sentence).toContain(REEL_DOMAIN[0]);
    expect(challenge.checklist).toHaveLength(CHECKLIST_STEPS.length);
    expect(challenge.checklist.every((item) => item === false)).toBe(true);
    expect(GUIDING_QUESTIONS).toHaveLength(5);
    expect(challenge.saved).toBe(false);
    expect(challenge.completed).toBe(false);
  });

  it("formats clipboard text with level and questions", () => {
    const text = formatChallengeClipboard(
      createChallengeFromSpin(sampleSpin(80)),
    );
    expect(text).toContain("المستوى:");
    expect(text).toContain("أسئلة توجيهية:");
    expect(text).toContain(GUIDING_QUESTIONS[0]);
  });
});
