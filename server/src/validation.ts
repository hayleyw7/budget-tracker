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

export const categorySuggestionSchema = z.object({
  description: z.string().trim().min(2).max(120),
  type: z.enum(transactionTypes),
  categories: z.array(z.string().trim().min(1).max(60)).max(100).default([]),
});
