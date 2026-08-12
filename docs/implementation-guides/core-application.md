# Core Application Implementation Guide

## Overview

### Summary

This is a two-part app: the browser shows and edits the budget, while the server checks and saves the transactions.

### Details

The application is a small npm-workspace monorepo with a React client and an Express API. A transaction moves through four layers: the React form creates a typed input, the API client sends JSON, the Express route validates it, and the transaction service writes it through a storage interface. Reads follow the reverse path and are rendered as summary cards, filters, and a transaction table.

## Entry Points and Types

### Summary

These files start the client and server, and the shared types make both sides agree on what a transaction looks like.

### Details

- `client/src/main.tsx` lines 1–10 mounts the React `App` component into the HTML element with id `root` and imports the global stylesheet.
- `client/src/App.tsx` lines 18–175 is the frontend coordinator. It owns remote data, filter state, loading states, messages, and create/delete workflows.
- `server/src/index.ts` loads the root `.env.local`/`.env` files, selects port `3001` unless `PORT` is set, creates the JSON store and optional Groq category suggester, passes both dependencies into `createApp`, and starts Express.
- `client/src/types.ts` and `server/src/types.ts` define matching `Transaction`, `TransactionInput`, `TransactionFilters`, `Summary`, and `TransactionType` types.

The central model is a `Transaction`. `TransactionInput` uses TypeScript's `Omit` utility because the server, rather than the form, generates the `id`:

```ts
interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
}

type TransactionInput = Omit<Transaction, 'id'>;
```

The client filter type uses empty strings to represent unselected controls. The server filter fields are optional because missing URL query parameters arrive as `undefined`. The `Summary` interface contains `totalIncome`, `totalExpenses`, and `balance` on both sides.

## Frontend State

### Summary

`App` is the dashboard's organizer: it remembers the data, loads it, tracks what the user is doing, and shows errors or success messages.

### Details

`emptySummary` and `emptyFilters` provide stable initial and reset values. The `App` component owns these state pairs:

```tsx
const [transactions, setTransactions] = useState<Transaction[]>([]);
const [categories, setCategories] = useState<string[]>([]);
const [summary, setSummary] = useState<Summary>(emptySummary);
const [filters, setFilters] = useState<Filters>(emptyFilters);
const [isLoading, setIsLoading] = useState(true);
const [isSaving, setIsSaving] = useState(false);
const [deletingId, setDeletingId] = useState<string | null>(null);
const [error, setError] = useState('');
const [notice, setNotice] = useState('');
```

`transactions`, `categories`, and `summary` contain API data. `filters` contains the current search/type/category selection. `isLoading`, `isSaving`, and `deletingId` prevent ambiguous UI states and disable the relevant action. `error` and `notice` drive the alert and success messages.

`refreshSummary()` calls `getSummary()` and updates `summary`. `refreshTransactions(nextFilters)` sets `isLoading`, fetches the filtered list, clears an old error after success, reports a readable error after failure, and always clears the loading state in `finally`.

The effect at lines 46–49 waits 200 milliseconds after a filter change before calling `refreshTransactions(filters)`. Its cleanup cancels the previous timeout, so rapid search keystrokes do not send a request for every intermediate value. The initial-load effect at lines 51–65 requests the complete transaction list and summary in parallel. It derives `categories` with `Set` to remove duplicates and `localeCompare` to sort them.

`activeFilterCount` uses `useMemo` to count nonempty filter fields. Lines 144–148 use it to conditionally render a clear button and grammatically choose `filter` or `filters`.

## API Client

### Summary

These functions are the browser's messenger; they ask the server for data and turn server problems into readable errors.

### Details

The generic `request<T>(path, options)` function is the only direct `fetch` wrapper. It adds the JSON content type, merges method/body options, throws the server's `error` message for non-2xx responses, and handles a `204 No Content` response without trying to parse JSON.

```ts
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? 'Something went wrong. Please try again.');
  }

  return (response.status === 204 ? undefined : response.json()) as Promise<T>;
}
```

