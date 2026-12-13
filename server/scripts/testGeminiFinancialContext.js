require("dotenv").config();

const demoDb = require("../config/demoDb");

const {
    getFinancialContext,
} = require("../services/financialContextService");

const {
    generateAssistantReply,
} = require("../services/geminiService");

const {
    formatFinancialContext,
} = require("../utils/formatFinancialContext");

const testGemini = async () => {
    try {
        await demoDb.asPromise();

        const rawFinancialContext = await getFinancialContext("2026-11");

        const financialContext = formatFinancialContext(rawFinancialContext);

        const reply = await generateAssistantReply(
            "Analyse my November finances. Tell me my savings, biggest spending category, and which budgets need attention.",
            financialContext
        );

        console.log("\nFinSight AI Response:\n");
        console.log(reply);
    } catch (error) {
        console.error("Gemini test failed:", error.message);
        process.exitCode = 1;
    } finally {
        await demoDb.close();
    }
};

testGemini();
