import type { PrivacySettings } from "@/types/hush";

export type PrivacyPresetId = "open" | "balanced" | "stealth";

export interface PrivacyPreset {
  id: PrivacyPresetId;
  label: string;
  description: string;
  settings: PrivacySettings;
}

export const PRIVACY_PRESETS: PrivacyPreset[] = [
  {
    id: "open",
    label: "Open Collaboration",
    description: "Shares online presence, typing indicators, and read receipts.",
    settings: {
      shareOnlinePresence: true,
      sendTypingIndicators: true,
      sendReadReceipts: true,
    },
  },
  {
    id: "balanced",
    label: "Quiet Focus",
    description: "Hides typing indicators while keeping presence and read receipts.",
    settings: {
      shareOnlinePresence: true,
      sendTypingIndicators: false,
      sendReadReceipts: true,
    },
  },
  {
    id: "stealth",
    label: "Strict Stealth",
    description: "Disables presence, typing indicators, and read receipts.",
    settings: {
      shareOnlinePresence: false,
      sendTypingIndicators: false,
      sendReadReceipts: false,
    },
  },
];

export function getPrivacyPreset(id: PrivacyPresetId): PrivacySettings {
  const found = PRIVACY_PRESETS.find((preset) => preset.id === id);
  return { ...(found ?? PRIVACY_PRESETS[0]).settings };
}

export function mergePrivacySettings(
  base: PrivacySettings,
  overrides: Partial<PrivacySettings>
): PrivacySettings {
  return {
    shareOnlinePresence: overrides.shareOnlinePresence ?? base.shareOnlinePresence,
    sendTypingIndicators: overrides.sendTypingIndicators ?? base.sendTypingIndicators,
    sendReadReceipts: overrides.sendReadReceipts ?? base.sendReadReceipts,
  };
}

export function summarizePrivacyLevel(settings: PrivacySettings): PrivacyPresetId {
  const enabledCount = [
    settings.shareOnlinePresence,
    settings.sendTypingIndicators,
    settings.sendReadReceipts,
  ].filter(Boolean).length;

  if (enabledCount === 0) return "stealth";
  if (enabledCount === 3) return "open";
  return "balanced";
}
