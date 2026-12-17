"use client";

import { LEVEL_LABELS } from "@/lib/challenge";
import { useAppStore } from "@/store/useAppStore";

export function ChallengeHistory() {
  const history = useAppStore((s) => s.history);
  const loadFromHistory = useAppStore((s) => s.loadFromHistory);
  const clearHistory = useAppStore((s) => s.clearHistory);

  if (history.length === 0) return null;

  return (
    <section
      className="ui-panel w-full max-w-4xl p-5 sm:p-6"
      aria-labelledby="history-heading"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="ui-kicker mb-1">Archive</p>
          <h2
            id="history-heading"
            className="font-display text-lg font-bold tracking-tight"
          >
            السجل المحفوظ
          </h2>
        </div>
        <button
          type="button"
          onClick={clearHistory}
          className="text-xs text-muted transition hover:text-danger"
        >
          مسح السجل
        </button>
      </div>
      <ul className="space-y-2">
        {history.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => loadFromHistory(item.id)}
              className="touch-target group w-full rounded-2xl border border-black/10 bg-white/45 px-4 py-3.5 text-right backdrop-blur-md transition hover:border-black/25 hover:bg-white/75"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <span className="text-sm leading-relaxed text-foreground/90 group-hover:text-foreground">
                  {item.sentence}
                </span>
                <span className="shrink-0 rounded-full border border-black/15 bg-black px-2 py-0.5 text-[11px] font-semibold text-[#f7f4ef]">
                  {LEVEL_LABELS[item.level]}
                  {item.completed ? " · ✓" : ""}
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
