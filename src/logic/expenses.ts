export type SplitLine = { memberId: string; amount: number };

export function equalSplit(total: number, memberIds: string[]): SplitLine[] {
  const per = Math.round((total / memberIds.length) * 100) / 100;
  const lines = memberIds.map((m) => ({ memberId: m, amount: per }));
  // Adjust rounding to match total
  const diff = Math.round((total - lines.reduce((s, l) => s + l.amount, 0)) * 100) / 100;
  if (diff !== 0 && lines.length > 0) lines[0].amount += diff;
  return lines;
}

export function computeBalances(expenses: { payerId: string; splits: SplitLine[] }[], memberIds: string[]) {
  const balances: Record<string, number> = Object.fromEntries(memberIds.map((m) => [m, 0]));
  for (const exp of expenses) {
    const total = exp.splits.reduce((s, l) => s + l.amount, 0);
    balances[exp.payerId] += total;
    for (const s of exp.splits) balances[s.memberId] -= s.amount;
  }
  return balances;
}
