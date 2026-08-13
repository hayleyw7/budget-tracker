import { useEffect, useState, type FormEvent } from 'react';
import { getCategorySuggestion } from '../api';
import type { TransactionInput, TransactionType } from '../types';

interface TransactionFormProps {
  categories: string[];
  isSaving: boolean;
  onSubmit: (input: TransactionInput) => Promise<boolean>;
}

function today() {
  return new Date().toLocaleDateString('en-CA');
}

export function TransactionForm({ categories, isSaving, onSubmit }: TransactionFormProps) {
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState('');
  const [categoryWasEdited, setCategoryWasEdited] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestionUnavailable, setSuggestionUnavailable] = useState(false);

  useEffect(() => {
    if (categoryWasEdited || description.trim().length < 2) {
      setIsSuggesting(false);
      setSuggestionUnavailable(false);
      if (!categoryWasEdited) setCategory('');
      return;
    }
    let cancelled = false;
    setCategory('');
    setSuggestionUnavailable(false);
    setIsSuggesting(true);
    const timeout = window.setTimeout(() => {
      void getCategorySuggestion(description.trim(), type, categories)
        .then(({ category: suggested }) => {
          if (!cancelled) {
            setCategory(suggested);
            setSuggestionUnavailable(false);
          }
        })
        .catch(() => {
          if (!cancelled) setSuggestionUnavailable(true);
        })
        .finally(() => {
          if (!cancelled) setIsSuggesting(false);
        });
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [categories, categoryWasEdited, description, type]);

  function updateDescription(nextDescription: string) {
    setDescription(nextDescription);
    setSuggestionUnavailable(false);
    if (!categoryWasEdited) setCategory('');
  }

  function updateType(nextType: TransactionType) {
    setType(nextType);
    setSuggestionUnavailable(false);
    if (!categoryWasEdited) setCategory('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await onSubmit({
      date,
      description: description.trim(),
      amount: Number(amount),
      type,
      category: category.trim(),
    });

    if (saved) {
      setDescription('');
      setAmount('');
      setCategory('');
      setCategoryWasEdited(false);
      setSuggestionUnavailable(false);
    }
  }

  return (
    <section className="panel form-panel" aria-labelledby="add-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">New entry</p>
          <h2 id="add-heading">Add transaction</h2>
        </div>
      </div>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <label>
          Description
          <input
            required
            maxLength={120}
            value={description}
            onChange={(event) => updateDescription(event.target.value)}
            placeholder="Groceries"
          />
        </label>

        <div className="form-row">
          <label>
            Amount
            <span className="amount-input">
              <span aria-hidden="true">$</span>
              <input
                required
                min="0.01"
                step="0.01"
                inputMode="decimal"
                type="number"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
              />
            </span>
          </label>

          <label>
            Date
            <input
              required
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
        </div>

        <fieldset>
          <legend>Type</legend>
          <div className="type-options">
            <label>
              <input
                type="radio"
                name="type"
                value="expense"
                checked={type === 'expense'}
                onChange={() => updateType('expense')}
              />
              Expense
            </label>
            <label>
              <input
                type="radio"
                name="type"
                value="income"
                checked={type === 'income'}
                onChange={() => updateType('income')}
              />
              Income
            </label>
          </div>
        </fieldset>

        <div className="form-field">
          <label htmlFor="transaction-category">Category</label>
          <input
            id="transaction-category"
            required
            maxLength={60}
            list="category-suggestions"
            value={category}
            onFocus={(event) => {
              if (category && !categoryWasEdited) event.currentTarget.select();
            }}
            onChange={(event) => {
              setCategory(event.target.value);
              setCategoryWasEdited(true);
              setSuggestionUnavailable(false);
            }}
            aria-describedby="category-suggestion-note"
            placeholder="Enter a category"
          />
          <datalist id="category-suggestions">
            {categories.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
          <span className="field-note category-note" id="category-suggestion-note" role="status">
            {isSuggesting && !categoryWasEdited && !category
              ? 'Checking for an AI category…'
              : category && !categoryWasEdited
                ? 'Suggested with AI — you can change it.'
                : suggestionUnavailable && !categoryWasEdited
                  ? 'No AI suggestion — enter a category manually.'
                  : ''}
          </span>
        </div>

        <button className="primary-button" type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Add transaction'}
        </button>
      </form>
    </section>
  );
}
