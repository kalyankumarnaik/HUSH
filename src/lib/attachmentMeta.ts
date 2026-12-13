export type AttachmentCategory = "image" | "audio" | "document";

export function inferAttachmentCategory(mimeOrName: string): AttachmentCategory {
  const lower = mimeOrName.trim().toLowerCase();
  if (lower.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg)$/.test(lower)) {
    return "image";
  }
  if (lower.startsWith("audio/") || /\.(webm|mp3|wav|ogg|m4a)$/.test(lower)) {
    return "audio";
  }
  return "document";
}

export function getFileExtensionBadge(filename: string): string {
  const match = filename.trim().match(/\.([a-z0-9]{1,5})$/i);
  return match ? match[1].toUpperCase() : "FILE";
}
