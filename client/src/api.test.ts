import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTransaction, getCategorySuggestion, getTransactions } from './api';

afterEach(() => vi.unstubAllGlobals());

describe('budget API client', () => {
  it('encodes active transaction filters', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await getTransactions({ type: 'expense', category: 'Food & Drink', search: 'coffee' });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/transactions?type=expense&category=Food+%26+Drink&search=coffee',
      expect.objectContaining({ headers: { 'Content-Type': 'application/json' } }),
    );
  });

  it('surfaces API errors when a transaction cannot be created', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: 'Invalid request' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    await expect(
      createTransaction({
        date: '2026-08-03',
        description: '',
        amount: 10,
        type: 'expense',
        category: 'Food',
      }),
    ).rejects.toThrow('Invalid request');
  });

  it('requests an AI suggestion without exposing a provider key', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ category: 'Travel' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getCategorySuggestion('Flight', 'expense', ['Travel'])).resolves.toEqual({ category: 'Travel' });
    expect(fetchMock).toHaveBeenCalledWith('/api/category-suggestion', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ description: 'Flight', type: 'expense', categories: ['Travel'] }),
    }));
    expect(JSON.stringify(fetchMock.mock.calls)).not.toContain('GROQ_API_KEY');
  });
});
