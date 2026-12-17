"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  CHECKLIST_STEPS,
  GUIDING_QUESTIONS,
  LEVEL_LABELS,
  LEVEL_TIMER_MINUTES,
  formatChallengeClipboard,
  type Challenge,
} from "@/lib/challenge";
import { useAppStore } from "@/store/useAppStore";

type ChallengeCardProps = {
  challenge: Challenge;
};

export function ChallengeCard({ challenge }: ChallengeCardProps) {
  const saveCurrentChallenge = useAppStore((s) => s.saveCurrentChallenge);
  const markCurrentCompleted = useAppStore((s) => s.markCurrentCompleted);
  const toggleChecklistItem = useAppStore((s) => s.toggleChecklistItem);
  const setTimerEnabled = useAppStore((s) => s.setTimerEnabled);

  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const totalSeconds = useMemo(
    () => LEVEL_TIMER_MINUTES[challenge.level] * 60,
    [challenge.level],
  );

  useEffect(() => {
    headingRef.current?.focus();
  }, [challenge.id]);

  // After spin: clear rise + soft tilt into the brief (readable, not a full flip)
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: 0,
          y: 36,
          scale: 0.94,
          rotateX: 28,
          transformPerspective: 1100,
          transformOrigin: "center top",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.85,
          ease: "power3.out",
          delay: 0.2,
        },
      );
    }, el);

    return () => ctx.revert();
  }, [challenge.id]);

  useEffect(() => {
    if (!challenge.timerEnabled) {
      setSecondsLeft(null);
      return;
    }
    setSecondsLeft(totalSeconds);
  }, [challenge.id, challenge.timerEnabled, totalSeconds]);

  useEffect(() => {
    if (!challenge.timerEnabled || secondsLeft === null) return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev === null ? prev : Math.max(0, prev - 1)));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [challenge.timerEnabled, secondsLeft, challenge.id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatChallengeClipboard(challenge));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const timerLabel =
    secondsLeft === null
      ? null
      : `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(
          secondsLeft % 60,
        ).padStart(2, "0")}`;

  return (
    <section
      ref={panelRef}
      className="ui-panel w-full max-w-4xl p-5 sm:p-7"
      aria-labelledby="challenge-heading"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-5">
        <div className="min-w-0 flex-1">
          <p className="ui-kicker mb-2">Challenge Brief</p>
          <h2
            ref={headingRef}
            id="challenge-heading"
            tabIndex={-1}
            className="font-display text-xl font-bold leading-snug tracking-tight text-foreground sm:text-2xl"
          >
            {challenge.sentence}
          </h2>
        </div>
        <span className="rounded-full border border-black/20 bg-black px-3 py-1 text-xs font-semibold text-[#f7f4ef]">
          {LEVEL_LABELS[challenge.level]}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span
          className="rounded-full border border-black/12 bg-white/60 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm"
          dir="ltr"
          lang="en"
        >
          {challenge.tech}
        </span>
        <span className="rounded-full border border-black/12 bg-white/60 px-2.5 py-1 text-xs text-foreground/80 backdrop-blur-sm">
          {challenge.system}
        </span>
        <span className="rounded-full border border-black/12 bg-white/60 px-2.5 py-1 text-xs text-foreground/80 backdrop-blur-sm">
          {challenge.domain}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setTimerEnabled(!challenge.timerEnabled)}
          className="ui-btn ui-btn-ghost touch-target"
        >
          {challenge.timerEnabled
            ? "إيقاف المؤقت"
            : `مؤقت · ${LEVEL_TIMER_MINUTES[challenge.level]} د`}
        </button>
        {timerLabel && (
          <span
            className={`font-display text-lg font-bold tabular-nums tracking-wide ${
              secondsLeft === 0 ? "text-danger" : "text-neon"
            }`}
            dir="ltr"
          >
            {timerLabel}
          </span>
        )}
      </div>

      <div className="mt-7 grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="mb-3 font-display text-sm font-semibold text-foreground">
            مسار البناء — 7 مراحل
          </h3>
          <ul className="space-y-2.5">
            {CHECKLIST_STEPS.map((step, index) => (
              <li key={step}>
                <label className="group flex cursor-pointer items-start gap-3 text-sm text-foreground/85">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 rounded border-arcade-edge accent-[var(--neon)]"
                    checked={Boolean(challenge.checklist[index])}
                    onChange={() => toggleChecklistItem(index)}
                  />
                  <span className="leading-relaxed group-hover:text-foreground">
                    {step}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-display text-sm font-semibold text-foreground">
            أسئلة توجيهية
          </h3>
          <ol className="space-y-3 border-r border-black/10 pr-4 text-sm leading-relaxed text-muted">
            {GUIDING_QUESTIONS.map((question, i) => (
              <li key={question} className="relative">
                <span className="mb-1 block font-display text-[11px] font-semibold text-black/35">
                  0{i + 1}
                </span>
                {question}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap gap-2 border-t border-black/10 pt-5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="ui-btn ui-btn-ghost touch-target"
        >
          {copied ? "تم النسخ" : "نسخ التحدي"}
        </button>
        <button
          type="button"
          onClick={saveCurrentChallenge}
          disabled={challenge.saved}
          className="ui-btn ui-btn-primary touch-target"
        >
          {challenge.saved ? "محفوظ" : "حفظ"}
        </button>
        <button
          type="button"
          onClick={markCurrentCompleted}
          disabled={challenge.completed}
          className="ui-btn ui-btn-accent touch-target"
        >
          {challenge.completed ? "مكتمل" : "تعليمليم كمكتمل"}
        </button>
      </div>
    </section>
  );
}
