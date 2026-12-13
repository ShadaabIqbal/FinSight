import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import {
  formatPaiseAsRupees,
  formatTransactionDate,
} from "../../utils/dashboardData.js";

function RecentTransactions({ transactions }) {
  return (
    <section className="dashboard-card recent-card" aria-labelledby="recent-transactions-title">
      <div className="card-heading">
        <h2 id="recent-transactions-title">Recent Transactions</h2>
        <p>Five most recent records</p>
      </div>

      {transactions.length === 0 ? (
        <div className="recent-empty-state">
          <p>No transactions yet.</p>
          <span>
            Once transactions are added through the backend, the five most
            recent records will appear here.
          </span>
        </div>
      ) : (
        <ul className="recent-transactions-list">
          {transactions.map((transaction) => {
            const isIncome = transaction.type === "income";
            const AmountIcon = isIncome ? ArrowUpCircle : ArrowDownCircle;

            return (
              <li className="recent-transaction" key={transaction._id}>
                <span
                  className={`recent-transaction-icon recent-transaction-icon-${transaction.type}`}
                  aria-hidden="true"
                >
                  <AmountIcon size={19} />
                </span>
                <div className="recent-transaction-main">
                  <p className="recent-transaction-title">{transaction.title}</p>
                  <p className="recent-transaction-meta">
                    <span>{transaction.category}</span>
                    <span aria-hidden="true">•</span>
                    <time dateTime={transaction.date}>
                      {formatTransactionDate(transaction.date)}
                    </time>
                    <span aria-hidden="true">•</span>
                    <span className="capitalize">{transaction.type}</span>
                  </p>
                </div>
                <p
                  className={`recent-transaction-amount recent-transaction-amount-${transaction.type}`}
                >
                  {isIncome ? "+" : "-"}
                  {formatPaiseAsRupees(transaction.amountPaise)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default RecentTransactions;
