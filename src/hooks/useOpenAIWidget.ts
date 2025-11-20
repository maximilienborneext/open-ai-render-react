import { useState, useCallback } from 'react';
import { OpenAIService, ChatMessage as ServiceChatMessage } from '../services/openai.service';
import { useOpenAiGlobal, useIsWidget } from './useOpenAiGlobal';
import { useOpenAiTools } from './useOpenAiTools';
import type { ChatMessage } from '../types/openai-globals';

interface UseOpenAIWidgetReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (message: string) => Promise<void>;
  clearMessages: () => void;
  isWidget: boolean;
}

/**
 * Hybrid hook that works both in standalone mode and as a ChatGPT widget
 * - In widget mode: uses window.openai and MCP tools
 * - In standalone mode: uses OpenAIService directly
 */
export const useOpenAIWidget = (apiKey?: string, model?: string): UseOpenAIWidgetReturn => {
  const isWidget = useIsWidget();
  const toolOutput = useOpenAiGlobal('toolOutput');
  const { callTool } = useOpenAiTools();

  // State for standalone mode
  const [standaloneMessages, setStandaloneMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [service] = useState(() => new OpenAIService(apiKey, model));

  // Widget mode: sync messages from toolOutput
  const widgetMessages = toolOutput?.conversationHistory || [];

  // Use widget messages in widget mode, standalone messages otherwise
  const messages = isWidget ? widgetMessages : standaloneMessages;

  // Standalone mode: send message via OpenAI service
  const sendMessageStandalone = useCallback(async (message: string) => {
    if (!message.trim()) return;

    setIsLoading(true);
    setError(null);

    const userMessage: ChatMessage = { role: 'user', content: message };
    setStandaloneMessages(prev => [...prev, userMessage]);

    try {
      setStandaloneMessages(currentMessages => {
        const updatedMessages = [...currentMessages];

        // Convert to service format
        const serviceMessages: ServiceChatMessage[] = updatedMessages.map(msg => ({
          role: msg.role,
          content: msg.content,
        }));

        service.sendConversation(serviceMessages)
          .then((response) => {
            if (response.error) {
              setError(response.error);
            } else {
              const assistantMessage: ChatMessage = {
                role: 'assistant',
                content: response.message,
              };
              setStandaloneMessages(prev => [...prev, assistantMessage]);
            }
          })
          .catch((err) => {
            const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
            setError(errorMessage);
          })
          .finally(() => {
            setIsLoading(false);
          });

        return updatedMessages;
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      setIsLoading(false);
    }
  }, [service]);

  // Widget mode: send message via MCP tool
  const sendMessageWidget = useCallback(async (message: string) => {
    if (!message.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await callTool('send_chat_message', {
        message,
        conversationHistory: messages,
      });

      if (!result.success) {
        setError(result.error || 'Failed to send message');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [callTool, messages]);

  // Choose the right sendMessage function based on mode
  const sendMessage = isWidget ? sendMessageWidget : sendMessageStandalone;

  // Clear messages
  const clearMessages = useCallback(async () => {
    if (isWidget) {
      // In widget mode, call the MCP tool
      await callTool('clear_conversation');
    } else {
      // In standalone mode, clear local state
      setStandaloneMessages([]);
    }
    setError(null);
  }, [isWidget, callTool]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    isWidget,
  };
};
