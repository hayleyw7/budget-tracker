import type { Summary } from '../types';

interface SummaryPanelProps {
  summary: Summary;
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function SummaryPanel({ summary }: SummaryPanelProps) {
  return (
    <section className="summary-grid" aria-label="Financial summary">
      <article className="summary-card income-card">
        <span>Income</span>
        <strong>{currency.format(summary.totalIncome)}</strong>
      </article>
      <article className="summary-card expense-card">
        <span>Expenses</span>
        <strong>{currency.format(summary.totalExpenses)}</strong>
      </article>
      <article className="summary-card balance-card">
        <span>Balance</span>
        <strong>{currency.format(summary.balance)}</strong>
      </article>
    </section>
  );
}
