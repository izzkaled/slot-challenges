import { describe, expect, it } from "vitest";
import { REEL_DOMAIN } from "@/data/reels";
import {
  REEL_STOP_MS,
  buildReelStrip,
  stripOffsetY,
} from "./spinTiming";

describe("spinTiming", () => {
  it("stops reels in ascending order: domain < system < tech", () => {
    expect(REEL_STOP_MS.domain).toBe(1800);
    expect(REEL_STOP_MS.system).toBe(2700);
    expect(REEL_STOP_MS.tech).toBe(3600);
    expect(REEL_STOP_MS.domain).toBeLessThan(REEL_STOP_MS.system);
    expect(REEL_STOP_MS.system).toBeLessThan(REEL_STOP_MS.tech);
  });

  it("buildReelStrip ends on the target word", () => {
    const targetIndex = 42;
    const strip = buildReelStrip(REEL_DOMAIN, targetIndex, 36);
    expect(strip).toHaveLength(36);
    expect(strip.at(-1)).toBe(REEL_DOMAIN[targetIndex]);
  });

  it("stripOffsetY matches last cell position", () => {
    expect(stripOffsetY(36, 112)).toBe(-(35 * 112));
  });
});
