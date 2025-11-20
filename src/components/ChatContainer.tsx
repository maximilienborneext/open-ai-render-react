import { useEffect, useRef } from 'react';
import { useOpenAIWidget } from '../hooks/useOpenAIWidget';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import './ChatContainer.css';

export const ChatContainer = () => {
  const { messages, isLoading, error, sendMessage, clearMessages, isWidget } = useOpenAIWidget();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="chat-container" style={{
      minHeight: '600px',
      backgroundColor: '#ffffff',
      border: '5px solid #ff6b6b',
      borderRadius: '10px',
      padding: '20px'
    }}>
      {/* BANNIÈRE TRÈS VISIBLE */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '30px',
        borderRadius: '10px',
        marginBottom: '20px',
        textAlign: 'center',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{
          fontSize: '48px',
          color: '#fff',
          margin: '0 0 10px 0',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          🚀 WIDGET CHATGPT ACTIF 🚀
        </h1>
        <p style={{
          fontSize: '24px',
          color: '#fff',
          margin: '0'
        }}>
          ✨ Interface OpenAI Intégrée ✨
        </p>
        {isWidget && (
          <div style={{
            marginTop: '15px',
            padding: '10px 20px',
            backgroundColor: '#4CAF50',
            color: 'white',
            fontSize: '20px',
            fontWeight: 'bold',
            borderRadius: '25px',
            display: 'inline-block'
          }}>
            ✅ MODE WIDGET CHATGPT
          </div>
        )}
      </div>

      <div className="chat-header" style={{
        backgroundColor: '#ff6b6b',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <div>
          <h2 style={{ color: 'white', margin: '0', fontSize: '24px' }}>💬 Chat avec OpenAI</h2>
        </div>
        <button onClick={clearMessages} className="clear-button" style={{
          backgroundColor: '#fff',
          color: '#ff6b6b',
          padding: '10px 20px',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          fontSize: '16px',
          fontWeight: 'bold'
        }}>
          🗑️ Effacer
        </button>
      </div>

      <div className="chat-messages" style={{
        minHeight: '300px',
        backgroundColor: '#f0f0f0',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        {messages.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            backgroundColor: '#fff3cd',
            border: '3px dashed #ffc107',
            borderRadius: '10px'
          }}>
            <p style={{
              fontSize: '32px',
              color: '#856404',
              margin: '0',
              fontWeight: 'bold'
            }}>
              👋 WIDGET PRÊT À L'EMPLOI !
            </p>
            <p style={{
              fontSize: '20px',
              color: '#856404',
              margin: '10px 0 0 0'
            }}>
              Posez-moi une question pour commencer
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <ChatMessage key={`${message.role}-${index}-${message.content.substring(0, 20)}`} message={message} />
        ))}

        {error && (
          <div style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '20px',
            borderRadius: '8px',
            margin: '10px 0',
            border: '3px solid #c62828',
            fontSize: '18px'
          }}>
            ⚠️ Erreur: {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <ChatInput onSendMessage={sendMessage} isLoading={isLoading} />
    </div>
  );
};
