import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { sendChatMessage } from '../services/api';
import { STORAGE_KEYS } from '../utils/constants';
import { truncate, uid } from '../utils/helpers';

const ChatContext = createContext(null);

function createConversation(model) {
  const now = Date.now();
  return { id: uid(), title: 'New chat', createdAt: now, updatedAt: now, model, messages: [] };
}

/** Strip heavy previews before persisting so localStorage stays within quota. */
function sanitizeAttachments(attachments = []) {
  return attachments.map(({ id, name, size, type, kind, preview, persistPreview }) => ({
    id,
    name,
    size,
    type,
    kind,
    preview: persistPreview ? preview : null,
  }));
}

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useLocalStorage(STORAGE_KEYS.CHATS, []);
  const [activeChatId, setActiveChatId] = useLocalStorage(STORAGE_KEYS.LAST_CHAT, null);
  const [model, setModel] = useLocalStorage(STORAGE_KEYS.MODEL, 'nova-pro');
  const [isTyping, setIsTyping] = useState(false);
  const abortRef = useRef(null);

  const activeChat = useMemo(
    () => conversations.find((c) => c.id === activeChatId) ?? null,
    [conversations, activeChatId],
  );

  const updateChat = useCallback(
    (chatId, updater) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === chatId ? { ...updater(c), updatedAt: Date.now() } : c)),
      );
    },
    [setConversations],
  );

  const createChat = useCallback(() => {
    const chat = createConversation(model);
    setConversations((prev) => [chat, ...prev]);
    setActiveChatId(chat.id);
    return chat.id;
  }, [model, setConversations, setActiveChatId]);

  const deleteChat = useCallback(
    (chatId) => {
      setConversations((prev) => prev.filter((c) => c.id !== chatId));
      setActiveChatId((prev) => (prev === chatId ? null : prev));
    },
    [setConversations, setActiveChatId],
  );

  const renameChat = useCallback(
    (chatId, title) => {
      const clean = title.trim();
      if (!clean) return;
      updateChat(chatId, (c) => ({ ...c, title: truncate(clean, 60) }));
    },
    [updateChat],
  );

  const clearAllChats = useCallback(() => {
    abortRef.current?.abort();
    setConversations([]);
    setActiveChatId(null);
    setIsTyping(false);
  }, [setConversations, setActiveChatId]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsTyping(false);
  }, []);

  const sendMessage = useCallback(
    async (content, attachments = []) => {
      const text = content.trim();
      if (!text && attachments.length === 0) return;

      let chatId = activeChatId;
      let isNewChat = false;
      if (!conversations.some((c) => c.id === chatId)) {
        const chat = createConversation(model);
        chatId = chat.id;
        isNewChat = true;
        setConversations((prev) => [chat, ...prev]);
        setActiveChatId(chatId);
      }

      const userMessage = {
        id: uid(),
        role: 'user',
        content: text,
        attachments: sanitizeAttachments(attachments),
        timestamp: Date.now(),
      };
      const assistantMessage = {
        id: uid(),
        role: 'assistant',
        content: '',
        streaming: true,
        timestamp: Date.now(),
      };

      const history = (isNewChat ? [] : (activeChat?.messages ?? []))
        .concat(userMessage)
        .map(({ role, content: msgContent }) => ({ role, content: msgContent }));

      updateChat(chatId, (c) => ({
        ...c,
        title: c.messages.length === 0 ? truncate(text || attachments[0]?.name || 'New chat', 42) : c.title,
        messages: [...c.messages, userMessage, assistantMessage],
      }));

      setIsTyping(true);
      const controller = new AbortController();
      abortRef.current = controller;

      const patchAssistant = (patch) => {
        updateChat(chatId, (c) => ({
          ...c,
          messages: c.messages.map((m) => (m.id === assistantMessage.id ? { ...m, ...patch } : m)),
        }));
      };

      try {
        const reply = await sendChatMessage({
          model,
          messages: history,
          signal: controller.signal,
          onToken: (partial) => patchAssistant({ content: partial }),
        });
        patchAssistant({ content: reply, streaming: false });
      } catch (err) {
        if (err.name === 'AbortError') {
          patchAssistant({ streaming: false, stopped: true });
        } else {
          patchAssistant({ streaming: false, error: err.message || 'Something went wrong. Please try again.' });
        }
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setIsTyping(false);
      }
    },
    [activeChat, activeChatId, conversations, model, setActiveChatId, setConversations, updateChat],
  );

  const value = useMemo(
    () => ({
      conversations,
      activeChat,
      activeChatId,
      model,
      isTyping,
      setModel,
      setActiveChatId,
      createChat,
      deleteChat,
      renameChat,
      clearAllChats,
      sendMessage,
      stopGeneration,
    }),
    [
      conversations,
      activeChat,
      activeChatId,
      model,
      isTyping,
      setModel,
      setActiveChatId,
      createChat,
      deleteChat,
      renameChat,
      clearAllChats,
      sendMessage,
      stopGeneration,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
