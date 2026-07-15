import { memo, useEffect, useRef, useState } from 'react';
import { cx } from '../../utils/helpers';

export const SidebarItem = memo(function SidebarItem({
  chat,
  active,
  onSelect,
  onRename,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(chat.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) {
      setDraft(chat.title);
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing, chat.title]);

  const commit = () => {
    setEditing(false);
    if (draft.trim() && draft.trim() !== chat.title) onRename(chat.id, draft);
  };

  if (editing) {
    return (
      <div className="sidebar-item sidebar-item--editing">
        <input
          ref={inputRef}
          className="sidebar-item__input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') setEditing(false);
          }}
          aria-label="Rename conversation"
        />
      </div>
    );
  }

  return (
    <div className={cx('sidebar-item', active && 'sidebar-item--active')}>
      <button
        type="button"
        className="sidebar-item__label"
        onClick={() => onSelect(chat.id)}
        aria-current={active ? 'page' : undefined}
        title={chat.title}
      >
        {chat.title}
      </button>
      <div className="sidebar-item__actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => setEditing(true)}
          aria-label={`Rename "${chat.title}"`}
          title="Rename"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          onClick={() => onDelete(chat)}
          aria-label={`Delete "${chat.title}"`}
          title="Delete"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
});
