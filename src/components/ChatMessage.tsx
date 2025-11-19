import { ChatMessage as ChatMessageType } from '../services/openai.service';
import './ChatMessage.css';

interface ChatMessageProps {
  message: ChatMessageType;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.role === 'user';

  return (
    <div className={`chat-message ${isUser ? 'user-message' : 'assistant-message'}`}>
      <div className="message-role">
        {isUser ? '👤 Vous' : '🤖 Assistant'}
      </div>
      <div className="message-content">
        {message.content}
      </div>
    </div>
  );
};
