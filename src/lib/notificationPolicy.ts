import type { FocusMode } from "@/types/hush";

export type DeliveryNotificationMode = "sound_and_banner" | "silent_badge" | "suppressed";

export function resolveNotificationMode(params: {
  focusMode: FocusMode;
  silentMessage?: boolean;
  inQuietHours?: boolean;
}): DeliveryNotificationMode {
  if (params.focusMode === "stealth") return "suppressed";
  if (params.silentMessage || params.focusMode === "quiet_hours" || params.inQuietHours) {
    return "silent_badge";
  }
  return "sound_and_banner";
}
