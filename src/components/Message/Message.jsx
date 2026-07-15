import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import { Markdown } from './Markdown';
import { Avatar } from '../Common/Avatar';
import { AttachmentCard } from '../Upload/AttachmentCard';
import { useToast } from '../../context/ToastContext';
import { copyToClipboard, cx, formatTime } from '../../utils/helpers';

export const Message = memo(function Message({ message }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    if (await copyToClipboard(message.content)) {
      setCopied(true);
      toast('Response copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 1800);
    } else {
      toast('Could not copy to clipboard', 'error');
    }
  };

  return (
    <motion.article
      className={cx('message', isUser ? 'message--user' : 'message--ai')}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      aria-label={isUser ? 'Your message' : 'AI response'}
    >
      <Avatar role={message.role} />
      <div className="message__body">
        <div className="message__meta">
          <span className="message__author">{isUser ? 'You' : 'NovaChat'}</span>
          <time className="message__time" dateTime={new Date(message.timestamp).toISOString()}>
            {formatTime(message.timestamp)}
          </time>
        </div>

        {message.attachments?.length > 0 && (
          <div className="message__attachments">
            {message.attachments.map((file) => (
              <AttachmentCard key={file.id} file={file} readOnly />
            ))}
          </div>
        )}

        <div className="message__content">
          {message.error ? (
            <div className="message__error" role="alert">
              <strong>Something went wrong.</strong> {message.error}
            </div>
          ) : isUser ? (
            <p className="message__text">{message.content}</p>
          ) : (
            <>
              <Markdown content={message.content} />
              {message.streaming && <span className="cursor-blink" aria-hidden="true" />}
              {message.stopped && <p className="message__stopped">Generation stopped.</p>}
            </>
          )}
        </div>

        {!isUser && !message.streaming && message.content && !message.error && (
          <div className="message__actions">
            <button type="button" className="icon-btn" onClick={handleCopy} aria-label="Copy response">
              {copied ? (
                '✓'
              ) : (
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="12" height="12" rx="2" />
                  <path d="M5 15V5a2 2 0 012-2h10" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        )}
      </div>
    </motion.article>
  );
});
