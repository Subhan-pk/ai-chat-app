import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from './Modal';
import { useChat } from '../../context/ChatContext';
import { formatDate, truncate } from '../../utils/helpers';

/** Ctrl/Cmd+K search across conversation titles and message content. */
export function SearchModal({ open, onClose }) {
  const { conversations, setActiveChatId } = useChat();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations.slice(0, 8).map((c) => ({ chat: c, snippet: null }));
    return conversations
      .map((chat) => {
        const titleHit = chat.title.toLowerCase().includes(q);
        const message = chat.messages.find((m) => m.content.toLowerCase().includes(q));
        if (!titleHit && !message) return null;
        return { chat, snippet: message ? truncate(message.content, 80) : null };
      })
      .filter(Boolean)
      .slice(0, 12);
  }, [conversations, query]);

  const openChat = (chatId) => {
    setActiveChatId(chatId);
    navigate('/chat');
    setQuery('');
    onClose();
  };

  return (
    <Modal open={open} title="Search conversations" onClose={onClose}>
      <input
        type="search"
        className="input search-modal__input"
        placeholder="Search by title or message…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) openChat(results[0].chat.id);
        }}
        aria-label="Search conversations"
        autoFocus
      />
      <ul className="search-modal__results" role="listbox" aria-label="Search results">
        {results.length === 0 && <li className="search-modal__empty">No conversations match “{query}”.</li>}
        {results.map(({ chat, snippet }) => (
          <li key={chat.id}>
            <button type="button" className="search-modal__result" onClick={() => openChat(chat.id)}>
              <span className="search-modal__result-title">{chat.title}</span>
              {snippet && <span className="search-modal__result-snippet">{snippet}</span>}
              <span className="search-modal__result-date">{formatDate(chat.updatedAt)}</span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
