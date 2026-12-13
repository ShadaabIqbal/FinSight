import { useRef, useState } from "react";
import { Bot, RotateCcw } from "lucide-react";

import ChatWindow from "../components/assistant/ChatWindow.jsx";
import { sendAIMessage } from "../services/aiService.js";
import { getCurrentMonthValue } from "../utils/budgetForm.js";

function AssistantPage() {
    const [messages, setMessages] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(
        () => getCurrentMonthValue()
    );
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const messageIdRef = useRef(0);

    const createMessage = (role, content) => ({
        id: ++messageIdRef.current,
        role,
        content,
    });

    const handleSendMessage = async (message) => {
        if (isLoading || !message.trim()) {
            return;
        }

        setErrorMessage("");

        // Save the user's message in the conversation.
        const userMessage = createMessage("user", message.trim());

        // Convert previous messages into the format expected by the backend.
        const history = messages.map(({ role, content }) => ({
            role,
            text: content,
        }));

        setMessages((previousMessages) => [
            ...previousMessages,
            userMessage,
        ]);

        setIsLoading(true);

        try {
            const response = await sendAIMessage({
                message: message.trim(),
                month: selectedMonth,
                history,
            });

            if (!response.success || !response.data?.reply) {
                throw new Error("The AI assistant returned an invalid response.");
            }

            const assistantMessage = createMessage(
                "model",
                response.data.reply
            );

            setMessages((previousMessages) => [
                ...previousMessages,
                assistantMessage,
            ]);
        } catch (error) {
            console.error("AI assistant request failed:", error);

            setErrorMessage(
                error.response?.data?.message ||
                error.message ||
                "Unable to reach FinSight AI. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleClearConversation = () => {
        if (isLoading) {
            return;
        }

        setMessages([]);
        setErrorMessage("");
    };

    return (
        <div className="assistant-page">
            <div className="assistant-page-header">
                <div className="assistant-heading">
                    <div className="assistant-heading-icon">
                        <Bot size={25} />
                    </div>

                    <div>
                        <p className="section-eyebrow">Your financial companion</p>
                        <h2>FinSight AI Assistant</h2>
                        <p>
                            Understand your spending, savings, and monthly budgets
                            through conversation.
                        </p>
                    </div>
                </div>

                <div className="assistant-controls">
                    <label htmlFor="assistant-month">
                        Financial month
                    </label>

                    <input
                        id="assistant-month"
                        type="month"
                        value={selectedMonth}
                        onChange={(event) => {
                            setSelectedMonth(event.target.value);
                            setErrorMessage("");
                        }}
                        disabled={isLoading}
                    />

                    <button
                        type="button"
                        className="assistant-clear-button"
                        onClick={handleClearConversation}
                        disabled={isLoading || messages.length === 0}
                    >
                        <RotateCcw size={16} />
                        Clear chat
                    </button>
                </div>
            </div>

            {errorMessage && (
                <div className="assistant-error" role="alert">
                    {errorMessage}
                </div>
            )}

            <ChatWindow
                messages={messages}
                onSend={handleSendMessage}
                isLoading={isLoading}
            />
        </div>
    );
}

export default AssistantPage;
