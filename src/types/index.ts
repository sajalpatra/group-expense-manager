export interface Group {
  id: string;
  name: string;
  description?: string;
  inviteCode: string;
  adminId: string;
  createdAt: string;
  isActive: boolean;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  userName: string;
  joinedAt: string;
  isAdmin: boolean;
}

export interface Member {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

export interface Expense {
  id: string;
  title: string;
  totalAmount: number;
  date: string;
  category: ExpenseCategory;
  distributionType: 'equal' | 'custom' | 'weighted';
  notes?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  expenseId: string;
  memberId: string;
  amountPaid: number;
}

export interface Share {
  id: string;
  expenseId: string;
  memberId: string;
  amountOwed: number;
}

export interface Settlement {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  settledAt: string;
  expenseId?: string;
}

export type ExpenseCategory = 
  | 'Vegetables' 
  | 'Fruits' 
  | 'Dairy' 
  | 'Snacks' 
  | 'Beverages' 
  | 'Groceries' 
  | 'Meat' 
  | 'Other';

export interface MemberBalance {
  memberId: string;
  memberName: string;
  totalPaid: number;
  totalOwed: number;
  netBalance: number; // positive = receivable, negative = payable
}

export interface SettlementSuggestion {
  from: Member;
  to: Member;
  amount: number;
}
