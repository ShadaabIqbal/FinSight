const mongoose = require("mongoose");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

const ALLOWED_BUDGET_FIELDS = ["category", "month", "amountPaise"];
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const pickAllowedBudgetFields = (body = {}) => {
    const allowedBody = {};

    for (const field of ALLOWED_BUDGET_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            allowedBody[field] = body[field];
        }
    }

    return allowedBody;
};

const isPlainObjectBody = (value) => {
    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.prototype.toString.call(value) === "[object Object]"
    );
};

const sendBadRequest = (res, message) => {
    return res.status(400).json({
        success: false,
        message,
    });
};

const sendConflict = (res) => {
    return res.status(409).json({
        success: false,
        message: "A budget already exists for this category and month",
    });
};

const sendNotFound = (res) => {
    return res.status(404).json({
        success: false,
        message: "Budget not found",
    });
};

const sendServerError = (res, error, context) => {
    console.error(context, error);
    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};

const handleBudgetError = (res, error, context, fallbackMessage) => {
    if (error?.code === 11000) {
        return sendConflict(res);
    }

    if (error?.name === "ValidationError" || error?.name === "CastError") {
        return sendBadRequest(res, fallbackMessage);
    }

    return sendServerError(res, error, context);
};

const isValidMonth = (value) => {
    return typeof value === "string" && MONTH_PATTERN.test(value.trim());
};

const normalizeCategoryInput = (value) => {
    if (typeof value !== "string") {
        return "";
    }

    return value.trim().toLowerCase();
};

const getMonthWindow = (month) => {
    const [yearText, monthText] = month.split("-");
    const year = Number(yearText);
    const monthNumber = Number(monthText);

    const startDate = new Date(Date.UTC(year, monthNumber - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNumber, 1));

    return { startDate, endDate };
};

const validateBudgetPayload = (payload, { partial = false } = {}) => {
    if (!partial || Object.prototype.hasOwnProperty.call(payload, "category")) {
        if (!normalizeCategoryInput(payload.category)) {
            return "Category is required";
        }
    }

    if (!partial || Object.prototype.hasOwnProperty.call(payload, "month")) {
        if (!isValidMonth(payload.month)) {
            return "Month must use YYYY-MM format";
        }
    }

    if (!partial || Object.prototype.hasOwnProperty.call(payload, "amountPaise")) {
        if (!Number.isSafeInteger(payload.amountPaise) || payload.amountPaise <= 0) {
            return "Budget amount must be a positive safe integer number of paise";
        }
    }

    return null;
};

const calculateSpendingByCategory = async (month) => {
    if (!isValidMonth(month)) {
        return new Map();
    }

    const { startDate, endDate } = getMonthWindow(month.trim());

    const spending = await Transaction.aggregate([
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
                _id: "$category",
                spentPaise: { $sum: "$amountPaise" },
            },
        },
    ]);

    return new Map(
        spending.map((entry) => [entry._id, entry.spentPaise])
    );
};

const calculateSpendingForBudget = async (budget) => {
    const spendingByCategory = await calculateSpendingByCategory(budget.month);
    return spendingByCategory.get(budget.category) || 0;
};

const withSpending = (budget, spentPaise) => {
    const budgetObject =
        typeof budget.toObject === "function" ? budget.toObject() : { ...budget };
    const spent = Number.isSafeInteger(spentPaise) ? spentPaise : 0;
    const remainingPaise = budgetObject.amountPaise - spent;

    return {
        ...budgetObject,
        spentPaise: spent,
        remainingPaise,
        isOverspent: spent > budgetObject.amountPaise,
        progressPercent:
            budgetObject.amountPaise > 0
                ? Number(((spent / budgetObject.amountPaise) * 100).toFixed(2))
                : 0,
    };
};

const findBudgetConflict = async (category, month, excludeId = null) => {
    const filter = { category, month };

    if (excludeId) {
        filter._id = { $ne: excludeId };
    }

    return Budget.exists(filter);
};

