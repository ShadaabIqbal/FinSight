
require("dotenv").config();

const demoDb = require("../config/demoDb");
const DemoTransaction = require("../models/DemoTransaction");
const DemoBudget = require("../models/DemoBudget");

const verifyDemoData = async () => {
    try {
        await demoDb.asPromise();

        const transactionCount =
            await DemoTransaction.countDocuments();

        const budgetCount =
            await DemoBudget.countDocuments();

        console.log("Transaction count:", transactionCount);
        console.log("Budget count:", budgetCount);

        const monthlyTransactions = await DemoTransaction.aggregate([
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$date",
                        },
                    },
                    income: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "income"] },
                                "$amountPaise",
                                0,
                            ],
                        },
                    },
                    expenses: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "expense"] },
                                "$amountPaise",
                                0,
                            ],
                        },
                    },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        console.log("\nMonthly transactions:");
        console.log(monthlyTransactions);
    } catch (error) {
        console.error("Verification failed:", error.message);
        process.exitCode = 1;
    } finally {
        await demoDb.close();
    }
};

verifyDemoData();
