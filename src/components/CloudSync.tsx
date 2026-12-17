"use client";

import { useEffect, useState } from "react";
import type { Challenge } from "@/lib/challenge";
import { getOrCreateDeviceId } from "@/lib/deviceId";
import { useStoreHydration } from "@/hooks/useStoreHydration";
import { useAppStore } from "@/store/useAppStore";

type SyncResponse = {
  challenges: Challenge[];
  completedTechIndexes: number[];
};

export function CloudSync() {
  const hydrated = useStoreHydration();
  const history = useAppStore((s) => s.history);
  const currentChallenge = useAppStore((s) => s.currentChallenge);
  const completedTechIndexes = useAppStore((s) => s.completedTechIndexes);

  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [pulledOnce, setPulledOnce] = useState(false);

  useEffect(() => {
    if (!hydrated || pulledOnce) return;

    let cancelled = false;

    async function pull() {
      try {
        const deviceId = getOrCreateDeviceId();
        const response = await fetch(
          `/api/sync?deviceId=${encodeURIComponent(deviceId)}`,
        );
        if (!response.ok) return;
        const data = (await response.json()) as SyncResponse;
        if (cancelled) return;

        useAppStore.setState((state) => {
          const tech = new Set([
            ...state.completedTechIndexes,
            ...data.completedTechIndexes,
          ]);
          const byId = new Map<string, Challenge>();
          for (const item of [...data.challenges, ...state.history]) {
            byId.set(item.id, item);
          }
          const mergedHistory = Array.from(byId.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );

          return {
            completedTechIndexes: Array.from(tech).sort((a, b) => a - b),
            history: mergedHistory.slice(0, 40),
            currentChallenge:
              state.currentChallenge ?? data.challenges[0] ?? null,
          };
        });
        setStatus("متزامن");
      } catch {
        setStatus("غير متصل");
      } finally {
        if (!cancelled) setPulledOnce(true);
      }
    }

    void pull();
    return () => {
      cancelled = true;
    };
  }, [hydrated, pulledOnce]);

  const push = async () => {
    setBusy(true);
    setStatus("جاري الرفع…");
    try {
      const deviceId = getOrCreateDeviceId();
      const challenges = [
        ...(currentChallenge ? [currentChallenge] : []),
        ...history,
      ];
      const unique = Array.from(
        new Map(challenges.map((item) => [item.id, item])).values(),
      );

      const response = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId,
          challenges: unique,
          completedTechIndexes,
        }),
      });

      if (!response.ok) throw new Error("push failed");
      setStatus("تم الحفظ");
    } catch {
      setStatus("فشل");
    } finally {
      setBusy(false);
    }
  };

  if (!hydrated) return null;

  return (
    <div className="ui-panel flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            status === "غير متصل" || status === "فشل"
              ? "bg-danger"
              : "bg-black"
          }`}
          aria-hidden
        />
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground/90">Cloud Sync</p>
          <p className="truncate text-xs text-muted">
            {status || "جاهز للمزامنة"}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => void push()}
        disabled={busy}
        className="ui-btn ui-btn-primary touch-target"
      >
        {busy ? "مزامنة…" : "رفع السجل"}
      </button>
    </div>
  );
}