`getTransactions(filters)` builds `URLSearchParams` only for active values. `getSummary()` requests `/api/summary`. `createTransaction(input)` sends a JSON `POST`, and `deleteTransaction(id)` sends `DELETE` to the resource URL. The AI enhancement adds `getCategorySuggestion(description, type, categories)` through the same wrapper. Vite proxies these `/api` paths to the server during local development.

## Create Transactions

### Summary

The form gathers the five transaction fields, sends them to the server, and clears only after the server says the save worked.

### Details

`TransactionForm` owns the input values for `date`, `description`, `amount`, `type`, and `category`. Native HTML constraints require values, limit description/category lengths, enforce a positive amount with a `0.01` step, and supply date/radio semantics. `handleSubmit()` prevents normal browser navigation, trims text, converts the amount string with `Number`, and awaits the `onSubmit` prop.

```tsx
const saved = await onSubmit({
  date,
  description: description.trim(),
  amount: Number(amount),
  type,
  category: category.trim(),
});
```

`App` passes `handleCreate` as that prop. `handleCreate(input)` sets `isSaving`, calls `createTransaction`, adds the returned category to the unique sorted category list, refreshes transactions and summary in parallel, and shows `Transaction added.`. It returns `true` only after success, which tells the form to clear its fields. On failure it preserves the form, shows the caught message, and returns `false`. The `finally` block always restores `isSaving`.

The form's AI-assisted category behavior is deliberately separated from the core create workflow. It still submits an ordinary `TransactionInput`, and the server still validates and stores that input exactly as before. See [Enhancements Implementation Guide](enhancements.md) for the suggestion lifecycle.

## Search and Filters

### Summary

The filters describe which transactions the user wants, and the list displays the matching results or a loading/empty message.

### Details

`TransactionFilters` is a controlled component. It receives the entire `filters` object and calls `onChange` with a copied object containing only the changed field:

```tsx
onChange={(event) => onChange({ ...filters, search: event.target.value })}
```

The search field changes `search`, the first select changes `type`, and the second changes `category`. Visually hidden `.sr-only` text provides accessible control names. The category options come from the unique list created in `App`.

`TransactionList` handles three states. It returns `Loading transactions…` while `isLoading` is true, returns `No transactions match this view.` for an empty completed result, and otherwise renders a semantic table. `Intl.NumberFormat` formats USD amounts, `Intl.DateTimeFormat` formats stored dates in UTC, and the displayed sign is `+` for income or `−` for expenses. Every delete button has an `aria-label` containing the transaction description. Only the row whose id matches `deletingId` is disabled and displays `Deleting…`.

## Delete Transactions

### Summary

The app asks for confirmation, deletes only after approval, refreshes the totals, and reports whether it worked.

### Details

`handleDelete(transaction)` first asks for confirmation using the description. Canceling returns before any state or API change. Confirming stores the transaction id in `deletingId`, clears an old notice, calls `deleteTransaction`, and refreshes both the filtered list and summary. A success displays `Transaction deleted.`; a failure displays the caught API error. `finally` resets `deletingId` even if the request fails.

## Financial Summary

### Summary

The server adds income and expenses, subtracts them for the balance, and the client displays all three as dollar amounts.

### Details

`SummaryPanel` receives one typed `summary` prop and renders Income, Expenses, and Balance as USD-formatted values inside a section labelled `Financial summary`.

On the server, `TransactionService.summary()` reads every transaction, filters income and expenses separately, and reduces each group to a total. `roundCurrency(value)` rounds to cents and includes `Number.EPSILON` to reduce common floating-point rounding errors. Balance is the rounded result of income minus expenses:

```ts
return {
  totalIncome,
  totalExpenses,
  balance: this.roundCurrency(totalIncome - totalExpenses),
};
```

## Routes and Validation

### Summary

Routes are the server's doors, and validation is the guard that rejects missing or invalid data before it gets inside.

### Details

