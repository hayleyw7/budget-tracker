import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Transaction } from './types.js';

export interface TransactionStore {
  read(): Promise<Transaction[]>;
  write(transactions: Transaction[]): Promise<void>;
}

export class JsonTransactionStore implements TransactionStore {
  constructor(private readonly filePath: string) {}

  async read(): Promise<Transaction[]> {
    try {
      const contents = await readFile(this.filePath, 'utf8');
      return JSON.parse(contents) as Transaction[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  async write(transactions: Transaction[]): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.tmp`;
    await writeFile(temporaryPath, `${JSON.stringify(transactions, null, 2)}\n`, 'utf8');
    await rename(temporaryPath, this.filePath);
  }
}

export class MemoryTransactionStore implements TransactionStore {
  constructor(private transactions: Transaction[] = []) {}

  async read(): Promise<Transaction[]> {
    return structuredClone(this.transactions);
  }

  async write(transactions: Transaction[]): Promise<void> {
    this.transactions = structuredClone(transactions);
  }
}
