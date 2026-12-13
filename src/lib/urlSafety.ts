export function isAllowedExternalUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function extractDomainName(raw: string): string {
  try {
    const parsed = new URL(raw.trim());
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function sanitizeExternalHref(raw: string): string | null {
  return isAllowedExternalUrl(raw) ? raw.trim() : null;
}
