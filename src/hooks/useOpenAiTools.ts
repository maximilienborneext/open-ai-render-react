import { useCallback } from 'react';
import type { CallToolResponse } from '../types/openai-globals';

/**
 * Hook to call MCP tools from the widget
 */
export function useOpenAiTools() {
  const callTool = useCallback(async (
    toolName: string,
    args?: Record<string, unknown>
  ): Promise<CallToolResponse> => {
    if (!window.openai?.callTool) {
      console.warn('window.openai.callTool is not available');
      return {
        success: false,
        error: 'Not running in ChatGPT widget context',
      };
    }

    try {
      const response = await window.openai.callTool(toolName, args);
      return response;
    } catch (error) {
      console.error('Error calling tool:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }, []);

  const sendFollowUpMessage = useCallback(async (prompt: string): Promise<void> => {
    if (!window.openai?.sendFollowUpMessage) {
      console.warn('window.openai.sendFollowUpMessage is not available');
      return;
    }

    await window.openai.sendFollowUpMessage({ prompt });
  }, []);

  const openExternal = useCallback(async (href: string): Promise<void> => {
    if (!window.openai?.openExternal) {
      console.warn('window.openai.openExternal is not available');
      return;
    }

    await window.openai.openExternal({ href });
  }, []);

  const requestDisplayMode = useCallback(async (mode: 'inline' | 'pip' | 'fullscreen'): Promise<void> => {
    if (!window.openai?.requestDisplayMode) {
      console.warn('window.openai.requestDisplayMode is not available');
      return;
    }

    await window.openai.requestDisplayMode({ mode });
  }, []);

  const setWidgetState = useCallback(async (state: Record<string, unknown>): Promise<void> => {
    if (!window.openai?.setWidgetState) {
      console.warn('window.openai.setWidgetState is not available');
      return;
    }

    await window.openai.setWidgetState(state);
  }, []);

  return {
    callTool,
    sendFollowUpMessage,
    openExternal,
    requestDisplayMode,
    setWidgetState,
  };
}
