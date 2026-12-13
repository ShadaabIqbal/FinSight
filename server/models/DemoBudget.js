const mongoose = require("mongoose");
const demoDb = require("../config/demoDb");

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const budgetSchema = new mongoose.Schema(
    {
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
            lowercase: true,
        },

        month: {
            type: String,
            required: [true, "Month is required"],
            trim: true,
            match: [MONTH_PATTERN, "Month must use YYYY-MM format"],
        },

        amountPaise: {
            type: Number,
            required: [true, "Budget amount is required"],
            validate: {
                validator: v => Number.isSafeInteger(v) && v > 0,
                message: "Budget amount must be a positive safe integer number of paise",
            },
        },
    },
    {
        timestamps: true,
    }
);

budgetSchema.index(
    { category: 1, month: 1 },
    { unique: true, name: "idx_category_month_unique" }
);

module.exports = demoDb.model("Budget", budgetSchema);
