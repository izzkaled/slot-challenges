import type { ReelId } from "@/types";

/**
 * Sequential stop times (ms) from spin start.
 * Domain lands first, tech last — presentation only; outcome is already known.
 */
export const REEL_STOP_MS: Record<ReelId, number> = {
  domain: 1800,
  system: 2700,
  tech: 3600,
};

/** Pixel height of one reel cell — must match Reel viewport CSS exactly. */
export const REEL_ITEM_HEIGHT_PX = 112;

/** Extra pad items for a longer, denser blur strip during spin. */
export const REEL_STRIP_LENGTH = 36;

/**
 * Mechanical slot ease: quick rip, long coast, soft park on the final cell.
 * No overshoot past 1 — landing stays pixel-aligned.
 */
export const REEL_SPIN_EASE: [number, number, number, number] = [
  0.12, 0.7, 0.08, 1,
];

/**
 * Build a vertical strip that ends on the precomputed target word.
 * Motion animates from the top to the last item over REEL_STOP_MS.
 */
export function buildReelStrip(
  bank: readonly string[],
  targetIndex: number,
  itemCount = REEL_STRIP_LENGTH,
): string[] {
  if (bank.length === 0) {
    throw new Error("buildReelStrip requires a non-empty bank");
  }
  if (targetIndex < 0 || targetIndex >= bank.length) {
    throw new Error(`targetIndex ${targetIndex} out of range`);
  }
  if (itemCount < 2) {
    throw new Error("itemCount must be at least 2");
  }

  const strip: string[] = [];
  for (let i = 0; i < itemCount - 1; i++) {
    const idx = (targetIndex + 1 + i * 7) % bank.length;
    strip.push(bank[idx]!);
  }
  strip.push(bank[targetIndex]!);
  return strip;
}

export function stripOffsetY(
  itemCount: number,
  itemHeight = REEL_ITEM_HEIGHT_PX,
): number {
  return -((itemCount - 1) * itemHeight);
}
