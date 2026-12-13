
import { describe, expect, it } from "vitest";

import {
    getTransactionsForMonth,
    calculateMonthlyExpenseTotal,
    getPreviousMonth,
    compareMonthlyExpenses,
    getMonthlyCategoryInsights,
    getCategoryBudgetInsights,
    calculateDailySafeToSpend,
    generateMonthlyInsights
} from "./dashboardInsights";

const transactions = [
    {
        type: "expense",
        amountPaise: 150000,
        date: "2026-12-05T10:00:00.000Z",
    },
    {
        type: "income",
        amountPaise: 500000,
        date: "2026-12-10T10:00:00.000Z",
    },
    {
        type: "expense",
        amountPaise: 200000,
        date: "2026-11-15T10:00:00.000Z",
    },
    {
        type: "expense",
        amountPaise: 100000,
        date: "2026-12-20T10:00:00.000Z",
    },
];

describe("getTransactionsForMonth", () => {
    it("returns only transactions from the selected month", () => {
        const result = getTransactionsForMonth(
            transactions,
            "2026-12"
        );

        expect(result).toHaveLength(3);
    });

    it("returns an empty array when no transactions match", () => {
        expect(
            getTransactionsForMonth(transactions, "2027-01")
        ).toEqual([]);
    });

    it("handles an invalid month", () => {
        expect(
            getTransactionsForMonth(transactions, "2026-13")
        ).toEqual([]);
    });
});

describe("calculateMonthlyExpenseTotal", () => {
    it("adds expenses and ignores income", () => {
        const result = calculateMonthlyExpenseTotal(
            getTransactionsForMonth(transactions, "2026-12")
        );

        expect(result).toBe(250000);
    });

    it("returns zero for an empty array", () => {
        expect(calculateMonthlyExpenseTotal([])).toBe(0);
    });
});


describe("getPreviousMonth", () => {
    it("returns the previous month", () => {
        expect(getPreviousMonth("2026-12")).toBe("2026-11");
    });

    it("handles January correctly", () => {
        expect(getPreviousMonth("2027-01")).toBe("2026-12");
    });

    it("returns null for an invalid month", () => {
        expect(getPreviousMonth("2026-13")).toBe(null);
    });
});

describe("compareMonthlyExpenses", () => {
    it("calculates an increase correctly", () => {
        const result = compareMonthlyExpenses(1000000, 800000);

        expect(result.differencePaise).toBe(200000);
        expect(result.percentageChange).toBe(25);
        expect(result.trend).toBe("increase");
    });

    it("calculates a decrease correctly", () => {
        const result = compareMonthlyExpenses(600000, 800000);

        expect(result.differencePaise).toBe(-200000);
        expect(result.percentageChange).toBe(-25);
        expect(result.trend).toBe("decrease");
    });

    it("handles zero previous-month expenses", () => {
        const result = compareMonthlyExpenses(500000, 0);

        expect(result.percentageChange).toBe(null);
        expect(result.trend).toBe("increase");
    });
});


describe("getMonthlyCategoryInsights", () => {
    it("groups expenses by category", () => {
        const result = getMonthlyCategoryInsights([
            { type: "expense", category: "Food", amountPaise: 100000 },
            { type: "expense", category: "food", amountPaise: 50000 },
            { type: "expense", category: "Transport", amountPaise: 50000 },
            { type: "income", category: "Salary", amountPaise: 500000 },
        ]);

        expect(result).toHaveLength(2);
        expect(result[0].category).toBe("food");
        expect(result[0].amountPaise).toBe(150000);
        expect(result[0].percentage).toBe(75);
        expect(result[1].category).toBe("transport");
        expect(result[1].percentage).toBe(25);
    });

    it("returns an empty array when there are no expenses", () => {
        expect(
            getMonthlyCategoryInsights([
                { type: "income", category: "Salary", amountPaise: 500000 },
            ])
        ).toEqual([]);
    });

    it("handles missing categories", () => {
        const result = getMonthlyCategoryInsights([
            { type: "expense", amountPaise: 100000 },
        ]);

        expect(result[0].category).toBe("uncategorised");
        expect(result[0].percentage).toBe(100);
    });
});


