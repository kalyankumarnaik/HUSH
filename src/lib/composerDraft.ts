export function normalizeDraftText(text: string): string {
  return text.replace(/\r\n/g, "\n").trim();
}

export function hasSendableContent(text: string, attachmentCount = 0): boolean {
  return normalizeDraftText(text).length > 0 || attachmentCount > 0;
}
