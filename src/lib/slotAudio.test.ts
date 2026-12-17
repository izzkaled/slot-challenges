import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MUTE_STORAGE_KEY,
  readStoredMuted,
  writeStoredMuted,
} from "./slotAudio";

describe("mute persistence helpers", () => {
  const memory = new Map<string, string>();

  beforeEach(() => {
    memory.clear();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => memory.get(key) ?? null,
        setItem: (key: string, value: string) => {
          memory.set(key, value);
        },
        removeItem: (key: string) => {
          memory.delete(key);
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("defaults to unmuted when storage is empty", () => {
    expect(readStoredMuted()).toBe(false);
  });

  it("round-trips muted flag through localStorage", () => {
    writeStoredMuted(true);
    expect(memory.get(MUTE_STORAGE_KEY)).toBe("1");
    expect(readStoredMuted()).toBe(true);

    writeStoredMuted(false);
    expect(readStoredMuted()).toBe(false);
  });
});
