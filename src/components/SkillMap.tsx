"use client";

import { REEL_TECH } from "@/data/reels";
import { useStoreHydration } from "@/hooks/useStoreHydration";
import { useAppStore } from "@/store/useAppStore";

export function SkillMap() {
  const hydrated = useStoreHydration();
  const completedTechIndexes = useAppStore((s) => s.completedTechIndexes);
  const completed = new Set(completedTechIndexes);
  const doneCount = completedTechIndexes.length;
  const progress = Math.round((doneCount / REEL_TECH.length) * 100);

  if (!hydrated) {
    return (
      <section className="w-full max-w-4xl" aria-hidden>
        <div className="h-44 animate-pulse rounded-[1.35rem] bg-white/50" />
      </section>
    );
  }

  const completedNames = completedTechIndexes
    .slice()
    .sort((a, b) => a - b)
    .map((index) => REEL_TECH[index]!);

  return (
    <section
      className="ui-panel w-full max-w-4xl p-5 sm:p-6"
      aria-labelledby="skillmap-heading"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="ui-kicker mb-1.5">Skill Atlas</p>
          <h2
            id="skillmap-heading"
            className="font-display text-lg font-bold tracking-tight text-foreground"
          >
            خريطة المهارات
          </h2>
          <p
            id="skillmap-desc"
            className="mt-1.5 max-w-md text-xs leading-relaxed text-muted"
          >
            100 خانة تقنية. المكتمل يتلوّن؛ غير المكتمل أرجح في اللف (3 مقابل
            1).
          </p>
        </div>
        <div className="text-left" dir="ltr">
          <p className="font-display text-2xl font-bold tabular-nums text-neon">
            {doneCount}
            <span className="text-base text-muted">/{REEL_TECH.length}</span>
          </p>
          <p className="text-[11px] text-muted">{progress}% covered</p>
        </div>
      </div>

      <div
        className="mb-3 h-1.5 overflow-hidden rounded-full bg-black/10"
        aria-hidden
      >
        <div
          className="h-full rounded-full bg-black transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        className="grid grid-cols-10 gap-1 rounded-2xl border border-black/10 bg-white/40 p-2 backdrop-blur-md sm:gap-1.5 sm:p-3"
        role="img"
        aria-labelledby="skillmap-heading"
        aria-describedby="skillmap-desc skillmap-status"
      >
        {REEL_TECH.map((tech, index) => {
          const isDone = completed.has(index);
          return (
            <div
              key={tech}
              title={`${index + 1}. ${tech}${isDone ? " — مكتمل" : ""}`}
              className={`aspect-square rounded-[3px] transition-colors sm:rounded-md ${
                isDone
                  ? "bg-black"
                  : "bg-black/[0.08] hover:bg-black/20"
              }`}
            />
          );
        })}
      </div>

      <p id="skillmap-status" className="sr-only">
        اكتملت {doneCount} من أصل {REEL_TECH.length} مهارة تقنية.
      </p>

      <details className="mt-4 rounded-2xl border border-black/10 bg-white/45 px-3.5 py-2.5 backdrop-blur-md">
        <summary className="cursor-pointer text-sm font-medium text-foreground/80">
          المهارات المكتملة ({doneCount})
        </summary>
        {completedNames.length === 0 ? (
          <p className="mt-2 text-xs text-muted">
            لا شيء بعد — علّم تحدياً كمكتمل لتلوين الشبكة.
          </p>
        ) : (
          <ul className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto text-xs text-foreground/80">
            {completedNames.map((name) => (
              <li
                key={name}
                dir="ltr"
                lang="en"
                className="rounded-lg border border-black/8 bg-white/60 px-2 py-1.5"
              >
                {name}
              </li>
            ))}
          </ul>
        )}
      </details>
    </section>
  );
}
