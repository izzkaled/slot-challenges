import { describe, expect, it } from "vitest";
import {
  areAllLocked,
  canSpin,
  canToggleLock,
  countLocked,
  createInitialLocks,
  toggleLock,
} from "./locks";

describe("locks", () => {
  it("starts with every reel unlocked", () => {
    const locks = createInitialLocks();
    expect(locks).toEqual({ domain: false, system: false, tech: false });
    expect(areAllLocked(locks)).toBe(false);
    expect(countLocked(locks)).toBe(0);
  });

  it("toggleLock flips one reel without mutating the original", () => {
    const initial = createInitialLocks();
    const next = toggleLock(initial, "system");

    expect(initial.system).toBe(false);
    expect(next.system).toBe(true);
    expect(next.domain).toBe(false);
    expect(next.tech).toBe(false);

    const unlocked = toggleLock(next, "system");
    expect(unlocked.system).toBe(false);
  });

  it("areAllLocked is true only when all three are locked", () => {
    let locks = createInitialLocks();
    locks = toggleLock(locks, "domain");
    locks = toggleLock(locks, "system");
    expect(areAllLocked(locks)).toBe(false);

    locks = toggleLock(locks, "tech");
    expect(areAllLocked(locks)).toBe(true);
    expect(countLocked(locks)).toBe(3);
  });

  it("canSpin is false while spinning", () => {
    expect(
      canSpin({ locks: createInitialLocks(), isSpinning: true }),
    ).toBe(false);
  });

  it("canSpin is false when all reels are locked", () => {
    const locks = {
      domain: true,
      system: true,
      tech: true,
    };
    expect(canSpin({ locks, isSpinning: false })).toBe(false);
  });

  it("canSpin is true when idle and at least one reel is unlocked", () => {
    const locks = toggleLock(createInitialLocks(), "domain");
    expect(canSpin({ locks, isSpinning: false })).toBe(true);
    expect(canSpin({ locks: createInitialLocks(), isSpinning: false })).toBe(
      true,
    );
  });

  it("canToggleLock requires a result and no active spin", () => {
    expect(canToggleLock({ isSpinning: false, hasResult: true })).toBe(true);
    expect(canToggleLock({ isSpinning: true, hasResult: true })).toBe(false);
    expect(canToggleLock({ isSpinning: false, hasResult: false })).toBe(false);
  });
});
