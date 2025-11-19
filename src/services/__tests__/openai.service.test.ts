import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { OpenAIService } from '../openai.service';

// Mock du module OpenAI
vi.mock('openai', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: vi.fn(),
        },
      },
    })),
  };
});

describe('OpenAIService', () => {
  let service: OpenAIService;
  let mockCreate: Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new OpenAIService('test-api-key', 'gpt-4o-mini');
    mockCreate = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (service as any).client.chat.completions.create = mockCreate;
  });

  describe('sendConversation', () => {
    it('should send a conversation and return response', async () => {
      const messages = [
        { role: 'user' as const, content: 'Hello' },
        { role: 'assistant' as const, content: 'Hi there!' },
        { role: 'user' as const, content: 'How are you?' },
      ];

      const mockResponse = {
        choices: [
          {
            message: {
              content: 'I am doing well, thank you!',
            },
          },
        ],
      };

      mockCreate.mockResolvedValue(mockResponse);

      const result = await service.sendConversation(messages);

      expect(mockCreate).toHaveBeenCalledWith({
        model: 'gpt-4o-mini',
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      });

      expect(result).toEqual({
        message: 'I am doing well, thank you!',
      });
    });

    it('should handle errors gracefully', async () => {
      const messages = [{ role: 'user' as const, content: 'Hello' }];

      mockCreate.mockRejectedValue(new Error('API Error'));

      const result = await service.sendConversation(messages);

      expect(result).toEqual({
        message: '',
        error: 'API Error',
      });
    });
  });
});
