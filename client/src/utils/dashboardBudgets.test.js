
import { describe, expect, it } from "vitest";
import {
    calculateBudgetTotals,
    getBudgetStatus,
    formatBudgetPercentage,
} from "./dashboardBudgets";

describe("calculateBudgetTotals", () => {
    it("calculates allocated, spent, remaining, and overall progress", () => {
        const budgets = [
            {
                amountPaise: 500000,
                spentPaise: 150000,
                remainingPaise: 350000,
                isOverspent: false,
            },
            {
                amountPaise: 300000,
                spentPaise: 300000,
                remainingPaise: 0,
                isOverspent: false,
            },
        ];

        expect(calculateBudgetTotals(budgets)).toEqual({
            allocatedPaise: 800000,
            spentPaise: 450000,
            remainingPaise: 350000,
            overspentCount: 0,
            progressPercent: 56.25,
        });
    });

    it("returns zero totals for an empty budget array", () => {
        expect(calculateBudgetTotals([])).toEqual({
            allocatedPaise: 0,
            spentPaise: 0,
            remainingPaise: 0,
            overspentCount: 0,
            progressPercent: 0,
        });
    });

    it("counts overspent budgets", () => {
        const budgets = [
            {
                amountPaise: 100000,
                spentPaise: 120000,
                remainingPaise: -20000,
                isOverspent: true,
            },
        ];

        expect(calculateBudgetTotals(budgets).overspentCount).toBe(1);
    });
});

describe("getBudgetStatus", () => {
    it.each([
        [40, false, "on-track"],
        [74.9, false, "on-track"],
        [75, false, "warning"],
        [89.9, false, "warning"],
        [90, false, "critical"],
        [100, false, "critical"],
        [100.1, true, "overspent"],
    ])("returns %s status correctly", (progressPercent, isOverspent, expected) => {
        expect(
            getBudgetStatus({ progressPercent, isOverspent })
        ).toBe(expected);
    });
});

describe("formatBudgetPercentage", () => {
    it("formats percentages to one decimal place", () => {
        expect(formatBudgetPercentage(53.234)).toBe("53.2%");
        expect(formatBudgetPercentage(100)).toBe("100.0%");
    });

    it("handles invalid percentage values", () => {
        expect(formatBudgetPercentage(NaN)).toBe("0.0%");
    });
});
