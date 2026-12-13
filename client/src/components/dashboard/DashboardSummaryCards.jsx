import { ArrowDownCircle, ArrowUpCircle, Wallet } from "lucide-react";
import { formatPaiseAsRupees } from "../../utils/dashboardData.js";

function SummaryCard({ label, amountPaise, icon: Icon, tone }) {
  return (
    <article className={`summary-card summary-card-${tone}`}>
      <div className="summary-card-icon" aria-hidden="true">
        <Icon size={22} />
      </div>
      <div>
        <p className="summary-card-label">{label}</p>
        <p className="summary-card-value">{formatPaiseAsRupees(amountPaise)}</p>
      </div>
    </article>
  );
}

function DashboardSummaryCards({ totals }) {
  return (
    <section className="summary-grid" aria-label="Financial summary">
      <SummaryCard
        label="Total Income"
        amountPaise={totals.totalIncomePaise}
        icon={ArrowUpCircle}
        tone="income"
      />
      <SummaryCard
        label="Total Expenses"
        amountPaise={totals.totalExpensesPaise}
        icon={ArrowDownCircle}
        tone="expense"
      />
      <SummaryCard
        label="Current Balance"
        amountPaise={totals.balancePaise}
        icon={Wallet}
        tone="balance"
      />
    </section>
  );
}

export default DashboardSummaryCards;
