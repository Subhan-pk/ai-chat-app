import { memo } from 'react';
import { motion } from 'framer-motion';
import { formatFileSize } from '../../utils/helpers';

/** Preview card for a pending or sent attachment (image thumbnail or PDF chip). */
export const AttachmentCard = memo(function AttachmentCard({ file, onRemove, readOnly = false }) {
  const isImage = file.kind === 'image';

  return (
    <motion.div
      className={`attachment ${isImage && file.preview ? 'attachment--image' : 'attachment--file'}`}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.16 }}
    >
      {isImage && file.preview ? (
        <img src={file.preview} alt={file.name} className="attachment__thumb" />
      ) : (
        <span className="attachment__icon" aria-hidden="true">
          {isImage ? '🖼️' : '📄'}
        </span>
      )}
      <span className="attachment__info">
        <span className="attachment__name" title={file.name}>
          {file.name}
        </span>
        <span className="attachment__meta">
          {file.kind === 'pdf' ? 'PDF · ' : ''}
          {formatFileSize(file.size)}
          {!readOnly && file.status === 'ready' && ' · Ready'}
        </span>
      </span>
      {!readOnly && (
        <button
          type="button"
          className="attachment__remove"
          onClick={() => onRemove(file.id)}
          aria-label={`Remove ${file.name}`}
        >
          ✕
        </button>
      )}
    </motion.div>
  );
});
