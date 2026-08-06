import { useCallback, useEffect, useMemo, useState } from 'react';
import { createTransaction, deleteTransaction, getSummary, getTransactions } from './api';
import { SummaryPanel } from './components/SummaryPanel';
import { TransactionFilters } from './components/TransactionFilters';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import type {
  Summary,
  Transaction,
  TransactionFilters as Filters,
  TransactionInput,
} from './types';

const emptySummary: Summary = { totalIncome: 0, totalExpenses: 0, balance: 0 };
const emptyFilters: Filters = { type: '', category: '', search: '' };

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refreshSummary = useCallback(async () => {
    setSummary(await getSummary());
  }, []);

  const refreshTransactions = useCallback(async (nextFilters: Filters) => {
    setIsLoading(true);
    try {
      setTransactions(await getTransactions(nextFilters));
      setError('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load transactions.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => void refreshTransactions(filters), 200);
    return () => window.clearTimeout(timeout);
  }, [filters, refreshTransactions]);

  useEffect(() => {
    void Promise.all([getTransactions(emptyFilters), getSummary()])
      .then(([allTransactions, nextSummary]) => {
        setCategories(
          [...new Set(allTransactions.map(({ category }) => category))].sort((a, b) =>
            a.localeCompare(b),
          ),
        );
        setSummary(nextSummary);
      })
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load budget data.');
      });
  }, []);

  const activeFilterCount = useMemo(
    () => [filters.type, filters.category, filters.search].filter(Boolean).length,
    [filters],
  );

  async function handleCreate(input: TransactionInput) {
    setIsSaving(true);
    setNotice('');
    try {
      const created = await createTransaction(input);
      setCategories((current) =>
        [...new Set([...current, created.category])].sort((a, b) => a.localeCompare(b)),
      );
      await Promise.all([refreshTransactions(filters), refreshSummary()]);
      setError('');
      setNotice('Transaction added.');
      return true;
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to add transaction.');
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(transaction: Transaction) {
    if (!window.confirm(`Delete “${transaction.description}”?`)) return;
    setDeletingId(transaction.id);
    setNotice('');
    try {
      await deleteTransaction(transaction.id);
      await Promise.all([refreshTransactions(filters), refreshSummary()]);
      setError('');
      setNotice('Transaction deleted.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to delete transaction.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label="Budget Tracker home">
            <span aria-hidden="true">BT</span>
            Budget Tracker
          </a>
          <p>Personal dashboard</p>
        </div>
      </header>

      <main className="shell">
        <section className="hero">
          <div>
            <p className="eyebrow">Your money, clearly</p>
            <h1>Financial overview</h1>
            <p className="hero-copy">Track what comes in, understand what goes out.</p>
          </div>
          <p className="date-label">{new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(new Date())}</p>
        </section>

        <SummaryPanel summary={summary} />

        <div className="content-grid">
          <TransactionForm categories={categories} isSaving={isSaving} onSubmit={handleCreate} />

          <section className="panel transactions-panel" aria-labelledby="transactions-heading">
            <div className="section-heading transaction-heading">
              <div>
                <p className="eyebrow">History</p>
                <h2 id="transactions-heading">Transactions</h2>
              </div>
              <span className="result-count">
                {transactions.length} result{transactions.length === 1 ? '' : 's'}
              </span>
            </div>

            <TransactionFilters categories={categories} filters={filters} onChange={setFilters} />
            {activeFilterCount > 0 && (
              <button className="clear-button" type="button" onClick={() => setFilters(emptyFilters)}>
                Clear {activeFilterCount} filter{activeFilterCount === 1 ? '' : 's'}
              </button>
            )}

            {error && <p className="alert error" role="alert">{error}</p>}
            {notice && <p className="alert success" role="status">{notice}</p>}

            <TransactionList
              deletingId={deletingId}
              isLoading={isLoading}
              transactions={transactions}
              onDelete={handleDelete}
            />
          </section>
        </div>
      </main>
    </>
  );
}
