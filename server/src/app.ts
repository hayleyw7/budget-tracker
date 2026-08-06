import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';
import { TransactionService } from './transaction-service.js';
import type { TransactionStore } from './transaction-store.js';
import { transactionFiltersSchema, transactionInputSchema } from './validation.js';

export function createApp(store: TransactionStore) {
  const app = express();
  const transactions = new TransactionService(store);

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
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
