import { useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Message } from '../Message/Message';
import { TypingIndicator } from './TypingIndicator';
import { ChatInput } from './ChatInput';
import { EmptyState } from '../Common/EmptyState';
import { Button } from '../Common/Button';
import { useChat } from '../../context/ChatContext';
import { useAutoScroll } from '../../hooks/useAutoScroll';

const SUGGESTIONS = [
  'Show me a debounce function in JavaScript',
  'Compare state management options in React',
  'Give me tips for structuring a frontend project',
  'How do custom hooks work?',
];

const NO_MESSAGES = [];

export function ChatArea() {
  const { activeChat, isTyping, sendMessage } = useChat();
  const messages = activeChat?.messages ?? NO_MESSAGES;

  // Show the standalone typing indicator only before the first token arrives —
  // once streaming starts, the assistant message itself shows a live cursor.
  const showTyping = useMemo(() => {
    const last = messages[messages.length - 1];
    return isTyping && last?.role === 'assistant' && last.streaming && !last.content;
  }, [isTyping, messages]);

  const scrollRef = useAutoScroll([messages, showTyping]);

  const visibleMessages = useMemo(
    () => messages.filter((m) => !(m.role === 'assistant' && m.streaming && !m.content)),
    [messages],
  );

  return (
    <div className="chat-area">
      <div className="chat-area__scroll" ref={scrollRef}>
        {messages.length === 0 ? (
          <EmptyState
            icon="✦"
            title="How can I help you today?"
            description="Ask anything — code, ideas, explanations. Attach images or PDFs for context."
            action={
              <div className="chat-area__suggestions">
                {SUGGESTIONS.map((s) => (
                  <Button key={s} variant="secondary" size="sm" onClick={() => sendMessage(s)}>
                    {s}
                  </Button>
                ))}
              </div>
            }
          />
        ) : (
          <div className="chat-area__messages">
            {visibleMessages.map((message) => (
              <Message key={message.id} message={message} />
            ))}
            <AnimatePresence>{showTyping && <TypingIndicator />}</AnimatePresence>
          </div>
        )}
      </div>
      <ChatInput />
    </div>
  );
}
