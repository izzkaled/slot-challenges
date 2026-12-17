import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { REEL_DOMAIN, REEL_SYSTEM, REEL_TECH } from "@/data/reels";
import type { SpinResult } from "@/types";
import { useAppStore } from "./useAppStore";

function sampleSpin(): SpinResult {
  return {
    domain: REEL_DOMAIN[2],
    system: REEL_SYSTEM[5],
    tech: REEL_TECH[10],
    domainIndex: 2,
    systemIndex: 5,
    techIndex: 10,
  };
}

describe("useAppStore challenge persistence actions", () => {
  const memory = new Map<string, string>();

  beforeEach(() => {
    memory.clear();
    const localStorageMock = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    };
    vi.stubGlobal("localStorage", localStorageMock);
    vi.stubGlobal("window", { localStorage: localStorageMock });

    useAppStore.setState({
      muted: false,
      currentChallenge: null,
      history: [],
      completedTechIndexes: [],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates a current challenge from a spin", () => {
    useAppStore.getState().setChallengeFromSpin(sampleSpin());
    const current = useAppStore.getState().currentChallenge;
    expect(current).not.toBeNull();
    expect(current?.tech).toBe(REEL_TECH[10]);
    expect(current?.saved).toBe(false);
  });

  it("saveCurrentChallenge adds to history", () => {
    useAppStore.getState().setChallengeFromSpin(sampleSpin());
    useAppStore.getState().saveCurrentChallenge();
    const { currentChallenge, history } = useAppStore.getState();
    expect(currentChallenge?.saved).toBe(true);
    expect(history).toHaveLength(1);
    expect(history[0]?.id).toBe(currentChallenge?.id);
  });

  it("markCurrentCompleted records tech index", () => {
    useAppStore.getState().setChallengeFromSpin(sampleSpin());
    useAppStore.getState().markCurrentCompleted();
    const state = useAppStore.getState();
    expect(state.currentChallenge?.completed).toBe(true);
    expect(state.completedTechIndexes).toContain(10);
    expect(state.history).toHaveLength(1);
  });
});
