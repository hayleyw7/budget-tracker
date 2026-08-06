import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TransactionForm } from './TransactionForm';

describe('TransactionForm', () => {
  it('submits normalized transaction data and clears text fields', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<TransactionForm categories={['Food']} isSaving={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Description'), 'Weekly groceries');
    await user.type(screen.getByLabelText(/^Amount/), '86.42');
    await user.type(screen.getByLabelText('Category'), 'Food');
    await user.click(screen.getByRole('button', { name: 'Add transaction' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        description: 'Weekly groceries',
        amount: 86.42,
        type: 'expense',
        category: 'Food',
      }),
    );
    expect(screen.getByLabelText('Description')).toHaveValue('');
    expect(screen.getByLabelText(/^Amount/)).toHaveValue(null);
    expect(screen.getByLabelText('Category')).toHaveValue('');
  });

  it('allows an income transaction and disables submission while saving', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(false);
    const { rerender } = render(
      <TransactionForm categories={[]} isSaving={false} onSubmit={onSubmit} />,
    );

    await user.click(screen.getByLabelText('Income'));
    await user.type(screen.getByLabelText('Description'), 'Paycheck');
    await user.type(screen.getByLabelText(/^Amount/), '2000');
    await user.type(screen.getByLabelText('Category'), 'Salary');
    await user.click(screen.getByRole('button', { name: 'Add transaction' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ type: 'income' })));

    rerender(<TransactionForm categories={[]} isSaving onSubmit={onSubmit} />);
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
  });
});
