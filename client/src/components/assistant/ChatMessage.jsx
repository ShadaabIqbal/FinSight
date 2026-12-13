
import { Bot, User } from "lucide-react";

function ChatMessage({ role, content }) {
    const isAssistant = role === "model";

    return (
        <div
            className={`chat-message ${isAssistant ? "chat-message-assistant" : "chat-message-user"
                }`}
        >
            <div className="chat-message-avatar" aria-hidden="true">
                {isAssistant ? <Bot size={18} /> : <User size={18} />}
            </div>

            <div className="chat-message-content">
                <p className="chat-message-author">
                    {isAssistant ? "FinSight AI" : "You"}
                </p>

                <div className="chat-message-bubble">
                    <p>{content}</p>
                </div>
            </div>
        </div>
    );
}

export default ChatMessage;
