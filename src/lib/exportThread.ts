export interface ExportableMessage {
  authorName: string;
  content: string;
  createdAt: string;
  silent?: boolean;
}

export function formatThreadAsMarkdown(
  title: string,
  messages: ExportableMessage[]
): string {
  const header = `# ${title.trim() || "Hush Thread"}\n`;
  if (messages.length === 0) {
    return `${header}\n_No messages exported._\n`;
  }

  const lines = messages.map((msg) => {
    const tag = msg.silent ? " _(silent)_" : "";
    return `- **${msg.authorName}** (${msg.createdAt})${tag}: ${msg.content || "[Attachment]"}`;
  });

  return `${header}\n${lines.join("\n")}\n`;
}
