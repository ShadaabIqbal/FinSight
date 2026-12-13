
const {
    getFinancialContext,
} = require("../services/financialContextService");

const {
    formatFinancialContext,
} = require("../utils/formatFinancialContext");

const {
    generateAssistantReply,
} = require("../services/geminiService");

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const chatWithAI = async (req, res) => {
    try {
        const { message, month, history = [] } = req.body || {};

        // Validate the user's message.
        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a message.",
            });
        }

        if (message.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Message cannot exceed 2000 characters.",
            });
        }

        // Use the current UTC month if no month is provided.
        const selectedMonth = month ||
            new Date().toISOString().slice(0, 7);

        if (
            typeof selectedMonth !== "string" ||
            !MONTH_PATTERN.test(selectedMonth)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid month. Expected YYYY-MM.",
            });
        }

        // Validate conversation history.
        if (!Array.isArray(history) || history.length > 10) {
            return res.status(400).json({
                success: false,
                message: "Conversation history must contain at most 10 messages.",
            });
        }

        const validHistory = [];

        for (const item of history) {
            if (
                !item ||
                !["user", "model"].includes(item.role) ||
                typeof item.text !== "string" ||
                !item.text.trim() ||
                item.text.length > 2000
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid conversation history format.",
                });
            }

            validHistory.push({
                role: item.role,
                parts: [{ text: item.text.trim() }],
            });
        }

        // Retrieve calculated financial information.
        const rawContext = await getFinancialContext(selectedMonth);

        // Convert monetary values into rupees before sending to Gemini.
        const financialContext = formatFinancialContext(rawContext);

        // Generate the AI response.
        const reply = await generateAssistantReply(
            message.trim(),
            financialContext,
            validHistory
        );

        return res.status(200).json({
            success: true,
            data: {
                reply,
                month: selectedMonth,
            },
        });

    } catch (error) {
        console.error("AI chat controller error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to generate an AI response. Please try again later.",
        });
    }
};

module.exports = {
    chatWithAI,
};
