import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { suggestCategory, TransactionForm } from './TransactionForm';

afterEach(() => vi.unstubAllGlobals());

describe('suggestCategory', () => {
  it.each([
    ['Weekly groceries', 'expense', 'Food'],
    ['Apartment RENT', 'expense', 'Housing'],
    ['Electric bill', 'expense', 'Utilities'],
    ['Parking garage', 'expense', 'Transportation'],
    ['Movie tickets', 'expense', 'Entertainment'],
    ['Doctor copay', 'expense', 'Healthcare'],
    ['August paycheck', 'income', 'Salary'],
    ['Freelance client invoice', 'income', 'Freelance'],
    ['Dividend payment', 'income', 'Investment'],
    ['Birthday gift', 'income', 'Gift'],
  ] as const)('suggests %s as %s → %s', (description, type, expectedCategory) => {
    expect(suggestCategory(description, type)).toBe(expectedCategory);
  });

  it('returns no suggestion for unknown descriptions or keywords belonging to the other type', () => {
    expect(suggestCategory('Miscellaneous purchase', 'expense')).toBe('');
    expect(suggestCategory('Monthly paycheck', 'expense')).toBe('');
    expect(suggestCategory('Weekly groceries', 'income')).toBe('');
    expect(suggestCategory('', 'expense')).toBe('');
  });

  it('returns the first matching category when a description contains multiple matches', () => {
    expect(suggestCategory('Coffee before the movie', 'expense')).toBe('Food');
  });
});

describe('TransactionForm', () => {
  it('submits normalized transaction data and clears text fields', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<TransactionForm categories={['Food']} isSaving={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Description'), 'Weekly groceries');
    await user.type(screen.getByLabelText(/^Amount/), '86.42');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Food');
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
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('');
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
    await user.type(screen.getByRole('combobox', { name: 'Category' }), 'Salary');
    await user.click(screen.getByRole('button', { name: 'Add transaction' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ type: 'income' })));

    rerender(<TransactionForm categories={[]} isSaving onSubmit={onSubmit} />);
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
  });

  it('suggests a category from the description and still allows an override', async () => {
    const user = userEvent.setup();
    render(<TransactionForm categories={[]} isSaving={false} onSubmit={vi.fn()} />);

    await user.type(screen.getByLabelText('Description'), 'Weekly groceries');

    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Food');
    expect(screen.getByRole('status')).toHaveTextContent('Suggested locally');

    await user.clear(screen.getByRole('combobox', { name: 'Category' }));
    await user.type(screen.getByRole('combobox', { name: 'Category' }), 'Household');
    await user.type(screen.getByLabelText('Description'), ' and coffee');

    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Household');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('uses income-specific suggestions when the type changes', async () => {
    const user = userEvent.setup();
    render(<TransactionForm categories={[]} isSaving={false} onSubmit={vi.fn()} />);

    await user.type(screen.getByLabelText('Description'), 'August paycheck');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('');

    await user.click(screen.getByLabelText('Income'));
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Salary');

    await user.click(screen.getByLabelText('Expense'));
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('');
    expect(screen.getByRole('status')).toHaveTextContent('Checking for an AI category');
  });

  it('updates an automatic suggestion as the description changes', async () => {
    const user = userEvent.setup();
    render(<TransactionForm categories={[]} isSaving={false} onSubmit={vi.fn()} />);

    const descriptionInput = screen.getByLabelText('Description');
    await user.type(descriptionInput, 'rent');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Housing');

    await user.clear(descriptionInput);
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('');

    await user.type(descriptionInput, 'electric bill');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Utilities');
  });

  it('preserves a manually cleared category when the description changes', async () => {
    const user = userEvent.setup();
    render(<TransactionForm categories={[]} isSaving={false} onSubmit={vi.fn()} />);

    await user.type(screen.getByLabelText('Description'), 'coffee');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Food');

    await user.clear(screen.getByRole('combobox', { name: 'Category' }));
    await user.type(screen.getByLabelText('Description'), ' and dinner');

    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('retains form state and the manual override guard when saving fails', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(false);
    render(<TransactionForm categories={[]} isSaving={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Description'), 'coffee');
    await user.type(screen.getByLabelText(/^Amount/), '5');
    await user.clear(screen.getByRole('combobox', { name: 'Category' }));
    await user.type(screen.getByRole('combobox', { name: 'Category' }), 'Treats');
    await user.click(screen.getByRole('button', { name: 'Add transaction' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(screen.getByLabelText('Description')).toHaveValue('coffee');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Treats');

    await user.type(screen.getByLabelText('Description'), ' and dinner');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Treats');
  });

  it('enables suggestions for the next transaction after a successful save', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<TransactionForm categories={[]} isSaving={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Description'), 'coffee');
    await user.type(screen.getByLabelText(/^Amount/), '5');
    await user.clear(screen.getByRole('combobox', { name: 'Category' }));
    await user.type(screen.getByRole('combobox', { name: 'Category' }), 'Treats');
    await user.click(screen.getByRole('button', { name: 'Add transaction' }));

    await waitFor(() => expect(screen.getByLabelText('Description')).toHaveValue(''));
    await user.type(screen.getByLabelText('Description'), 'monthly rent');

    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Housing');
    expect(screen.getByRole('status')).toHaveTextContent('Suggested locally');
  });

  it('replaces the local fallback with a debounced AI suggestion', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ category: 'Travel' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<TransactionForm categories={['Travel']} isSaving={false} onSubmit={vi.fn()} />);

    await user.type(screen.getByLabelText('Description'), 'Flight to Denver');
    expect(screen.getByRole('status')).toHaveTextContent('Checking for an AI category');

    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Travel'), { timeout: 1500 });
    expect(screen.getByRole('status')).toHaveTextContent('Suggested with AI');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
