/** Web Audio synth helpers — no audio files. */

export const MUTE_STORAGE_KEY = "slot-challenges:muted";

export function readStoredMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeStoredMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
  } catch {
    // Private mode / blocked storage — ignore.
  }
}

function beep(
  ctx: AudioContext,
  options: {
    frequency: number;
    duration: number;
    type?: OscillatorType;
    gain?: number;
    when?: number;
  },
): void {
  const when = options.when ?? ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = options.type ?? "square";
  osc.frequency.setValueAtTime(options.frequency, when);
  const peak = options.gain ?? 0.05;
  gain.gain.setValueAtTime(peak, when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + options.duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(when);
  osc.stop(when + options.duration + 0.02);
}

/** Short metallic tick while a reel is spinning. */
export function playTick(ctx: AudioContext, when?: number): void {
  beep(ctx, {
    frequency: 920,
    duration: 0.025,
    type: "square",
    gain: 0.035,
    when,
  });
}

/** Low thump when a reel lands. */
export function playClunk(ctx: AudioContext): void {
  const when = ctx.currentTime;
  beep(ctx, {
    frequency: 120,
    duration: 0.08,
    type: "triangle",
    gain: 0.12,
    when,
  });
  beep(ctx, {
    frequency: 60,
    duration: 0.1,
    type: "sine",
    gain: 0.08,
    when: when + 0.01,
  });
}

/** Short ascending fanfare when the full result is ready. */
export function playFanfare(ctx: AudioContext): void {
  const when = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((frequency, index) => {
    beep(ctx, {
      frequency,
      duration: 0.12,
      type: "sine",
      gain: 0.07,
      when: when + index * 0.09,
    });
  });
}
