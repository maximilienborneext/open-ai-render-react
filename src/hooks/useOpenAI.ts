import { useState, useCallback } from 'react';
import { OpenAIService, ChatMessage, ChatResponse } from '../services/openai.service';

interface UseOpenAIReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (message: string) => Promise<void>;
  clearMessages: () => void;
}

export const useOpenAI = (apiKey?: string, model?: string): UseOpenAIReturn => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [service] = useState(() => new OpenAIService(apiKey, model));

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    setIsLoading(true);
    setError(null);

    // Ajouter le message de l'utilisateur
    const userMessage: ChatMessage = { role: 'user', content: message };
    setMessages(prev => [...prev, userMessage]);

    try {
      // Utiliser une fonction de callback pour obtenir les messages les plus récents
      setMessages(currentMessages => {
        const updatedMessages = [...currentMessages];

        // Envoyer la requête avec les messages actuels
        service.sendConversation(updatedMessages)
          .then((response: ChatResponse) => {
            if (response.error) {
              setError(response.error);
            } else {
              // Ajouter la réponse de l'assistant
              const assistantMessage: ChatMessage = {
                role: 'assistant',
                content: response.message,
              };
              setMessages(prev => [...prev, assistantMessage]);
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

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
  };
};
