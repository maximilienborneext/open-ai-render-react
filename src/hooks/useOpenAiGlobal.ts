import { useSyncExternalStore } from 'react';
import type { OpenAiGlobals, SetGlobalsEvent } from '../types/openai-globals';

/**
 * Hook to subscribe to a single global value from window.openai
 * This enables reactive updates when ChatGPT updates the widget state
 *
 * @example
 * const theme = useOpenAiGlobal('theme');
 * const toolOutput = useOpenAiGlobal('toolOutput');
 */
export function useOpenAiGlobal<K extends keyof OpenAiGlobals>(
  key: K
): OpenAiGlobals[K] | undefined {
  return useSyncExternalStore(
    (onChange) => {
      const handleSetGlobal = (event: SetGlobalsEvent) => {
        // Check if the specific key we're interested in has changed
        if (event.detail?.globals && key in event.detail.globals) {
          onChange();
        }
      };

      window.addEventListener('openai:set_globals', handleSetGlobal as EventListener, {
        passive: true,
      });

      return () => {
        window.removeEventListener('openai:set_globals', handleSetGlobal as EventListener);
      };
    },
    () => window.openai?.[key],
    () => undefined // Server-side fallback
  );
}

/**
 * Hook to get all openai globals at once
 */
export function useOpenAiGlobals(): Partial<OpenAiGlobals> {
  return useSyncExternalStore(
    (onChange) => {
      const handleSetGlobal = () => {
        onChange();
      };

      window.addEventListener('openai:set_globals', handleSetGlobal, {
        passive: true,
      });

      return () => {
        window.removeEventListener('openai:set_globals', handleSetGlobal);
      };
    },
    () => {
      if (!window.openai) return {};

      return {
        toolInput: window.openai.toolInput,
        toolOutput: window.openai.toolOutput,
        toolResponseMetadata: window.openai.toolResponseMetadata,
        widgetState: window.openai.widgetState,
        theme: window.openai.theme,
        locale: window.openai.locale,
        userAgent: window.openai.userAgent,
        maxHeight: window.openai.maxHeight,
        displayMode: window.openai.displayMode,
        safeArea: window.openai.safeArea,
      };
    },
    () => ({}) // Server-side fallback
  );
}

/**
 * Hook to check if we're running inside ChatGPT widget
 */
export function useIsWidget(): boolean {
  return useSyncExternalStore(
    () => () => {}, // No subscription needed, this value doesn't change
    () => typeof window !== 'undefined' && !!window.openai,
    () => false
  );
}
