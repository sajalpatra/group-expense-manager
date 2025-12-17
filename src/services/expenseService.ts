import db from "../database/database";
import { Expense, Payment, Share } from "../types";

export const expenseService = {
  getAllExpenses(): Expense[] {
    try {
      const expenses = db.getAllSync<Expense>(
        "SELECT * FROM expenses ORDER BY date DESC, createdAt DESC"
      );
      return expenses;
    } catch (error) {
      console.error("Error fetching expenses:", error);
      return [];
    }
  },

  getExpenseById(id: string): Expense | null {
    try {
      const expense = db.getFirstSync<Expense>(
        "SELECT * FROM expenses WHERE id = ?",
        [id]
      );
      return expense || null;
    } catch (error) {
      console.error("Error fetching expense:", error);
      return null;
    }
  },

  addExpense(
    expense: Omit<Expense, "id" | "createdAt">,
    payments: Omit<Payment, "id" | "expenseId">[],
    shares: Omit<Share, "id" | "expenseId">[]
  ): string {
    const expenseId = `expense_${Date.now()}_${Math.random()}`;
    const createdAt = new Date().toISOString();

    try {
      // Insert expense
      db.runSync(
        `INSERT INTO expenses (id, title, totalAmount, date, category, distributionType, notes, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          expenseId,
          expense.title,
          expense.totalAmount,
          expense.date,
          expense.category,
          expense.distributionType,
          expense.notes || "",
          createdAt,
        ]
      );

      // Insert payments
      for (const payment of payments) {
        const paymentId = `payment_${Date.now()}_${Math.random()}`;
        db.runSync(
          "INSERT INTO payments (id, expenseId, memberId, amountPaid) VALUES (?, ?, ?, ?)",
          [paymentId, expenseId, payment.memberId, payment.amountPaid]
        );
      }

      // Insert shares
      for (const share of shares) {
        const shareId = `share_${Date.now()}_${Math.random()}`;
        db.runSync(
          "INSERT INTO shares (id, expenseId, memberId, amountOwed) VALUES (?, ?, ?, ?)",
          [shareId, expenseId, share.memberId, share.amountOwed]
        );
      }

      return expenseId;
    } catch (error) {
      console.error("Error adding expense:", error);
      throw error;
    }
  },

  getPaymentsForExpense(expenseId: string): Payment[] {
    try {
      const payments = db.getAllSync<Payment>(
        "SELECT * FROM payments WHERE expenseId = ?",
        [expenseId]
      );
      return payments;
    } catch (error) {
      console.error("Error fetching payments:", error);
      return [];
    }
  },

  getSharesForExpense(expenseId: string): Share[] {
    try {
      const shares = db.getAllSync<Share>(
        "SELECT * FROM shares WHERE expenseId = ?",
        [expenseId]
      );
      return shares;
    } catch (error) {
      console.error("Error fetching shares:", error);
      return [];
    }
  },

  deleteExpense(expenseId: string): void {
    db.runSync("DELETE FROM expenses WHERE id = ?", [expenseId]);
  },
};
