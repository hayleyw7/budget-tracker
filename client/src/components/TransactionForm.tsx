import { useState, type FormEvent } from 'react';
import type { TransactionInput, TransactionType } from '../types';

interface TransactionFormProps {
  categories: string[];
  isSaving: boolean;
  onSubmit: (input: TransactionInput) => Promise<boolean>;
}

const categoryRules: Record<TransactionType, Array<{ category: string; keywords: string[] }>> = {
  expense: [
    { category: 'Food', keywords: ['grocery', 'groceries', 'restaurant', 'lunch', 'dinner', 'coffee'] },
    { category: 'Housing', keywords: ['rent', 'mortgage'] },
    { category: 'Utilities', keywords: ['electric', 'internet', 'phone', 'utility', 'water'] },
    { category: 'Transportation', keywords: ['gas', 'fuel', 'parking', 'transit', 'uber', 'lyft'] },
    { category: 'Entertainment', keywords: ['movie', 'concert', 'streaming', 'game'] },
    { category: 'Healthcare', keywords: ['doctor', 'dentist', 'medical', 'pharmacy'] },
  ],
  income: [
    { category: 'Salary', keywords: ['paycheck', 'payroll', 'salary', 'wages'] },
    { category: 'Freelance', keywords: ['client', 'freelance', 'contract'] },
    { category: 'Investment', keywords: ['dividend', 'interest'] },
    { category: 'Gift', keywords: ['gift', 'reimbursement'] },
  ],
};

export function suggestCategory(description: string, type: TransactionType) {
  const normalizedDescription = description.toLocaleLowerCase();
  return categoryRules[type].find(({ keywords }) =>
    keywords.some((keyword) => normalizedDescription.includes(keyword)),
  )?.category ?? '';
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

  function updateDescription(nextDescription: string) {
    setDescription(nextDescription);
    if (!categoryWasEdited) setCategory(suggestCategory(nextDescription, type));
  }

  function updateType(nextType: TransactionType) {
    setType(nextType);
    if (!categoryWasEdited) setCategory(suggestCategory(description, nextType));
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
            onChange={(event) => {
              setCategory(event.target.value);
              setCategoryWasEdited(true);
            }}
            aria-describedby={category && !categoryWasEdited ? 'category-suggestion-note' : undefined}
            placeholder="Food"
          />
          <datalist id="category-suggestions">
            {categories.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
          {category && !categoryWasEdited && (
            <span className="field-note" id="category-suggestion-note" role="status">
              Suggested from the description — you can change it.
            </span>
          )}
        </div>

        <button className="primary-button" type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Add transaction'}
        </button>
      </form>
    </section>
  );
}
