import type { Transaction } from '../types';

interface TransactionListProps {
  deletingId: string | null;
  isLoading: boolean;
  transactions: Transaction[];
  onDelete: (transaction: Transaction) => void;
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function TransactionList({
  deletingId,
  isLoading,
  transactions,
  onDelete,
}: TransactionListProps) {
  if (isLoading) return <p className="empty-state">Loading transactions…</p>;
  if (!transactions.length) {
    return <p className="empty-state">No transactions match this view.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Transaction</th>
            <th scope="col">Category</th>
            <th scope="col">Date</th>
            <th scope="col" className="numeric">Amount</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>
                <span className={`type-marker ${transaction.type}`} aria-hidden="true" />
                <strong>{transaction.description}</strong>
              </td>
              <td><span className="category-pill">{transaction.category}</span></td>
              <td>{dateFormatter.format(new Date(`${transaction.date}T00:00:00Z`))}</td>
              <td className={`numeric amount ${transaction.type}`}>
                {transaction.type === 'income' ? '+' : '−'}
                {currency.format(transaction.amount)}
              </td>
              <td className="action-cell">
                <button
                  className="delete-button"
                  type="button"
                  disabled={deletingId === transaction.id}
                  onClick={() => onDelete(transaction)}
                  aria-label={`Delete ${transaction.description}`}
                >
                  {deletingId === transaction.id ? 'Deleting…' : 'Delete'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
