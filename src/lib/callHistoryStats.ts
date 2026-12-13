export interface CallLogLike {
  direction: "incoming" | "outgoing" | "missed";
  durationSeconds: number;
}

export function summarizeCallLogs(logs: CallLogLike[]): {
  total: number;
  missed: number;
  totalDurationSeconds: number;
} {
  let missed = 0;
  let totalDurationSeconds = 0;
  for (const log of logs) {
    if (log.direction === "missed") missed += 1;
    if (log.durationSeconds > 0) totalDurationSeconds += log.durationSeconds;
  }
  return { total: logs.length, missed, totalDurationSeconds };
}
