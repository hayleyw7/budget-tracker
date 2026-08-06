import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TransactionFilters } from './TransactionFilters';

describe('TransactionFilters', () => {
  it('reports search, type, and category changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const filters = { type: '', category: '', search: '' } as const;
    render(
      <TransactionFilters categories={['Food', 'Salary']} filters={filters} onChange={onChange} />,
    );

    await user.type(screen.getByRole('searchbox', { name: 'Search descriptions' }), 'rent');
    expect(onChange).toHaveBeenCalledWith({ ...filters, search: 'r' });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by type' }), 'expense');
    expect(onChange).toHaveBeenCalledWith({ ...filters, type: 'expense' });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by category' }), 'Food');
    expect(onChange).toHaveBeenCalledWith({ ...filters, category: 'Food' });
  });
});
