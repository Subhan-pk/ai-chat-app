import { useEffect, useState } from 'react';
import { Sidebar } from '../../components/Sidebar/Sidebar';
import { ChatArea } from '../../components/Chat/ChatArea';
import { ModelSelector } from '../../components/Chat/ModelSelector';
import { SearchModal } from '../../components/Common/SearchModal';
import { useChat } from '../../context/ChatContext';

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { activeChat, createChat } = useChat();

  // Global shortcuts: Ctrl/Cmd+K search, Ctrl/Cmd+Shift+O new chat.
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        createChat();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createChat]);

  return (
    <div className="chat-layout">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <main className="chat-main">
        <header className="chat-header">
          <button
            type="button"
            className="icon-btn chat-header__menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
            </svg>
          </button>
          <h1 className="chat-header__title">{activeChat?.title ?? 'New chat'}</h1>
          <ModelSelector />
        </header>
        <ChatArea />
      </main>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
