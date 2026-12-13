export interface SortableContact {
  name: string;
  online: boolean;
  pinned?: boolean;
}

export function sortContacts<T extends SortableContact>(contacts: T[]): T[] {
  return [...contacts].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    if (a.online !== b.online) return a.online ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}
