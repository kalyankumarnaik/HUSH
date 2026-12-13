export const HUSH_BLUE_THEME = {
  appBg: "#F0F5FF",
  panelBg: "#FFFFFF",
  primaryBlue: "#2563EB",
  primaryBlueHover: "#1D4ED8",
  sentBubbleBg: "#DBEAFE",
  borderSubtle: "#E2E8F0",
  unreadDotRed: "#EF4444",
  readDotGreen: "#15803D",
} as const;

export function isHexColor(value: string): boolean {
  return /^#[0-9A-F]{6}$/i.test(value.trim());
}
