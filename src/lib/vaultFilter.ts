export interface VaultLinkLike {
  domain: string;
}

export interface VaultTaskLike {
  completed: boolean;
  text: string;
}

export function filterVaultLinksByDomain<T extends VaultLinkLike>(
  links: T[],
  domainQuery: string
): T[] {
  const needle = domainQuery.trim().toLowerCase();
  if (!needle) return links;
  return links.filter((lnk) => lnk.domain.toLowerCase().includes(needle));
}

export function sortVaultTasksIncompleteFirst<T extends VaultTaskLike>(tasks: T[]): T[] {
  return [...tasks].sort((a, b) => Number(a.completed) - Number(b.completed));
}
