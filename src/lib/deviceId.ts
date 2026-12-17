const DEVICE_KEY = "slot-challenges:device-id";

/** Stable anonymous device id for Neon sync before Auth exists. */
export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") {
    throw new Error("getOrCreateDeviceId is browser-only");
  }

  const existing = window.localStorage.getItem(DEVICE_KEY);
  if (existing) return existing;

  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `dev_${Date.now()}_${Math.random().toString(16).slice(2)}`;

  window.localStorage.setItem(DEVICE_KEY, id);
  return id;
}
