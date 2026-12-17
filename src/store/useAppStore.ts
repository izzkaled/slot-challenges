"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  createChallengeFromSpin,
  emptyChecklist,
  type Challenge,
} from "@/lib/challenge";
import { readStoredMuted } from "@/lib/slotAudio";
import type { SpinResult } from "@/types";

const MAX_HISTORY = 40;

type AppState = {
  muted: boolean;
  /** Latest spin challenge shown in the card. */
  currentChallenge: Challenge | null;
  /** Explicitly saved challenges (newest first). */
  history: Challenge[];
  /** Tech reel indexes marked complete — used later for skill map / weighting. */
  completedTechIndexes: number[];
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  setChallengeFromSpin: (result: SpinResult) => void;
  saveCurrentChallenge: () => void;
  markCurrentCompleted: () => void;
  toggleChecklistItem: (index: number) => void;
  setTimerEnabled: (enabled: boolean) => void;
  loadFromHistory: (id: string) => void;
  clearHistory: () => void;
};

function upsertHistory(history: Challenge[], challenge: Challenge): Challenge[] {
  const without = history.filter((item) => item.id !== challenge.id);
  return [challenge, ...without].slice(0, MAX_HISTORY);
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      muted: false,
      currentChallenge: null,
      history: [],
      completedTechIndexes: [],

      setMuted: (muted) => set({ muted }),

      toggleMuted: () => set((state) => ({ muted: !state.muted })),

      setChallengeFromSpin: (result) => {
        const challenge = createChallengeFromSpin(result);
        set({ currentChallenge: challenge });
      },

      saveCurrentChallenge: () => {
        const current = get().currentChallenge;
        if (!current) return;
        const saved: Challenge = { ...current, saved: true };
        set({
          currentChallenge: saved,
          history: upsertHistory(get().history, saved),
        });
      },

      markCurrentCompleted: () => {
        const current = get().currentChallenge;
        if (!current) return;

        const completed: Challenge = {
          ...current,
          completed: true,
          saved: true,
          checklist: current.checklist.map(() => true),
        };

        const techSet = new Set(get().completedTechIndexes);
        techSet.add(completed.techIndex);

        set({
          currentChallenge: completed,
          history: upsertHistory(get().history, completed),
          completedTechIndexes: Array.from(techSet).sort((a, b) => a - b),
        });
      },

      toggleChecklistItem: (index) => {
        const current = get().currentChallenge;
        if (!current) return;
        if (index < 0 || index >= current.checklist.length) return;

        const checklist = [...current.checklist];
        checklist[index] = !checklist[index];
        const updated: Challenge = { ...current, checklist };

        set({
          currentChallenge: updated,
          history: current.saved
            ? upsertHistory(get().history, updated)
            : get().history,
        });
      },

      setTimerEnabled: (enabled) => {
        const current = get().currentChallenge;
        if (!current) return;
        const updated = { ...current, timerEnabled: enabled };
        set({
          currentChallenge: updated,
          history: current.saved
            ? upsertHistory(get().history, updated)
            : get().history,
        });
      },

      loadFromHistory: (id) => {
        const found = get().history.find((item) => item.id === id);
        if (!found) return;
        set({
          currentChallenge: {
            ...found,
            checklist: found.checklist.length
              ? [...found.checklist]
              : emptyChecklist(),
          },
        });
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "slot-challenges-app",
      version: 1,
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Migrate mute flag from phase-5 key if needed.
        if (!state.muted && readStoredMuted()) {
          state.muted = true;
        }
      },
    },
  ),
);
