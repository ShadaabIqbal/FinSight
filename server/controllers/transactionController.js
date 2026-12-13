const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

const ALLOWED_TRANSACTION_FIELDS = [
    "title",
    "type",
    "amountPaise",
    "category",
    "date",
    "notes",
];

const ALLOWED_TRANSACTION_TYPES = ["income", "expense"];

const pickAllowedTransactionFields = (body = {}) => {
    const allowedBody = {};

    for (const field of ALLOWED_TRANSACTION_FIELDS) {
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

const sendNotFound = (res) => {
    return res.status(404).json({
        success: false,
        message: "Transaction not found",
    });
};

const sendServerError = (res, error, context) => {
    console.error(context, error);
    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};

const handleTransactionError = (res, error, context, fallbackMessage) => {
    if (error?.name === "ValidationError" || error?.name === "CastError") {
        return sendBadRequest(res, fallbackMessage);
    }

    return sendServerError(res, error, context);
};

const escapeRegExp = (value) => {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const parsePositiveInteger = (value, { defaultValue, maxValue }) => {
    if (value === undefined) {
        return { value: defaultValue, error: null };
    }

    if (typeof value !== "string" || !/^\d+$/.test(value.trim())) {
        return { value: null, error: "Pagination parameters must be positive integers" };
    }

    const parsedValue = Number(value.trim());

    if (!Number.isSafeInteger(parsedValue) || parsedValue < 1) {
        return { value: null, error: "Pagination parameters must be positive integers" };
    }

    if (maxValue !== undefined && parsedValue > maxValue) {
        return { value: null, error: `Limit must not exceed ${maxValue}` };
    }

    return { value: parsedValue, error: null };
};

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const parseDate = (value) => {
    if (typeof value !== "string") {
        return null;
    }

    const trimmedValue = value.trim();
    const dateOnlyMatch = trimmedValue.match(DATE_ONLY_PATTERN);

    if (dateOnlyMatch) {
        const [, yearText, monthText, dayText] = dateOnlyMatch;
        const year = Number(yearText);
        const month = Number(monthText);
        const day = Number(dayText);
        const parsedDate = new Date(Date.UTC(year, month - 1, day));

        const isValidCalendarDate =
            parsedDate.getUTCFullYear() === year &&
            parsedDate.getUTCMonth() === month - 1 &&
            parsedDate.getUTCDate() === day;

        return isValidCalendarDate ? parsedDate : null;
    }

    const parsedDate = new Date(trimmedValue);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const getExclusiveEndDate = (value, parsedDate) => {
    if (typeof value === "string" && DATE_ONLY_PATTERN.test(value.trim())) {
        const exclusiveEndDate = new Date(parsedDate);
        exclusiveEndDate.setUTCDate(exclusiveEndDate.getUTCDate() + 1);
        return exclusiveEndDate;
    }

    return parsedDate;
};

// CREATE transaction
const createTransaction = async (req, res) => {
    try {
        if (!isPlainObjectBody(req.body)) {
            return sendBadRequest(res, "Request body must be a JSON object");
        }

        const transaction = await Transaction.create(
            pickAllowedTransactionFields(req.body)
        );

        return res.status(201).json({
            success: true,
            message: "Transaction created successfully",
            data: transaction,
        });
    } catch (error) {
        return handleTransactionError(
            res,
            error,
            "Failed to create transaction:",
            "Invalid transaction data"
        );
    }
};

// GET all transactions
const getTransactions = async (req, res) => {
    try {
        const { page: pageParam, limit: limitParam } = req.query;

        const parsedPage = parsePositiveInteger(pageParam, {
            defaultValue: 1,
        });
        const parsedLimit = parsePositiveInteger(limitParam, {
            defaultValue: 10,
            maxValue: 100,
        });

        if (parsedPage.error) {
            return sendBadRequest(res, parsedPage.error);
        }

        if (parsedLimit.error) {
            return sendBadRequest(res, parsedLimit.error);
        }

        const page = parsedPage.value;
        const limit = parsedLimit.value;
        const skip = (page - 1) * limit;
        const filter = {};

        const {
            type,
            category,
            startDate,
            endDate,
            search,
        } = req.query;

        if (type !== undefined) {
            if (!ALLOWED_TRANSACTION_TYPES.includes(type)) {
                return sendBadRequest(
                    res,
                    "Type must be either income or expense"
                );
            }

            filter.type = type;
        }

        if (category !== undefined) {
            const normalizedCategory = String(category).trim().toLowerCase();

            if (!normalizedCategory) {
                return sendBadRequest(res, "Category must not be empty");
            }

            filter.category = normalizedCategory;
        }

        let parsedStartDate = null;
        let parsedEndDate = null;

        if (startDate !== undefined) {
            parsedStartDate = parseDate(startDate);

            if (!parsedStartDate) {
                return sendBadRequest(res, "startDate must be a valid date");
            }
        }

        if (endDate !== undefined) {
            parsedEndDate = parseDate(endDate);

            if (!parsedEndDate) {
                return sendBadRequest(res, "endDate must be a valid date");
            }
        }

        const exclusiveParsedEndDate = parsedEndDate
            ? getExclusiveEndDate(endDate, parsedEndDate)
            : null;

        const isDateOnlyEndDate =
            typeof endDate === "string" &&
            DATE_ONLY_PATTERN.test(endDate.trim());

        const invalidDateRange = parsedStartDate && parsedEndDate
            ? isDateOnlyEndDate
                ? parsedStartDate.getTime() >= exclusiveParsedEndDate.getTime()
                : parsedStartDate.getTime() > parsedEndDate.getTime()
            : false;

        if (invalidDateRange) {
            return sendBadRequest(
                res,
                "startDate must be on or before endDate"
            );
        }

        if (parsedStartDate || parsedEndDate) {
            filter.date = {};

            if (parsedStartDate) {
                filter.date.$gte = parsedStartDate;
            }

            if (parsedEndDate) {
                if (isDateOnlyEndDate) {
                    filter.date.$lt = exclusiveParsedEndDate;
                } else {
                    filter.date.$lte = parsedEndDate;
                }
            }
        }

        if (search !== undefined) {
            const normalizedSearch = String(search).trim();

            if (normalizedSearch) {
                const searchRegex = new RegExp(escapeRegExp(normalizedSearch), "i");

                filter.$or = [
                    { title: searchRegex },
                    { notes: searchRegex },
                    { category: searchRegex },
                ];
            }
        }

        const [count, transactions] = await Promise.all([
            Transaction.countDocuments(filter),
            Transaction.find(filter)
                .sort({ date: -1 })
                .skip(skip)
                .limit(limit),
        ]);

        return res.status(200).json({
            success: true,
            count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
            data: transactions,
        });
    } catch (error) {
        return sendServerError(
            res,
            error,
            "Failed to fetch transactions:"
        );
    }
};

// UPDATE transaction
const updateTransaction = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return sendNotFound(res);
        }

        if (!isPlainObjectBody(req.body)) {
            return sendBadRequest(res, "Request body must be a JSON object");
        }

        const transaction = await Transaction.findByIdAndUpdate(
            req.params.id,
            pickAllowedTransactionFields(req.body),
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!transaction) {
            return sendNotFound(res);
        }

        return res.status(200).json({
            success: true,
            message: "Transaction updated successfully",
            data: transaction,
        });
    } catch (error) {
        return handleTransactionError(
            res,
            error,
            "Failed to update transaction:",
            "Invalid transaction data"
        );
    }
};

// DELETE transaction
const deleteTransaction = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return sendNotFound(res);
        }

        const transaction = await Transaction.findByIdAndDelete(
            req.params.id
        );

        if (!transaction) {
            return sendNotFound(res);
        }

        return res.status(200).json({
            success: true,
            message: "Transaction deleted successfully",
        });
    } catch (error) {
        return handleTransactionError(
            res,
            error,
            "Failed to delete transaction:",
            "Invalid transaction data"
        );
    }
};

module.exports = {
    createTransaction,
    getTransactions,
    updateTransaction,
    deleteTransaction,
};
