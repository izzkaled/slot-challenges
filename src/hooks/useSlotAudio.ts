"use client";

import { useCallback, useEffect, useRef } from "react";
import { REEL_IDS } from "@/lib/locks";
import { playClunk, playFanfare, playTick } from "@/lib/slotAudio";
import { REEL_STOP_MS } from "@/lib/spinTiming";
import { useAppStore } from "@/store/useAppStore";
import type { LockState, ReelId } from "@/types";

type TickHandle = {
  reel: ReelId;
  timer: number;
};

/**
 * Slot SFX via Web Audio API.
 * Mute flag lives in Zustand (persisted); AudioContext starts after a gesture.
 */
export function useSlotAudio() {
  const muted = useAppStore((s) => s.muted);
  const toggleMuted = useAppStore((s) => s.toggleMuted);

  const ctxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(muted);
  const tickHandlesRef = useRef<TickHandle[]>([]);
  const activeReelsRef = useRef<Set<ReelId>>(new Set());

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const stopTicks = useCallback(() => {
    for (const handle of tickHandlesRef.current) {
      window.clearTimeout(handle.timer);
    }
    tickHandlesRef.current = [];
    activeReelsRef.current.clear();
  }, []);

  useEffect(() => () => stopTicks(), [stopTicks]);

  const ensureContext = useCallback(async (): Promise<AudioContext | null> => {
    if (typeof window === "undefined") return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }

    if (ctxRef.current.state === "suspended") {
      try {
        await ctxRef.current.resume();
      } catch {
        return ctxRef.current;
      }
    }

    return ctxRef.current;
  }, []);

  const withContext = useCallback(
    async (play: (ctx: AudioContext) => void) => {
      if (mutedRef.current) return;
      const ctx = await ensureContext();
      if (!ctx || mutedRef.current) return;
      play(ctx);
    },
    [ensureContext],
  );

  const toggleMute = useCallback(async () => {
    const next = !mutedRef.current;
    toggleMuted();
    if (!next) {
      await ensureContext();
    } else {
      stopTicks();
    }
  }, [ensureContext, stopTicks, toggleMuted]);

  const scheduleReelTicks = useCallback(
    (reel: ReelId, elapsedMs: number) => {
      const stopMs = REEL_STOP_MS[reel];
      if (elapsedMs >= stopMs) return;
      if (!activeReelsRef.current.has(reel)) return;

      const progress = elapsedMs / stopMs;
      const intervalMs = 40 + progress * 160;

      const timer = window.setTimeout(() => {
        void withContext((ctx) => playTick(ctx));
        scheduleReelTicks(reel, elapsedMs + intervalMs);
      }, intervalMs);

      tickHandlesRef.current.push({ reel, timer });
    },
    [withContext],
  );

  const startSpinSounds = useCallback(
    async (locks: LockState) => {
      stopTicks();
      await ensureContext();

      for (const reel of REEL_IDS) {
        if (locks[reel]) continue;
        activeReelsRef.current.add(reel);
        scheduleReelTicks(reel, 0);
      }
    },
    [ensureContext, scheduleReelTicks, stopTicks],
  );

  const onReelStopped = useCallback(
    (reel: ReelId) => {
      activeReelsRef.current.delete(reel);
      tickHandlesRef.current = tickHandlesRef.current.filter((handle) => {
        if (handle.reel !== reel) return true;
        window.clearTimeout(handle.timer);
        return false;
      });
      void withContext((ctx) => playClunk(ctx));
    },
    [withContext],
  );

  const onSpinComplete = useCallback(() => {
    stopTicks();
    void withContext((ctx) => playFanfare(ctx));
  }, [stopTicks, withContext]);

  const onInstantSpin = useCallback(
    async (locks: LockState) => {
      stopTicks();
      await ensureContext();
      const unlocked = REEL_IDS.filter((reel) => !locks[reel]);
      for (let i = 0; i < unlocked.length; i++) {
        window.setTimeout(() => {
          void withContext((ctx) => playClunk(ctx));
        }, i * 70);
      }
      window.setTimeout(() => {
        void withContext((ctx) => playFanfare(ctx));
      }, unlocked.length * 70 + 40);
    },
    [ensureContext, stopTicks, withContext],
  );

  return {
    muted,
    toggleMute,
    ensureContext,
    startSpinSounds,
    onReelStopped,
    onSpinComplete,
    onInstantSpin,
    stopTicks,
  };
}
