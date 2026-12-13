import { Pencil, Trash2 } from "lucide-react";
import { formatPaiseAsRupees } from "../../utils/dashboardData.js";
import {
  formatAppliedCategory,
} from "../../utils/transactionForm.js";
import {
  getBudgetProgressBarWidth,
  getBudgetStatus,
} from "../../utils/budgetForm.js";

function BudgetList({ budgets, onEdit, onDelete }) {
  return (
    <div className="budgets-grid">
      {budgets.map((budget) => {
        const status = getBudgetStatus(budget);
        const progressWidth = getBudgetProgressBarWidth(budget.progressPercent);
        const isOverspent = status.key === "overspent";

        return (
          <article
            key={budget._id}
            className={`budget-card budget-card-${status.key}`}
            aria-label={`${formatAppliedCategory(budget.category)} budget`}
          >
            <div className="budget-card-header">
              <div>
                <h3>{formatAppliedCategory(budget.category)}</h3>
                <p>
                  <span
                    className={`budget-status-pill budget-status-${status.key}`}
                  >
                    {status.label}
                  </span>
                </p>
              </div>

              <div className="budget-card-actions">
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onEdit(budget)}
                  aria-label={`Edit ${formatAppliedCategory(budget.category)} budget`}
                  title="Edit budget"
                >
                  <Pencil size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-button icon-button-danger"
                  onClick={() => onDelete(budget)}
                  aria-label={`Delete ${formatAppliedCategory(budget.category)} budget`}
                  title="Delete budget"
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="budget-amounts">
              <div>
                <span>Allocated</span>
                <strong>{formatPaiseAsRupees(budget.amountPaise)}</strong>
              </div>
              <div>
                <span>Spent</span>
                <strong>{formatPaiseAsRupees(budget.spentPaise)}</strong>
              </div>
              <div>
                <span>{isOverspent ? "Overspent by" : "Remaining"}</span>
                <strong>
                  {formatPaiseAsRupees(Math.abs(budget.remainingPaise))}
                </strong>
              </div>
              <div>
                <span>Used</span>
                <strong>{Number(budget.progressPercent || 0).toFixed(2)}%</strong>
              </div>
            </div>

            <div
              className="budget-progress"
              role="progressbar"
              aria-label={`${formatAppliedCategory(budget.category)} budget progress`}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={Math.round(progressWidth)}
              aria-valuetext={`${Number(budget.progressPercent || 0).toFixed(2)} percent used`}
            >
              <span
                className={`budget-progress-fill budget-progress-${status.key}`}
                style={{ width: `${progressWidth}%` }}
              />
            </div>

            <p className="budget-status-description">{status.description}</p>
          </article>
        );
      })}
    </div>
  );
}

export default BudgetList;
