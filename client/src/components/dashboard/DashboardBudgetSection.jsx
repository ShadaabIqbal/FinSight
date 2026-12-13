
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, RefreshCw, Wallet } from "lucide-react";
import {
    calculateBudgetTotals,
    formatBudgetAmount,
    formatBudgetPercentage,
    getBudgetStatus,
} from "../../utils/dashboardBudgets";
import { formatBudgetMonth } from "../../utils/budgetForm";

function DashboardBudgetSection({
    budgets = [],
    month,
    onMonthChange,
    isLoading,
    errorMessage,
    onRetry,
}) {
    const heading = (
        <div className="card-heading dashboard-budget-heading">
            <div>
                <h2 id="dashboard-budget-title">Monthly Budget Overview</h2>
                <p>{formatBudgetMonth(month)}</p>
            </div>

            <input
                type="month"
                value={month}
                onChange={(event) => onMonthChange(event.target.value)}
                aria-label="Select budget month"
                className="dashboard-budget-month-input"
            />
        </div>
    );

    if (isLoading) {
        return (
            <section
                className="dashboard-card dashboard-budget-section"
                aria-labelledby="dashboard-budget-title"
                aria-live="polite"
            >
                {heading}
                <div className="dashboard-budget-empty">
                    <RefreshCw className="spin" size={24} aria-hidden="true" />
                    <p>Loading your budgets...</p>
                </div>
            </section>
        );
    }

    if (errorMessage) {
        return (
            <section
                className="dashboard-card dashboard-budget-section"
                aria-labelledby="dashboard-budget-title"
                aria-live="polite"
            >
                {heading}
                <div className="dashboard-budget-empty dashboard-budget-error">
                    <AlertTriangle size={26} aria-hidden="true" />
                    <p>Budgets could not be loaded.</p>
                    <span>{errorMessage}</span>
                    <button
                        type="button"
                        className="retry-button"
                        onClick={onRetry}
                    >
                        <RefreshCw size={16} aria-hidden="true" />
                        Retry
                    </button>
                </div>
            </section>
        );
    }

    if (budgets.length === 0) {
        return (
            <section
                className="dashboard-card dashboard-budget-section"
                aria-labelledby="dashboard-budget-title"
            >
                {heading}

                <div className="dashboard-budget-empty">
                    <Wallet size={28} aria-hidden="true" />
                    <p>No budgets found for this month.</p>
                    <span>Create a budget to start tracking your monthly spending.</span>
                    <Link to="/budgets" className="dashboard-budget-link">
                        Manage budgets <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </div>
            </section>
        );
    }

    const totals = calculateBudgetTotals(budgets);

    return (
        <section
            className="dashboard-card dashboard-budget-section"
            aria-labelledby="dashboard-budget-title"
        >
            {heading}

            <div className="dashboard-budget-summary">
                <div>
                    <span>Allocated</span>
                    <strong>{formatBudgetAmount(totals.allocatedPaise)}</strong>
                </div>

                <div>
                    <span>Spent</span>
                    <strong>{formatBudgetAmount(totals.spentPaise)}</strong>
                </div>

                <div>
                    <span>Remaining</span>
                    <strong>{formatBudgetAmount(totals.remainingPaise)}</strong>
                </div>
            </div>

            <div className="dashboard-budget-overall">
                <div className="dashboard-budget-overall-heading">
                    <span>Overall budget usage</span>
                    <strong>{formatBudgetPercentage(totals.progressPercent)}</strong>
                </div>

                <div
                    className="dashboard-budget-progress-track"
                    role="progressbar"
                    aria-label="Overall budget usage"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(totals.progressPercent, 100)}
                >
                    <div
                        className={`dashboard-budget-progress-fill ${totals.progressPercent > 100 ? "is-overspent" : ""
                            }`}
                        style={{
                            width: `${Math.min(Math.max(totals.progressPercent, 0), 100)}%`,
                        }}
                    />
                </div>
            </div>

            {totals.overspentCount > 0 && (
                <div className="dashboard-budget-alert" role="status">
                    <AlertTriangle size={17} aria-hidden="true" />
                    <span>
                        {totals.overspentCount}{" "}
                        {totals.overspentCount === 1 ? "budget is" : "budgets are"} over
                        the allocated limit.
                    </span>
                </div>
            )}

            <div className="dashboard-budget-categories">
                <h3>Category budgets</h3>

                {budgets.map((budget) => {
                    const status = getBudgetStatus(budget);
                    const progress = Math.max(0, budget.progressPercent || 0);

                    return (
                        <div className="dashboard-budget-category" key={budget._id}>
                            <div className="dashboard-budget-category-heading">
                                <span>{budget.category}</span>
                                <strong className={`budget-status-${status}`}>
                                    {formatBudgetPercentage(budget.progressPercent)}
                                </strong>
                            </div>

                            <div
                                className="dashboard-budget-progress-track"
                                role="progressbar"
                                aria-label={`${budget.category} budget usage`}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={Math.min(progress, 100)}
                            >
                                <div
                                    className={`dashboard-budget-progress-fill budget-progress-${status}`}
                                    style={{
                                        width: `${Math.min(progress, 100)}%`,
                                    }}
                                />
                            </div>

                            <p>
                                {formatBudgetAmount(budget.spentPaise)} spent of{" "}
                                {formatBudgetAmount(budget.amountPaise)}
                            </p>
                        </div>
                    );
                })}
            </div>

            <Link to="/budgets" className="dashboard-budget-link">
                View all budgets <ArrowRight size={16} aria-hidden="true" />
            </Link>
        </section>
    );
}

export default DashboardBudgetSection;
