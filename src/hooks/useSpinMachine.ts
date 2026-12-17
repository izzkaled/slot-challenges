"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  canSpin,
  canToggleLock,
  createInitialLocks,
  toggleLock,
  REEL_IDS,
} from "@/lib/locks";
import { resolveSpin } from "@/lib/spin";
import { REEL_STOP_MS } from "@/lib/spinTiming";
import { useAppStore } from "@/store/useAppStore";
import type { LockState, ReelId, SpinResult } from "@/types";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export type ReelMotionState = "idle" | "spinning" | "settled";

type SpinMachineState = {
  result: SpinResult | null;
  locks: LockState;
  isSpinning: boolean;
  reelMotion: Record<ReelId, ReelMotionState>;
  spinGeneration: number;
};

const IDLE_MOTION: Record<ReelId, ReelMotionState> = {
  domain: "idle",
  system: "idle",
  tech: "idle",
};

function motionForNewSpin(locks: LockState): Record<ReelId, ReelMotionState> {
  return {
    domain: locks.domain ? "settled" : "spinning",
    system: locks.system ? "settled" : "spinning",
    tech: locks.tech ? "settled" : "spinning",
  };
}

function allSettled(motion: Record<ReelId, ReelMotionState>): boolean {
  return (
    motion.domain !== "spinning" &&
    motion.system !== "spinning" &&
    motion.tech !== "spinning"
  );
}

/**
 * Owns spin UI state: resolve outcome first, then drive sequential reel stops.
 */
export function useSpinMachine() {
  const reducedMotion = usePrefersReducedMotion();
  const [state, setState] = useState<SpinMachineState>({
    result: null,
    locks: createInitialLocks(),
    isSpinning: false,
    reelMotion: IDLE_MOTION,
    spinGeneration: 0,
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const markSettled = useCallback((reel: ReelId) => {
    setState((current) => {
      if (!current.isSpinning) return current;
      if (current.reelMotion[reel] !== "spinning") return current;

      const reelMotion = { ...current.reelMotion, [reel]: "settled" as const };
      const done = allSettled(reelMotion);
      return {
        ...current,
        reelMotion,
        isSpinning: done ? false : current.isSpinning,
      };
    });
  }, []);

  // Presentation clock — restarted only when a new spin generation begins.
  useEffect(() => {
    if (!state.isSpinning) return;

    clearTimers();
    for (const reel of REEL_IDS) {
      if (state.reelMotion[reel] !== "spinning") continue;
      const timer = window.setTimeout(() => {
        markSettled(reel);
      }, REEL_STOP_MS[reel]);
      timersRef.current.push(timer);
    }

    return () => clearTimers();
    // reelMotion is read for the spin that just started; do not re-subscribe on settle.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- spinGeneration gates the schedule
  }, [state.isSpinning, state.spinGeneration, clearTimers, markSettled]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const spin = useCallback(() => {
    const current = stateRef.current;
    if (!canSpin({ locks: current.locks, isSpinning: current.isSpinning })) {
      return;
    }

    const next = resolveSpin({
      locks: current.locks,
      previous: current.result,
      completedTechIndexes: useAppStore.getState().completedTechIndexes,
    });

    if (reducedMotion) {
      clearTimers();
      setState({
        ...current,
        result: next,
        isSpinning: false,
        reelMotion: {
          domain: "settled",
          system: "settled",
          tech: "settled",
        },
        spinGeneration: current.spinGeneration + 1,
      });
      return;
    }

    setState({
      ...current,
      result: next,
      isSpinning: true,
      reelMotion: motionForNewSpin(current.locks),
      spinGeneration: current.spinGeneration + 1,
    });
  }, [clearTimers, reducedMotion]);

  const onToggleLock = useCallback((reel: ReelId) => {
    setState((current) => {
      if (
        !canToggleLock({
          isSpinning: current.isSpinning,
          hasResult: current.result !== null,
        })
      ) {
        return current;
      }
      return {
        ...current,
        locks: toggleLock(current.locks, reel),
      };
    });
  }, []);

  const spinAllowed = canSpin({
    locks: state.locks,
    isSpinning: state.isSpinning,
  });
  const lockAllowed = canToggleLock({
    isSpinning: state.isSpinning,
    hasResult: state.result !== null,
  });

  return {
    result: state.result,
    locks: state.locks,
    isSpinning: state.isSpinning,
    reelMotion: state.reelMotion,
    spinGeneration: state.spinGeneration,
    reducedMotion,
    spinAllowed,
    lockAllowed,
    spin,
    onToggleLock,
    stopMs: REEL_STOP_MS,
  };
}
