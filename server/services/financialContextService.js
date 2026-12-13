
const DemoTransaction = require("../models/DemoTransaction");
const DemoBudget = require("../models/DemoBudget");

/**
 * Returns the financial summary for a given month.
 *
 * @param {string} month - Month in YYYY-MM format.
 * @returns {Promise<object>} Monthly income and expense summary.
 */
const getMonthlyFinancialSummary = async (month) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new Error("Invalid month format. Expected YYYY-MM.");
    }

    const [year, monthNumber] = month.split("-").map(Number);

    const startDate = new Date(Date.UTC(year, monthNumber - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNumber, 1));

    const summary = await DemoTransaction.aggregate([
        {
            $match: {
                date: {
                    $gte: startDate,
                    $lt: endDate,
                },
            },
        },
        {
            $group: {
                _id: "$type",
                totalPaise: { $sum: "$amountPaise" },
                transactionCount: { $sum: 1 },
            },
        },
    ]);

    const income = summary.find(item => item._id === "income");
    const expenses = summary.find(item => item._id === "expense");

    const incomePaise = income?.totalPaise || 0;
    const expensePaise = expenses?.totalPaise || 0;

    const savingsPaise = incomePaise - expensePaise;

    const savingsRate = incomePaise > 0
        ? Number(((savingsPaise / incomePaise) * 100).toFixed(2))
        : 0;

    return {
        month,
        incomePaise,
        expensePaise,
        savingsPaise,
        savingsRate,
        incomeCount: income?.transactionCount || 0,
        expenseCount: expenses?.transactionCount || 0,
        totalTransactions:
            (income?.transactionCount || 0) +
            (expenses?.transactionCount || 0),
    };
};


/**
 * Returns expense breakdown by category for a given month.
 *
 * @param {string} month - Month in YYYY-MM format.
 * @returns {Promise<Array>} Category-wise spending information.
 */
const getCategorySpending = async (month) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new Error("Invalid month format. Expected YYYY-MM.");
    }

    const [year, monthNumber] = month.split("-").map(Number);

    const startDate = new Date(Date.UTC(year, monthNumber - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNumber, 1));

    const spending = await DemoTransaction.aggregate([
        {
            $match: {
                type: "expense",
                date: {
                    $gte: startDate,
                    $lt: endDate,
                },
            },
        },
        {
            $group: {
                _id: {
                    $toLower: {
                        $trim: { input: "$category" },
                    },
                },
                totalPaise: { $sum: "$amountPaise" },
                transactionCount: { $sum: 1 },
            },
        },
        {
            $sort: {
                totalPaise: -1,
            },
        },
    ]);

    const totalExpensesPaise = spending.reduce(
        (total, category) => total + category.totalPaise,
        0
    );

    return spending.map(category => ({
        category: category._id,
        amountPaise: category.totalPaise,
        transactionCount: category.transactionCount,
        percentage: totalExpensesPaise > 0
            ? Number(
                ((category.totalPaise / totalExpensesPaise) * 100).toFixed(2)
            )
            : 0,
    }));
};


/**
 * Returns budget utilization and spending information for a month.
 *
 * @param {string} month - Month in YYYY-MM format.
 * @returns {Promise<Array>} Budget analysis by category.
 */
const getBudgetAnalysis = async (month) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new Error("Invalid month format. Expected YYYY-MM.");
    }

    const budgets = await DemoBudget.find({ month }).lean();

    const spending = await getCategorySpending(month);

    const spendingMap = new Map(
        spending.map(item => [item.category, item.amountPaise])
    );

    return budgets.map(budget => {
        const spentPaise = spendingMap.get(budget.category) || 0;

        const remainingPaise = budget.amountPaise - spentPaise;

        const utilization = budget.amountPaise > 0
            ? Number(
                ((spentPaise / budget.amountPaise) * 100).toFixed(2)
            )
            : 0;

        let status = "on-track";

        if (utilization > 100) {
            status = "overspent";
        } else if (utilization >= 90) {
            status = "critical";
        } else if (utilization >= 75) {
            status = "warning";
        }

        return {
            category: budget.category,
            budgetPaise: budget.amountPaise,
            spentPaise,
            remainingPaise,
            utilization,
            status,
        };
    });
};


