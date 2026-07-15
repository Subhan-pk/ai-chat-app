import { useCallback, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AttachmentCard } from '../Upload/AttachmentCard';
import { useChat } from '../../context/ChatContext';
import { useToast } from '../../context/ToastContext';
import { useUpload } from '../../hooks/useUpload';
import { ACCEPTED_FILE_TYPES } from '../../utils/constants';

export function ChatInput() {
  const { sendMessage, stopGeneration, isTyping } = useChat();
  const { toast } = useToast();
  const [value, setValue] = useState('');
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const onUploadError = useCallback((msg) => toast(msg, 'error'), [toast]);
  const { attachments, addFiles, removeAttachment, clearAttachments } = useUpload({
    onError: onUploadError,
  });

  const resize = (el) => {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  const handleSend = () => {
    const text = value.trim();
    if ((!text && attachments.length === 0) || isTyping) {
      if (!text && attachments.length === 0) toast('Type a message first', 'info');
      return;
    }
    sendMessage(text, attachments);
    setValue('');
    clearAttachments();
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  return (
    <div
      className={`chat-input ${dragging ? 'chat-input--dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      {attachments.length > 0 && (
        <div className="chat-input__attachments">
          <AnimatePresence>
            {attachments.map((file) => (
              <AttachmentCard key={file.id} file={file} onRemove={removeAttachment} />
            ))}
          </AnimatePresence>
        </div>
      )}

      <div className="chat-input__row">
        <input
          ref={fileInputRef}
          type="file"
          hidden
          multiple
          accept={ACCEPTED_FILE_TYPES.join(',')}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
          aria-label="Upload files"
        />
        <button
          type="button"
          className="icon-btn chat-input__attach"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach an image or PDF"
          title="Attach image or PDF"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.4 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.2-9.19a4 4 0 015.65 5.66l-9.2 9.19a2 2 0 01-2.82-2.83l8.49-8.48" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <textarea
          ref={textareaRef}
          className="chat-input__textarea"
          rows={1}
          placeholder="Message NovaChat… (Shift+Enter for a new line)"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            resize(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          aria-label="Message input"
        />

        {isTyping ? (
          <button
            type="button"
            className="chat-input__send chat-input__send--stop"
            onClick={stopGeneration}
            aria-label="Stop generating"
            title="Stop generating"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
          </button>
        ) : (
          <button
            type="button"
            className="chat-input__send"
            onClick={handleSend}
            disabled={!value.trim() && attachments.length === 0}
            aria-label="Send message"
            title="Send (Enter)"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
      <p className="chat-input__hint">NovaChat can make mistakes. Verify important information.</p>
    </div>
  );
}
