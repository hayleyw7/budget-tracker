export const transactionTypes = ['income', 'expense'] as const;

export type TransactionType = (typeof transactionTypes)[number];

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
}

export type TransactionInput = Omit<Transaction, 'id'>;

export interface TransactionFilters {
  type?: TransactionType;
  category?: string;
  search?: string;
}

export interface Summary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}
