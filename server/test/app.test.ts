import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { MemoryTransactionStore } from '../src/transaction-store.js';
import type { Transaction } from '../src/types.js';
import type { CategorySuggester } from '../src/category-suggester.js';

const paycheck: Transaction = {
  id: 'income-1',
  date: '2026-08-01',
  description: 'August paycheck',
  amount: 3200,
  type: 'income',
  category: 'Salary',
};

const groceries: Transaction = {
  id: 'expense-1',
  date: '2026-08-03',
  description: 'Weekly groceries',
  amount: 86.42,
  type: 'expense',
  category: 'Food',
};

describe('transaction API', () => {
  let store: MemoryTransactionStore;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    store = new MemoryTransactionStore([paycheck, groceries]);
    app = createApp(store);
  });

  it('describes the service at the API root', async () => {
    const response = await request(app).get('/').expect(200);
    expect(response.body).toEqual({
      name: 'Budget Tracker API',
      status: 'ok',
      health: '/api/health',
      frontend: 'http://localhost:5173',
    });
  });

  it('lists and filters transactions', async () => {
    const all = await request(app).get('/api/transactions').expect(200);
    expect(all.body).toEqual([groceries, paycheck]);

    const filtered = await request(app)
      .get('/api/transactions?type=expense&category=food&search=GROCER')
      .expect(200);
    expect(filtered.body).toEqual([groceries]);
  });

  it('returns an AI category suggestion from the configured provider', async () => {
    const suggest = vi.fn().mockResolvedValue('Travel');
    const configuredApp = createApp(store, { suggest } satisfies CategorySuggester);
    const response = await request(configuredApp).post('/api/category-suggestion').send({
      description: 'Flight to Denver', type: 'expense', categories: ['Food', 'Travel'],
    }).expect(200);

    expect(response.body).toEqual({ category: 'Travel' });
    expect(suggest).toHaveBeenCalledWith({ description: 'Flight to Denver', type: 'expense', categories: ['Food', 'Travel'] });
  });

  it('validates suggestion input and handles missing or failed providers', async () => {
    await request(app).post('/api/category-suggestion').send({ description: 'x', type: 'other' }).expect(400);
    await request(app).post('/api/category-suggestion').send({ description: 'Flight', type: 'expense' }).expect(503);
    const failedApp = createApp(store, { suggest: vi.fn().mockRejectedValue(new Error('quota')) });
    const failed = await request(failedApp).post('/api/category-suggestion').send({ description: 'Flight', type: 'expense' }).expect(502);
    expect(failed.body.error).toBe('AI category suggestion is temporarily unavailable');
  });

  it('creates a validated transaction', async () => {
    const input = {
      date: '2026-08-04',
      description: 'Electric bill',
      amount: 74.25,
      type: 'expense',
      category: 'Utilities',
    };

    const response = await request(app).post('/api/transactions').send(input).expect(201);
    expect(response.body).toMatchObject(input);
    expect(response.body.id).toEqual(expect.any(String));
    expect(await store.read()).toHaveLength(3);
  });

  it('rejects invalid transaction data', async () => {
    const response = await request(app)
      .post('/api/transactions')
      .send({ ...groceries, amount: -1, description: '' })
      .expect(400);

    expect(response.body.error).toBe('Invalid request');
    expect(response.body.issues).toHaveLength(2);
  });

  it('updates an existing transaction', async () => {
    const input = {
      date: groceries.date,
      description: 'Groceries and toiletries',
      amount: 101.19,
      type: groceries.type,
      category: groceries.category,
    };

    const response = await request(app)
      .put(`/api/transactions/${groceries.id}`)
      .send(input)
      .expect(200);
    expect(response.body).toEqual({ id: groceries.id, ...input });
  });

  it('deletes an existing transaction', async () => {
    await request(app).delete(`/api/transactions/${groceries.id}`).expect(204);
    expect(await store.read()).toEqual([paycheck]);
  });

  it('returns 404 for missing updates and deletes', async () => {
    await request(app)
      .put('/api/transactions/missing')
      .send({ ...groceries, id: undefined })
      .expect(404);
    await request(app).delete('/api/transactions/missing').expect(404);
  });

  it('calculates the financial summary', async () => {
    const response = await request(app).get('/api/summary').expect(200);
    expect(response.body).toEqual({
      totalIncome: 3200,
      totalExpenses: 86.42,
      balance: 3113.58,
    });
  });
});
