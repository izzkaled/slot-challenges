"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/useAppStore";

/** Avoid SSR/localStorage mismatch until Zustand persist rehydrates. */
export function useStoreHydration(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(useAppStore.persist.hasHydrated());
    return useAppStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
  }, []);

  return hydrated;
}
