export interface ChecklistItemLike {
  done: boolean;
}

export function getChecklistProgress(items: ChecklistItemLike[]): {
  total: number;
  completed: number;
  remaining: number;
  percent: number;
  allDone: boolean;
} {
  const total = items.length;
  const completed = items.filter((item) => item.done).length;
  const remaining = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return {
    total,
    completed,
    remaining,
    percent,
    allDone: total > 0 && completed === total,
  };
}
