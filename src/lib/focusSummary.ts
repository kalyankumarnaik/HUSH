import type { FocusMode } from "@/types/hush";

export function shouldSuppressPing(mode: FocusMode, isSilentMessage = false): boolean {
  if (isSilentMessage) return true;
  return mode === "quiet_hours" || mode === "stealth";
}

export function getFocusModeDescription(mode: FocusMode): string {
  switch (mode) {
    case "active":
      return "Standard notifications and presence enabled";
    case "quiet_hours":
      return "Alerts paused while keeping async digests visible";
    case "stealth":
      return "Zero alerts, hidden presence, and quiet delivery";
  }
}
