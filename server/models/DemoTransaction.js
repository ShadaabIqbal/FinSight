
const mongoose = require("mongoose");
const demoDb = require("../config/demoDb");

const transactionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Transaction title is required"],
            trim: true,
            maxlength: 100,
        },

        type: {
            type: String,
            enum: ["income", "expense"],
            required: [true, "Transaction type is required"],
        },

        amountPaise: {
            type: Number,
            required: [true, "Amount is required"],
            validate: {
                validator: v => Number.isSafeInteger(v) && v > 0,
                message: "Amount must be a positive safe integer number of paise",
            },
        },

        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
            lowercase: true,
        },

        date: {
            type: Date,
            default: Date.now,
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 500,
        },
    },
    {
        timestamps: true,
    }
);

transactionSchema.index({ date: -1 }, { name: "idx_date" });
transactionSchema.index(
    { type: 1, date: -1 },
    { name: "idx_type_date_compound" }
);
transactionSchema.index(
    { type: 1, category: 1, date: -1 },
    { name: "idx_type_category_date" }
);

module.exports = demoDb.model("Transaction", transactionSchema);
