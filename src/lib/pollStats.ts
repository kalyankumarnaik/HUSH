export interface PollOptionLike {
  id: string;
  label: string;
  voterIds: string[];
}

export interface PollBreakdownItem {
  id: string;
  label: string;
  votes: number;
  percent: number;
}

export function computePollBreakdown(options: PollOptionLike[]): {
  totalVotes: number;
  uniqueVoters: number;
  items: PollBreakdownItem[];
  leadingOptionIds: string[];
} {
  const uniqueVoters = new Set<string>();
  let totalVotes = 0;

  for (const opt of options) {
    totalVotes += opt.voterIds.length;
    for (const id of opt.voterIds) {
      uniqueVoters.add(id);
    }
  }

  const maxVotes = options.reduce((max, opt) => Math.max(max, opt.voterIds.length), 0);
  const items = options.map((opt) => ({
    id: opt.id,
    label: opt.label,
    votes: opt.voterIds.length,
    percent: totalVotes > 0 ? Math.round((opt.voterIds.length / totalVotes) * 100) : 0,
  }));

  const leadingOptionIds =
    maxVotes > 0
      ? options.filter((opt) => opt.voterIds.length === maxVotes).map((opt) => opt.id)
      : [];

  return {
    totalVotes,
    uniqueVoters: uniqueVoters.size,
    items,
    leadingOptionIds,
  };
}
