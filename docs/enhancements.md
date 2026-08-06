# Automatic Category Suggestions

This enhancement helps users categorize a transaction while they type its description. It is entirely client-side: it does not change the transaction model, API endpoints, server validation, or JSON storage. The implementation uses a small keyword map, React state, and the existing category input. No package or external service was added.

**Files changed**

- `client/src/components/TransactionForm.tsx` contains all suggestion rules and form behavior. The enhancement-specific code is at lines 10–32, 44–54, 70, 90, 133, 143, and 150–175.
- `client/src/components/TransactionForm.test.tsx` contains matcher and form-interaction coverage at lines 6–175.
- `client/src/styles.css` lines 155–156 lay out the category field and style the explanatory note with the `.form-field` and `.field-note` classes.
- `README.md` lines 128–130 records which enhancement was chosen and summarizes its user value. Line 139 marks the enhancement checklist item complete.
- `docs/enhancements.md` contains the detailed implementation explanation.
- `client/package.json`, `package.json`, and `package-lock.json` pin the test-only `jsdom` dependency to `26.1.0` and `@testing-library/jest-dom` to `6.6.3`. These versions support the documented Node 20 runtime and allow Vitest to run consistently.

Line numbers describe commit `80d9809` and may move as the files are edited in later commits. The function and variable names below are more durable references.

**Rules and matching: `TransactionForm.tsx` lines 10–32**

The `categoryRules` constant is a `Record<TransactionType, ...>`. That type requires one rule list for each valid `TransactionType`: `expense` and `income`. Every list item has a `category` to suggest and a `keywords` array to search for.

```tsx
const categoryRules: Record<TransactionType, Array<{ category: string; keywords: string[] }>> = {
  expense: [
    { category: 'Food', keywords: ['grocery', 'groceries', 'restaurant', 'lunch', 'dinner', 'coffee'] },
    { category: 'Housing', keywords: ['rent', 'mortgage'] },
    // Additional expense rules...
  ],
  income: [
    { category: 'Salary', keywords: ['paycheck', 'payroll', 'salary', 'wages'] },
    // Additional income rules...
  ],
};
```

The exported `suggestCategory(description, type)` function performs the lookup. Its parameters are the current `description` string and current `type`. The function converts the description to lowercase using `toLocaleLowerCase()`, selects `categoryRules[type]`, and uses `find()` plus `some()` to return the first category with a matching keyword. The `?? ''` fallback returns an empty string when nothing matches.

```tsx
export function suggestCategory(description: string, type: TransactionType) {
  const normalizedDescription = description.toLocaleLowerCase();
  return categoryRules[type].find(({ keywords }) =>
    keywords.some((keyword) => normalizedDescription.includes(keyword)),
  )?.category ?? '';
}
```

For example, `suggestCategory('Weekly groceries', 'expense')` returns `Food`. The same description as an `income` returns an empty string because income and expense rules are intentionally separate. `suggestCategory('August Paycheck', 'income')` returns `Salary`; capitalization does not matter.

**State and update functions: `TransactionForm.tsx` lines 38–54**

The existing `TransactionForm` component owns the form state. Two existing state values participate in matching: `description`/`setDescription` and `type`/`setType`. The enhancement uses the existing `category`/`setCategory` state and adds `categoryWasEdited`/`setCategoryWasEdited`:

```tsx
const [description, setDescription] = useState('');
const [type, setType] = useState<TransactionType>('expense');
const [category, setCategory] = useState('');
const [categoryWasEdited, setCategoryWasEdited] = useState(false);
```

`categoryWasEdited` is the safeguard against overwriting the user. It starts as `false`, which permits suggestions. The `updateDescription(nextDescription)` function stores each new description and requests a new suggestion only while `categoryWasEdited` is false. The `updateType(nextType)` function does the same when the user switches between Expense and Income.

```tsx
function updateDescription(nextDescription: string) {
  setDescription(nextDescription);
  if (!categoryWasEdited) setCategory(suggestCategory(nextDescription, type));
}

function updateType(nextType: TransactionType) {
  setType(nextType);
  if (!categoryWasEdited) setCategory(suggestCategory(description, nextType));
}
```

