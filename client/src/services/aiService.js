
import axiosClient from "../api/axiosClient.js";

/**
 * Send a message to the FinSight AI assistant.
 *
 * @param {Object} payload
 * @param {string} payload.message - Current user message.
 * @param {string} payload.month - Selected financial month (YYYY-MM).
 * @param {Array} payload.history - Previous conversation messages.
 */
export async function sendAIMessage({
    message,
    month,
    history = [],
}) {
    const response = await axiosClient.post("/ai/chat", {
        message,
        month,
        history,
    });

    return response.data;
}
