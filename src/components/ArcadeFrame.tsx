import type { ReactNode } from "react";

type ArcadeFrameProps = {
  children: ReactNode;
};

/** Neon cabinet chrome around the reels — visual only. */
export function ArcadeFrame({ children }: ArcadeFrameProps) {
  return (
    <div className="relative w-full max-w-3xl">
      <div
        className="arcade-bulbs absolute inset-x-3 -top-2 h-3 rounded-full"
        aria-hidden
      />
      <div
        className="arcade-bulbs absolute inset-x-3 -bottom-2 h-3 rounded-full"
        aria-hidden
      />
      <div
        className="rounded-xl border-2 border-neon/40 bg-arcade-panel p-2 shadow-[0_0_24px_rgba(62,224,194,0.18)] min-[360px]:rounded-2xl min-[360px]:p-3 sm:p-5"
        style={{
          boxShadow:
            "0 0 0 3px var(--arcade-edge), 0 0 28px rgba(62, 224, 194, 0.2)",
        }}
      >
        <div className="rounded-lg border border-arcade-edge/80 bg-reel-face/80 p-2 min-[360px]:rounded-xl min-[360px]:p-3 sm:p-4">
          {children}
        </div>
      </div>
    </div>
  );
}
