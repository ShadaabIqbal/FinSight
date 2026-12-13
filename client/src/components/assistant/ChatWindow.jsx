
import { useEffect, useRef } from "react";
import { Bot, LoaderCircle } from "lucide-react";

import ChatMessage from "./ChatMessage.jsx";
import ChatInput from "./ChatInput.jsx";

function ChatWindow({
    messages,
    onSend,
    isLoading,
    disabled = false,
}) {
    const messagesEndRef = useRef(null);

    // Scroll to the latest message whenever the conversation updates.
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, isLoading]);

    return (
        <section className="chat-window">
            <div className="chat-messages" aria-live="polite">
                {messages.length === 0 && (
                    <div className="chat-welcome">
                        <div className="chat-welcome-icon">
                            <Bot size={30} />
                        </div>

                        <h2>How can I help with your finances?</h2>

                        <p>
                            Ask me about your spending, savings, budgets,
                            or ways to manage your money better.
                        </p>
                    </div>
                )}

                {messages.map((message, index) => (
                    <ChatMessage
                        key={message.id ?? index}
                        role={message.role}
                        content={message.content}
                    />
                ))}

                {isLoading && (
                    <div className="chat-loading" role="status">
                        <LoaderCircle className="spin" size={18} />
                        <span>FinSight AI is thinking...</span>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <ChatInput
                onSend={onSend}
                isLoading={isLoading}
                disabled={disabled}
            />

            <p className="chat-disclaimer">
                FinSight AI provides informational budgeting suggestions,
                not professional financial advice.
            </p>
        </section>
    );
}

export default ChatWindow;
