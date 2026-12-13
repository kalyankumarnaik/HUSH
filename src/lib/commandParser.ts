export type SlashCommandName = "poll" | "split" | "task";

export interface ParsedSlashCommand {
  command: SlashCommandName;
  args: string;
}

const KNOWN_COMMANDS: SlashCommandName[] = ["poll", "split", "task"];

export function parseSlashCommand(input: string): ParsedSlashCommand | null {
  const trimmed = input.trim();
  if (!trimmed.startsWith("/")) return null;

  const spaceIdx = trimmed.indexOf(" ");
  const rawCmd = (spaceIdx === -1 ? trimmed.slice(1) : trimmed.slice(1, spaceIdx)).toLowerCase();
  if (!KNOWN_COMMANDS.includes(rawCmd as SlashCommandName)) return null;

  return {
    command: rawCmd as SlashCommandName,
    args: spaceIdx === -1 ? "" : trimmed.slice(spaceIdx + 1).trim(),
  };
}

export function suggestSlashCommands(prefix: string): SlashCommandName[] {
  const clean = prefix.trim().replace(/^\//, "").toLowerCase();
  if (!clean) return [...KNOWN_COMMANDS];
  return KNOWN_COMMANDS.filter((cmd) => cmd.startsWith(clean));
}
