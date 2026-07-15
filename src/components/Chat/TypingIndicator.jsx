import { memo } from 'react';
import { motion } from 'framer-motion';
import { Avatar } from '../Common/Avatar';

export const TypingIndicator = memo(function TypingIndicator() {
  return (
    <motion.div
      className="message message--ai"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      aria-label="NovaChat is typing"
    >
      <Avatar role="assistant" />
      <div className="typing-indicator" role="status">
        <span className="typing-indicator__dot" />
        <span className="typing-indicator__dot" />
        <span className="typing-indicator__dot" />
      </div>
    </motion.div>
  );
});
