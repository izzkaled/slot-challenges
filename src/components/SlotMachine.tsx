"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { ChallengeCard } from "@/components/ChallengeCard";
import { ChallengeHistory } from "@/components/ChallengeHistory";
import { CloudSync } from "@/components/CloudSync";
import { SkillMap } from "@/components/SkillMap";
import { useSlotAudio } from "@/hooks/useSlotAudio";
import { useSpinMachine } from "@/hooks/useSpinMachine";
import { useStoreHydration } from "@/hooks/useStoreHydration";
import type { ReelMotionState } from "@/hooks/useSpinMachine";
import { REEL_IDS } from "@/lib/locks";
import { useAppStore } from "@/store/useAppStore";
import type { ReelId } from "@/types";
import { MuteToggle } from "./MuteToggle";

const ArcadeCabinet3D = dynamic(
  () =>
    import("./ArcadeCabinet3D").then((mod) => mod.ArcadeCabinet3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[min(72vh,640px)] min-h-[520px] w-full max-w-4xl items-center justify-center rounded-[1.5rem] border border-black/10 bg-white/50 backdrop-blur-xl">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-black/10 border-t-black" />
          <p className="text-sm text-muted">تجهيز المشهد…</p>
        </div>
      </div>
    ),
  },
);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest(
      "input, textarea, select, button, a, [role='button'], summary",
    ),
  );
}

/**
 * Realistic Blender cabinet + interactive reels/spin overlays.
 */
export function SlotMachine() {
  const hydrated = useStoreHydration();
  const {
    result,
    locks,
    isSpinning,
    reelMotion,
    spinGeneration,
    reducedMotion,
    spinAllowed,
    lockAllowed,
    spin,
    onToggleLock,
  } = useSpinMachine();

  const {
    muted,
    toggleMute,
    ensureContext,
    startSpinSounds,
    onReelStopped,
    onSpinComplete,
    onInstantSpin,
  } = useSlotAudio();

  const currentChallenge = useAppStore((s) => s.currentChallenge);
  const setChallengeFromSpin = useAppStore((s) => s.setChallengeFromSpin);

  const prevMotionRef = useRef<Record<ReelId, ReelMotionState>>(reelMotion);
  const wasSpinningRef = useRef(false);
  const locksRef = useRef(locks);
  locksRef.current = locks;

  useEffect(() => {
    if (spinGeneration === 0) return;

    if (reducedMotion) {
      void onInstantSpin(locksRef.current);
      return;
    }

    if (isSpinning) {
      void startSpinSounds(locksRef.current);
    }
  }, [spinGeneration, isSpinning, reducedMotion, startSpinSounds, onInstantSpin]);

  useEffect(() => {
    const prev = prevMotionRef.current;
    for (const reel of REEL_IDS) {
      if (prev[reel] === "spinning" && reelMotion[reel] === "settled") {
        onReelStopped(reel);
      }
    }
    prevMotionRef.current = reelMotion;
  }, [reelMotion, onReelStopped]);

  useEffect(() => {
    if (wasSpinningRef.current && !isSpinning && !reducedMotion) {
      onSpinComplete();
    }
    wasSpinningRef.current = isSpinning;
  }, [isSpinning, reducedMotion, onSpinComplete]);

  useEffect(() => {
    if (!result || isSpinning || spinGeneration === 0) return;
    setChallengeFromSpin(result);
  }, [result, isSpinning, spinGeneration, setChallengeFromSpin]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "m" || event.key === "M" || event.code === "KeyM") {
        if (isEditableTarget(event.target)) return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        void toggleMute();
        return;
      }

      if (event.code !== "Space" && event.key !== " ") return;
      if (isEditableTarget(event.target)) return;

      event.preventDefault();
      if (!spinAllowed) return;
      void ensureContext().then(() => spin());
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [spin, ensureContext, toggleMute, spinAllowed]);

  const handleSpin = () => {
    void ensureContext().then(() => spin());
  };

  const statusMessage = isSpinning
    ? "جاري لف البكرات"
    : result
      ? "اكتملت اللفة"
      : "جاهز للّف";

  return (
    <div className="flex w-full flex-col items-center gap-6 sm:gap-8">
      <div className="ui-panel flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <p className="text-[11px] leading-relaxed text-muted sm:text-xs">
          <kbd className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
            Space
          </kbd>{" "}
          لف{" "}
          <span className="mx-1 text-white/15">·</span>
          <kbd className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
            M
          </kbd>{" "}
          كتم{" "}
          <span className="mx-1 text-white/15">·</span>
          اسحب للدوران
        </p>
        <MuteToggle muted={muted} onToggle={() => void toggleMute()} />
      </div>

      <CloudSync />

      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {statusMessage}
      </div>

      <ArcadeCabinet3D
        result={result}
        locks={locks}
        lockAllowed={lockAllowed}
        reelMotion={reelMotion}
        spinGeneration={spinGeneration}
        reducedMotion={reducedMotion}
        isSpinning={isSpinning}
        spinAllowed={spinAllowed}
        onToggleLock={onToggleLock}
        onSpin={handleSpin}
      />

      {!spinAllowed && result !== null && !isSpinning ? (
        <p className="text-center text-xs text-danger" role="alert">
          افتح قفل بكرة واحدة على الأقل للّف مجدداً
        </p>
      ) : (
        <p className="text-center text-xs text-muted">
          {reducedMotion
            ? "الحركة مخفّفة حسب إعدادات جهازك"
            : "اضغط لف أو Space لتوليد تحدي جديد"}
        </p>
      )}

      {hydrated && currentChallenge && (
        <ChallengeCard challenge={currentChallenge} />
      )}

      <SkillMap />

      {hydrated && <ChallengeHistory />}
    </div>
  );
}
