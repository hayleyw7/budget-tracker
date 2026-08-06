import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TransactionList } from './TransactionList';
import type { Transaction } from '../types';

const transaction: Transaction = {
  id: 'expense-1',
  date: '2026-08-03',
  description: 'Weekly groceries',
  amount: 86.42,
  type: 'expense',
  category: 'Food',
};

describe('TransactionList', () => {
  it('renders transaction details and exposes a named delete action', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <TransactionList
        deletingId={null}
        isLoading={false}
        transactions={[transaction]}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByText('Weekly groceries')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('−$86.42')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete Weekly groceries' }));
    expect(onDelete).toHaveBeenCalledWith(transaction);
  });

  it('announces empty and loading states', () => {
    const { rerender } = render(
      <TransactionList deletingId={null} isLoading transactions={[]} onDelete={vi.fn()} />,
    );
    expect(screen.getByText('Loading transactions…')).toBeInTheDocument();

    rerender(
      <TransactionList deletingId={null} isLoading={false} transactions={[]} onDelete={vi.fn()} />,
    );
    expect(screen.getByText('No transactions match this view.')).toBeInTheDocument();
  });
});
