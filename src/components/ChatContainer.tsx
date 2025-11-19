import { useEffect, useRef } from 'react';
import { useOpenAI } from '../hooks/useOpenAI';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import './ChatContainer.css';

export const ChatContainer = () => {
  const { messages, isLoading, error, sendMessage, clearMessages } = useOpenAI();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h1>💬 Chat avec OpenAI</h1>
        <button onClick={clearMessages} className="clear-button">
          🗑️ Effacer
        </button>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <p>👋 Bonjour ! Posez-moi une question pour commencer.</p>
          </div>
        )}

        {messages.map((message, index) => (
          <ChatMessage key={`${message.role}-${index}-${message.content.substring(0, 20)}`} message={message} />
        ))}

        {error && (
          <div className="error-message">
            ⚠️ Erreur: {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <ChatInput onSendMessage={sendMessage} isLoading={isLoading} />
    </div>
  );
};
