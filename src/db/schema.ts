// Minimal schema placeholders; integrate WatermelonDB models later
export type Group = { id: string; name: string; currency: string };
export type Member = { id: string; groupId: string; name: string };
export type Expense = { id: string; groupId: string; payerId: string; amount: number; date: string };
export type Split = { id: string; expenseId: string; memberId: string; amount: number };
export type Settlement = { id: string; groupId: string; fromId: string; toId: string; amount: number; date: string };
export type Task = { id: string; groupId: string; name: string; frequency: string };
export type Assignment = { id: string; taskId: string; memberId: string; dueAt: string; status: string };
export type ActivityLog = { id: string; groupId: string; type: string; entityId: string; timestamp: string };
