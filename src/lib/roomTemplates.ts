export type RoomDurationHours = 1 | 24 | 168;

export interface RoomTemplate {
  id: string;
  title: string;
  subtitle: string;
  durationHours: RoomDurationHours;
}

export const ROOM_TEMPLATES: RoomTemplate[] = [
  {
    id: "sprint-sync",
    title: "Sprint Sync",
    subtitle: "Focused 1-hour async coordination room",
    durationHours: 1,
  },
  {
    id: "incident-triage",
    title: "Quick Triage",
    subtitle: "24-hour resolution space with auto-wipe",
    durationHours: 24,
  },
  {
    id: "weekend-trip",
    title: "Weekend Trip",
    subtitle: "7-day ephemeral planning room for travel & splits",
    durationHours: 168,
  },
];

export function getRoomTemplate(id: string): RoomTemplate | undefined {
  return ROOM_TEMPLATES.find((template) => template.id === id);
}

export function computeExpiryTimestamp(
  durationHours: number,
  nowMs: number = Date.now()
): string {
  const safeHours = Number.isFinite(durationHours) && durationHours > 0 ? durationHours : 1;
  return new Date(nowMs + safeHours * 3600_000).toISOString();
}

export function isRoomExpiringSoon(
  expiresAtIso: string,
  nowMs: number = Date.now(),
  thresholdMinutes = 15
): boolean {
  const expiresMs = new Date(expiresAtIso).getTime();
  if (Number.isNaN(expiresMs)) return false;
  const remainingMs = expiresMs - nowMs;
  return remainingMs > 0 && remainingMs <= Math.max(1, thresholdMinutes) * 60_000;
}
