import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import type { CategorySuggester } from './category-suggester.js';
import { TransactionService } from './transaction-service.js';
import type { TransactionStore } from './transaction-store.js';
import { categorySuggestionSchema, transactionFiltersSchema, transactionInputSchema } from './validation.js';

export function createApp(store: TransactionStore, categorySuggester?: CategorySuggester) {
  const app = express();
  const transactions = new TransactionService(store);

  app.use(cors());
  app.use(express.json());

  app.get('/', (_request, response) => {
    response.json({
      name: 'Budget Tracker API',
      status: 'ok',
      health: '/api/health',
      frontend: 'http://localhost:5173',
    });
  });

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.post('/api/category-suggestion', async (request, response) => {
    const input = categorySuggestionSchema.parse(request.body);
    if (!categorySuggester) {
      response.status(503).json({ error: 'AI category suggestions are not configured' });
      return;
    }
    try {
      response.json({ category: await categorySuggester.suggest(input) });
    } catch {
      response.status(502).json({ error: 'AI category suggestion is temporarily unavailable' });
    }
  });

  app.get('/api/transactions', async (request, response) => {
    const filters = transactionFiltersSchema.parse(request.query);
    response.json(await transactions.list(filters));
  });

  app.post('/api/transactions', async (request, response) => {
    const input = transactionInputSchema.parse(request.body);
    response.status(201).json(await transactions.create(input));
  });

  app.put('/api/transactions/:id', async (request, response) => {
    const input = transactionInputSchema.parse(request.body);
    const transaction = await transactions.update(request.params.id, input);
    if (!transaction) {
      response.status(404).json({ error: 'Transaction not found' });
      return;
    }
    response.json(transaction);
  });

  app.delete('/api/transactions/:id', async (request, response) => {
    const deleted = await transactions.delete(request.params.id);
    if (!deleted) {
      response.status(404).json({ error: 'Transaction not found' });
      return;
    }
    response.status(204).send();
  });

  app.get('/api/summary', async (_request, response) => {
    response.json(await transactions.summary());
  });

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof ZodError) {
      response.status(400).json({
        error: 'Invalid request',
        issues: error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
      });
      return;
    }

    console.error(error);
    response.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
