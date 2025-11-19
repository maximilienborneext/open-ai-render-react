import OpenAI from 'openai';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatResponse {
  message: string;
  error?: string;
}

export class OpenAIService {
  private client: OpenAI;
  private model: string;

  constructor(apiKey?: string, model?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || import.meta.env.VITE_OPENAI_API_KEY,
      // WARNING: dangerouslyAllowBrowser exposes your API key in the client
      // For production, use a backend proxy to secure API calls
      dangerouslyAllowBrowser: true,
    });
    this.model = model || import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini';
  }

  /**
   * Envoie une conversation complète à l'API OpenAI
   */
  async sendConversation(messages: ChatMessage[]): Promise<ChatResponse> {
    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      });

      return this.extractResponse(completion);
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Extrait la réponse d'un objet completion
   */
  private extractResponse(completion: OpenAI.Chat.Completions.ChatCompletion): ChatResponse {
    const responseMessage = completion.choices[0]?.message?.content || '';
    return { message: responseMessage };
  }

  /**
   * Gère les erreurs de manière centralisée
   */
  private handleError(error: unknown): ChatResponse {
    const errorMessage = error instanceof Error ? error.message : 'Une erreur inconnue est survenue';
    return { message: '', error: errorMessage };
  }
}
