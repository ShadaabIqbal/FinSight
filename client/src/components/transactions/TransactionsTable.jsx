import {
  ArrowDownCircle,
  ArrowUpCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  formatPaiseAsRupees,
  formatTransactionDate,
} from "../../utils/dashboardData.js";
import { formatAppliedCategory } from "../../utils/transactionForm.js";

function TransactionsTable({
  transactions,
  isRefreshing,
  onEdit,
  onDelete,
}) {
  return (
    <div className="transactions-table-wrap">
      <table className="transactions-table">
        <caption className="transactions-table-caption">
          Financial transactions{isRefreshing ? ", refreshing" : ""}
        </caption>
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Category</th>
            <th scope="col">Type</th>
            <th scope="col">Amount</th>
            <th scope="col">Date</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const isIncome = transaction.type === "income";
            const AmountIcon = isIncome ? ArrowUpCircle : ArrowDownCircle;

            return (
              <tr key={transaction._id}>
                <td>
                  <div className="transaction-title-cell">
                    <span
                      className={`transaction-type-icon transaction-type-icon-${transaction.type}`}
                      aria-hidden="true"
                    >
                      <AmountIcon size={18} />
                    </span>
                    <span className="transaction-title-text">
                      {transaction.title}
                    </span>
                  </div>
                </td>
                <td>
                  <span className="category-pill">
                    {formatAppliedCategory(transaction.category)}
                  </span>
                </td>
                <td>
                  <span
                    className={`type-pill type-pill-${transaction.type}`}
                  >
                    {isIncome ? "Income" : "Expense"}
                  </span>
                </td>
                <td
                  className={`transaction-amount transaction-amount-${transaction.type}`}
                >
                  {isIncome ? "+" : "-"}
                  {formatPaiseAsRupees(transaction.amountPaise)}
                </td>
                <td>
                  <time dateTime={transaction.date}>
                    {formatTransactionDate(transaction.date)}
                  </time>
                </td>
                <td>
                  <div className="transaction-actions">
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => onEdit(transaction)}
                      aria-label={`Edit ${transaction.title}`}
                      title="Edit transaction"
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button-danger"
                      onClick={() => onDelete(transaction)}
                      aria-label={`Delete ${transaction.title}`}
                      title="Delete transaction"
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionsTable;
