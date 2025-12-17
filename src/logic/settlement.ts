export type Balances = Record<string, number>; // +ve = creditor, -ve = debtor
export type Payment = { from: string; to: string; amount: number };

export function greedySettle(balances: Balances): Payment[] {
  const creditors = Object.entries(balances).filter(([, b]) => b > 0).sort((a, b) => b[1] - a[1]);
  const debtors = Object.entries(balances).filter(([, b]) => b < 0).sort((a, b) => a[1] - b[1]);
  const payments: Payment[] = [];
  let ci = 0, di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const [cId, cAmt] = creditors[ci];
    const [dId, dAmt] = debtors[di];
    const pay = Math.min(cAmt, -dAmt);
    payments.push({ from: dId, to: cId, amount: Math.round(pay * 100) / 100 });
    creditors[ci][1] = Math.round((cAmt - pay) * 100) / 100;
    debtors[di][1] = Math.round((dAmt + pay) * 100) / 100;
    if (creditors[ci][1] === 0) ci++;
    if (debtors[di][1] === 0) di++;
  }
  return payments;
}
