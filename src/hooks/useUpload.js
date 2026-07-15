import { useCallback, useState } from 'react';
import {
  ACCEPTED_FILE_TYPES,
  ACCEPTED_IMAGE_TYPES,
  MAX_ATTACHMENTS,
  MAX_FILE_SIZE,
  MAX_PERSISTED_IMAGE_SIZE,
} from '../utils/constants';
import { formatFileSize, readFileAsDataURL, uid } from '../utils/helpers';

/**
 * Manages pending attachments for the chat input.
 * Validates type/size, generates image previews, and exposes drag-and-drop
 * ready handlers (`addFiles` accepts a FileList or File[]).
 */
export function useUpload({ onError } = {}) {
  const [attachments, setAttachments] = useState([]);

  const addFiles = useCallback(
    async (fileList) => {
      const files = Array.from(fileList ?? []);
      const accepted = [];

      for (const file of files) {
        if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
          onError?.(`"${file.name}" is not supported. Use PNG, JPG, WEBP, or PDF.`);
          continue;
        }
        if (file.size > MAX_FILE_SIZE) {
          onError?.(`"${file.name}" is too large (max ${formatFileSize(MAX_FILE_SIZE)}).`);
          continue;
        }
        accepted.push(file);
      }

      const items = await Promise.all(
        accepted.map(async (file) => {
          const isImage = ACCEPTED_IMAGE_TYPES.includes(file.type);
          let preview = null;
          if (isImage) {
            try {
              preview = await readFileAsDataURL(file);
            } catch (err) {
              onError?.(err.message);
            }
          }
          return {
            id: uid(),
            name: file.name,
            size: file.size,
            type: file.type,
            kind: isImage ? 'image' : 'pdf',
            status: 'ready',
            preview,
            // Large image previews are shown in-session but not written to localStorage.
            persistPreview: isImage && file.size <= MAX_PERSISTED_IMAGE_SIZE,
          };
        }),
      );

      setAttachments((prev) => {
        const merged = [...prev, ...items];
        if (merged.length > MAX_ATTACHMENTS) {
          onError?.(`You can attach up to ${MAX_ATTACHMENTS} files per message.`);
          return merged.slice(0, MAX_ATTACHMENTS);
        }
        return merged;
      });
    },
    [onError],
  );

  const removeAttachment = useCallback((id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const clearAttachments = useCallback(() => setAttachments([]), []);

  return { attachments, addFiles, removeAttachment, clearAttachments };
}
