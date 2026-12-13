
require("dotenv").config();

const demoDb = require("../config/demoDb");

const {
    getFinancialContext,
} = require("../services/financialContextService");

const testFinancialContext = async () => {
    try {
        await demoDb.asPromise();

        const context = await getFinancialContext("2026-11");

        console.log("\nComplete Financial Context:");
        console.log(JSON.stringify(context, null, 2));
    } catch (error) {
        console.error("Test failed:", error.message);
        process.exitCode = 1;
    } finally {
        await demoDb.close();
    }
};

testFinancialContext();
