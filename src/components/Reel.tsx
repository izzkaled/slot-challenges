"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { REELS } from "@/data/reels";
import type { ReelMotionState } from "@/hooks/useSpinMachine";
import {
  REEL_ITEM_HEIGHT_PX,
  REEL_SPIN_EASE,
  REEL_STOP_MS,
  buildReelStrip,
  stripOffsetY,
} from "@/lib/spinTiming";
import type { ReelId, SpinResult } from "@/types";

const REEL_LABELS: Record<ReelId, string> = {
  domain: "المجال",
  system: "نوع النظام",
  tech: "التحدي التقني",
};

type ReelProps = {
  id: ReelId;
  result: SpinResult | null;
  locked: boolean;
  lockDisabled: boolean;
  motionState: ReelMotionState;
  spinGeneration: number;
  reducedMotion: boolean;
  onToggleLock: () => void;
};

function valueForReel(result: SpinResult, id: ReelId): string {
  if (id === "domain") return result.domain;
  if (id === "system") return result.system;
  return result.tech;
}

function indexForReel(result: SpinResult, id: ReelId): number {
  if (id === "domain") return result.domainIndex;
  if (id === "system") return result.systemIndex;
  return result.techIndex;
}

export function Reel({
  id,
  result,
  locked,
  lockDisabled,
  motionState,
  spinGeneration,
  reducedMotion,
  onToggleLock,
}: ReelProps) {
  const label = REEL_LABELS[id];
  const isTech = id === "tech";
  const bank = REELS[id];
  const spinning = motionState === "spinning";
  const settled = motionState === "settled";
  const settledValue = result ? valueForReel(result, id) : null;

  const strip = useMemo(() => {
    if (!result || reducedMotion || locked) return null;
    return buildReelStrip(bank, indexForReel(result, id));
  }, [bank, result, reducedMotion, locked, id, spinGeneration]);

  const showStrip = strip !== null && (spinning || settled);
  const durationSec = REEL_STOP_MS[id] / 1000;
  const targetY = strip ? stripOffsetY(strip.length) : 0;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="font-display text-[11px] font-semibold tracking-wide text-foreground/80 sm:text-xs">
          {label}
        </span>
        <button
          type="button"
          onClick={onToggleLock}
          disabled={lockDisabled}
          aria-pressed={locked}
          aria-label={locked ? `فتح قفل ${label}` : `قفل ${label}`}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-35 ${
            locked
              ? "border-black/40 bg-black text-[#f7f4ef]"
              : "border-black/15 bg-white/50 text-foreground/70 hover:border-black/40 hover:text-foreground"
          }`}
        >
          <span aria-hidden className="inline-flex">
            {locked ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <rect
                  x="5"
                  y="11"
                  width="14"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M8 11V8a4 4 0 0 1 8 0v3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <rect
                  x="5"
                  y="11"
                  width="14"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M8 11V8a4 4 0 0 1 7.5-1.9"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </span>
        </button>
      </div>

      <div
        className={`reel-window relative flex items-center justify-center overflow-hidden rounded-xl border text-center transition-[border-color,box-shadow,background-color] duration-300 ${
          locked
            ? "border-black/30 bg-black/[0.04] shadow-[inset_0_0_20px_rgba(12,12,12,0.06)]"
            : spinning
              ? "border-black/25 bg-white/70 shadow-[inset_0_0_24px_rgba(12,12,12,0.06)]"
              : settled
                ? "border-black/18 bg-white/75"
                : "border-black/10 bg-white/40"
        }`}
        style={{ height: REEL_ITEM_HEIGHT_PX }}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        aria-busy={spinning}
        aria-label={`${label}: ${settledValue ?? "بانتظار اللفة"}`}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-white/90 via-white/35 to-transparent"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-white/90 via-white/35 to-transparent"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-3 top-1/2 z-[5] h-px -translate-y-1/2 bg-black/10"
          aria-hidden
        />

        {showStrip && strip ? (
          <motion.div
            key={`${spinGeneration}-${id}`}
            className="absolute inset-x-0 top-0 will-change-transform"
            aria-hidden
            initial={{ y: 0, filter: "blur(0px)" }}
            animate={
              spinning
                ? {
                    y: targetY,
                    filter: ["blur(0.8px)", "blur(1.2px)", "blur(0px)"],
                  }
                : { y: targetY, filter: "blur(0px)" }
            }
            transition={
              spinning
                ? {
                    y: {
                      duration: durationSec,
                      ease: REEL_SPIN_EASE,
                    },
                    filter: {
                      duration: durationSec,
                      times: [0, 0.55, 1],
                      ease: "linear",
                    },
                  }
                : { duration: 0 }
            }
          >
            {strip.map((word, index) => {
              const isFinal = index === strip.length - 1;
              return (
                <div
                  key={`${spinGeneration}-${id}-${index}`}
                  className="flex items-center justify-center px-2"
                  style={{ height: REEL_ITEM_HEIGHT_PX }}
                >
                  <p
                    className={`line-clamp-3 font-display text-sm font-semibold leading-snug sm:text-[0.95rem] ${
                      isTech ? "tracking-tight text-foreground" : "text-foreground"
                    } ${isFinal && settled ? "opacity-100" : ""}`}
                    dir={isTech ? "ltr" : "rtl"}
                    lang={isTech ? "en" : "ar"}
                  >
                    {word}
                  </p>
                </div>
              );
            })}
          </motion.div>
        ) : (
          <motion.p
            key={settledValue ?? "empty"}
            className={`line-clamp-3 px-2 font-display text-sm font-semibold leading-snug sm:text-[0.95rem] ${
              settledValue ? "text-foreground" : "text-foreground/30"
            }`}
            dir={isTech ? "ltr" : "rtl"}
            lang={isTech ? "en" : "ar"}
            initial={
              reducedMotion || !settledValue ? false : { opacity: 0.4, scale: 0.96 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {settledValue ?? "— — —"}
          </motion.p>
        )}

        {settled && !locked && !reducedMotion && (
          <motion.div
            key={`flash-${spinGeneration}-${id}`}
            className="pointer-events-none absolute inset-0 z-20 bg-white/50"
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            aria-hidden
          />
        )}
      </div>
    </div>
  );
}