// CREATE budget
const createBudget = async (req, res) => {
    try {
        if (!isPlainObjectBody(req.body)) {
            return sendBadRequest(res, "Request body must be a JSON object");
        }

        const payload = pickAllowedBudgetFields(req.body);
        const validationMessage = validateBudgetPayload(payload);

        if (validationMessage) {
            return sendBadRequest(res, validationMessage);
        }

        const month = payload.month.trim();
        const category = normalizeCategoryInput(payload.category);

        if (await findBudgetConflict(category, month)) {
            return sendConflict(res);
        }

        const budget = await Budget.create({
            ...payload,
            category,
            month,
        });

        const spentPaise = await calculateSpendingForBudget(budget);

        return res.status(201).json({
            success: true,
            message: "Budget created successfully",
            data: withSpending(budget, spentPaise),
        });
    } catch (error) {
        return handleBudgetError(
            res,
            error,
            "Failed to create budget:",
            "Invalid budget data"
        );
    }
};

// GET budgets
const getBudgets = async (req, res) => {
    try {
        const { month } = req.query;
        const filter = {};
        let selectedMonth = null;

        if (month !== undefined) {
            if (!isValidMonth(month)) {
                return sendBadRequest(res, "Month must use YYYY-MM format");
            }

            selectedMonth = month.trim();
            filter.month = selectedMonth;
        }

        const budgets = await Budget.find(filter).sort({
            month: -1,
            category: 1,
        });

        const months = [...new Set(budgets.map((budget) => budget.month))];
        const spendingResults = await Promise.all(
            months.map(async (budgetMonth) => [
                budgetMonth,
                await calculateSpendingByCategory(budgetMonth),
            ])
        );
        const spendingByMonth = new Map(spendingResults);

        const data = budgets.map((budget) => {
            const spendingByCategory = spendingByMonth.get(budget.month);
            return withSpending(
                budget,
                spendingByCategory?.get(budget.category) || 0
            );
        });

        return res.status(200).json({
            success: true,
            count: data.length,
            ...(selectedMonth ? { month: selectedMonth } : {}),
            data,
        });
    } catch (error) {
        return sendServerError(res, error, "Failed to fetch budgets:");
    }
};

// GET budget by ID
const getBudgetById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return sendNotFound(res);
        }

        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return sendNotFound(res);
        }

        const spentPaise = await calculateSpendingForBudget(budget);

        return res.status(200).json({
            success: true,
            data: withSpending(budget, spentPaise),
        });
    } catch (error) {
        return handleBudgetError(
            res,
            error,
            "Failed to fetch budget:",
            "Invalid budget data"
        );
    }
};

// UPDATE budget
const updateBudget = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return sendNotFound(res);
        }

        if (!isPlainObjectBody(req.body)) {
            return sendBadRequest(res, "Request body must be a JSON object");
        }

        const payload = pickAllowedBudgetFields(req.body);
        const validationMessage = validateBudgetPayload(payload, {
            partial: true,
        });

        if (validationMessage) {
            return sendBadRequest(res, validationMessage);
        }

        const existingBudget = await Budget.findById(req.params.id);

        if (!existingBudget) {
            return sendNotFound(res);
        }

        const nextCategory =
            payload.category !== undefined
                ? normalizeCategoryInput(payload.category)
                : existingBudget.category;
        const nextMonth =
            payload.month !== undefined ? payload.month.trim() : existingBudget.month;

        if (await findBudgetConflict(nextCategory, nextMonth, existingBudget._id)) {
            return sendConflict(res);
        }

        const budget = await Budget.findByIdAndUpdate(
            req.params.id,
            {
                ...payload,
                ...(payload.category !== undefined
                    ? { category: nextCategory }
                    : {}),
                ...(payload.month !== undefined ? { month: nextMonth } : {}),
            },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!budget) {
            return sendNotFound(res);
        }

        const spentPaise = await calculateSpendingForBudget(budget);

        return res.status(200).json({
            success: true,
            message: "Budget updated successfully",
            data: withSpending(budget, spentPaise),
        });
    } catch (error) {
        return handleBudgetError(
            res,
            error,
            "Failed to update budget:",
            "Invalid budget data"
        );
    }
};

// DELETE budget
const deleteBudget = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return sendNotFound(res);
        }

        const budget = await Budget.findByIdAndDelete(req.params.id);

        if (!budget) {
            return sendNotFound(res);
        }

        return res.status(200).json({
            success: true,
            message: "Budget deleted successfully",
        });
    } catch (error) {
        return handleBudgetError(
            res,
            error,
            "Failed to delete budget:",
            "Invalid budget data"
        );
    }
};

module.exports = {
    createBudget,
    getBudgets,
    getBudgetById,
    updateBudget,
    deleteBudget,
};
