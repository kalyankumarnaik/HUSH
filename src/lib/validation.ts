const HANDLE_REGEX = /^@[a-z0-9_]{3,24}$/;

export function normalizeHandle(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return "";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

export function isValidHandle(raw: string): boolean {
  return HANDLE_REGEX.test(normalizeHandle(raw));
}

export function isValidDisplayName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 48;
}

export function sanitizeRoomTitle(title: string, maxLength = 48): string {
  return title
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, Math.max(1, maxLength))
    .trim();
}

export function isValidSplitAmount(amount: number): boolean {
  return Number.isFinite(amount) && amount > 0 && amount <= 1_000_000;
}

/**
 * Splits `totalAmount` across `participantCount` in cents so remainders
 * never cause rounding drift.
 */
export function calculateSplitShares(
  totalAmount: number,
  participantCount: number
): number[] {
  if (!isValidSplitAmount(totalAmount) || !Number.isInteger(participantCount) || participantCount <= 0) {
    return [];
  }
  const totalCents = Math.round(totalAmount * 100);
  const baseCents = Math.floor(totalCents / participantCount);
  const remainder = totalCents % participantCount;

  return Array.from({ length: participantCount }, (_, index) => {
    const cents = baseCents + (index < remainder ? 1 : 0);
    return Number((cents / 100).toFixed(2));
  });
}
