
const OpenAI = require("openai");

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const generateAssistantReply = async (message) => {
    const response = await openai.responses.create({
        model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
        instructions: `
            You are FinSight AI, a helpful personal finance assistant.
            Answer clearly and conversationally.
            Do not invent financial figures or claim to have accessed
            financial data that has not been provided.
            For now, you are being tested with general questions.
        `,
        input: message,
    });

    return response.output_text;
};

module.exports = {
    generateAssistantReply,
};