describe("getCategoryBudgetInsights", () => {
    const categoryInsights = [
        { category: "food", amountPaise: 240000 },
        { category: "groceries", amountPaise: 150000 },
    ];

    it("combines category spending with its budget", () => {
        const result = getCategoryBudgetInsights(categoryInsights, [
            { category: "Food", amountPaise: 300000 },
        ]);

        expect(result[0]).toMatchObject({
            category: "food",
            allocatedPaise: 300000,
            spentPaise: 240000,
            remainingPaise: 60000,
            progressPercent: 80,
            isOverspent: false,
            status: "warning",
        });
    });

    it("identifies an overspent category", () => {
        const result = getCategoryBudgetInsights(
            [{ category: "food", amountPaise: 350000 }],
            [{ category: "food", amountPaise: 300000 }]
        );

        expect(result[0].status).toBe("overspent");
        expect(result[0].remainingPaise).toBe(-50000);
    });

    it("handles a budget with no spending", () => {
        const result = getCategoryBudgetInsights([], [
            { category: "transport", amountPaise: 200000 },
        ]);

        expect(result[0].spentPaise).toBe(0);
        expect(result[0].progressPercent).toBe(0);
        expect(result[0].status).toBe("on-track");
    });

    it("normalizes category capitalization", () => {
        const result = getCategoryBudgetInsights(
            [{ category: "groceries", amountPaise: 150000 }],
            [{ category: "Groceries", amountPaise: 500000 }]
        );

        expect(result[0].spentPaise).toBe(150000);
    });
});


describe("calculateDailySafeToSpend", () => {
    const today = new Date("2026-12-13T12:00:00.000Z");

    it("calculates the daily allowance from remaining budget", () => {
        const result = calculateDailySafeToSpend(
            [
                { remainingPaise: 100000 },
                { remainingPaise: 50000 },
                { remainingPaise: -50000 },
            ],
            "2026-12",
            today
        );

        expect(result.totalRemainingPaise).toBe(100000);
        expect(result.availableBudgetPaise).toBe(100000);
        expect(result.daysRemaining).toBe(19);
        expect(result.dailySafeToSpendPaise).toBe(5263);
    });

    it("does not allow a negative daily allowance", () => {
        const result = calculateDailySafeToSpend(
            [
                { remainingPaise: -50000 },
                { remainingPaise: -20000 },
            ],
            "2026-12",
            today
        );

        expect(result.availableBudgetPaise).toBe(0);
        expect(result.dailySafeToSpendPaise).toBe(0);
    });

    it("returns null for a previous month", () => {
        expect(
            calculateDailySafeToSpend([], "2026-11", today)
        ).toBe(null);
    });

    it("returns null when no budgets exist", () => {
        expect(
            calculateDailySafeToSpend([], "2026-12", today)
        ).toBe(null);
    });

    it("returns null for an invalid month", () => {
        expect(
            calculateDailySafeToSpend([], "2026-13", today)
        ).toBe(null);
    });
});


describe("generateMonthlyInsights", () => {
    const transactions = [
        {
            type: "expense",
            category: "Food",
            amountPaise: 240000,
            date: "2026-12-05T10:00:00.000Z",
        },
        {
            type: "expense",
            category: "Groceries",
            amountPaise: 150000,
            date: "2026-12-08T10:00:00.000Z",
        },
        {
            type: "expense",
            category: "Transport",
            amountPaise: 50000,
            date: "2026-12-10T10:00:00.000Z",
        },
        {
            type: "income",
            category: "Salary",
            amountPaise: 500000,
            date: "2026-12-12T10:00:00.000Z",
        },
        {
            type: "expense",
            category: "Food",
            amountPaise: 200000,
            date: "2026-11-15T10:00:00.000Z",
        },
    ];

    const budgets = [
        {
            category: "Food",
            amountPaise: 300000,
        },
        {
            category: "Groceries",
            amountPaise: 200000,
        },
    ];

    const today = new Date("2026-12-13T12:00:00.000Z");

    it("generates a complete monthly financial overview", () => {
        const result = generateMonthlyInsights(
            transactions,
            budgets,
            "2026-12",
            today
        );

        expect(result.selectedMonth).toBe("2026-12");
        expect(result.previousMonth).toBe("2026-11");
        expect(result.totalTransactions).toBe(4);

        expect(result.totalExpensesPaise).toBe(440000);
        expect(result.previousExpensesPaise).toBe(200000);

        expect(result.comparison.differencePaise).toBe(240000);
        expect(result.comparison.percentageChange).toBe(120);
        expect(result.comparison.trend).toBe("increase");

        expect(result.topSpendingCategory.category).toBe("food");
        expect(result.topSpendingCategory.amountPaise).toBe(240000);

        expect(result.categoryBudgetInsights).toHaveLength(2);
        expect(result.categoryBudgetInsights[0].status).toBe("warning");

        expect(result.dailySafeToSpend.dailySafeToSpendPaise).toBe(5789);
    });

    it("handles a month with no transactions or budgets", () => {
        const result = generateMonthlyInsights(
            [],
            [],
            "2026-12",
            today
        );

        expect(result.totalTransactions).toBe(0);
        expect(result.totalExpensesPaise).toBe(0);
        expect(result.topSpendingCategory).toBe(null);
        expect(result.categoryBudgetInsights).toEqual([]);
        expect(result.dailySafeToSpend).toBe(null);
    });
});