/**
 * Compares expenses between the selected month and previous month.
 *
 * @param {string} month - Month in YYYY-MM format.
 * @returns {Promise<object>} Month-over-month expense comparison.
 */
const getMonthlyExpenseComparison = async (month) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new Error("Invalid month format. Expected YYYY-MM.");
    }

    const [year, monthNumber] = month.split("-").map(Number);

    const currentStart = new Date(Date.UTC(year, monthNumber - 1, 1));
    const previousStart = new Date(Date.UTC(year, monthNumber - 2, 1));

    const currentEnd = new Date(Date.UTC(year, monthNumber, 1));

    const monthlyExpenses = await DemoTransaction.aggregate([
        {
            $match: {
                type: "expense",
                date: {
                    $gte: previousStart,
                    $lt: currentEnd,
                },
            },
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m",
                        date: "$date",
                    },
                },
                totalPaise: { $sum: "$amountPaise" },
            },
        },
    ]);

    const currentMonthExpenses =
        monthlyExpenses.find(item => item._id === month)?.totalPaise || 0;

    const previousMonth = new Date(
        Date.UTC(year, monthNumber - 2, 1)
    ).toISOString().slice(0, 7);

    const previousMonthExpenses =
        monthlyExpenses.find(item => item._id === previousMonth)?.totalPaise || 0;

    const differencePaise = currentMonthExpenses - previousMonthExpenses;

    const percentageChange = previousMonthExpenses > 0
        ? Number(
            ((differencePaise / previousMonthExpenses) * 100).toFixed(2)
        )
        : null;

    let trend = "unchanged";

    if (differencePaise > 0) {
        trend = "increased";
    } else if (differencePaise < 0) {
        trend = "decreased";
    }

    return {
        currentMonth: month,
        previousMonth,
        currentMonthExpensesPaise: currentMonthExpenses,
        previousMonthExpensesPaise: previousMonthExpenses,
        differencePaise,
        percentageChange,
        trend,
    };
};


/**
 * Returns the most recent transactions.
 *
 * @param {number} limit - Maximum number of transactions.
 * @returns {Promise<Array>} Recent transactions.
 */
const getRecentTransactions = async (limit = 5) => {
    const safeLimit = Number.isInteger(limit)
        ? Math.min(Math.max(limit, 1), 20)
        : 5;

    const transactions = await DemoTransaction.find()
        .sort({ date: -1, createdAt: -1 })
        .limit(safeLimit)
        .select("title type amountPaise category date notes")
        .lean();

    return transactions.map(transaction => ({
        title: transaction.title,
        type: transaction.type,
        amountPaise: transaction.amountPaise,
        category: transaction.category,
        date: transaction.date,
        notes: transaction.notes || "",
    }));
};


/**
 * Builds a complete financial context for the AI assistant.
 *
 * @param {string} month - Month in YYYY-MM format.
 * @returns {Promise<object>} Combined financial information.
 */
const getFinancialContext = async (month) => {
    const [
        monthlySummary,
        categorySpending,
        budgetAnalysis,
        monthlyComparison,
        recentTransactions,
    ] = await Promise.all([
        getMonthlyFinancialSummary(month),
        getCategorySpending(month),
        getBudgetAnalysis(month),
        getMonthlyExpenseComparison(month),
        getRecentTransactions(5),
    ]);

    return {
        month,
        monthlySummary,
        categorySpending,
        budgetAnalysis,
        monthlyComparison,
        recentTransactions,
    };
};


module.exports = {
    getMonthlyFinancialSummary,
    getCategorySpending,
    getBudgetAnalysis,
    getMonthlyExpenseComparison,
    getRecentTransactions,
    getFinancialContext,
};
