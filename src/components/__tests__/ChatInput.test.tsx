import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatInput } from '../ChatInput';

describe('ChatInput', () => {
  it('should render the input and button', () => {
    const mockOnSendMessage = vi.fn();
    render(<ChatInput onSendMessage={mockOnSendMessage} isLoading={false} />);

    expect(screen.getByPlaceholderText(/Tapez votre message/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Envoyer/i })).toBeInTheDocument();
  });

  it('should call onSendMessage when form is submitted', async () => {
    const user = userEvent.setup();
    const mockOnSendMessage = vi.fn();

    render(<ChatInput onSendMessage={mockOnSendMessage} isLoading={false} />);

    const textarea = screen.getByPlaceholderText(/Tapez votre message/i);
    const button = screen.getByRole('button', { name: /Envoyer/i });

    await user.type(textarea, 'Hello World');
    await user.click(button);

    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello World');
  });

  it('should clear input after sending message', async () => {
    const user = userEvent.setup();
    const mockOnSendMessage = vi.fn();

    render(<ChatInput onSendMessage={mockOnSendMessage} isLoading={false} />);

    const textarea = screen.getByPlaceholderText(/Tapez votre message/i) as HTMLTextAreaElement;
    const button = screen.getByRole('button', { name: /Envoyer/i });

    await user.type(textarea, 'Hello');
    await user.click(button);

    expect(textarea.value).toBe('');
  });

  it('should not send empty messages', async () => {
    const user = userEvent.setup();
    const mockOnSendMessage = vi.fn();

    render(<ChatInput onSendMessage={mockOnSendMessage} isLoading={false} />);

    const button = screen.getByRole('button', { name: /Envoyer/i });
    await user.click(button);

    expect(mockOnSendMessage).not.toHaveBeenCalled();
  });

  it('should disable input and button when loading', () => {
    const mockOnSendMessage = vi.fn();

    render(<ChatInput onSendMessage={mockOnSendMessage} isLoading={true} />);

    const textarea = screen.getByPlaceholderText(/Tapez votre message/i);
    const button = screen.getByRole('button', { name: /Envoi/i });

    expect(textarea).toBeDisabled();
    expect(button).toBeDisabled();
  });

  it('should send message when Enter is pressed without Shift', async () => {
    const user = userEvent.setup();
    const mockOnSendMessage = vi.fn();

    render(<ChatInput onSendMessage={mockOnSendMessage} isLoading={false} />);

    const textarea = screen.getByPlaceholderText(/Tapez votre message/i);

    await user.type(textarea, 'Hello');
    await user.keyboard('{Enter}');

    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello');
  });
});
