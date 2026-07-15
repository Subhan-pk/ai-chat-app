import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SidebarItem } from './SidebarItem';
import { Button } from '../Common/Button';
import { ConfirmModal } from '../Common/Modal';
import { useChat } from '../../context/ChatContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';

function groupByDate(conversations) {
  const groups = new Map();
  for (const chat of conversations) {
    const label = formatDate(chat.updatedAt);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(chat);
  }
  return [...groups.entries()];
}

export function Sidebar({ open, onClose, onOpenSearch }) {
  const { conversations, activeChatId, setActiveChatId, createChat, deleteChat, renameChat } = useChat();
  const { toast } = useToast();
  const [pendingDelete, setPendingDelete] = useState(null);
  const navigate = useNavigate();

  const sorted = useMemo(
    () => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt),
    [conversations],
  );
  const groups = useMemo(() => groupByDate(sorted), [sorted]);

  const handleSelect = (chatId) => {
    setActiveChatId(chatId);
    navigate('/chat');
    onClose();
  };

  const handleNewChat = () => {
    createChat();
    navigate('/chat');
    onClose();
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`} aria-label="Conversation history">
        <div className="sidebar__header">
          <Link to="/" className="sidebar__brand" onClick={onClose}>
            <span className="sidebar__brand-mark" aria-hidden="true">✦</span>
            NovaChat
          </Link>
          <button type="button" className="icon-btn sidebar__close" onClick={onClose} aria-label="Close sidebar">
            ✕
          </button>
        </div>

        <div className="sidebar__actions">
          <Button variant="primary" size="md" className="sidebar__new-chat" onClick={handleNewChat}>
            <span aria-hidden="true">＋</span> New chat
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={onOpenSearch}
            aria-label="Search conversations (Ctrl+K)"
            title="Search (Ctrl+K)"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
            </svg>
          </Button>
        </div>

        <nav className="sidebar__list" aria-label="Conversations">
          {sorted.length === 0 && (
            <p className="sidebar__empty">No conversations yet. Start a new chat to begin.</p>
          )}
          {groups.map(([label, chats]) => (
            <section key={label} className="sidebar__group">
              <h3 className="sidebar__group-title">{label}</h3>
              {chats.map((chat) => (
                <SidebarItem
                  key={chat.id}
                  chat={chat}
                  active={chat.id === activeChatId}
                  onSelect={handleSelect}
                  onRename={renameChat}
                  onDelete={setPendingDelete}
                />
              ))}
            </section>
          ))}
        </nav>

        <div className="sidebar__footer">
          <Link to="/settings" className="sidebar__footer-link" onClick={onClose}>
            <span className="sidebar__footer-avatar" aria-hidden="true">S</span>
            <span className="sidebar__footer-text">
              <span>Subhan Qaiser</span>
              <span className="sidebar__footer-sub">Settings & preferences</span>
            </span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1 1.55V21a2 2 0 11-4 0v-.09a1.7 1.7 0 00-1-1.55 1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.7 1.7 0 00.34-1.87 1.7 1.7 0 00-1.55-1H3a2 2 0 110-4h.09a1.7 1.7 0 001.55-1 1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06a1.7 1.7 0 001.87.34h.09a1.7 1.7 0 001-1.55V3a2 2 0 114 0v.09a1.7 1.7 0 001 1.55h.09a1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06a1.7 1.7 0 00-.34 1.87v.09a1.7 1.7 0 001.55 1H21a2 2 0 110 4h-.09a1.7 1.7 0 00-1.55 1z" />
            </svg>
          </Link>
        </div>
      </aside>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete conversation"
        message={`This will permanently delete "${pendingDelete?.title}". This action cannot be undone.`}
        onConfirm={() => {
          deleteChat(pendingDelete.id);
          toast('Conversation deleted', 'success');
        }}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
}
