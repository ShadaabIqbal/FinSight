
import { formatPaiseAsRupees } from "./dashboardData";

/**
 * Calculates overall budget totals for the selected month.
 * Budget values are stored in paise.
 */
export const calculateBudgetTotals = (budgets = []) => {
    const totals = budgets.reduce(
        (acc, budget) => {
            acc.allocatedPaise += budget.amountPaise || 0;
            acc.spentPaise += budget.spentPaise || 0;
            acc.remainingPaise += budget.remainingPaise || 0;

            if (budget.isOverspent) {
                acc.overspentCount += 1;
            }

            return acc;
        },
        {
            allocatedPaise: 0,
            spentPaise: 0,
            remainingPaise: 0,
            overspentCount: 0,
        }
    );

    return {
        ...totals,
        progressPercent:
            totals.allocatedPaise > 0
                ? (totals.spentPaise / totals.allocatedPaise) * 100
                : 0,
    };
};

/**
 * Returns a display status for a budget.
 */
export const getBudgetStatus = (budget) => {
    if (budget.isOverspent || budget.progressPercent > 100) {
        return "overspent";
    }

    if (budget.progressPercent >= 90) {
        return "critical";
    }

    if (budget.progressPercent >= 75) {
        return "warning";
    }

    return "on-track";
};

/**
 * Formats a percentage for display.
 */
export const formatBudgetPercentage = (percentage = 0) => {
    const safePercentage = Number.isFinite(percentage) ? percentage : 0;
    return `${safePercentage.toFixed(1)}%`;
};

/**
 * Formats a paise amount using the existing dashboard currency utility.
 */
export const formatBudgetAmount = (amountPaise = 0) => {
    return formatPaiseAsRupees(amountPaise);
};
