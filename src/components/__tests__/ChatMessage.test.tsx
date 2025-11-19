import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChatMessage } from '../ChatMessage';

describe('ChatMessage', () => {
  it('should render a user message', () => {
    const message = {
      role: 'user' as const,
      content: 'Hello, this is a test message',
    };

    render(<ChatMessage message={message} />);

    expect(screen.getByText(/Vous/i)).toBeInTheDocument();
    expect(screen.getByText('Hello, this is a test message')).toBeInTheDocument();
  });

  it('should render an assistant message', () => {
    const message = {
      role: 'assistant' as const,
      content: 'Hello! How can I help you?',
    };

    render(<ChatMessage message={message} />);

    expect(screen.getByText(/Assistant/i)).toBeInTheDocument();
    expect(screen.getByText('Hello! How can I help you?')).toBeInTheDocument();
  });

  it('should apply correct CSS class for user message', () => {
    const message = {
      role: 'user' as const,
      content: 'Test',
    };

    const { container } = render(<ChatMessage message={message} />);
    const messageDiv = container.querySelector('.user-message');

    expect(messageDiv).toBeInTheDocument();
  });

  it('should apply correct CSS class for assistant message', () => {
    const message = {
      role: 'assistant' as const,
      content: 'Test',
    };

    const { container } = render(<ChatMessage message={message} />);
    const messageDiv = container.querySelector('.assistant-message');

    expect(messageDiv).toBeInTheDocument();
  });
});