`createApp(store, categorySuggester?)` receives its storage and optional AI provider instead of constructing them. It creates one `TransactionService`, enables CORS and JSON parsing, and registers these routes:

- `GET /` returns the API name, status, health path, and local frontend URL.
- `GET /api/health` returns `{ status: 'ok' }`.
- `POST /api/category-suggestion` validates classification context and returns an AI category, `503` when unconfigured, or `502` when the provider fails.
- `GET /api/transactions` validates query filters and calls `transactions.list(filters)`.
- `POST /api/transactions` validates the body, calls `transactions.create(input)`, and returns status `201`.
- `PUT /api/transactions/:id` validates the body and returns the updated transaction or `404`.
- `DELETE /api/transactions/:id` returns `204` after deletion or `404` when the id is missing.
- `GET /api/summary` returns `transactions.summary()`.

`transactionInputSchema` in `server/src/validation.ts` requires an ISO date, a trimmed nonempty description of at most 120 characters, a positive finite number, an `income` or `expense` type, and a trimmed nonempty category of at most 60 characters. `transactionFiltersSchema` validates the optional type, category, and search query values. `categorySuggestionSchema` separately validates a 2–120 character description, transaction type, and at most 100 existing category names.

The error middleware turns a `ZodError` into status `400`, the message `Invalid request`, and field-level `{ field, message }` issues. Unexpected errors are logged and return a generic `500` response without exposing internal details.

## Business Logic

### Summary

This class contains the rules for finding, creating, changing, deleting, and totaling transactions.

### Details

`TransactionService` contains operations independent of Express and file I/O:

- `list(filters)` performs exact type matching, case-insensitive exact category matching, and case-insensitive partial description matching. It sorts newest dates first.
- `create(input)` generates an id with `randomUUID()`, appends the transaction, persists the array, and returns the created value.
- `update(id, input)` uses `findIndex`; it returns `undefined` without writing when the id is absent, or replaces and persists the matching item.
- `delete(id)` filters out the id; it returns `false` without writing if the array length did not change, or persists and returns `true`.
- `summary()` calculates income, expenses, and balance as described above.

Keeping these decisions in the service means routes only translate HTTP requests/responses, and storage only reads/writes data.

## Data Storage

### Summary

The real store saves transactions in a JSON file; the test store keeps pretend transactions in memory so tests stay fast and isolated.

### Details

`TransactionStore` is an interface with `read()` and `write(transactions)`. `JsonTransactionStore` is the production implementation. `read()` parses the configured JSON file and treats `ENOENT` as an empty budget. Other file errors are rethrown. `write()` creates the parent directory, writes formatted JSON to a `.tmp` path, and renames that temporary file over the real path. The rename makes a partially written destination less likely.

```ts
const temporaryPath = `${this.filePath}.tmp`;
await writeFile(temporaryPath, `${JSON.stringify(transactions, null, 2)}\n`, 'utf8');
await rename(temporaryPath, this.filePath);
```

`MemoryTransactionStore` is the test implementation. It avoids disk I/O and uses `structuredClone` on reads and writes so callers cannot mutate its internal array accidentally. The dependency injection in `createApp(store, categorySuggester?)` lets the same routes use either storage implementation and a fake suggestion provider in tests.

## Tests

### Summary

The tests pretend to use the app and API, then check that the expected data, messages, filters, totals, and errors appear.

### Details

The server suite contains 12 tests. Supertest coverage exercises API metadata, combined list filters and ordering, successful creation with a generated id, rejected invalid fields, update, delete, missing-resource `404` responses, summary arithmetic, suggestion validation, provider availability, and safe failures. Dedicated provider tests cover Groq request and response handling.

The client suite contains 27 tests. It covers API query encoding and errors, the AI suggestion request boundary, controlled filter changes, table/delete behavior, loading/empty states, form submission/income/saving behavior, local matching rules, debounced AI replacement, and manual overrides.

The root commands run both workspaces:

```bash
npm test
npm run typecheck
npm run build
```
