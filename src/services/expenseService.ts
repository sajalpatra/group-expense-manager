import db from '../database/database';
import { Expense, Payment, Share } from '../types';

export const expenseService = {
  async getAllExpenses(): Promise<Expense[]> {
    try {
      const expenses = await db.getAllAsync<Expense>(
        'SELECT * FROM expenses ORDER BY date DESC, createdAt DESC'
      );
      return expenses;
    } catch (error) {
      console.error('Error fetching expenses:', error);
      return [];
    }
  },

  async getExpenseById(id: string): Promise<Expense | null> {
    try {
      const expense = await db.getFirstAsync<Expense>('SELECT * FROM expenses WHERE id = ?', [id]);
      return expense || null;
    } catch (error) {
      console.error('Error fetching expense:', error);
      return null;
    }
  },

  async addExpense(
    expense: Omit<Expense, 'id' | 'createdAt'>,
    payments: Omit<Payment, 'id' | 'expenseId'>[],
    shares: Omit<Share, 'id' | 'expenseId'>[]
  ): Promise<string> {
    const expenseId = `expense_${Date.now()}_${Math.random()}`;
    const createdAt = new Date().toISOString();

    try {
      // Insert expense
      await db.runAsync(
        `INSERT INTO expenses (id, title, totalAmount, date, category, distributionType, notes, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [expenseId, expense.title, expense.totalAmount, expense.date, expense.category, expense.distributionType, expense.notes || '', createdAt]
      );

      // Insert payments
      for (const payment of payments) {
        const paymentId = `payment_${Date.now()}_${Math.random()}`;
        await db.runAsync(
          'INSERT INTO payments (id, expenseId, memberId, amountPaid) VALUES (?, ?, ?, ?)',
          [paymentId, expenseId, payment.memberId, payment.amountPaid]
        );
      }

      // Insert shares
      for (const share of shares) {
        const shareId = `share_${Date.now()}_${Math.random()}`;
        await db.runAsync(
          'INSERT INTO shares (id, expenseId, memberId, amountOwed) VALUES (?, ?, ?, ?)',
          [shareId, expenseId, share.memberId, share.amountOwed]
        );
      }

      return expenseId;
    } catch (error) {
      console.error('Error adding expense:', error);
      throw error;
    }
  },

  async getPaymentsForExpense(expenseId: string): Promise<Payment[]> {
    try {
      const payments = await db.getAllAsync<Payment>(
        'SELECT * FROM payments WHERE expenseId = ?',
        [expenseId]
      );
      return payments;
    } catch (error) {
      console.error('Error fetching payments:', error);
      return [];
    }
  },

  async getSharesForExpense(expenseId: string): Promise<Share[]> {
    try {
      const shares = await db.getAllAsync<Share>(
        'SELECT * FROM shares WHERE expenseId = ?',
        [expenseId]
      );
      return shares;
    } catch (error) {
      console.error('Error fetching shares:', error);
      return [];
    }
  },

  async deleteExpense(expenseId: string): Promise<void> {
    await db.runAsync('DELETE FROM expenses WHERE id = ?', [expenseId]);
  },
};
