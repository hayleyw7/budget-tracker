import type { Summary, Transaction, TransactionFilters, TransactionInput, TransactionType } from './types';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? 'Something went wrong. Please try again.');
  }

  return (response.status === 204 ? undefined : response.json()) as Promise<T>;
}

export function getTransactions(filters: TransactionFilters): Promise<Transaction[]> {
  const parameters = new URLSearchParams();
  if (filters.type) parameters.set('type', filters.type);
  if (filters.category) parameters.set('category', filters.category);
  if (filters.search) parameters.set('search', filters.search);
  const query = parameters.size ? `?${parameters}` : '';
  return request(`/api/transactions${query}`);
}

export function getSummary(): Promise<Summary> {
  return request('/api/summary');
}

export function getCategorySuggestion(description: string, type: TransactionType, categories: string[]): Promise<{ category: string }> {
  return request('/api/category-suggestion', {
    method: 'POST',
    body: JSON.stringify({ description, type, categories }),
  });
}

export function createTransaction(input: TransactionInput): Promise<Transaction> {
  return request('/api/transactions', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function deleteTransaction(id: string): Promise<void> {
  return request(`/api/transactions/${id}`, { method: 'DELETE' });
}
