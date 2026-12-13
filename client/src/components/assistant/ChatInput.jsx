
import { useState } from "react";
import { Send } from "lucide-react";

function ChatInput({ onSend, isLoading, disabled = false }) {
    const [message, setMessage] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || isLoading || disabled) {
            return;
        }

        onSend(trimmedMessage);
        setMessage("");
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSubmit(event);
        }
    };

    return (
        <form className="chat-input-form" onSubmit={handleSubmit}>
            <textarea
                className="chat-input"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask FinSight about your finances..."
                rows={1}
                maxLength={2000}
                disabled={isLoading || disabled}
                aria-label="Your message"
            />

            <button
                type="submit"
                className="chat-send-button"
                disabled={!message.trim() || isLoading || disabled}
                aria-label="Send message"
            >
                <Send size={18} />
            </button>
        </form>
    );
}

export default ChatInput;
