export interface SplitShareEntry {
  participantId: string;
  amount: number;
  settled: boolean;
}

export function computeRemainingSplitBalance(shares: SplitShareEntry[]): number {
  const remaining = shares
    .filter((s) => !s.settled && Number.isFinite(s.amount) && s.amount > 0)
    .reduce((sum, s) => sum + s.amount, 0);
  return Number(remaining.toFixed(2));
}

export function countUnsettledParticipants(shares: SplitShareEntry[]): number {
  return shares.filter((s) => !s.settled).length;
}
