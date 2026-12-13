
import {
    TrendingUp,
    TrendingDown,
    Minus,
    Wallet,
    PieChart,
} from "lucide-react";

import { formatPaiseAsRupees } from "../../utils/dashboardData";
import { formatBudgetPercentage } from "../../utils/dashboardBudgets";

function DashboardInsightsSection({ insights }) {
    if (!insights) {
        return null;
    }

    const {
        totalExpensesPaise,
        comparison,
        topSpendingCategory,
        categoryBudgetInsights,
        dailySafeToSpend,
    } = insights;

    const TrendIcon =
        comparison.trend === "increase"
            ? TrendingUp
            : comparison.trend === "decrease"
                ? TrendingDown
                : Minus;

    const trendLabel =
        comparison.trend === "increase"
            ? "increase"
            : comparison.trend === "decrease"
                ? "decrease"
                : "no change";

    return (
        <section className="dashboard-insights-section">
            <div className="dashboard-insights-heading">
                <div>
                    <p className="section-eyebrow">Your financial health</p>
                    <h2>Monthly Financial Insights</h2>
                    <p>Understand your spending and make informed decisions.</p>
                </div>
            </div>

            <div className="dashboard-insights-grid">
                <article className="dashboard-insight-card">
                    <div className="dashboard-insight-icon">
                        <Wallet size={21} />
                    </div>
                    <p className="dashboard-insight-label">Monthly Expenses</p>
                    <h3>{formatPaiseAsRupees(totalExpensesPaise)}</h3>
                    <p className="dashboard-insight-description">
                        Total expenses for the selected month.
                    </p>
                </article>

                <article className="dashboard-insight-card">
                    <div className="dashboard-insight-icon">
                        <TrendIcon size={21} />
                    </div>
                    <p className="dashboard-insight-label">Compared with Last Month</p>
                    <h3>
                        {comparison.percentageChange === null
                            ? "No baseline"
                            : `${Math.abs(comparison.percentageChange).toFixed(1)}% ${trendLabel}`}
                    </h3>
                    <p className="dashboard-insight-description">
                        {formatPaiseAsRupees(Math.abs(comparison.differencePaise))}{" "}
                        {trendLabel} in expenses.
                    </p>
                </article>

                <article className="dashboard-insight-card">
                    <div className="dashboard-insight-icon">
                        <PieChart size={21} />
                    </div>
                    <p className="dashboard-insight-label">Top Spending Category</p>
                    <h3>
                        {topSpendingCategory
                            ? topSpendingCategory.category
                            : "No spending yet"}
                    </h3>
                    <p className="dashboard-insight-description">
                        {topSpendingCategory
                            ? `${formatPaiseAsRupees(topSpendingCategory.amountPaise)} spent`
                            : "Your category insights will appear here."}
                    </p>
                </article>

                <article className="dashboard-insight-card dashboard-safe-spend-card">
                    <div className="dashboard-insight-icon">
                        <Wallet size={21} />
                    </div>
                    <p className="dashboard-insight-label">Daily Safe-to-Spend</p>
                    <h3>
                        {dailySafeToSpend
                            ? formatPaiseAsRupees(
                                dailySafeToSpend.dailySafeToSpendPaise
                            )
                            : "Unavailable"}
                    </h3>
                    <p className="dashboard-insight-description">
                        {dailySafeToSpend
                            ? `Based on ${dailySafeToSpend.daysRemaining} remaining days and your remaining budgets.`
                            : "Available for the current month when budgets exist."}
                    </p>
                </article>
            </div>

            <div className="dashboard-card dashboard-insight-budget-card">
                <div className="card-heading">
                    <h2>Category Budget Insights</h2>
                    <p>{categoryBudgetInsights.length} tracked categories</p>
                </div>

                {categoryBudgetInsights.length === 0 ? (
                    <div className="chart-empty-state">
                        <Wallet size={24} />
                        <p>No category budgets available.</p>
                        <span>Create budgets to see spending insights here.</span>
                    </div>
                ) : (
                    <div className="dashboard-insight-budget-list">
                        {categoryBudgetInsights.map((budget) => (
                            <div
                                className="dashboard-insight-budget-item"
                                key={budget.category}
                            >
                                <div className="dashboard-insight-budget-heading">
                                    <strong>{budget.category}</strong>

                                    <span className={`budget-status-${budget.status}`}>
                                        {budget.status.replace("-", " ")}
                                    </span>
                                </div>

                                <div
                                    className="dashboard-budget-progress-track"
                                    role="progressbar"
                                    aria-label={`${budget.category} budget usage`}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={Math.min(budget.progressPercent, 100)}
                                >
                                    <div
                                        className={`dashboard-budget-progress-fill budget-progress-${budget.status}`}
                                        style={{
                                            width: `${Math.min(
                                                Math.max(budget.progressPercent, 0),
                                                100
                                            )}%`,
                                        }}
                                    />
                                </div>

                                <div className="dashboard-insight-budget-meta">
                                    <span>
                                        {formatPaiseAsRupees(budget.spentPaise)} spent of{" "}
                                        {formatPaiseAsRupees(budget.allocatedPaise)}
                                    </span>

                                    <strong>
                                        {formatBudgetPercentage(budget.progressPercent)}
                                    </strong>
                                </div>

                                <p className="dashboard-insight-budget-remaining">
                                    {budget.remainingPaise >= 0
                                        ? `${formatPaiseAsRupees(budget.remainingPaise)} remaining`
                                        : `${formatPaiseAsRupees(Math.abs(budget.remainingPaise))} over budget`}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default DashboardInsightsSection;