The description input calls `updateDescription(event.target.value)` at line 90. The Expense and Income radio inputs call `updateType('expense')` and `updateType('income')` at lines 133 and 143. This means suggestions react to both relevant inputs without a `useEffect` or additional render cycle.

**Manual override and reset: `TransactionForm.tsx` lines 56–70 and 150–175**

The category input remains an ordinary required text input. Its `onChange` handler first saves the user-entered value with `setCategory(event.target.value)`, then calls `setCategoryWasEdited(true)`. From that point onward, `updateDescription` and `updateType` preserve the manual value because their `if (!categoryWasEdited)` condition is false.

```tsx
onChange={(event) => {
  setCategory(event.target.value);
  setCategoryWasEdited(true);
}}
```

Clearing the category also counts as a manual decision. Later description changes therefore do not immediately refill a field the user deliberately cleared. When `handleSubmit()` receives `true` from the `onSubmit` prop, it clears the form and calls `setCategoryWasEdited(false)` at line 70. The next transaction can then receive automatic suggestions again.

The existing `list="category-suggestions"` and `<datalist>` are unchanged, so categories from saved transactions remain available as browser suggestions. Automatic suggestions complement this existing behavior rather than replacing it.

**Accessible feedback: `TransactionForm.tsx` lines 150–175; `styles.css` lines 155–156**

The note appears only when `category` contains an automatically suggested value and `categoryWasEdited` is still false:

```tsx
{category && !categoryWasEdited && (
  <span className="field-note" id="category-suggestion-note" role="status">
    Suggested from the description — you can change it.
  </span>
)}
```

The explicit `<label htmlFor="transaction-category">` and matching input `id` keep the field's accessible name as `Category`. The note is outside the label so its sentence does not accidentally become part of that name. The input conditionally uses `aria-describedby="category-suggestion-note"`, connecting the explanation to the field for assistive technology. `role="status"` announces the suggestion without interrupting the user. The `.form-field` rule retains the original vertical layout, and `.field-note` uses the existing `--muted` color and a small readable size:

```css
.form-field { display: grid; gap: 0.4rem; }
.field-note { color: var(--muted); font-size: 0.72rem; font-weight: 500; }
```

**Tests: `TransactionForm.test.tsx` lines 6–175**

The `suggestCategory` unit-test group at lines 6–32 exercises all ten category outcomes. Its table covers Food, Housing, Utilities, Transportation, Entertainment, Healthcare, Salary, Freelance, Investment, and Gift. Additional sad-path assertions cover an empty description, an unknown description, and keywords used with the wrong transaction type. A multiple-match case confirms that rule order is deterministic and the first matching category wins.

The `TransactionForm` tests at lines 34–175 cover both existing form behavior and the complete enhancement lifecycle:

- A suggested category is submitted with the normalized transaction and all expected fields reset after success.
- Income submission and the disabled saving state continue to work.
- `Weekly groceries` suggests `Food`, displays the status note, permits a `Household` override, and preserves that override when the description changes.
- `August paycheck` produces no Expense match, becomes `Salary` when switched to Income, and clears when switched back to Expense.
- An automatic suggestion changes from `Housing` to empty to `Utilities` as the description changes from `rent` to blank to `electric bill`.
- Manually clearing Category prevents later matching description text from refilling it.
- A failed save preserves the description, manual category, and no-overwrite guard.
- A successful save resets the no-overwrite guard, allowing the next transaction to receive a new suggestion.

The full repository command `npm test` runs 7 server tests and 25 client tests. The client total includes 20 form tests plus all original API, filter, and transaction-list tests. `npm run typecheck` checks both TypeScript workspaces, and `npm run build` produces both production builds.

**End-to-end behavior**

1. The user types a description or changes the transaction type.
2. `updateDescription` or `updateType` checks `categoryWasEdited`.
3. If the category has not been manually edited, `suggestCategory` lowercases the description and searches the matching type's `categoryRules`.
4. The first matching rule supplies the category through `setCategory`; no match supplies an empty string.
5. React renders that value in the existing Category input and shows the accessible `.field-note` message.
6. If the user edits or clears Category, its `onChange` sets `categoryWasEdited` to `true`, preventing further automatic replacements.
7. After a successful save, `handleSubmit` resets `categoryWasEdited` to `false` for the next transaction.
