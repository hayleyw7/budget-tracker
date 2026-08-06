import type { TransactionFilters as Filters } from '../types';

interface TransactionFiltersProps {
  categories: string[];
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function TransactionFilters({ categories, filters, onChange }: TransactionFiltersProps) {
  return (
    <div className="filters" aria-label="Filter transactions">
      <label className="search-field">
        <span className="sr-only">Search descriptions</span>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          placeholder="Search descriptions"
        />
      </label>

      <label>
        <span className="sr-only">Filter by type</span>
        <select
          value={filters.type}
          onChange={(event) =>
            onChange({ ...filters, type: event.target.value as Filters['type'] })
          }
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </select>
      </label>

      <label>
        <span className="sr-only">Filter by category</span>
        <select
          value={filters.category}
          onChange={(event) => onChange({ ...filters, category: event.target.value })}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
