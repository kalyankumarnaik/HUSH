export interface HushFeatureFlags {
  silentPing: boolean;
  scheduledDelivery: boolean;
  ephemeralRooms: boolean;
  voiceNotes: boolean;
  hushDigest: boolean;
}

export const DEFAULT_FEATURE_FLAGS: HushFeatureFlags = {
  silentPing: true,
  scheduledDelivery: true,
  ephemeralRooms: true,
  voiceNotes: true,
  hushDigest: true,
};

export function resolveFeatureFlags(
  overrides?: Partial<HushFeatureFlags>
): HushFeatureFlags {
  return { ...DEFAULT_FEATURE_FLAGS, ...overrides };
}
