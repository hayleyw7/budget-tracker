import { useState, type FormEvent } from 'react';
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
            onChange={(event) => setDescription(event.target.value)}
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
                onChange={() => setType('expense')}
              />
              Expense
            </label>
            <label>
              <input
                type="radio"
                name="type"
                value="income"
                checked={type === 'income'}
                onChange={() => setType('income')}
              />
              Income
            </label>
          </div>
        </fieldset>

        <label>
          Category
          <input
            required
            maxLength={60}
            list="category-suggestions"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="Food"
          />
          <datalist id="category-suggestions">
            {categories.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        </label>

        <button className="primary-button" type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Add transaction'}
        </button>
      </form>
    </section>
  );
}
