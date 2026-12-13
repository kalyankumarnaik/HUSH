export interface ShortcutDefinition {
  id: string;
  label: string;
  key: string;
  mod?: boolean;
  shift?: boolean;
  description: string;
}

export const HUSH_SHORTCUTS: ShortcutDefinition[] = [
  {
    id: "focus-search",
    label: "Search conversations",
    key: "K",
    mod: true,
    description: "Focus the conversation search bar",
  },
  {
    id: "send-silent",
    label: "Silent Send",
    key: "Enter",
    mod: true,
    shift: true,
    description: "Send message without triggering notification pings",
  },
  {
    id: "slash-commands",
    label: "Micro-apps palette",
    key: "/",
    description: "Open /poll, /split, or /task command picker",
  },
  {
    id: "open-digest",
    label: "Open Hush Digest",
    key: "D",
    mod: true,
    shift: true,
    description: "Summarize unread decisions, action items, and links",
  },
  {
    id: "close-modal",
    label: "Close active modal",
    key: "Escape",
    description: "Dismiss open dialog or side drawer",
  },
];

export function formatShortcutLabel(
  shortcut: Pick<ShortcutDefinition, "key" | "mod" | "shift">,
  isMac = false
): string {
  const parts: string[] = [];
  if (shortcut.mod) {
    parts.push(isMac ? "⌘" : "Ctrl");
  }
  if (shortcut.shift) {
    parts.push("Shift");
  }
  parts.push(shortcut.key);
  return parts.join(isMac ? "" : "+");
}

export function isEditableElementTag(tagName?: string | null, isContentEditable = false): boolean {
  if (isContentEditable) return true;
  if (!tagName) return false;
  const upper = tagName.toUpperCase();
  return upper === "INPUT" || upper === "TEXTAREA" || upper === "SELECT";
}
