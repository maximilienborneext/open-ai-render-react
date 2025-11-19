import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useOpenAI } from '../useOpenAI';
import { OpenAIService, ChatResponse } from '../../services/openai.service';

// Mock du service OpenAI
vi.mock('../../services/openai.service');

describe('useOpenAI', () => {
  let mockSendConversation: Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    mockSendConversation = vi.fn();

    vi.mocked(OpenAIService).mockImplementation(
      () =>
        ({
          sendConversation: mockSendConversation,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        }) as any
    );
  });

  it('should initialize with empty messages', () => {
    const { result } = renderHook(() => useOpenAI());

    expect(result.current.messages).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should send a message and update messages', async () => {
    mockSendConversation.mockResolvedValue({
      message: 'Hello! How can I help you?',
    });

    const { result } = renderHook(() => useOpenAI());

    await act(async () => {
      await result.current.sendMessage('Hello');
    });

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(2);
      expect(result.current.messages[0]).toEqual({
        role: 'user',
        content: 'Hello',
      });
      expect(result.current.messages[1]).toEqual({
        role: 'assistant',
        content: 'Hello! How can I help you?',
      });
    });
  });

  it('should handle errors', async () => {
    mockSendConversation.mockResolvedValue({
      message: '',
      error: 'API Error',
    });

    const { result } = renderHook(() => useOpenAI());

    await act(async () => {
      await result.current.sendMessage('Hello');
    });

    await waitFor(() => {
      expect(result.current.error).toBe('API Error');
    });
  });

  it('should clear messages', async () => {
    mockSendConversation.mockResolvedValue({
      message: 'Response',
    });

    const { result } = renderHook(() => useOpenAI());

    await act(async () => {
      await result.current.sendMessage('Hello');
    });

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(2);
    });

    act(() => {
      result.current.clearMessages();
    });

    expect(result.current.messages).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('should not send empty messages', async () => {
    const { result } = renderHook(() => useOpenAI());

    await act(async () => {
      await result.current.sendMessage('   ');
    });

    expect(mockSendConversation).not.toHaveBeenCalled();
    expect(result.current.messages).toEqual([]);
  });

  it('should set loading state during message send', async () => {
    type ResolveFunction = (value: ChatResponse) => void;
    let resolvePromise: ResolveFunction;
    const promise = new Promise<ChatResponse>((resolve) => {
      resolvePromise = resolve;
    });

    mockSendConversation.mockReturnValue(promise);

    const { result } = renderHook(() => useOpenAI());

    act(() => {
      result.current.sendMessage('Hello');
    });

    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      resolvePromise({ message: 'Response' });
      await promise;
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });
});
