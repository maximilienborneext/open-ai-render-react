// Type definitions for window.openai API (ChatGPT Apps SDK)

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ToolOutput {
  conversationHistory?: ChatMessage[];
  messageCount?: number;
  [key: string]: unknown;
}

export interface ToolResponseMetadata {
  [key: string]: unknown;
}

export interface WidgetState {
  [key: string]: unknown;
}

export type DisplayMode = 'inline' | 'pip' | 'fullscreen';

export type Theme = 'light' | 'dark';

export interface SafeArea {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface OpenAiGlobals {
  toolInput?: Record<string, unknown>;
  toolOutput?: ToolOutput;
  toolResponseMetadata?: ToolResponseMetadata;
  widgetState?: WidgetState;
  theme?: Theme;
  locale?: string;
  userAgent?: string;
  maxHeight?: number;
  displayMode?: DisplayMode;
  safeArea?: SafeArea;
}

export interface CallToolResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}

export interface SendFollowUpMessageParams {
  prompt: string;
}

export interface OpenExternalParams {
  href: string;
}

export interface RequestDisplayModeParams {
  mode: DisplayMode;
}

export interface OpenAiAPI extends OpenAiGlobals {
  callTool: (name: string, args?: Record<string, unknown>) => Promise<CallToolResponse>;
  sendFollowUpMessage: (params: SendFollowUpMessageParams) => Promise<void>;
  openExternal: (params: OpenExternalParams) => Promise<void>;
  requestDisplayMode: (params: RequestDisplayModeParams) => Promise<void>;
  setWidgetState: (state: WidgetState) => Promise<void>;
}

export interface SetGlobalsEvent extends Event {
  detail?: {
    globals: Partial<OpenAiGlobals>;
  };
}

declare global {
  interface Window {
    openai?: OpenAiAPI;
  }

  interface WindowEventMap {
    'openai:set_globals': SetGlobalsEvent;
  }
}

export {};
