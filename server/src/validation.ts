import { z } from 'zod';
import { transactionTypes } from './types.js';

export const transactionInputSchema = z.object({
  date: z.iso.date(),
  description: z.string().trim().min(1, 'Description is required').max(120),
  amount: z.number().positive('Amount must be greater than zero').finite(),
  type: z.enum(transactionTypes),
  category: z.string().trim().min(1, 'Category is required').max(60),
});

export const transactionFiltersSchema = z.object({
  type: z.enum(transactionTypes).optional(),
  category: z.string().trim().optional(),
  search: z.string().trim().optional(),
});
