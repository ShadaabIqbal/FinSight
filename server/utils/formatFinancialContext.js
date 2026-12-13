
const formatPaise = (paise) => {
    return Number((paise / 100).toFixed(2));
};

const formatFinancialContext = (context) => {
    return {
        month: context.month,

        monthlySummary: {
            ...context.monthlySummary,
            incomeRupees: formatPaise(context.monthlySummary.incomePaise),
            expenseRupees: formatPaise(context.monthlySummary.expensePaise),
            savingsRupees: formatPaise(context.monthlySummary.savingsPaise),
        },

        categorySpending: context.categorySpending.map(category => ({
            ...category,
            amountRupees: formatPaise(category.amountPaise),
        })),

        budgetAnalysis: context.budgetAnalysis.map(budget => ({
            ...budget,
            budgetRupees: formatPaise(budget.budgetPaise),
            spentRupees: formatPaise(budget.spentPaise),
            remainingRupees: formatPaise(budget.remainingPaise),
        })),

        monthlyComparison: {
            ...context.monthlyComparison,
            currentMonthExpensesRupees: formatPaise(
                context.monthlyComparison.currentMonthExpensesPaise
            ),
            previousMonthExpensesRupees: formatPaise(
                context.monthlyComparison.previousMonthExpensesPaise
            ),
            differenceRupees: formatPaise(
                context.monthlyComparison.differencePaise
            ),
        },

        recentTransactions: context.recentTransactions.map(transaction => ({
            ...transaction,
            amountRupees: formatPaise(transaction.amountPaise),
        })),
    };
};

module.exports = {
    formatPaise,
    formatFinancialContext,
};
