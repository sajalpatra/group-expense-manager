import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('expenseManager.db');

const generateInviteCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing characters
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const initDatabase = async () => {
  try {
    // Current User table (stores the current user's info)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS current_user (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);

    // Groups table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS groups (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        inviteCode TEXT UNIQUE NOT NULL,
        adminId TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        isActive INTEGER DEFAULT 1
      );
    `);

    // Group Members table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS group_members (
        id TEXT PRIMARY KEY,
        groupId TEXT NOT NULL,
        userId TEXT NOT NULL,
        userName TEXT NOT NULL,
        joinedAt TEXT NOT NULL,
        isAdmin INTEGER DEFAULT 0,
        FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
      );
    `);

    // Members table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS members (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        isActive INTEGER DEFAULT 1,
        createdAt TEXT NOT NULL
      );
    `);

    // Expenses table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        totalAmount REAL NOT NULL,
        date TEXT NOT NULL,
        category TEXT NOT NULL,
        distributionType TEXT NOT NULL,
        notes TEXT,
        createdAt TEXT NOT NULL
      );
    `);

    // Payments table (who paid)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        expenseId TEXT NOT NULL,
        memberId TEXT NOT NULL,
        amountPaid REAL NOT NULL,
        FOREIGN KEY (expenseId) REFERENCES expenses(id) ON DELETE CASCADE,
        FOREIGN KEY (memberId) REFERENCES members(id)
      );
    `);

    // Shares table (who owes)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS shares (
        id TEXT PRIMARY KEY,
        expenseId TEXT NOT NULL,
        memberId TEXT NOT NULL,
        amountOwed REAL NOT NULL,
        FOREIGN KEY (expenseId) REFERENCES expenses(id) ON DELETE CASCADE,
        FOREIGN KEY (memberId) REFERENCES members(id)
      );
    `);

    // Settlements table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settlements (
        id TEXT PRIMARY KEY,
        fromMemberId TEXT NOT NULL,
        toMemberId TEXT NOT NULL,
        amount REAL NOT NULL,
        settledAt TEXT NOT NULL,
        expenseId TEXT,
        FOREIGN KEY (fromMemberId) REFERENCES members(id),
        FOREIGN KEY (toMemberId) REFERENCES members(id),
        FOREIGN KEY (expenseId) REFERENCES expenses(id)
      );
    `);

    // Initialize current user if none exists
    const users = await db.getAllAsync('SELECT * FROM current_user');
    if (users.length === 0) {
      const userId = `user_${Date.now()}`;
      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT INTO current_user (id, name, createdAt) VALUES (?, ?, ?)',
        [userId, 'You', now]
      );
      // Note: Default group creation moved to WelcomeScreen
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

export default db;
