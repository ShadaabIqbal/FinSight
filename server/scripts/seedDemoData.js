
require("dotenv").config();

const demoDb = require("../config/demoDb");
const DemoTransaction = require("../models/DemoTransaction");
const DemoBudget = require("../models/DemoBudget");

const transactions = [
    // October 2026
    {
        title: "Monthly salary",
        type: "income",
        amountPaise: 6500000,
        category: "salary",
        date: new Date("2026-10-01T10:00:00Z"),
        notes: "Monthly salary",
    },
    {
        title: "Apartment rent",
        type: "expense",
        amountPaise: 1500000,
        category: "housing",
        date: new Date("2026-10-03T10:00:00Z"),
    },
    {
        title: "Grocery shopping",
        type: "expense",
        amountPaise: 650000,
        category: "groceries",
        date: new Date("2026-10-05T10:00:00Z"),
    },
    {
        title: "Electricity bill",
        type: "expense",
        amountPaise: 220000,
        category: "utilities",
        date: new Date("2026-10-08T10:00:00Z"),
    },
    {
        title: "Restaurant dinner",
        type: "expense",
        amountPaise: 180000,
        category: "food",
        date: new Date("2026-10-12T10:00:00Z"),
    },
    {
        title: "Freelance project",
        type: "income",
        amountPaise: 1200000,
        category: "freelance",
        date: new Date("2026-10-15T10:00:00Z"),
    },
    {
        title: "Internet bill",
        type: "expense",
        amountPaise: 80000,
        category: "utilities",
        date: new Date("2026-10-18T10:00:00Z"),
    },
    {
        title: "New shoes",
        type: "expense",
        amountPaise: 250000,
        category: "shopping",
        date: new Date("2026-10-22T10:00:00Z"),
    },
    {
        title: "Fuel",
        type: "expense",
        amountPaise: 350000,
        category: "transport",
        date: new Date("2026-10-26T10:00:00Z"),
    },

    // November 2026
    {
        title: "Monthly salary",
        type: "income",
        amountPaise: 6500000,
        category: "salary",
        date: new Date("2026-11-01T10:00:00Z"),
    },
    {
        title: "Apartment rent",
        type: "expense",
        amountPaise: 1500000,
        category: "housing",
        date: new Date("2026-11-03T10:00:00Z"),
    },
    {
        title: "Weekly groceries",
        type: "expense",
        amountPaise: 750000,
        category: "groceries",
        date: new Date("2026-11-06T10:00:00Z"),
    },
    {
        title: "Electricity bill",
        type: "expense",
        amountPaise: 250000,
        category: "utilities",
        date: new Date("2026-11-09T10:00:00Z"),
    },
    {
        title: "Dining out",
        type: "expense",
        amountPaise: 280000,
        category: "food",
        date: new Date("2026-11-13T10:00:00Z"),
    },
    {
        title: "Freelance project",
        type: "income",
        amountPaise: 900000,
        category: "freelance",
        date: new Date("2026-11-16T10:00:00Z"),
    },
    {
        title: "Online shopping",
        type: "expense",
        amountPaise: 450000,
        category: "shopping",
        date: new Date("2026-11-20T10:00:00Z"),
    },
    {
        title: "Fuel",
        type: "expense",
        amountPaise: 400000,
        category: "transport",
        date: new Date("2026-11-25T10:00:00Z"),
    },

    // December 2026
    {
        title: "Monthly salary",
        type: "income",
        amountPaise: 6500000,
        category: "salary",
        date: new Date("2026-12-01T10:00:00Z"),
    },
    {
        title: "Apartment rent",
        type: "expense",
        amountPaise: 1500000,
        category: "housing",
        date: new Date("2026-12-03T10:00:00Z"),
    },
    {
        title: "Grocery shopping",
        type: "expense",
        amountPaise: 850000,
        category: "groceries",
        date: new Date("2026-12-05T10:00:00Z"),
    },
    {
        title: "Electricity bill",
        type: "expense",
        amountPaise: 270000,
        category: "utilities",
        date: new Date("2026-12-07T10:00:00Z"),
    },
    {
        title: "Restaurant dinner",
        type: "expense",
        amountPaise: 350000,
        category: "food",
        date: new Date("2026-12-09T10:00:00Z"),
    },
    {
        title: "Online shopping",
        type: "expense",
        amountPaise: 650000,
        category: "shopping",
        date: new Date("2026-12-11T10:00:00Z"),
    },
    {
        title: "Fuel",
        type: "expense",
        amountPaise: 450000,
        category: "transport",
        date: new Date("2026-12-12T10:00:00Z"),
    },
];

const budgets = [
    // October 2026
    { category: "housing", month: "2026-10", amountPaise: 1600000 },
    { category: "groceries", month: "2026-10", amountPaise: 800000 },
    { category: "utilities", month: "2026-10", amountPaise: 350000 },
    { category: "food", month: "2026-10", amountPaise: 300000 },
    { category: "shopping", month: "2026-10", amountPaise: 300000 },
    { category: "transport", month: "2026-10", amountPaise: 400000 },

    // November 2026
    { category: "housing", month: "2026-11", amountPaise: 1600000 },
    { category: "groceries", month: "2026-11", amountPaise: 800000 },
    { category: "utilities", month: "2026-11", amountPaise: 350000 },
    { category: "food", month: "2026-11", amountPaise: 300000 },
    { category: "shopping", month: "2026-11", amountPaise: 300000 },
    { category: "transport", month: "2026-11", amountPaise: 400000 },

    // December 2026
    { category: "housing", month: "2026-12", amountPaise: 1600000 },
    { category: "groceries", month: "2026-12", amountPaise: 800000 },
    { category: "utilities", month: "2026-12", amountPaise: 350000 },
    { category: "food", month: "2026-12", amountPaise: 300000 },
    { category: "shopping", month: "2026-12", amountPaise: 300000 },
    { category: "transport", month: "2026-12", amountPaise: 400000 },
];

const seedDemoData = async () => {
    try {
        await demoDb.asPromise();

        const transactionCount = await DemoTransaction.countDocuments();
        const budgetCount = await DemoBudget.countDocuments();

        if (transactionCount > 0 || budgetCount > 0) {
            throw new Error(
                "Demo collections are not empty. Seeding cancelled to prevent duplicate data."
            );
        }

        await DemoTransaction.insertMany(transactions);
        await DemoBudget.insertMany(budgets);

        console.log("Demo data inserted successfully!");
        console.log(`Transactions inserted: ${transactions.length}`);
        console.log(`Budgets inserted: ${budgets.length}`);
    } catch (error) {
        console.error("Demo data seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await demoDb.close();
    }
};

seedDemoData();
