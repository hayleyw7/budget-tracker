import { randomUUID } from 'node:crypto';
import type {
  Summary,
  Transaction,
  TransactionFilters,
  TransactionInput,
} from './types.js';
import type { TransactionStore } from './transaction-store.js';

export class TransactionService {
  constructor(private readonly store: TransactionStore) {}

  async list(filters: TransactionFilters = {}): Promise<Transaction[]> {
    const transactions = await this.store.read();
    const category = filters.category?.toLocaleLowerCase();
    const search = filters.search?.toLocaleLowerCase();

    return transactions
      .filter((transaction) => !filters.type || transaction.type === filters.type)
      .filter(
        (transaction) =>
          !category || transaction.category.toLocaleLowerCase() === category,
      )
      .filter(
        (transaction) =>
          !search || transaction.description.toLocaleLowerCase().includes(search),
      )
      .sort((first, second) => second.date.localeCompare(first.date));
  }

  async create(input: TransactionInput): Promise<Transaction> {
    const transactions = await this.store.read();
    const transaction = { id: randomUUID(), ...input };
    await this.store.write([...transactions, transaction]);
    return transaction;
  }

  async update(id: string, input: TransactionInput): Promise<Transaction | undefined> {
    const transactions = await this.store.read();
    const index = transactions.findIndex((transaction) => transaction.id === id);
    if (index === -1) return undefined;

    const updated = { id, ...input };
    transactions[index] = updated;
    await this.store.write(transactions);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const transactions = await this.store.read();
    const remaining = transactions.filter((transaction) => transaction.id !== id);
    if (remaining.length === transactions.length) return false;

    await this.store.write(remaining);
    return true;
  }

  async summary(): Promise<Summary> {
    const transactions = await this.store.read();
    const totalIncome = this.roundCurrency(
      transactions
        .filter(({ type }) => type === 'income')
        .reduce((total, { amount }) => total + amount, 0),
    );
    const totalExpenses = this.roundCurrency(
      transactions
        .filter(({ type }) => type === 'expense')
        .reduce((total, { amount }) => total + amount, 0),
    );

    return {
      totalIncome,
      totalExpenses,
      balance: this.roundCurrency(totalIncome - totalExpenses),
    };
  }

  private roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
