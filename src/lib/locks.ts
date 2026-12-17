import type { LockState, ReelId } from "@/types";

export const REEL_IDS: readonly ReelId[] = ["domain", "system", "tech"];

/** All reels start unlocked. */
export function createInitialLocks(): LockState {
  return {
    domain: false,
    system: false,
    tech: false,
  };
}

/** Returns a new lock map with one reel toggled (immutable). */
export function toggleLock(locks: LockState, reel: ReelId): LockState {
  return {
    ...locks,
    [reel]: !locks[reel],
  };
}

export function areAllLocked(locks: LockState): boolean {
  return locks.domain && locks.system && locks.tech;
}

export function countLocked(locks: LockState): number {
  return REEL_IDS.filter((id) => locks[id]).length;
}

/**
 * Spin is blocked while a spin is in progress, or when every reel is locked
 * (nothing left to re-roll).
 */
export function canSpin(options: {
  locks: LockState;
  isSpinning: boolean;
}): boolean {
  if (options.isSpinning) return false;
  if (areAllLocked(options.locks)) return false;
  return true;
}

/**
 * Locks only make sense after a result exists; toggling mid-spin is disallowed
 * so the UI and pure logic stay aligned.
 */
export function canToggleLock(options: {
  isSpinning: boolean;
  hasResult: boolean;
}): boolean {
  return !options.isSpinning && options.hasResult;
}
