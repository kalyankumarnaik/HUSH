export function paginateList<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; totalPages: number; hasMore: boolean } {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const safePage = Math.min(totalPages, Math.max(1, Math.floor(page)));
  const start = (safePage - 1) * safeSize;
  const slice = items.slice(start, start + safeSize);

  return {
    items: slice,
    totalPages,
    hasMore: safePage < totalPages,
  };
}

export function sliceLatestWindow<T>(items: T[], count = 15): T[] {
  if (count <= 0) return [];
  return items.slice(-count);
}
