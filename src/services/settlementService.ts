import db from "../database/database";
import {
  Settlement,
  MemberBalance,
  SettlementSuggestion,
  Member,
} from "../types";
import { memberService } from "./memberService";

export const settlementService = {
  async getMemberBalances(): Promise<MemberBalance[]> {
    try {
      const members = await memberService.getAllMembers();
      const balances: MemberBalance[] = [];

      for (const member of members) {
        // Calculate total paid
        const paidResult = db.getFirstSync<{ total: number }>(
          "SELECT COALESCE(SUM(amountPaid), 0) as total FROM payments WHERE memberId = ?",
          [member.id]
        );
        const totalPaid = paidResult?.total || 0;

        // Calculate total owed
        const owedResult = db.getFirstSync<{ total: number }>(
          "SELECT COALESCE(SUM(amountOwed), 0) as total FROM shares WHERE memberId = ?",
          [member.id]
        );
        const totalOwed = owedResult?.total || 0;

        // Calculate settlements (subtract what they've already settled)
        const settledPaid = db.getFirstSync<{ total: number }>(
          "SELECT COALESCE(SUM(amount), 0) as total FROM settlements WHERE fromMemberId = ?",
          [member.id]
        );
        const settledReceived = db.getFirstSync<{ total: number }>(
          "SELECT COALESCE(SUM(amount), 0) as total FROM settlements WHERE toMemberId = ?",
          [member.id]
        );

        const netBalance =
          totalPaid -
          totalOwed +
          (settledReceived?.total || 0) -
          (settledPaid?.total || 0);

        balances.push({
          memberId: member.id,
          memberName: member.name,
          totalPaid,
          totalOwed,
          netBalance,
        });
      }

      return balances.sort((a, b) => b.netBalance - a.netBalance);
    } catch (error) {
      console.error("Error calculating balances:", error);
      return [];
    }
  },

  async getOptimalSettlements(): Promise<SettlementSuggestion[]> {
    try {
      const balances = await this.getMemberBalances();
      const members = await memberService.getAllMembers();

      // Separate debtors (negative balance) and creditors (positive balance)
      const debtors = balances
        .filter((b) => b.netBalance < 0)
        .map((b) => ({
          ...b,
          amount: Math.abs(b.netBalance),
        }));

      const creditors = balances
        .filter((b) => b.netBalance > 0)
        .map((b) => ({
          ...b,
          amount: b.netBalance,
        }));

      const settlements: SettlementSuggestion[] = [];
      let i = 0,
        j = 0;

      // Greedy algorithm for minimal transactions
      while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];

        const settlementAmount = Math.min(debtor.amount, creditor.amount);

        const fromMember = members.find((m) => m.id === debtor.memberId)!;
        const toMember = members.find((m) => m.id === creditor.memberId)!;

        settlements.push({
          from: fromMember,
          to: toMember,
          amount: settlementAmount,
        });

        debtor.amount -= settlementAmount;
        creditor.amount -= settlementAmount;

        if (debtor.amount === 0) i++;
        if (creditor.amount === 0) j++;
      }

      return settlements;
    } catch (error) {
      console.error("Error calculating optimal settlements:", error);
      return [];
    }
  },

  recordSettlement(
    fromMemberId: string,
    toMemberId: string,
    amount: number
  ): void {
    const id = `settlement_${Date.now()}_${Math.random()}`;
    const settledAt = new Date().toISOString();

    db.runSync(
      "INSERT INTO settlements (id, fromMemberId, toMemberId, amount, settledAt) VALUES (?, ?, ?, ?, ?)",
      [id, fromMemberId, toMemberId, amount, settledAt]
    );
  },

  async settleAll(): Promise<void> {
    const settlements = await this.getOptimalSettlements();

    for (const settlement of settlements) {
      this.recordSettlement(
        settlement.from.id,
        settlement.to.id,
        settlement.amount
      );
    }
  },

  getSettlementHistory(): (Settlement & {
    fromName: string;
    toName: string;
  })[] {
    try {
      const settlements = db.getAllSync<any>(
        `SELECT s.*, 
                m1.name as fromName, 
                m2.name as toName
         FROM settlements s
         JOIN members m1 ON s.fromMemberId = m1.id
         JOIN members m2 ON s.toMemberId = m2.id
         ORDER BY s.settledAt DESC`
      );
      return settlements;
    } catch (error) {
      console.error("Error fetching settlement history:", error);
      return [];
    }
  },
};
