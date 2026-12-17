import { describe, expect, it } from "vitest";
import { REEL_DOMAIN, REEL_SYSTEM, REEL_TECH, REELS } from "./reels";

function assertUniqueLength100(
  reelName: string,
  items: readonly string[],
): void {
  expect(items, `${reelName} should have 100 items`).toHaveLength(100);

  const unique = new Set(items);
  expect(
    unique.size,
    `${reelName} should have no duplicates (found ${items.length - unique.size})`,
  ).toBe(items.length);

  for (const item of items) {
    expect(item.trim().length, `${reelName} has an empty entry`).toBeGreaterThan(
      0,
    );
  }
}

describe("reel word banks", () => {
  it("REEL_DOMAIN has 100 unique non-empty entries", () => {
    assertUniqueLength100("REEL_DOMAIN", REEL_DOMAIN);
  });

  it("REEL_SYSTEM has 100 unique non-empty entries", () => {
    assertUniqueLength100("REEL_SYSTEM", REEL_SYSTEM);
  });

  it("REEL_TECH has 100 unique non-empty entries", () => {
    assertUniqueLength100("REEL_TECH", REEL_TECH);
  });

  it("REELS exposes all three banks", () => {
    expect(Object.keys(REELS).sort()).toEqual(["domain", "system", "tech"]);
    expect(REELS.domain).toBe(REEL_DOMAIN);
    expect(REELS.system).toBe(REEL_SYSTEM);
    expect(REELS.tech).toBe(REEL_TECH);
  });
});
