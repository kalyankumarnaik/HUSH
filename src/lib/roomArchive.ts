export interface ArchivedRoomRecord {
  id: string;
  title: string;
  expiredAtIso: string;
  wipedMessageCount: number;
}

export function createArchivedRoomRecord(
  id: string,
  title: string,
  wipedMessageCount: number,
  nowMs: number = Date.now()
): ArchivedRoomRecord {
  return {
    id,
    title: title.trim() || "Ephemeral Room",
    expiredAtIso: new Date(nowMs).toISOString(),
    wipedMessageCount: Math.max(0, Math.floor(wipedMessageCount)),
  };
}
