export function getOtherParticipantIds(
  participantIds: string[],
  currentUserId: string
): string[] {
  return participantIds.filter((id) => id !== currentUserId);
}

export function resolveParticipantNames(
  participantIds: string[],
  directory: Record<string, { name: string } | undefined>
): string[] {
  return participantIds
    .map((id) => directory[id]?.name?.trim())
    .filter((name): name is string => Boolean(name));
}
