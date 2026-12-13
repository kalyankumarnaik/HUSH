export type CallNetworkTier = "excellent" | "good" | "fair" | "poor";

export function classifyNetworkRtt(rttMs: number): CallNetworkTier {
  if (!Number.isFinite(rttMs) || rttMs < 0) return "poor";
  if (rttMs <= 80) return "excellent";
  if (rttMs <= 180) return "good";
  if (rttMs <= 350) return "fair";
  return "poor";
}

export function formatBitrateKbps(kbps: number): string {
  if (!Number.isFinite(kbps) || kbps <= 0) return "0 kbps";
  if (kbps >= 1000) return `${(kbps / 1000).toFixed(1)} Mbps`;
  return `${Math.round(kbps)} kbps`;
}
