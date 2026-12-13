
/**
 * Returns transactions belonging to a selected month.
 * Month format: YYYY-MM
 *
 * UTC is used to stay consistent with the existing
 * backend budget date calculations.
 */
import { getBudgetStatus } from "./dashboardBudgets";
export function getTransactionsForMonth(transactions, month) {
    if (!Array.isArray(transactions) || !/^\d{4}-\d{2}$/.test(month)) {
        return [];
    }

    const [year, monthNumber] = month.split("-").map(Number);

    if (monthNumber < 1 || monthNumber > 12) {
        return [];
    }

    return transactions.filter((transaction) => {
        const date = new Date(transaction.date);

        if (Number.isNaN(date.getTime())) {
            return false;
        }

        return (
            date.getUTCFullYear() === year &&
            date.getUTCMonth() === monthNumber - 1
        );
    });
}

/**
 * Calculates total expenses for a transaction list.
 * Amounts remain in integer paise.
 */
export function calculateMonthlyExpenseTotal(transactions) {
    return transactions.reduce((total, transaction) => {
        if (transaction.type !== "expense") {
            return total;
        }

        return total + transaction.amountPaise;
    }, 0);
}



/**
 * Calculates the previous month from YYYY-MM.
 * Handles January correctly by moving to December
 * of the previous year.
 */
export function getPreviousMonth(month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return null;
    }

    const [year, monthNumber] = month.split("-").map(Number);

    const previousDate = new Date(
        Date.UTC(year, monthNumber - 2, 1)
    );

    return `${previousDate.getUTCFullYear()}-${String(
        previousDate.getUTCMonth() + 1
    ).padStart(2, "0")}`;
}

/**
 * Compares current month expenses with previous month.
 * All amounts remain in integer paise.
 */
export function compareMonthlyExpenses(
    currentExpensesPaise,
    previousExpensesPaise
) {
    const differencePaise =
        currentExpensesPaise - previousExpensesPaise;

    let percentageChange = null;

    if (previousExpensesPaise > 0) {
        percentageChange =
            (differencePaise / previousExpensesPaise) * 100;
    }

    return {
        currentExpensesPaise,
        previousExpensesPaise,
        differencePaise,
        percentageChange,
        trend:
            differencePaise > 0
                ? "increase"
                : differencePaise < 0
                    ? "decrease"
                    : "unchanged",
    };
}


/**
 * Groups monthly expenses by category.
 * Category names are normalized to avoid mismatches
 * such as "Groceries" and "groceries".
 */
export function getMonthlyCategoryInsights(transactions) {
    const categoryTotals = new Map();

    for (const transaction of transactions) {
        if (transaction.type !== "expense") {
            continue;
        }

        const category =
            transaction.category?.trim().toLowerCase() || "uncategorised";

        categoryTotals.set(
            category,
            (categoryTotals.get(category) ?? 0) + transaction.amountPaise
        );
    }

    const totalExpensesPaise = [...categoryTotals.values()].reduce(
        (total, amount) => total + amount,
        0
    );

    return [...categoryTotals.entries()]
        .map(([category, amountPaise]) => ({
            category,
            amountPaise,
            percentage:
                totalExpensesPaise > 0
                    ? (amountPaise / totalExpensesPaise) * 100
                    : 0,
        }))
        .sort((a, b) => b.amountPaise - a.amountPaise);
}


/**
 * Combines monthly category spending with its budget.
 * Spending is calculated from the normalized transaction
 * categories to avoid capitalization mismatches.
 */
export function getCategoryBudgetInsights(categoryInsights, budgets) {
    const spendingMap = new Map(
        categoryInsights.map((item) => [item.category, item.amountPaise])
    );

    return budgets.map((budget) => {
        const category =
            budget.category?.trim().toLowerCase() || "uncategorised";

        const spentPaise = spendingMap.get(category) ?? 0;
        const allocatedPaise = budget.amountPaise ?? 0;

        const remainingPaise = allocatedPaise - spentPaise;

        const progressPercent =
            allocatedPaise > 0
                ? (spentPaise / allocatedPaise) * 100
                : 0;

        const isOverspent = spentPaise > allocatedPaise;

        return {
            category,
            allocatedPaise,
            spentPaise,
            remainingPaise,
            progressPercent,
            isOverspent,
            status: getBudgetStatus({
                progressPercent,
                isOverspent,
            }),
        };
    });
}


/**
 * Calculates the average daily spending allowance
 * from the remaining total budget.
 *
 * Only calculates an allowance for the current month.
 * Uses UTC to remain consistent with backend date handling.
 */
export function calculateDailySafeToSpend(
    categoryBudgetInsights,
    selectedMonth,
    today = new Date()
) {
    if (!Array.isArray(categoryBudgetInsights)) {
        return null;
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth)) {
        return null;
    }

    if (Number.isNaN(today.getTime())) {
        return null;
    }

    const currentMonth = [
        today.getUTCFullYear(),
        String(today.getUTCMonth() + 1).padStart(2, "0"),
    ].join("-");

    // Safe-to-spend is relevant only for the current month.
    if (selectedMonth !== currentMonth) {
        return null;
    }

    if (categoryBudgetInsights.length === 0) {
        return null;
    }

    const totalRemainingPaise = categoryBudgetInsights.reduce(
        (total, budget) => total + budget.remainingPaise,
        0
    );

    const [year, month] = selectedMonth.split("-").map(Number);

    const daysInMonth = new Date(
        Date.UTC(year, month, 0)
    ).getUTCDate();

    // Include today in the remaining days.
    const daysRemaining = daysInMonth - today.getUTCDate() + 1;

    const availableBudgetPaise = Math.max(0, totalRemainingPaise);

    return {
        totalRemainingPaise,
        availableBudgetPaise,
        daysRemaining,
        dailySafeToSpendPaise: Math.floor(
            availableBudgetPaise / daysRemaining
        ),
    };
}


/**
 * Builds a complete monthly financial insights result.
 */
export function generateMonthlyInsights(
    transactions,
    budgets,
    selectedMonth,
    today = new Date()
) {
    const currentMonthTransactions = getTransactionsForMonth(
        transactions,
        selectedMonth
    );

    const previousMonth = getPreviousMonth(selectedMonth);

    const previousMonthTransactions = previousMonth
        ? getTransactionsForMonth(transactions, previousMonth)
        : [];

    const currentExpensesPaise = calculateMonthlyExpenseTotal(
        currentMonthTransactions
    );

    const previousExpensesPaise = calculateMonthlyExpenseTotal(
        previousMonthTransactions
    );

    const categoryInsights = getMonthlyCategoryInsights(
        currentMonthTransactions
    );

    const categoryBudgetInsights = getCategoryBudgetInsights(
        categoryInsights,
        budgets
    );

    const comparison = compareMonthlyExpenses(
        currentExpensesPaise,
        previousExpensesPaise
    );

    const dailySafeToSpend = calculateDailySafeToSpend(
        categoryBudgetInsights,
        selectedMonth,
        today
    );

    return {
        selectedMonth,
        previousMonth,
        totalTransactions: currentMonthTransactions.length,
        totalExpensesPaise: currentExpensesPaise,
        previousExpensesPaise,
        comparison,
        categoryInsights,
        topSpendingCategory: categoryInsights[0] ?? null,
        categoryBudgetInsights,
        dailySafeToSpend,
    };
}
